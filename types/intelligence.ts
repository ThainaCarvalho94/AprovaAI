import type {
  ContestQuestionDifficulty,
  ExperienceLevel,
  StudyHoursOption,
} from '@/types/contest'
import type { SubjectDifficulty, TopicStudyStatus } from '@/types/subject'

/** Nível do usuário derivado do desempenho (não confundir com ExperienceLevel do onboarding). */
export type UserProficiencyLevel =
  | 'iniciante'
  | 'basico'
  | 'intermediario'
  | 'avancado'
  | 'especialista'

export type MasteryLevel =
  | 'nenhum'
  | 'inicial'
  | 'em_desenvolvimento'
  | 'consolidado'
  | 'dominado'

export type RecommendationKind =
  | 'prerequisite'
  | 'next'
  | 'reinforce'
  | 'deepen'
  | 'review'
  | 'related'

/** Alinhado ao enum study_task_kind do Postgres. */
export type StudyPlanTaskKind =
  | 'reading'
  | 'questions'
  | 'flashcards'
  | 'summary'
  | 'revision'
  | 'custom'

/** Alinhado ao enum study_task_status do Postgres. */
export type StudyPlanTaskStatus = 'pending' | 'done' | 'skipped'

export type LearningActionType =
  | 'study_topic'
  | 'review_topic'
  | 'practice_questions'
  | 'flashcards'
  | 'reinforce'

/** Snapshot mínimo usado pelos algoritmos (sem dependência de UI). */
export type MatterSnapshot = {
  id: string
  name: string
  weight: number
  priority: number
  difficulty: SubjectDifficulty
  isEnabled: boolean
  progressPercent: number
  estimatedQuestions: number | null
  topicsTotal: number
  topicsDone: number
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
}

export type TopicSnapshot = {
  id: string
  contestSubjectId: string
  matterName?: string
  name: string
  weight: number
  priority: number
  difficulty: SubjectDifficulty
  completionPercent: number
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
  flashcardsCount: number
  lastReview: string | null
  estimatedMinutes: number | null
  status: TopicStudyStatus
  /** IDs oficiais para cruzar com study_recommendations. */
  officialTopicId?: string | null
  officialSubtopicIds?: string[]
}

export type ContestStudyContext = {
  userContestId: string
  contestName: string
  positionName: string
  organization: string
  examDate: string | null
  daysRemaining: number | null
  dailyHours: StudyHoursOption
  daysPerWeek: number
  dailyGoalMinutes: number
  experienceLevel: ExperienceLevel | null
  questionDifficulty: ContestQuestionDifficulty
}

export type CompletionMetrics = {
  percent: number
  itemsTotal: number
  itemsDone: number
  weightedPercent: number
}

export type RemainingTimeEstimate = {
  /** Minutos ainda necessários no ritmo atual. */
  remainingMinutes: number
  /** Horas arredondadas (1 casa). */
  remainingHours: number
  /** Dias de estudo estimados com a meta diária. */
  remainingStudyDays: number
  /** Data estimada de conclusão (ISO date), se houver meta diária. */
  estimatedCompletionDate: string | null
  confidence: 'low' | 'medium' | 'high'
}

export type NextReviewEstimate = {
  topicId: string
  topicName: string
  contestSubjectId: string
  dueAt: string
  intervalDays: number
  reason: string
  urgency: 'overdue' | 'today' | 'soon' | 'later'
}

export type UserLevelAssessment = {
  level: UserProficiencyLevel
  levelLabel: string
  score: number
  overallCompletionPercent: number
  overallAccuracyPercent: number
  overallMasteryPercent: number
  factors: {
    completion: number
    accuracy: number
    consistency: number
    volume: number
  }
}

export type TopicMasteryAssessment = {
  topicId: string
  topicName: string
  masteryPercent: number
  masteryLevel: MasteryLevel
  masteryLabel: string
  completionPercent: number
  accuracyPercent: number
  reviewScore: number
  readyForAdvanced: boolean
}

export type MatterPriorityScore = {
  matterId: string
  matterName: string
  /** Score composto 0–100 (maior = estudar antes). */
  score: number
  weight: number
  configuredPriority: number
  effectivePriority: number
  progressPercent: number
  remainingWeight: number
  reasons: string[]
}

export type TopicWeightScore = {
  topicId: string
  topicName: string
  contestSubjectId: string
  weight: number
  /** Peso relativo no conjunto (0–1). */
  relativeWeight: number
  /** Contribuição pendente (peso × (1 − conclusão)). */
  pendingContribution: number
  priorityBoost: number
  score: number
}

export type EstimatedStudyTime = {
  topicId?: string
  matterId?: string
  estimatedMinutes: number
  basis: 'catalog' | 'progress' | 'heuristic'
  breakdown: {
    theoryMinutes: number
    practiceMinutes: number
    reviewMinutes: number
  }
}

export type LearningPathStep = {
  order: number
  action: LearningActionType
  topicId: string
  topicName: string
  contestSubjectId: string
  matterName: string | null
  estimatedMinutes: number
  score: number
  reason: string
}

export type LearningSequence = {
  userContestId: string
  generatedAt: string
  steps: LearningPathStep[]
  nextTopic: RecommendedTopic | null
}

export type RecommendedTopic = {
  topicId: string
  topicName: string
  contestSubjectId: string
  matterId: string
  matterName: string
  score: number
  estimatedMinutes: number
  reasons: string[]
  action: LearningActionType
}

export type StudyRecommendation = {
  id: string
  kind: RecommendationKind
  title: string | null
  reason: string | null
  priority: number
  fromSubtopicId: string | null
  fromLearningObjectiveId: string | null
  toSubtopicId: string | null
  toLearningObjectiveId: string | null
  toResourceId: string | null
}

export type PersonalizedRecommendation = {
  kind: RecommendationKind | LearningActionType
  title: string
  reason: string
  priority: number
  topicId: string | null
  matterId: string | null
  estimatedMinutes: number | null
  source: 'algorithm' | 'content_graph' | 'review_queue'
}

export type StudyPlanTask = {
  id: string
  studyPlanId: string | null
  title: string
  kind: StudyPlanTaskKind
  status: StudyPlanTaskStatus
  dueOn: string | null
  targetQuestions: number | null
  estimatedMinutes: number | null
  /** FK opcional ao catálogo global (study_tasks.subject_id). Preferir contestSubjectId / contestTopicId. */
  subjectId: string | null
  topicId: string | null
  /** IDs do modelo Contest (fonte de verdade para Matérias / LE). */
  contestSubjectId?: string | null
  contestTopicId?: string | null
  sortOrder: number
  completedAt: string | null
}

export type StudyPlan = {
  id: string
  userContestId: string | null
  title: string
  description: string | null
  startsOn: string | null
  endsOn: string | null
  isActive: boolean
  completionPercent: number
  remainingMinutes: number
  tasks: StudyPlanTask[]
}

export type GeneratedStudyPlanPreview = {
  title: string
  description: string
  startsOn: string
  endsOn: string | null
  dailyGoalMinutes: number
  tasks: Omit<StudyPlanTask, 'id' | 'studyPlanId' | 'completedAt'>[]
  matterPriorities: MatterPriorityScore[]
  learningSequence: LearningPathStep[]
}

export type IntelligenceOverview = {
  userContestId: string
  completion: CompletionMetrics
  remainingTime: RemainingTimeEstimate
  userLevel: UserLevelAssessment
  nextTopic: RecommendedTopic | null
  nextReviews: NextReviewEstimate[]
  matterPriorities: MatterPriorityScore[]
  recommendations: PersonalizedRecommendation[]
  generatedAt: string
}

/** Capacidades de IA — contratos prontos; implementação virá depois. */
export type AiCapability =
  | 'explain_topic'
  | 'summarize_topic'
  | 'generate_flashcards'
  | 'generate_mindmap'
  | 'generate_mock_exam'
  | 'generate_schedule'
  | 'answer_question'

export type AiCapabilityStatus = 'stub' | 'disabled' | 'ready'

export type AiCapabilityInfo = {
  capability: AiCapability
  status: AiCapabilityStatus
  label: string
  description: string
}
