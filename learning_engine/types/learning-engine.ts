/**
 * Tipos do Learning Engine — Mentor Inteligente.
 * Toda decisão é determinística (sem IA). Contratos de AI context em ai-context.ts.
 */

export type RecommendationKind =
  | 'daily_plan'
  | 'next_study'
  | 'daily_mission'
  | 'session'
  | 'review'
  | 'weak_focus'

/** Estados oficiais da Missão do Dia (máquina de estados LE-02). */
export type RecommendationStatus =
  | 'pending'
  | 'in_progress'
  | 'paused'
  | 'done'
  | 'expired'
  | 'cancelled'
  /** Legado — terminal; novas transições usam `cancelled`. */
  | 'skipped'

export type SessionSource = 'manual' | 'recommended' | 'mission' | 'review'

export type PreparationBand = 'critical' | 'developing' | 'solid' | 'strong'

export type ContentNodeRef = {
  matterId: string
  matterName: string
  topicId: string
  topicName: string
  subtopicId: string | null
  subtopicName: string | null
  matterWeight: number
  masteryPercent: number
  priorityScore: number
}

/** Item do plano diário, ordenado pela prioridade ideal. */
export type DailyPlanItem = {
  order: number
  matterId: string
  matterName: string
  topicId: string
  topicName: string
  subtopicId: string | null
  subtopicName: string | null
  recommendedMinutes: number
  priorityScore: number
  reason: string
  action: 'study' | 'review' | 'questions' | 'flashcards'
}

export type DailyPlan = {
  userContestId: string
  date: string
  totalRecommendedMinutes: number
  dailyGoalMinutes: number
  items: DailyPlanItem[]
  generatedAt: string
}

/** Próximo conteúdo exato a estudar agora. */
export type NextStudy = ContentNodeRef & {
  recommendedMinutes: number
  reason: string
  action: DailyPlanItem['action']
  breadcrumb: string[]
}

export type PriorityFactors = {
  weight: number
  progressGap: number
  daysSinceStudy: number
  examProximity: number
  userLevel: number
  performanceGap: number
}

export type PriorityResult = {
  score: number
  factors: PriorityFactors
  reasons: string[]
}

export type MasteryFactors = {
  hoursStudied: number
  questionsResolved: number
  accuracyPercent: number
  reviewsScore: number
  flashcardsScore: number
  frequencyScore: number
}

export type MasteryResult = {
  contentId: string
  contentName: string
  level: 'matter' | 'topic' | 'subtopic'
  masteryPercent: number
  factors: MasteryFactors
}

export type ReviewSchedule = {
  critical: ContentNodeRef[]
  today: ContentNodeRef[]
  upcoming: Array<ContentNodeRef & { dueAt: string; intervalDays: number }>
  /** Placeholder: algoritmo completo de SRS virá depois. */
  algorithmVersion: 'heuristic_v1'
  notes: string
}

export type RecommendedSession = {
  matterId: string
  matterName: string
  topicId: string
  topicName: string
  subtopicId: string | null
  subtopicName: string | null
  recommendedMinutes: number
  recommendedQuestions: number
  recommendedFlashcards: number
  includeReview: boolean
  priorityScore: number
  steps: Array<{
    order: number
    kind: 'study' | 'questions' | 'flashcards' | 'review'
    label: string
    value: string
  }>
  reason: string
}

export type EstimatedCompletion = {
  completionPercent: number
  remainingHours: number
  daysRemainingExam: number | null
  remainingStudyDays: number
  estimatedCompletionDate: string | null
  onTrackForExam: boolean | null
  confidence: 'low' | 'medium' | 'high'
}

export type StrengthContent = ContentNodeRef & {
  masteryPercent: number
}

export type StudyMomentum = {
  streakDays: number
  /** Dias com estudo nas últimas 7 semanas / 7 (0–100). */
  consistencyScore: number
  /** Minutos estudados vs meta nas últimas 7 dias (0–100). */
  productivityScore: number
  /** Sequência + meta cumprida (0–100). */
  disciplineScore: number
  /** Score composto 0–100. */
  momentumScore: number
  label: string
}

export type PreparationIndex = {
  index: number
  band: PreparationBand
  bandLabel: string
  colorToken: 'destructive' | 'chart-4' | 'primary' | 'chart-5'
  headline: string
  summary: string
  strongPoints: string[]
  attentionPoints: string[]
  recommendation: string
  factors: {
    editalCompletion: number
    masteryAverage: number
    regularity: number
    reviewCompletion: number
    accuracy: number
    missionCompletion: number
    timeRemaining: number
  }
  estimatedCompletionDate: string | null
  computedAt: string
}

export type DailyMissionStep = {
  order: number
  kind: 'study' | 'questions' | 'flashcards' | 'review'
  iconKey: 'study' | 'questions' | 'flashcards' | 'review'
  title: string
  detail: string
}

export type DailyMission = {
  id: string | null
  date: string
  greeting: string
  userName: string
  contestName: string
  positionName: string
  matterName: string
  topicName: string
  subtopicName: string | null
  matterId: string
  topicId: string
  subtopicId: string | null
  studyMinutes: number
  questionsCount: number
  flashcardsCount: number
  includeReview: boolean
  estimatedTotalMinutes: number
  dailyGoalMinutes: number
  steps: DailyMissionStep[]
  status: RecommendationStatus
  xpReward: number
  streakDays: number
  masteryPercent: number
  completionMessage: string | null
  generatedAt: string
}

export type LearningMetricsRow = {
  preparationIndex: number
  masteryAverage: number
  dailyGoalCompletion: number
  reviewCompletion: number
  estimatedCompletionDate: string | null
  completionPercent: number
  accuracyPercent: number
  regularityScore: number
  missionCompletion: number
  daysRemaining: number | null
  streakDays: number
  analysisSummary: string | null
  analysisHeadline: string | null
  strongSubjects: string[]
  weakSubjects: string[]
  recommendationText: string | null
}

/** Snapshot interno usado pelos algoritmos (desacoplado da UI). */
export type LearningEngineSnapshot = {
  userId: string
  userName: string
  streakDays: number
  contest: {
    userContestId: string
    contestName: string
    positionName: string
    organization: string
    examDate: string | null
    daysRemaining: number | null
    dailyGoalMinutes: number
    daysPerWeek: number
    experienceLevel: string | null
  }
  matters: Array<{
    id: string
    name: string
    weight: number
    priority: number
    isEnabled: boolean
    progressPercent: number
    hoursStudied: number
    questionsAnswered: number
    correctAnswers: number
    accuracyPercent: number
    lastStudiedAt: string | null
  }>
  topics: Array<{
    id: string
    contestSubjectId: string
    matterName: string
    name: string
    weight: number
    priority: number
    completionPercent: number
    hoursStudied: number
    questionsAnswered: number
    correctAnswers: number
    accuracyPercent: number
    flashcardsCount: number
    lastReview: string | null
    estimatedMinutes: number | null
    difficulty: string
  }>
  /** Subassuntos do tópico candidato (carregados sob demanda). */
  subtopicsByTopicId: Record<
    string,
    Array<{
      id: string
      name: string
      masteryPercent: number
      hoursStudied: number
      questionsAnswered: number
      correctAnswers: number
      accuracyPercent: number
      flashcardsReviewed: number
      lastStudiedAt: string | null
      estimatedMinutes: number | null
    }>
  >
  today: {
    date: string
    studySeconds: number
    questionsAnswered: number
    flashcardsReviewed: number
    dailyGoalMinutes: number
    missionStatus: RecommendationStatus | null
  }
  recentStudyDays: number
  /** Dias com estudo nos últimos 14 dias. */
  studiedDaysLast14: number
}
