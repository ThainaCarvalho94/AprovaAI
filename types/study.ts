export type StudyTask = {
  title: string
  done: boolean
}

export type StudySessionStatus = 'idle' | 'running' | 'paused'

/** Ciclo de vida persistido em study_sessions.status */
export type StudySessionLifecycleStatus = 'active' | 'completed' | 'abandoned'

export type StudySessionPhase =
  | 'mission'
  | 'manual'
  | 'guided'
  | 'focus'
  | 'reflection'
  | 'summary'

/** Etapas do Estudo Guiado (ordem canônica). */
export type GuidedStudyStepId =
  | 'intro'
  | 'objectives'
  | 'theory'
  | 'examples'
  | 'comparisons'
  | 'mistakes'
  | 'summary_content'
  | 'law'
  | 'jurisprudence'
  | 'mindmap'
  | 'videos'
  | 'questions'
  | 'flashcards'
  | 'checklist'
  | 'coach'

export type GuidedStepStatus = 'locked' | 'current' | 'done' | 'skipped'

export type GuidedStepDefinition = {
  id: GuidedStudyStepId
  label: string
  shortLabel: string
  achievementLabel: string
  achievementIcon: string
  optional: boolean
}

export type GuidedStepRuntime = GuidedStepDefinition & {
  status: GuidedStepStatus
  available: boolean
}

export type GuidedSessionNotes = Partial<Record<GuidedStudyStepId, string>>

export type GuidedSessionMetrics = {
  questionsCorrect: number
  questionsWrong: number
  questionsAnswered: number
  flashcardsReviewed: number
  videosWatched: string[]
  videosFavorited: string[]
  checklist: Record<string, boolean>
}

export type GuidedSessionDraft = {
  version: 1
  /** Dono canônico do draft — obrigatório; ausência implica descarte (fail closed). */
  userId: string
  sessionId: string
  userContestId: string
  selection: StudyTimerSelection
  currentStepId: GuidedStudyStepId
  completedStepIds: GuidedStudyStepId[]
  notes: GuidedSessionNotes
  metrics: GuidedSessionMetrics
  timer: {
    status: StudySessionStatus
    accumulatedMs: number
    pausedMs: number
    runningSince: number | null
    startedAt: string
  }
  updatedAt: string
}

export type StudySessionOrigin = 'mentor' | 'manual'

export type SessionSource = 'manual' | 'recommended' | 'mission' | 'review'

export type StudySessionRecord = {
  id: string
  userId: string
  subjectId: string | null
  topicId: string | null
  userContestId: string | null
  contestSubjectId: string | null
  contestTopicId: string | null
  contestSubtopicId: string | null
  recommendationId: string | null
  source: SessionSource | null
  title: string | null
  durationSeconds: number
  plannedDurationSeconds: number | null
  startedAt: string
  endedAt: string | null
  status: StudySessionLifecycleStatus
}

/** Resultado de Iniciar Missão: cria ou reabre sessão ativa + seleção resolvida. */
export type StartOrResumeStudySessionResult = {
  session: StudySessionRecord
  selection: StudyTimerSelection
  resumed: boolean
}

/**
 * Intenção de inaugurar/retomar sessão a partir de Matérias
 * (assunto + subassunto já selecionados).
 */
export type StudyLaunchIntent = {
  contestSubjectId: string
  contestTopicId: string
  contestSubtopicId: string
}

export type StartStudySessionInput = {
  userContestId: string
  contestSubjectId: string
  contestTopicId?: string | null
  contestSubtopicId?: string | null
  startedAt: string
  plannedMinutes?: number | null
  source?: SessionSource
  recommendationId?: string | null
  title?: string | null
  kind?: 'pomodoro' | 'reading' | 'questions' | 'flashcards' | 'mixed'
  targetQuestions?: number | null
  targetFlashcards?: number | null
}

export type StudySessionDifficulty =
  | 'very_easy'
  | 'easy'
  | 'normal'
  | 'hard'
  | 'very_hard'

export type StudyObjectiveResult = 'yes' | 'partial' | 'no'

export type StudySessionFeedback = {
  difficulty: StudySessionDifficulty
  objectiveResult: StudyObjectiveResult
  focusRating: number
  note?: string | null
  interruptionCount?: number
  /** Métricas da prática na sessão (Coach / Learning Engine). */
  questionsAnswered?: number
  questionsCorrect?: number
  flashcardsReviewed?: number
}

export type FinishContestStudySessionInput = {
  sessionId: string
  durationSeconds: number
  endedAt?: string | null
  feedback?: StudySessionFeedback | null
  notes?: string | null
}

export type StudyTimerSelection = {
  sessionId: string | null
  userContestId: string
  contestSubjectId: string
  contestTopicId: string | null
  contestSubtopicId: string | null
  matterName: string
  topicName: string | null
  subtopicName: string | null
  title: string | null
  objective: string
  plannedMinutes: number
  source: SessionSource
  recommendationId: string | null
  masteryPercent: number
  matterWeight: number
}
