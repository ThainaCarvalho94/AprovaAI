/**
 * LE-12 / PR-S2-08 — Final Cleanup & Architecture Hardening.
 * Executar: npx --yes tsx learning_engine/services/final-cleanup.test.ts
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function run() {
  // ── Shims / hooks mortos removidos ────────────────────────────────────────
  assert.equal(existsSync(join(root, 'modules/study/hooks/use-launch-study-session.ts')), false)
  assert.equal(existsSync(join(root, 'modules/study/hooks/use-study-session.ts')), false)
  assert.doesNotMatch(read('modules/study/index.ts'), /useActiveStudySession|useStudyTodayStats|useStudyTimer/)
  assert.doesNotMatch(read('modules/flashcards/hooks/use-flashcards.ts'), /useDueFlashcards/)
  assert.doesNotMatch(read('modules/flashcards/index.ts'), /useDueFlashcards/)
  console.log('ok — shims temporários removidos')

  // ── getTodayStats / StudyTodayStats ───────────────────────────────────────
  assert.doesNotMatch(read('services/study.service.ts'), /getTodayStats|StudyTodayStats/)
  assert.doesNotMatch(read('repositories/study.repository.ts'), /getTodayStats|StudyTodayStats/)
  assert.doesNotMatch(read('types/study.ts'), /StudyTodayStats/)
  console.log('ok — BP-07 (todayStats) eliminado')

  // ── intelligence morto (BP-21) ────────────────────────────────────────────
  const intel = read('repositories/intelligence.repository.ts')
  assert.doesNotMatch(intel, /listActiveStudyPlan|listContentGraphRecommendations/)
  assert.doesNotMatch(intel, /study_plans|study_tasks|study_recommendations/)
  assert.match(intel, /loadSnapshot/)
  console.log('ok — BP-21 (intelligence morto) eliminado')

  // ── Query keys oficiais apenas ────────────────────────────────────────────
  const keys = read('lib/react-query/query-keys.ts')
  assert.doesNotMatch(keys, /export const statisticsKeys/)
  assert.doesNotMatch(keys, /todayStats/)
  assert.doesNotMatch(keys, /flashcardsKeys[\s\S]*?\bdue:\s*\(/)
  assert.match(keys, /learningEngineKeys/)
  assert.match(keys, /dueFlashcards:/)
  assert.match(keys, /statisticsSummary:/)
  assert.match(keys, /activeSession:/)
  // studyKeys só mantém `all` (sem helpers legados)
  assert.match(keys, /export const studyKeys = \{\s*all:/)

  const invalidate = read('lib/react-query/invalidate-learning-engine.ts')
  assert.doesNotMatch(invalidate, /statisticsKeys|flashcardsKeys\.due|todayStats/)
  assert.match(invalidate, /learningEngineKeys\.all/)

  const invalidateContest = read('lib/react-query/invalidate-contest.ts')
  assert.doesNotMatch(invalidateContest, /statisticsKeys/)
  assert.match(invalidateContest, /learningEngineKeys\.all/)
  console.log('ok — query keys legadas removidas')

  // ── Barrels / AI ──────────────────────────────────────────────────────────
  assert.doesNotMatch(read('services/index.ts'), /guidedSessionService/)
  assert.doesNotMatch(read('services/ai.service.ts'), /async getAiContext/)
  assert.match(read('services/ai.service.ts'), /transporte LLM|resolveAiContest/)
  console.log('ok — BP-13 (ai.service transporte) + barrel hygiene')

  // ── ESLint grandfather só BP-16 / BP-17 ───────────────────────────────────
  const eslint = read('eslint.config.mjs')
  assert.match(eslint, /Grandfather restante: BP-16 \(Subjects\), BP-17 \(Auth\)/)
  assert.match(eslint, /Grandfather BP-16/)
  assert.match(eslint, /Grandfather BP-17/)
  assert.doesNotMatch(eslint, /Grandfather BP-0[1-9]|Grandfather BP-1[0-5]|Grandfather BP-2[01]/)
  console.log('ok — ESLint sem grandfather pedagógico extra')

  // ── Docs BP fechados ──────────────────────────────────────────────────────
  const arch = read('learning_engine/LEARNING_ENGINE_ARCHITECTURE.md')
  assert.match(arch, /BP-07/)
  assert.match(arch, /BP-08/)
  assert.match(arch, /BP-13/)
  assert.match(arch, /BP-15/)
  assert.match(arch, /BP-21/)
  assert.match(arch, /PR-S2-08/)
  assert.match(arch, /Internal Ports/)
  assert.match(read('implementation/sprint_2/ADR_S2_08_BOUNDED_EXCEPTIONS.md'), /BP-08/)
  console.log('ok — documentação sincronizada (BP-07/08/13/15/21)')

  // ── Sem TODO/FIXME LE-12 pendente em source ───────────────────────────────
  const leTodoTargets = [
    'learning_engine/index.ts',
    'learning_engine/LEARNING_ENGINE_ARCHITECTURE.md',
    'eslint.config.mjs',
    'lib/react-query/query-keys.ts',
    'lib/react-query/CACHE_OWNERSHIP.md',
  ]
  for (const file of leTodoTargets) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /TODO.*LE-12|FIXME.*LE-12|LE-12.*TODO|LE-12.*FIXME/i,
      `${file} ainda contém TODO/FIXME LE-12`,
    )
  }
  console.log('ok — sem TODO/FIXME LE-12 nos docs/source-alvo')

  console.log('ok — final-cleanup (PR-S2-08)')
}

run()
