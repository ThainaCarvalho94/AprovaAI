/**
 * LE-12 / PR-S2-07 — Port interno de métricas agregadas (Statistics Runtime).
 *
 * Único caminho do Learning Engine para SELECTs de período em
 * `user_daily_stats` / `question_attempts` usados pela tela Statistics.
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 *
 * Streak e meta diária NÃO são lidos aqui — vêm do snapshot / Mentor Slice
 * (mesma Source of Truth do Dashboard).
 */
import { createClient } from '@/lib/supabase/client'
import {
  daysAgoIsoDate,
  formatPercent,
  formatHoursLabel,
  secondsToHours,
  todayIsoDate,
} from '@/lib/format/dashboard'
import type {
  AccuracyStat,
  StatisticsPeriod,
  WeekDayStat,
} from '@/types'

type SubjectJoin = { name: string } | { name: string }[] | null

const WEEKDAY_LABELS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const

export type PeriodAggregates = {
  totalStudySeconds: number
  totalQuestions: number
  totalCorrect: number
  accuracyPercent: number | null
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function periodStartDay(period: StatisticsPeriod): string {
  if (period === 'week') return daysAgoIsoDate(6)
  if (period === 'month') return daysAgoIsoDate(29)
  return daysAgoIsoDate(364)
}

function dayLabelForIso(isoDay: string, timeZone = 'America/Sao_Paulo'): string {
  const date = new Date(`${isoDay}T12:00:00`)
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  })
    .format(date)
    .slice(0, 3)
    .toLowerCase()

  const map: Record<string, number> = {
    sun: 0,
    mon: 1,
    tue: 2,
    wed: 3,
    thu: 4,
    fri: 5,
    sat: 6,
  }

  return WEEKDAY_LABELS[map[weekday] ?? 0]
}

async function requireUserId(userId?: string): Promise<string> {
  if (userId) return userId

  const supabase = createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) throw error
  if (!user) throw new Error('Usuário não autenticado.')
  return user.id
}

export const statisticsPort = {
  async getPeriodAggregates(
    period: StatisticsPeriod = 'week',
    userId?: string,
    userContestId?: string | null,
  ): Promise<PeriodAggregates> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const start = periodStartDay(period)

    let statsQuery = supabase
      .from('user_daily_stats')
      .select('study_seconds, questions_answered, questions_correct')
      .eq('user_id', uid)
      .gte('day', start)

    if (userContestId) {
      statsQuery = statsQuery.eq('user_contest_id', userContestId)
    }

    const { data, error } = await statsQuery
    if (error) throw error

    const rows = data ?? []
    const totalStudySeconds = rows.reduce(
      (sum, row) => sum + (row.study_seconds ?? 0),
      0,
    )
    const totalQuestions = rows.reduce(
      (sum, row) => sum + (row.questions_answered ?? 0),
      0,
    )
    const totalCorrect = rows.reduce(
      (sum, row) => sum + (row.questions_correct ?? 0),
      0,
    )
    const accuracyPercent =
      totalQuestions > 0
        ? formatPercent((totalCorrect / totalQuestions) * 100)
        : null

    return {
      totalStudySeconds,
      totalQuestions,
      totalCorrect,
      accuracyPercent,
    }
  },

  async getWeekHours(
    userId?: string,
    userContestId?: string | null,
  ): Promise<WeekDayStat[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const start = daysAgoIsoDate(6)
    const today = todayIsoDate()

    let query = supabase
      .from('user_daily_stats')
      .select('day, study_seconds')
      .eq('user_id', uid)
      .gte('day', start)
      .lte('day', today)

    if (userContestId) {
      query = query.eq('user_contest_id', userContestId)
    }

    const { data, error } = await query
    if (error) throw error

    const byDay = new Map<string, number>()
    for (const row of data ?? []) {
      byDay.set(row.day as string, row.study_seconds ?? 0)
    }

    const days: WeekDayStat[] = []
    let maxSeconds = 0

    for (let offset = 6; offset >= 0; offset -= 1) {
      const iso = daysAgoIsoDate(offset)
      const seconds = byDay.get(iso) ?? 0
      maxSeconds = Math.max(maxSeconds, seconds)
      days.push({
        day: dayLabelForIso(iso),
        value: seconds,
        hoursLabel: formatHoursLabel(secondsToHours(seconds)),
      })
    }

    return days.map((item) => ({
      ...item,
      value:
        maxSeconds <= 0
          ? 0
          : formatPercent((item.value / maxSeconds) * 100) ||
            (item.value > 0 ? 8 : 0),
    }))
  },

  async getAccuracyBySubject(
    period: StatisticsPeriod = 'week',
    userId?: string,
    userContestId?: string | null,
  ): Promise<AccuracyStat[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const start = periodStartDay(period)
    const startIso = `${start}T00:00:00.000Z`

    const baseSelect = `
      is_correct,
      questions!inner (
        subjects!inner ( name )
      )
    `

    const result = userContestId
      ? await supabase
          .from('question_attempts')
          .select(
            `
            is_correct,
            practice_sessions!inner ( user_contest_id ),
            questions!inner (
              subjects!inner ( name )
            )
          `,
          )
          .eq('user_id', uid)
          .eq('practice_sessions.user_contest_id', userContestId)
          .gte('answered_at', startIso)
          .not('is_correct', 'is', null)
      : await supabase
          .from('question_attempts')
          .select(baseSelect)
          .eq('user_id', uid)
          .gte('answered_at', startIso)
          .not('is_correct', 'is', null)

    if (result.error) throw result.error

    const bySubject = new Map<string, { answered: number; correct: number }>()

    for (const row of result.data ?? []) {
      const question = unwrapOne(
        row.questions as
          | { subjects: SubjectJoin }
          | { subjects: SubjectJoin }[]
          | null,
      )
      const subject = unwrapOne(question?.subjects ?? null)
      const name = subject?.name
      if (!name) continue

      const current = bySubject.get(name) ?? { answered: 0, correct: 0 }
      current.answered += 1
      if (row.is_correct) current.correct += 1
      bySubject.set(name, current)
    }

    return [...bySubject.entries()]
      .map(([name, stats]) => ({
        name,
        answered: stats.answered,
        correct: stats.correct,
        value:
          stats.answered > 0
            ? formatPercent((stats.correct / stats.answered) * 100)
            : 0,
      }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
  },
}
