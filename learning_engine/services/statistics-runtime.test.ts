/**
 * LE-12 / PR-S2-07 — Statistics Runtime sob o Learning Engine (elimina BP-09).
 * Executar: npm run test:statistics-runtime
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { QueryClient } from '@tanstack/react-query'
import { learningEngineKeys } from '@/lib/react-query/query-keys'
import type { StatisticsSummary, WeekDayStat } from '@/types'
import { learningEngineService } from './learning-engine.service'
import { statisticsPort } from '@/learning_engine/internal/statistics.port'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ── BP-09: statistics.service removido ────────────────────────────────────
  assert.equal(
    existsSync(join(root, 'services/statistics.service.ts')),
    false,
    'services/statistics.service.ts deveria ter sido removido',
  )

  const servicesIndex = read('services/index.ts')
  assert.doesNotMatch(servicesIndex, /statisticsService|statistics\.service/)

  // ── API pública + fachada no service ──────────────────────────────────────
  const lePublic = read('learning_engine/index.ts')
  assert.match(lePublic, /useStatisticsSummary/)
  assert.match(lePublic, /useWeekHours/)
  assert.match(lePublic, /useAccuracyBySubject/)
  assert.match(lePublic, /PR-S2-07|statistics\.service \(removido/)

  const leServiceSrc = read('learning_engine/services/learning-engine.service.ts')
  assert.match(leServiceSrc, /async getStatisticsSummary/)
  assert.match(leServiceSrc, /async getStatisticsWeekHours/)
  assert.match(leServiceSrc, /async getStatisticsAccuracyBySubject/)
  assert.match(leServiceSrc, /statisticsPort\.(getPeriodAggregates|getWeekHours|getAccuracyBySubject)/)
  assert.doesNotMatch(
    leServiceSrc,
    /from ['"]@\/services\/statistics\.service['"]/,
  )
  assert.match(
    leServiceSrc,
    /from ['"]@\/learning_engine\/internal\/statistics\.port['"]/,
  )

  const portSrc = read('learning_engine/internal/statistics.port.ts')
  assert.match(portSrc, /user_daily_stats/)
  assert.match(portSrc, /question_attempts/)
  assert.doesNotMatch(portSrc, /streak_current|user_goals|study_goals/)
  console.log('ok — Statistics API pública + statisticsPort (sem streak/goals no port)')

  // ── getStatisticsSummary compõe port + snapshot (SoT) ─────────────────────
  const originalAggregates = statisticsPort.getPeriodAggregates
  const originalSnapshot = learningEngineService.getSnapshot

  statisticsPort.getPeriodAggregates = async (period, userId, contestId) => {
    assert.equal(period, 'week')
    assert.equal(userId, 'user-1')
    assert.equal(contestId, 'uc-1')
    return {
      totalStudySeconds: 7200,
      totalQuestions: 10,
      totalCorrect: 8,
      accuracyPercent: 80,
    }
  }
  learningEngineService.getSnapshot = async () =>
    ({
      streakDays: 5,
      today: { dailyGoalMinutes: 120 },
      contest: { dailyGoalMinutes: 120 },
    }) as Awaited<ReturnType<typeof learningEngineService.getSnapshot>>

  const summary = await learningEngineService.getStatisticsSummary(
    'week',
    'uc-1',
    'user-1',
  )
  assert.equal(summary.totalQuestions, 10)
  assert.equal(summary.totalCorrect, 8)
  assert.equal(summary.accuracyPercent, 80)
  assert.equal(summary.streakDays, 5)
  assert.match(summary.streak, /5/)
  assert.match(summary.dailyGoalLabel, /Meta/)
  console.log('ok — getStatisticsSummary usa aggregates + snapshot (SoT)')

  statisticsPort.getPeriodAggregates = originalAggregates
  learningEngineService.getSnapshot = originalSnapshot

  // ── getStatisticsWeekHours delega ao port ─────────────────────────────────
  const originalWeek = statisticsPort.getWeekHours
  const weekSample: WeekDayStat[] = [
    { day: 'S', value: 50, hoursLabel: '1h' },
  ]
  let weekCalls = 0
  statisticsPort.getWeekHours = async (userId, contestId) => {
    weekCalls += 1
    assert.equal(userId, 'user-1')
    assert.equal(contestId, 'uc-1')
    return weekSample
  }
  const week = await learningEngineService.getStatisticsWeekHours('uc-1', 'user-1')
  assert.equal(week.length, 1)
  assert.equal(weekCalls, 1)
  statisticsPort.getWeekHours = originalWeek
  console.log('ok — getStatisticsWeekHours delega a statisticsPort')

  // ── Ownership RQ: learningEngineKeys.statistics* ──────────────────────────
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  statisticsPort.getPeriodAggregates = async () => ({
    totalStudySeconds: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    accuracyPercent: null,
  })
  learningEngineService.getSnapshot = async () =>
    ({
      streakDays: 1,
      today: { dailyGoalMinutes: 60 },
      contest: { dailyGoalMinutes: 60 },
    }) as Awaited<ReturnType<typeof learningEngineService.getSnapshot>>

  await qc.prefetchQuery({
    queryKey: learningEngineKeys.statisticsSummary('user-1', 'week', 'uc-1'),
    queryFn: () =>
      learningEngineService.getStatisticsSummary('week', 'uc-1', 'user-1'),
  })
  const cached = qc.getQueryData<StatisticsSummary>(
    learningEngineKeys.statisticsSummary('user-1', 'week', 'uc-1'),
  )
  assert.equal(cached?.streakDays, 1)
  console.log('ok — learningEngineKeys.statisticsSummary ownership')

  statisticsPort.getPeriodAggregates = originalAggregates
  learningEngineService.getSnapshot = originalSnapshot

  // ── Hooks LE + façade Statistics ──────────────────────────────────────────
  const leHookSrc = read('learning_engine/hooks/use-learning-engine.ts')
  assert.match(leHookSrc, /export function useStatisticsSummary/)
  assert.match(leHookSrc, /export function useWeekHours/)
  assert.match(leHookSrc, /export function useAccuracyBySubject/)
  assert.match(leHookSrc, /learningEngineKeys\.statisticsSummary/)
  assert.match(leHookSrc, /learningEngineService\.getStatisticsSummary/)
  assert.doesNotMatch(leHookSrc, /statisticsService/)

  const statsHooksSrc = read('modules/statistics/hooks/use-statistics.ts')
  assert.match(
    statsHooksSrc,
    /export \{[\s\S]*useStatisticsSummary[\s\S]*\} from ['"]@\/learning_engine['"]/,
  )
  assert.doesNotMatch(statsHooksSrc, /statisticsService|statistics\.service/)
  assert.doesNotMatch(statsHooksSrc, /user_daily_stats|createClient/)
  console.log('ok — Statistics module façade de @/learning_engine')

  // ── Ausência de imports proibidos (BP-09) ─────────────────────────────────
  const forbiddenCallers = [
    'modules/statistics/hooks/use-statistics.ts',
    'modules/statistics/screens/statistics-screen.tsx',
    'modules/dashboard/hooks/use-dashboard.ts',
    'modules/dashboard/screens/dashboard-screen.tsx',
  ]
  for (const file of forbiddenCallers) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /statisticsService|from ['"]@\/services\/statistics\.service['"]|\.from\(\s*['"]user_daily_stats['"]/,
      `${file} ainda contém bypass BP-09`,
    )
  }

  const dashHook = read('modules/dashboard/hooks/use-dashboard.ts')
  assert.match(dashHook, /useMentorSlice|useReviewContext/)
  assert.match(dashHook, /from ['"]@\/learning_engine['"]/)

  // ── ESLint bloqueia reintrodução ──────────────────────────────────────────
  const eslint = read('eslint.config.mjs')
  assert.match(eslint, /@\/services\/statistics\.service/)
  assert.match(eslint, /statisticsService/)
  assert.match(eslint, /PR-S2-07|BP-09/)

  // ── Query keys + invalidação (PR-S2-08: sem statisticsKeys legado) ───────
  const queryKeysSrc = read('lib/react-query/query-keys.ts')
  assert.match(queryKeysSrc, /statisticsSummary:/)
  assert.match(queryKeysSrc, /statisticsWeekHours:/)
  assert.match(queryKeysSrc, /statisticsAccuracyBySubject:/)
  assert.doesNotMatch(queryKeysSrc, /export const statisticsKeys/)

  const invalidateSrc = read('lib/react-query/invalidate-learning-engine.ts')
  assert.match(invalidateSrc, /learningEngineKeys\.all/)
  assert.doesNotMatch(invalidateSrc, /statisticsKeys/)

  const invalidateContest = read('lib/react-query/invalidate-contest.ts')
  assert.match(invalidateContest, /learningEngineKeys\.all/)
  assert.doesNotMatch(invalidateContest, /statisticsKeys/)

  console.log('ok — BP-09 eliminado (sem imports proibidos)')
  console.log('ok — Dashboard (Mentor) + Statistics (LE APIs) compartilham SoT')
  console.log('ok — statistics-runtime (PR-S2-07)')
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
