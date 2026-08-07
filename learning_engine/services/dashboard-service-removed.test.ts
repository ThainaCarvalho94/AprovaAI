/**
 * LE-12 / PR-S2-05 — dashboard.service removido + sem dashboardKeys.
 * Executar: npm run test:dashboard-service-removed
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ── BP-05: arquivo e export inexistentes ──────────────────────────────────
  assert.equal(
    existsSync(join(root, 'services/dashboard.service.ts')),
    false,
    'services/dashboard.service.ts deveria ter sido removido',
  )

  const servicesIndex = read('services/index.ts')
  assert.doesNotMatch(servicesIndex, /dashboardService|dashboard\.service/)

  // ── BP-20: sem dashboardKeys ──────────────────────────────────────────────
  const queryKeys = read('lib/react-query/query-keys.ts')
  assert.doesNotMatch(queryKeys, /dashboardKeys/)

  const rqIndex = read('lib/react-query/index.ts')
  assert.doesNotMatch(rqIndex, /dashboardKeys/)

  const invalidateLe = read('lib/react-query/invalidate-learning-engine.ts')
  assert.doesNotMatch(invalidateLe, /\bdashboardKeys\b/)
  assert.doesNotMatch(invalidateLe, /\bdashboardProfile\b|\bdashboardAll\b/)
  assert.match(invalidateLe, /learningEngineKeys\.all/)
  // Import de query-keys não inclui chaves de dashboard
  const invalidateImportBlock = invalidateLe.slice(
    0,
    invalidateLe.indexOf('} from'),
  )
  assert.doesNotMatch(invalidateImportBlock, /dashboard/)

  const invalidateContest = read('lib/react-query/invalidate-contest.ts')
  assert.doesNotMatch(invalidateContest, /dashboardKeys/)

  // ── Callers sem extras legados ────────────────────────────────────────────
  const questionsHooks = read('modules/questions/hooks/use-questions.ts')
  assert.doesNotMatch(questionsHooks, /dashboardProfile|dashboardAll|dashboardService/)

  const leHooks = read('learning_engine/hooks/use-learning-engine.ts')
  assert.doesNotMatch(leHooks, /dashboardAll|dashboardProfile|dashboardService/)

  // ── Dashboard UI só via Learning Engine ───────────────────────────────────
  const dashHook = read('modules/dashboard/hooks/use-dashboard.ts')
  assert.match(dashHook, /from ['"]@\/learning_engine['"]/)
  assert.match(dashHook, /useMentorSlice|useReviewContext/)
  assert.doesNotMatch(dashHook, /dashboardService|dashboard\.service|dashboardKeys/)

  const dashScreen = read('modules/dashboard/screens/dashboard-screen.tsx')
  assert.doesNotMatch(dashScreen, /dashboardService|dashboard\.service|dashboardKeys/)

  // ── ESLint ainda bloqueia reintrodução ────────────────────────────────────
  const eslint = read('eslint.config.mjs')
  assert.match(eslint, /@\/services\/dashboard\.service/)
  assert.match(eslint, /dashboardService/)

  console.log('ok — BP-05: dashboard.service removido')
  console.log('ok — BP-20: dashboardKeys removidas da invalidação LE')
  console.log('ok — Dashboard UI só Mentor Slice / Review Context')
  console.log('ok — dashboard-service-removed (PR-S2-05)')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
