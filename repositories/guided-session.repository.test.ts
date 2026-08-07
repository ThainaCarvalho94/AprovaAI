/**
 * Sprint 1 / PR-02 — Guided Session isolada por userId (AC-05, AC-06).
 * Executar: npm run test:guided-session
 */
import assert from 'node:assert/strict'
import {
  GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
  GUIDED_SESSION_LEGACY_STORAGE_KEYS,
  buildGuidedSessionStorageKey,
} from '@/constants/study-steps'
import { shouldReuseLocalDraft } from '@/services/guided-session.service'
import type { GuidedSessionDraft, StudyTimerSelection } from '@/types/study'
import {
  guidedSessionRepository,
  isValidGuidedSessionDraft,
  purgeLegacyGlobalGuidedSessionDraft,
} from './guided-session.repository'

class MemoryStorage implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  clear() {
    this.store.clear()
  }

  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null
  }

  key(index: number) {
    return [...this.store.keys()][index] ?? null
  }

  removeItem(key: string) {
    this.store.delete(key)
  }

  setItem(key: string, value: string) {
    this.store.set(key, value)
  }
}

function installLocalStorage() {
  const storage = new MemoryStorage()
  ;(globalThis as unknown as { window: Window }).window = {
    localStorage: storage,
  } as unknown as Window
  return storage
}

function minimalSelection(userContestId = 'uc-1'): StudyTimerSelection {
  return {
    sessionId: 'sess-1',
    userContestId,
    contestSubjectId: 'sub-1',
    contestTopicId: 'top-1',
    contestSubtopicId: 'st-1',
    matterName: 'Direito',
    topicName: 'Tema',
    subtopicName: 'Sub',
    title: 'Missão',
    objective: 'Estudar',
    plannedMinutes: 25,
    source: 'mission',
    recommendationId: null,
    masteryPercent: 0,
    matterWeight: 1,
  }
}

function makeDraft(
  userId: string,
  overrides: Partial<GuidedSessionDraft> = {},
): GuidedSessionDraft {
  return {
    version: 1,
    userId,
    sessionId: 'sess-1',
    userContestId: 'uc-1',
    selection: minimalSelection('uc-1'),
    currentStepId: 'intro',
    completedStepIds: [],
    notes: {},
    metrics: {
      questionsCorrect: 0,
      questionsWrong: 0,
      questionsAnswered: 0,
      flashcardsReviewed: 0,
      videosWatched: [],
      videosFavorited: [],
      checklist: {},
    },
    timer: {
      status: 'running',
      accumulatedMs: 0,
      pausedMs: 0,
      runningSince: Date.now(),
      startedAt: new Date().toISOString(),
    },
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

function run() {
  const storage = installLocalStorage()

  // ── save(userA) nunca restaurado por userB ───────────────────────────────
  storage.clear()
  const draftA = makeDraft('user-a')
  guidedSessionRepository.save('user-a', draftA)

  assert.equal(
    storage.getItem(buildGuidedSessionStorageKey('user-a')) != null,
    true,
    'draft de A deve existir na chave particionada de A',
  )
  assert.equal(
    guidedSessionRepository.load('user-b'),
    null,
    'userB não restaura draft de userA',
  )
  const restoredA = guidedSessionRepository.load('user-a')
  assert.ok(restoredA)
  assert.equal(restoredA!.userId, 'user-a')
  assert.equal(restoredA!.sessionId, 'sess-1')
  console.log('ok — save(userA) nunca restaurado por userB')

  // ── load rejeita draft sem userId ────────────────────────────────────────
  storage.clear()
  const withoutOwner = {
    ...makeDraft('user-a'),
    userId: '',
  }
  storage.setItem(
    buildGuidedSessionStorageKey('user-a'),
    JSON.stringify(withoutOwner),
  )
  assert.equal(
    isValidGuidedSessionDraft(withoutOwner),
    false,
    'draft sem userId válido é estruturalmente inválido',
  )
  assert.equal(
    guidedSessionRepository.load('user-a'),
    null,
    'load rejeita draft sem userId',
  )
  assert.equal(
    storage.getItem(buildGuidedSessionStorageKey('user-a')),
    null,
    'draft inválido é descartado do armazenamento',
  )
  console.log('ok — load rejeita draft sem userId')

  // ── load rejeita ownership divergente ────────────────────────────────────
  storage.clear()
  const foreign = makeDraft('user-a')
  storage.setItem(
    buildGuidedSessionStorageKey('user-b'),
    JSON.stringify(foreign),
  )
  assert.equal(
    guidedSessionRepository.load('user-b'),
    null,
    'load rejeita ownership divergente',
  )
  assert.equal(
    storage.getItem(buildGuidedSessionStorageKey('user-b')),
    null,
    'draft com ownership divergente é descartado',
  )
  console.log('ok — load rejeita ownership divergente')

  // ── shouldReuseLocalDraft false para usuário diferente ───────────────────
  const reuseA = makeDraft('user-a')
  assert.equal(
    shouldReuseLocalDraft(reuseA, 'sess-1', 'uc-1', 'user-b'),
    false,
    'shouldReuseLocalDraft retorna false para usuário diferente',
  )
  assert.equal(
    shouldReuseLocalDraft(reuseA, 'sess-1', 'uc-1', 'user-a'),
    true,
    'shouldReuseLocalDraft aceita o dono correto',
  )
  console.log('ok — shouldReuseLocalDraft retorna false para usuário diferente')

  // ── purge remove corretamente o legado ───────────────────────────────────
  storage.clear()
  storage.setItem(GUIDED_SESSION_LEGACY_STORAGE_KEYS[0], '{"legacy":"v1"}')
  storage.setItem(
    GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
    JSON.stringify(makeDraft('user-a')),
  )

  // Sem userId: fail closed + purge do legado global
  assert.equal(guidedSessionRepository.load(undefined), null)
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_STORAGE_KEYS[0]), null)
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY), null)

  // Legado v2 com ownership válido → migra e remove global
  storage.clear()
  storage.setItem(
    GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
    JSON.stringify(makeDraft('user-a')),
  )
  const migrated = guidedSessionRepository.load('user-a')
  assert.ok(migrated)
  assert.equal(migrated!.userId, 'user-a')
  assert.equal(
    storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY),
    null,
    'legado v2 removido após migração',
  )
  assert.equal(
    storage.getItem(buildGuidedSessionStorageKey('user-a')) != null,
    true,
    'draft migrado para chave particionada',
  )

  // Legado v2 sem dono → rejeição + purge
  storage.clear()
  const legacyOrphan = { ...makeDraft('user-a') }
  delete (legacyOrphan as { userId?: string }).userId
  storage.setItem(
    GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
    JSON.stringify(legacyOrphan),
  )
  assert.equal(guidedSessionRepository.load('user-a'), null)
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY), null)

  // Legado v2 de outro usuário → rejeição + purge (não compartilha)
  storage.clear()
  storage.setItem(
    GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
    JSON.stringify(makeDraft('user-a')),
  )
  assert.equal(guidedSessionRepository.load('user-b'), null)
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY), null)
  assert.equal(storage.getItem(buildGuidedSessionStorageKey('user-b')), null)

  purgeLegacyGlobalGuidedSessionDraft()
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY), null)
  console.log('ok — purge remove corretamente o legado')

  // ── Integração: A cria draft → logout simulado → B não restaura ──────────
  storage.clear()
  guidedSessionRepository.save('user-a', makeDraft('user-a', { sessionId: 'a-sess' }))
  assert.ok(guidedSessionRepository.load('user-a'))

  // Logout simulado (sem Session Reset): identidade ausente → fail closed
  assert.equal(
    guidedSessionRepository.load(undefined),
    null,
    'logout simulado: sem userId não restaura',
  )

  // Login de B no mesmo navegador
  assert.equal(
    guidedSessionRepository.load('user-b'),
    null,
    'User B: nenhum draft restaurado',
  )
  // Draft de A permanece apenas na partição de A (isolamento; limpeza global = PR futura)
  assert.ok(
    guidedSessionRepository.load('user-a'),
    'partição de A intacta até Session Reset (fora do escopo)',
  )
  console.log('ok — integração A → logout simulado → B sem draft')

  // ── Fail closed: save sem userId não grava ───────────────────────────────
  storage.clear()
  guidedSessionRepository.save(undefined, makeDraft('user-a'))
  guidedSessionRepository.save('', makeDraft('user-a'))
  assert.equal(storage.length, 0, 'save sem userId não grava')
  console.log('ok — fail closed save sem userId')

  console.log('\nAll guided-session isolation tests passed.')
}

run()
