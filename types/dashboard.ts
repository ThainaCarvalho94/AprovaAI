export type DashboardUser = {
  id: string
  name: string
  initials: string
  avatarUrl: string | null
  greeting: string
  streakDays: number
}

export type DailyGoal = {
  currentHours: number
  targetHours: number
  percent: number
  streakDays: number
}

export type QuickStats = {
  hoursStudied: string
  hoursHint: string
  questionsAnswered: string
  questionsHint: string
  totalStudySeconds: number
  totalQuestions: number
}

export type NextReview = {
  id: string
  subject: string
  when: string
  dueAt: string
}

export type DashboardData = {
  user: DashboardUser
  dailyGoal: DailyGoal
  quickStats: QuickStats
  nextReviews: NextReview[]
  continueStudying: import('./subject').StudyProgressItem[]
}
