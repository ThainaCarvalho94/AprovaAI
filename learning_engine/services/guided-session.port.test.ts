/**
 * LE-12 / PR-S2-03 — Guided Session Runtime sob Learning Engine.
 * Executar: npm run test:guided-session-port
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
  buildGuidedSessionStorageKey,
} from '@/constants/study-steps'
import type { GuidedSessionDraft, StudyTimerSelection } from '@/types/study'
import { learningEngineService } from './learning-engine.service'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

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
  const port = learningEngineService.guidedSession
  const storage = installLocalStorage()

  // ── Port exposto via learningEngineService ────────────────────────────────
  assert.equal(typeof port.loadDraft, 'function')
  assert.equal(typeof port.saveDraft, 'function')
  assert.equal(typeof port.clearDraft, 'function')
  assert.equal(typeof port.createGuidedDraft, 'function')
  assert.equal(typeof port.shouldReuseLocalDraft, 'function')
  console.log('ok — guidedSessionPort exposto em learningEngineService.guidedSession')

  // ── Persistência + hidratação ─────────────────────────────────────────────
  storage.clear()
  const draftA = makeDraft('user-a')
  port.saveDraft('user-a', draftA)

  const hydrated = port.loadDraft('user-a')
  assert.ok(hydrated)
  assert.equal(hydrated!.sessionId, 'sess-1')
  assert.equal(hydrated!.userId, 'user-a')
  assert.equal(port.loadDraftSubtopicId('user-a'), 'st-1')
  console.log('ok — hidratação de draft via port')

  // ── Isolamento por userId ─────────────────────────────────────────────────
  assert.equal(port.loadDraft('user-b'), null)
  assert.equal(port.loadDraftSubtopicId('user-b'), null)
  assert.equal(
    storage.getItem(buildGuidedSessionStorageKey('user-a')) != null,
    true,
  )
  console.log('ok — isolamento por userId (A não vaza para B)')

  // ── Retomada de sessão (shouldReuseLocalDraft) ────────────────────────────
  assert.equal(
    port.shouldReuseLocalDraft(hydrated, 'sess-1', 'uc-1', 'user-a'),
    true,
  )
  assert.equal(
    port.shouldReuseLocalDraft(hydrated, 'sess-other', 'uc-1', 'user-a'),
    false,
  )
  assert.equal(
    port.shouldReuseLocalDraft(hydrated, 'sess-1', 'uc-1', 'user-b'),
    false,
  )

  const created = port.createGuidedDraft({
    userId: 'user-a',
    sessionId: 'sess-new',
    selection: minimalSelection('uc-1'),
    availability: port.structuralStepAvailability(),
    startedAt: '2026-07-30T12:00:00.000Z',
    resumeFromStartedAt: true,
  })
  assert.equal(created.sessionId, 'sess-new')
  assert.equal(created.timer.status, 'running')
  port.saveDraft('user-a', created)
  assert.equal(port.loadDraft('user-a')?.sessionId, 'sess-new')
  console.log('ok — retomada / createGuidedDraft via port')

  // ── Clear (Session Lifecycle usa repository direto; port também limpa) ─────
  port.clearDraft('user-a')
  assert.equal(port.loadDraft('user-a'), null)
  assert.equal(storage.getItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY), null)
  console.log('ok — clearDraft via port')

  // ── Fail closed sem userId ────────────────────────────────────────────────
  port.saveDraft('user-a', makeDraft('user-a'))
  assert.ok(port.loadDraft('user-a'))
  assert.equal(port.loadDraft(undefined), null)
  assert.equal(port.loadDraft(''), null)
  port.saveDraft(undefined, makeDraft('user-a'))
  // draft de user-a permanece (save sem userId é no-op)
  assert.ok(port.loadDraft('user-a'))
  console.log('ok — fail closed sem userId')

  // ── Regras de etapas encapsuladas no port ─────────────────────────────────
  const availability = port.structuralStepAvailability()
  assert.equal(availability.intro, true)
  assert.equal(availability.theory, false)
  const steps = port.buildGuidedSteps({
    availability,
    completedStepIds: [],
    currentStepId: 'intro',
  })
  assert.ok(steps.some((s) => s.id === 'intro' && s.status === 'current'))
  assert.equal(port.previousAvailableStep('questions', availability), 'intro')
  console.log('ok — regras de etapas via port (não via service direto no LE hook)')

  // ── Ausência de imports proibidos (BP-01 / BP-02) ─────────────────────────
  const sessionSliceSrc = read('learning_engine/hooks/use-session-slice.ts')
  assert.doesNotMatch(
    sessionSliceSrc,
    /guidedSessionRepository|from ['"]@\/repositories\/guided-session/,
    'useSessionSlice não pode importar guidedSessionRepository',
  )
  assert.doesNotMatch(
    sessionSliceSrc,
    /guidedSessionService|from ['"]@\/services\/guided-session/,
    'useSessionSlice não pode importar guidedSessionService',
  )
  assert.match(sessionSliceSrc, /learningEngineService\.guidedSession/)
  assert.match(sessionSliceSrc, /from ['"]\.\/use-guided-session['"]/)
  assert.doesNotMatch(
    sessionSliceSrc,
    /modules\/study\/hooks\/use-guided-session/,
  )

  const guidedHookSrc = read('learning_engine/hooks/use-guided-session.ts')
  assert.doesNotMatch(
    guidedHookSrc,
    /guidedSessionRepository|from ['"]@\/repositories\/guided-session/,
    'useGuidedSession interno não importa repository',
  )
  assert.doesNotMatch(
    guidedHookSrc,
    /guidedSessionService|from ['"]@\/services\/guided-session/,
    'useGuidedSession interno não importa guidedSessionService',
  )
  assert.match(guidedHookSrc, /learningEngineService\.guidedSession|port\(\)/)

  // Applications / modules/study sem acesso ao repository/service
  const studyIndex = read('modules/study/index.ts')
  assert.doesNotMatch(studyIndex, /useGuidedSession/)

  // Arquivos antigos de bypass / shims Study removidos (PR-S2-03 / PR-S2-08)
  assert.equal(
    existsSync(join(root, 'modules/study/hooks/use-guided-session.ts')),
    false,
    'modules/study/hooks/use-guided-session.ts deveria ter sido removido',
  )
  assert.equal(
    existsSync(join(root, 'modules/study/hooks/index.ts')),
    false,
    'modules/study/hooks/ removido no cleanup PR-S2-08',
  )

  const studyScreen = read('modules/study/screens/study-session-screen.tsx')
  assert.match(studyScreen, /useSessionSlice/)
  assert.match(studyScreen, /from ['"]@\/learning_engine['"]/)
  assert.doesNotMatch(
    studyScreen,
    /guidedSessionRepository|guidedSessionService|useGuidedSession/,
  )

  // Port é o adapter; Session Lifecycle mantém clear direto no repository
  const portSrc = read('learning_engine/internal/guided-session.port.ts')
  assert.match(portSrc, /guidedSessionRepository/)
  assert.match(portSrc, /guidedSessionService/)

  const resetSrc = read('platform/session/perform-session-reset.ts')
  assert.match(resetSrc, /guidedSessionRepository\.clear/)

  const leServiceSrc = read('learning_engine/services/learning-engine.service.ts')
  assert.match(leServiceSrc, /guidedSession:\s*guidedSessionPort/)
  assert.match(leServiceSrc, /from ['"]@\/learning_engine\/internal\/guided-session\.port['"]/)

  // useGuidedSession NÃO é exportado na API pública
  const lePublic = read('learning_engine/index.ts')
  assert.doesNotMatch(lePublic, /export\s*\{[^}]*useGuidedSession/)
  assert.match(lePublic, /useSessionSlice/)
  const leHooksBarrel = read('learning_engine/hooks/index.ts')
  assert.doesNotMatch(leHooksBarrel, /useGuidedSession/)

  console.log('ok — BP-01 e BP-02 eliminados (sem imports proibidos)')
  console.log('ok — guided-session.port (PR-S2-03)')
}

run()
