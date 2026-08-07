export type AnswerState = 'idle' | 'correct' | 'wrong' | 'missed'

export type QuestionDifficulty = 'easy' | 'medium' | 'hard'

export type QuestionKind = 'multiple_choice' | 'true_false' | 'discursive'

export type QuestionOption = {
  id: string
  letter: string
  text: string
  state: AnswerState
}

export type PracticeQuestion = {
  id: string
  subjectId: string
  subjectName: string
  topicId: string | null
  topicName: string | null
  examBoard: string | null
  year: number | null
  sourceLabel: string | null
  difficulty: QuestionDifficulty
  kind: QuestionKind
  stem: string
  options: QuestionOption[]
}

export type PracticeSession = {
  id: string
  subjectId: string | null
  topicId: string | null
  title: string | null
  totalQuestions: number
  correctCount: number
  wrongCount: number
  skippedCount: number
  startedAt: string
  finishedAt: string | null
}

export type StartPracticeSessionInput = {
  subjectId?: string | null
  topicId?: string | null
  title?: string | null
  limit?: number
  /** Preferir questões ainda não respondidas pelo usuário. */
  unansweredOnly?: boolean
}

export type PracticeQueue = {
  session: PracticeSession
  questions: PracticeQuestion[]
}

/** Contexto do concurso ativo — alimenta o Learning Engine. */
export type LearningContestProgressContext = {
  userContestId?: string | null
  contestTopicId?: string | null
  contestSubtopicId?: string | null
}

export type SubmitQuestionAttemptInput = {
  questionId: string
  selectedOptionId: string
  practiceSessionId?: string | null
  timeSpentSeconds?: number | null
} & LearningContestProgressContext

export type PracticeSessionSummary = {
  id: string
  correctCount: number
  wrongCount: number
  skippedCount: number
  totalQuestions: number
  finishedAt: string | null
}

export type SubmitQuestionAttemptResult = {
  attemptId: string
  questionId: string
  selectedOptionId: string
  correctOptionId: string | null
  isCorrect: boolean
  explanation: string | null
  answeredAt: string
  session: PracticeSessionSummary | null
}

export type QuestionFilters = {
  subjectId?: string | null
  topicId?: string | null
  limit?: number
  unansweredOnly?: boolean
}
