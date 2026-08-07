/**
 * LE-07 — Contratos de contexto para provedores de IA futuros
 * (OpenAI, Claude, Gemini, modelos locais, agentes).
 * Ainda NÃO há integração — apenas o formato que a IA consumirá.
 *
 * Fonte única: Mentor Slice (mesmas informações do Mentor).
 * A IA nunca calcula regras de negócio — só recebe este ViewModel.
 */

import type { NextReview } from '@/types/dashboard'
import type { ContestProgress } from '@/types/contest'
import type {
  OfficialContentBundle,
  OfficialLearningObjective,
} from '@/types/official-content'
import type {
  DailyMission,
  DailyPlan,
  DailyPlanItem,
  EstimatedCompletion,
  LearningMetricsRow,
  NextStudy,
  PreparationIndex,
  RecommendationStatus,
  ReviewSchedule,
  StrengthContent,
  StudyMomentum,
} from './learning-engine'
import type { CoachPreview } from '@/learning_engine/utils/dashboard-slice'
import type { MissionCard } from '@/learning_engine/utils/mission-card'
import type { SessionSummary } from '@/learning_engine/utils/coach'
import type {
  SessionFlashcardsSummary,
  SessionQuestionsSummary,
} from '@/learning_engine/utils/session-slice'

/** Concurso / cargo / edital — espelho do Mentor. */
export type AiContextContest = {
  hasActiveContest: boolean
  userContestId: string
  /** Nome do concurso / edital. */
  name: string
  organization: string
  /** Cargo. */
  positionName: string
  examDate: string | null
  daysRemaining: number | null
  missionStatus: RecommendationStatus | null
  dailyGoalMinutes: number
}

export type AiContextFocus = {
  matter: string | null
  topic: string | null
  subtopic: string | null
  learningObjectives: string[]
}

export type AiContextUserState = {
  preparationIndex: number
  masteryAverage: number
  accuracyPercent: number
  streakDays: number
  completionPercent: number
  momentum: StudyMomentum | null
}

export type AiContextToday = {
  mission: DailyMission | null
  dailyPlan: DailyPlan | null
  nextStudy: NextStudy | null
  recommendedSession: null
  reviews: ReviewSchedule | null
}

export type AiContextHistory = {
  recentSubjects: string[]
  weakSubjects: string[]
  strongSubjects: string[]
  /** Última sessão (resumo Coach), quando houver. */
  lastSession: SessionSummary | null
  /** Totais de questões (contest progress + sessão atual). */
  lastQuestions: SessionQuestionsSummary & {
    totalAnswered: number
    totalCorrect: number
  }
  /** Totais de flashcards. */
  lastFlashcards: SessionFlashcardsSummary & {
    totalReviewed: number
  }
}

/** Labels de apresentação para provedores — sem regra de domínio. */
export type AiContextPresentation = {
  userLevelLabel: string
  overallCompletionPercent: number
  activeMatterNames: string[]
}

/**
 * Contexto completo do usuário para consumo exclusivo pela IA.
 * Espelha a Mentor Slice — nenhuma consulta paralela.
 */
export type AiLearningContext = {
  contest: AiContextContest
  cargo: string
  edital: {
    contestName: string
    organization: string
    examDate: string | null
    daysRemaining: number | null
  }
  mission: DailyMission | null
  missionCard: MissionCard | null
  preparation: PreparationIndex | null
  coachSummary: CoachPreview
  nextStudy: NextStudy | null
  nextReviews: NextReview[]
  reviewSchedule: ReviewSchedule
  priorities: DailyPlanItem[]
  dailyPlan: DailyPlan
  studyStreak: number
  momentum: StudyMomentum
  weakSubjects: StrengthContent[]
  strongSubjects: StrengthContent[]
  contestProgress: ContestProgress
  learningMetrics: LearningMetricsRow | null
  completion: EstimatedCompletion
  /** Objetivos oficiais do foco atual (quando hidratados na sessão). */
  objectives: OfficialLearningObjective[]
  /** Conteúdo oficial relacionado (quando hidratado na sessão). */
  officialContentRelated: OfficialContentBundle | null
  focus: AiContextFocus
  userState: AiContextUserState
  today: AiContextToday
  history: AiContextHistory
  presentation: AiContextPresentation
  capabilitiesReadyFor: AiFutureCapability[]
}

export type AiFutureCapability =
  | 'explain_content'
  | 'answer_doubts'
  | 'generate_examples'
  | 'generate_summary'
  | 'generate_flashcards'
  | 'generate_mindmap'
  | 'generate_questions'
  | 'adapt_session_time'
  | 'reorganize_daily_mission'
  | 'personalize_study_plan'
  | 'reorganize_study_plan'
  | 'answer_with_full_context'

export const AI_CONTEXT_CAPABILITIES: Array<{
  capability: AiFutureCapability
  status: 'stub'
  label: string
  description: string
}> = [
  {
    capability: 'explain_content',
    status: 'stub',
    label: 'Explicar conteúdo',
    description: 'Explica o conteúdo estudado na sessão com contexto do aluno.',
  },
  {
    capability: 'answer_doubts',
    status: 'stub',
    label: 'Responder dúvidas',
    description: 'Tira dúvidas sobre matéria/assunto/subassunto da missão atual.',
  },
  {
    capability: 'generate_examples',
    status: 'stub',
    label: 'Gerar exemplos',
    description: 'Cria novos exemplos alinhados ao edital e ao domínio atual.',
  },
  {
    capability: 'generate_summary',
    status: 'stub',
    label: 'Gerar resumo',
    description: 'Resume o foco atual alinhado ao domínio e objetivos.',
  },
  {
    capability: 'generate_flashcards',
    status: 'stub',
    label: 'Criar flashcards',
    description: 'Gera flashcards priorizando lacunas e revisões vencidas.',
  },
  {
    capability: 'generate_mindmap',
    status: 'stub',
    label: 'Mapa mental',
    description: 'Monta mapa mental a partir da árvore oficial + progresso.',
  },
  {
    capability: 'generate_questions',
    status: 'stub',
    label: 'Criar questões',
    description: 'Elabora questões no nível e peso do edital ativo.',
  },
  {
    capability: 'adapt_session_time',
    status: 'stub',
    label: 'Adaptar tempo da sessão',
    description: 'Ajusta automaticamente o tempo recomendado conforme desempenho.',
  },
  {
    capability: 'reorganize_daily_mission',
    status: 'stub',
    label: 'Reorganizar Missão do Dia',
    description: 'Recalcula a missão com base no progresso e no tempo restante.',
  },
  {
    capability: 'personalize_study_plan',
    status: 'stub',
    label: 'Personalizar plano',
    description: 'Personaliza o plano de estudos com o contexto completo do mentor.',
  },
  {
    capability: 'reorganize_study_plan',
    status: 'stub',
    label: 'Reorganizar plano',
    description: 'Ajusta o plano diário usando missão, prioridade e tempo restante.',
  },
  {
    capability: 'answer_with_full_context',
    status: 'stub',
    label: 'Tirar dúvidas com contexto',
    description: 'Responde dúvidas com concurso, progresso e índice de preparação.',
  },
]

export const AI_CONTEXT_READY_CAPABILITIES: AiFutureCapability[] = [
  'explain_content',
  'generate_summary',
  'generate_flashcards',
  'generate_mindmap',
  'generate_questions',
  'reorganize_study_plan',
  'answer_with_full_context',
]
