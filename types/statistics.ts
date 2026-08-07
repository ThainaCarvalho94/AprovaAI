export type StatisticsPeriod = 'week' | 'month' | 'year'

export type WeekDayStat = {
  day: string
  value: number
  hoursLabel: string
}

export type AccuracyStat = {
  name: string
  value: number
  answered: number
  correct: number
}

export type StatisticsSummary = {
  totalTime: string
  accuracyRate: string
  questions: string
  streak: string
  dailyGoalLabel: string
  totalStudySeconds: number
  totalQuestions: number
  totalCorrect: number
  accuracyPercent: number | null
  streakDays: number
}
