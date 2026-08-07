/**
 * LE-12 / PR-S2-04 — Review Schedule (fila due) sob Learning Engine.
 * Executar: npm run test:review-schedule
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { QueryClient } from '@tanstack/react-query'
import { learningEngineKeys } from '@/lib/react-query/query-keys'
import { flashcardsService } from '@/services/flashcards.service'
import type { ReviewFlashcard } from '@/types'
import { learningEngineService } from './learning-engine.service'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function sampleDue(
  overrides?: Partial<ReviewFlashcard>,
): ReviewFlashcard {
  return {
    id: 'card-1',
    deckId: 'deck-1',
    deckTitle: 'Direito Constitucional',
    front: 'O que é CF?',
    back: 'Constituição Federal',
    hint: null,
    dueAt: '2026-07-30T12:00:00.000Z',
    ...overrides,
  }
}

async function run() {
  const originalListDue = flashcardsService.listDue

  // ── listDueFlashcards delega ao adapter flashcardsService ─────────────────
  const due = [sampleDue(), sampleDue({ id: 'card-2', front: 'Art. 5º' })]
  let listCalls = 0
  flashcardsService.listDue = async (userId, options) => {
    listCalls += 1
    assert.equal(userId, 'user-1')
    assert.equal(options?.userContestId, 'uc-1')
    assert.equal(options?.deckId, 'deck-1')
    return due
  }

  const found = await learningEngineService.listDueFlashcards('user-1', {
    deckId: 'deck-1',
    userContestId: 'uc-1',
  })
  assert.equal(found.length, 2)
  assert.equal(found[0]?.id, 'card-1')
  assert.equal(listCalls, 1)
  console.log('ok — listDueFlashcards delega a flashcardsService.listDue')

  // ── Sem filtro de deck: passa options corretas ────────────────────────────
  listCalls = 0
  flashcardsService.listDue = async (userId, options) => {
    listCalls += 1
    assert.equal(userId, 'user-1')
    assert.equal(options?.deckId, undefined)
    assert.equal(options?.userContestId, 'uc-1')
    return [sampleDue()]
  }
  const allDue = await learningEngineService.listDueFlashcards('user-1', {
    userContestId: 'uc-1',
  })
  assert.equal(allDue.length, 1)
  assert.equal(listCalls, 1)
  console.log('ok — listDueFlashcards (due list sem deck) preserva contrato')

  flashcardsService.listDue = originalListDue

  // ── Ownership RQ: learningEngineKeys.dueFlashcards ────────────────────────
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const scoped = [sampleDue({ id: 'card-cached' })]
  flashcardsService.listDue = async () => scoped

  await qc.prefetchQuery({
    queryKey: learningEngineKeys.dueFlashcards('user-1', 'uc-1', 'deck-1'),
    queryFn: () =>
      learningEngineService.listDueFlashcards('user-1', {
        deckId: 'deck-1',
        userContestId: 'uc-1',
      }),
  })
  const cached = qc.getQueryData<ReviewFlashcard[]>(
    learningEngineKeys.dueFlashcards('user-1', 'uc-1', 'deck-1'),
  )
  assert.equal(cached?.[0]?.id, 'card-cached')
  console.log('ok — learningEngineKeys.dueFlashcards ownership')

  flashcardsService.listDue = originalListDue

  // ── API pública + fachada no service ──────────────────────────────────────
  const lePublic = read('learning_engine/index.ts')
  assert.match(lePublic, /useDueFlashcards/)
  assert.match(lePublic, /listDueFlashcards|PR-S2-04/)

  const leServiceSrc = read('learning_engine/services/learning-engine.service.ts')
  assert.match(leServiceSrc, /async listDueFlashcards/)
  assert.match(leServiceSrc, /flashcardsPort\.listDue/)
  assert.doesNotMatch(
    leServiceSrc,
    /from ['"]@\/services\/flashcards\.service['"]/,
  )
  const flashPortSrc = read('learning_engine/internal/flashcards.port.ts')
  assert.match(flashPortSrc, /flashcardsService\.listDue/)

  const leHookSrc = read('learning_engine/hooks/use-learning-engine.ts')
  assert.match(leHookSrc, /export function useDueFlashcards/)
  assert.match(leHookSrc, /learningEngineKeys\.dueFlashcards/)
  assert.match(leHookSrc, /learningEngineService\.listDueFlashcards/)
  assert.doesNotMatch(leHookSrc, /flashcardsService\.listDue/)
  console.log('ok — Review Schedule API pública (listDueFlashcards / useDueFlashcards)')

  // ── PR-S2-08 — módulo Flashcards não reexporta due (só CRUD) ─────────────
  const flashHooksSrc = read('modules/flashcards/hooks/use-flashcards.ts')
  assert.doesNotMatch(flashHooksSrc, /useDueFlashcards/)
  assert.doesNotMatch(flashHooksSrc, /flashcardsService\.listDue/)
  assert.doesNotMatch(flashHooksSrc, /flashcardsKeys\.due/)
  const flashBarrel = read('modules/flashcards/index.ts')
  assert.doesNotMatch(flashBarrel, /useDueFlashcards/)
  console.log('ok — useDueFlashcards só via @/learning_engine (sem shim Flashcards)')

  // ── Ausência de imports proibidos (BP-06) ─────────────────────────────────
  const forbiddenCallers = [
    'modules/flashcards/screens/flashcards-screen.tsx',
    'modules/study/components/steps/flashcards-step.tsx',
    'modules/flashcards/hooks/use-flashcards.ts',
    'modules/dashboard/screens/dashboard-screen.tsx',
    'modules/dashboard/hooks/use-dashboard.ts',
  ]
  for (const file of forbiddenCallers) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /flashcardsService\.listDue|from\(['"]flashcard_progress['"]\)|\.from\(\s*['"]flashcard_progress['"]/,
      `${file} ainda contém bypass BP-06 (listDue / progress)`,
    )
  }

  const screenSrc = read('modules/flashcards/screens/flashcards-screen.tsx')
  const stepSrc = read('modules/study/components/steps/flashcards-step.tsx')
  assert.match(screenSrc, /useDueFlashcards/)
  assert.match(stepSrc, /useDueFlashcards/)
  assert.match(screenSrc, /from ['"]@\/learning_engine['"]/)
  assert.match(stepSrc, /from ['"]@\/learning_engine['"]/)

  // Dashboard / Review Context sincronizam via LE (tópicos); due via LE (cards)
  const dashHook = read('modules/dashboard/hooks/use-dashboard.ts')
  assert.match(dashHook, /useReviewContext/)
  assert.match(dashHook, /from ['"]@\/learning_engine['"]/)
  assert.doesNotMatch(dashHook, /flashcardsService/)
  assert.doesNotMatch(dashHook, /useDueFlashcards/)

  const queryKeysSrc = read('lib/react-query/query-keys.ts')
  assert.match(queryKeysSrc, /dueFlashcards:/)
  assert.doesNotMatch(queryKeysSrc, /flashcardsKeys\.due|due:\s*\(/)

  const invalidateSrc = read('lib/react-query/invalidate-learning-engine.ts')
  assert.match(invalidateSrc, /learningEngineKeys\.dueFlashcards/)
  assert.doesNotMatch(invalidateSrc, /flashcardsKeys\.due/)

  console.log('ok — BP-06 eliminado (sem imports proibidos nos callers)')
  console.log('ok — sync Dashboard (useReviewContext) + Flashcards (useDueFlashcards) via LE')
  console.log('ok — review-schedule (PR-S2-04)')
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
