/**
 * LE-12 / PR-S2-06 — Internal Ports do Learning Engine.
 * Elimina BP-10 e BP-11: service/repo LE não importam produtos diretamente.
 * Executar: npm run test:internal-ports
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

const PRODUCT_IMPORT =
  /from ['"]@\/services\/(study|questions|flashcards|knowledge)\.service['"]|from ['"]@\/repositories\/(knowledge|intelligence)\.repository['"]/

function run() {
  const leServiceSrc = read(
    'learning_engine/services/learning-engine.service.ts',
  )
  const leRepoSrc = read(
    'learning_engine/repositories/learning-engine.repository.ts',
  )

  // ── BP-10: service não importa produtos ───────────────────────────────────
  assert.doesNotMatch(
    leServiceSrc,
    PRODUCT_IMPORT,
    'learning-engine.service não pode importar study/questions/flashcards/knowledge',
  )
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/study\.port['"]/,
  )
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/questions\.port['"]/,
  )
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/flashcards\.port['"]/,
  )
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/knowledge\.port['"]/,
  )
  assert.match(leServiceSrc, /studyPort\.(findActiveSession|startSession|finishContestSession)/)
  assert.match(leServiceSrc, /questionsPort\.submitAttempt/)
  assert.match(leServiceSrc, /flashcardsPort\.(listDue|review)/)
  assert.match(leServiceSrc, /knowledgePort\.(listSubtopics|getTopicTree)/)
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/statistics\.port['"]/,
  )
  assert.match(
    leServiceSrc,
    /statisticsPort\.(getPeriodAggregates|getWeekHours|getAccuracyBySubject)/,
  )
  console.log('ok — BP-10: learning-engine.service usa apenas ports internos')

  // ── BP-11: repository não importa intelligence/knowledge repos ────────────
  assert.doesNotMatch(
    leRepoSrc,
    PRODUCT_IMPORT,
    'learning-engine.repository não pode importar knowledge/intelligence repositories',
  )
  assert.match(
    leRepoSrc,
    /from ['"]@\/learning_engine\/internal\/intelligence\.port['"]/,
  )
  assert.match(
    leRepoSrc,
    /from ['"]@\/learning_engine\/internal\/knowledge\.port['"]/,
  )
  assert.match(leRepoSrc, /intelligencePort\.loadSnapshot/)
  assert.match(leRepoSrc, /knowledgePort\.listSubtopicsByTopicIds/)
  console.log('ok — BP-11: learning-engine.repository usa intelligencePort/knowledgePort')

  // ── Adapters internos conhecem as implementações ──────────────────────────
  const ports: Array<{ file: string; mustMatch: RegExp }> = [
    {
      file: 'learning_engine/internal/study.port.ts',
      mustMatch: /from ['"]@\/services\/study\.service['"]/,
    },
    {
      file: 'learning_engine/internal/questions.port.ts',
      mustMatch: /from ['"]@\/services\/questions\.service['"]/,
    },
    {
      file: 'learning_engine/internal/flashcards.port.ts',
      mustMatch: /from ['"]@\/services\/flashcards\.service['"]/,
    },
    {
      file: 'learning_engine/internal/knowledge.port.ts',
      mustMatch:
        /from ['"]@\/repositories\/knowledge\.repository['"]|from ['"]@\/services\/knowledge\.service['"]/,
    },
    {
      file: 'learning_engine/internal/intelligence.port.ts',
      mustMatch: /from ['"]@\/repositories\/intelligence\.repository['"]/,
    },
    {
      file: 'learning_engine/internal/guided-session.port.ts',
      mustMatch:
        /from ['"]@\/repositories\/guided-session\.repository['"]|from ['"]@\/services\/guided-session\.service['"]/,
    },
    {
      file: 'learning_engine/internal/statistics.port.ts',
      mustMatch: /from ['"]@\/lib\/supabase\/client['"]/,
    },
  ]

  for (const { file, mustMatch } of ports) {
    const src = read(file)
    assert.match(src, mustMatch, `${file} deve encapsular o adapter de produto`)
  }
  console.log('ok — adapters em learning_engine/internal conhecem implementações')

  // ── API pública inalterada (barrel) ───────────────────────────────────────
  const lePublic = read('learning_engine/index.ts')
  assert.match(lePublic, /learningEngineService/)
  assert.match(lePublic, /useMentorSlice/)
  assert.match(lePublic, /useSessionSlice/)
  assert.match(lePublic, /useActiveLearningSession/)
  assert.match(lePublic, /useDueFlashcards/)
  assert.doesNotMatch(
    lePublic,
    /export\s*\{[^}]*(studyPort|questionsPort|flashcardsPort|knowledgePort|intelligencePort)/,
  )
  assert.doesNotMatch(
    lePublic,
    /from ['"]\.\/internal|from ['"]@\/learning_engine\/internal/,
  )
  console.log('ok — ports não vazam na API pública @/learning_engine')

  // ── Session Lifecycle inalterado ──────────────────────────────────────────
  const resetSrc = read('platform/session/perform-session-reset.ts')
  assert.match(resetSrc, /guidedSessionRepository\.clear/)
  assert.doesNotMatch(resetSrc, /from ['"]@\/learning_engine\/internal/)
  console.log('ok — Session Lifecycle permanece fora dos ports internos')

  console.log('ok — internal-ports (PR-S2-06) — BP-10 e BP-11 eliminados')
}

run()
