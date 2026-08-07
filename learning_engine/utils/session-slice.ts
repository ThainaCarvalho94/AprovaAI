/**
 * LE-05 — Session Slice: ViewModel oficial do Mentor para a Sessão de Estudos.
 * Composição pura a partir do estado do Learning Engine (+ runtime/conteúdo opcionais).
 * Sem I/O, sem React Query, sem regras de algoritmo novas.
 */
import type { StudyProgressItem } from '@/types/subject'
import type {
  OfficialContentBundle,
  OfficialLearningObjective,
  OfficialMindMap,
  OfficialVideo,
} from '@/types/official-content'
import type {
  GuidedSessionMetrics,
  GuidedSessionNotes,
  GuidedStepRuntime,
  GuidedStudyStepId,
  StudySessionLifecycleStatus,
  StudySessionPhase,
  StudySessionStatus,
  StudyTimerSelection,
} from '@/types/study'
import type {
  DailyMission,
  EstimatedCompletion,
  LearningEngineSnapshot,
  PreparationIndex,
} from '@/learning_engine/types'
import {
  calculateEstimatedCompletion,
  calculateStudyMomentum,
  getWeakSubjects,
  pickNextStudy,
} from './decision'
import { calculatePreparationIndex as preparationFromSnapshot } from './preparation'
import { buildMissionCard, type MissionCard } from './mission-card'
import {
  buildCoachPreview,
  buildContinueStudyingFromSnapshot,
  type CoachPreview,
} from './dashboard-slice'
import {
  manualMatterOptionsFromSnapshot,
  type ManualMatterOption,
} from './manual-selection'
import type { SessionSummary } from './coach'

export type SessionTopicRef = {
  id: string
  name: string
} | null

export type SessionQuestionsSummary = {
  answered: number
  correct: number
  wrong: number
  accuracyPercent: number
}

export type SessionFlashcardsSummary = {
  reviewed: number
}

export type SessionCompletionProgress = {
  /** Progresso das etapas do Estudo Guiado (0–100). */
  stepPercent: number
  stepIndex: { current: number; total: number }
  stepsTotal: number
  stepsDone: number
  /** Estimativa de conclusão do edital (LE). */
  estimatedCompletion: EstimatedCompletion
}

export type SessionNavigationState = {
  phase: StudySessionPhase
  currentStepId: GuidedStudyStepId | null
  steps: GuidedStepRuntime[]
  canGoBack: boolean
  hideNavigator: boolean
  hasActiveContest: boolean
  userContestId: string
  contestName: string
  missingOfficialLink: boolean
  contentReady: boolean
  guidedHydrated: boolean
  isGuidedActive: boolean
}

/**
 * Slice oficial — tudo pronto para renderização
 * (Sessão Web / Mobile / Foco / Coach / IA / Offline).
 */
export type SessionSlice = {
  mission: DailyMission | null
  missionCard: MissionCard | null
  preparationIndex: PreparationIndex | null
  currentStep: GuidedStepRuntime | null
  currentTopic: SessionTopicRef
  currentSubtopic: SessionTopicRef
  studyProgress: StudyProgressItem[]
  /** Ciclo de vida persistido da study_session (quando houver). */
  sessionStatus: StudySessionLifecycleStatus | 'idle'
  timerStatus: StudySessionStatus
  elapsedTime: number
  remainingTime: number
  notes: GuidedSessionNotes
  currentNote: string
  checklist: Record<string, boolean>
  objectives: OfficialLearningObjective[]
  officialContent: OfficialContentBundle | null
  mindMap: OfficialMindMap[]
  videos: OfficialVideo[]
  questionsSummary: SessionQuestionsSummary
  flashcardsSummary: SessionFlashcardsSummary
  coachPreview: CoachPreview
  /** Resumo pós-sessão (Coach step); null até concluir. */
  sessionSummary: SessionSummary | null
  completionProgress: SessionCompletionProgress
  navigationState: SessionNavigationState
  /** Seleção ativa do cronômetro / missão. */
  selection: StudyTimerSelection | null
  /** Matérias para fase manual (derivado do snapshot). */
  manualMatterOptions: ManualMatterOption[]
  videosWatchedIds: string[]
  videosFavoritedIds: string[]
}

export type SessionSliceRuntimeInput = {
  phase?: StudySessionPhase
  selection?: StudyTimerSelection | null
  currentStepId?: GuidedStudyStepId | null
  steps?: GuidedStepRuntime[]
  canGoBack?: boolean
  timerStatus?: StudySessionStatus
  elapsedSeconds?: number
  remainingSeconds?: number
  notes?: GuidedSessionNotes
  currentNote?: string
  metrics?: GuidedSessionMetrics
  officialContent?: OfficialContentBundle | null
  missingOfficialLink?: boolean
  contentReady?: boolean
  guidedHydrated?: boolean
  isGuidedActive?: boolean
  sessionLifecycleStatus?: StudySessionLifecycleStatus | 'idle'
  sessionSummary?: SessionSummary | null
}

const emptyEstimatedCompletion = (): EstimatedCompletion => ({
  completionPercent: 0,
  remainingHours: 0,
  daysRemainingExam: null,
  remainingStudyDays: 0,
  estimatedCompletionDate: null,
  onTrackForExam: null,
  confidence: 'low',
})

function emptyQuestionsSummary(): SessionQuestionsSummary {
  return { answered: 0, correct: 0, wrong: 0, accuracyPercent: 0 }
}

function emptyFlashcardsSummary(): SessionFlashcardsSummary {
  return { reviewed: 0 }
}

function emptyCoachPreview(): CoachPreview {
  return {
    headline: 'Mentor Concursos',
    paragraphs: [
      'Selecione um concurso ativo para o mentor montar sua sessão de estudos.',
    ],
    nextMissionLabel: null,
    nextMissionMinutes: null,
    weakOpportunity: null,
  }
}

function emptyNavigation(
  overrides?: Partial<SessionNavigationState>,
): SessionNavigationState {
  return {
    phase: 'mission',
    currentStepId: null,
    steps: [],
    canGoBack: false,
    hideNavigator: false,
    hasActiveContest: false,
    userContestId: '',
    contestName: '',
    missingOfficialLink: false,
    contentReady: true,
    guidedHydrated: true,
    isGuidedActive: false,
    ...overrides,
  }
}

function topicRefFromSelection(
  selection: StudyTimerSelection | null,
): { topic: SessionTopicRef; subtopic: SessionTopicRef } {
  if (!selection) return { topic: null, subtopic: null }
  return {
    topic: selection.contestTopicId
      ? { id: selection.contestTopicId, name: selection.topicName ?? '' }
      : null,
    subtopic: selection.contestSubtopicId
      ? {
          id: selection.contestSubtopicId,
          name: selection.subtopicName ?? '',
        }
      : null,
  }
}

function questionsFromMetrics(
  metrics?: GuidedSessionMetrics,
): SessionQuestionsSummary {
  if (!metrics) return emptyQuestionsSummary()
  const answered = metrics.questionsAnswered
  return {
    answered,
    correct: metrics.questionsCorrect,
    wrong: metrics.questionsWrong,
    accuracyPercent:
      answered > 0
        ? Math.round((metrics.questionsCorrect / answered) * 100)
        : 0,
  }
}

function hideNavigatorForStep(stepId: GuidedStudyStepId | null): boolean {
  return (
    stepId === 'questions' ||
    stepId === 'flashcards' ||
    stepId === 'checklist' ||
    stepId === 'coach'
  )
}

export function buildEmptySessionSlice(input?: {
  userId?: string
  userName?: string
}): SessionSlice {
  void input
  return {
    mission: null,
    missionCard: null,
    preparationIndex: null,
    currentStep: null,
    currentTopic: null,
    currentSubtopic: null,
    studyProgress: [],
    sessionStatus: 'idle',
    timerStatus: 'idle',
    elapsedTime: 0,
    remainingTime: 0,
    notes: {},
    currentNote: '',
    checklist: {},
    objectives: [],
    officialContent: null,
    mindMap: [],
    videos: [],
    questionsSummary: emptyQuestionsSummary(),
    flashcardsSummary: emptyFlashcardsSummary(),
    coachPreview: emptyCoachPreview(),
    sessionSummary: null,
    completionProgress: {
      stepPercent: 0,
      stepIndex: { current: 1, total: 1 },
      stepsTotal: 0,
      stepsDone: 0,
      estimatedCompletion: emptyEstimatedCompletion(),
    },
    navigationState: emptyNavigation(),
    selection: null,
    manualMatterOptions: [],
    videosWatchedIds: [],
    videosFavoritedIds: [],
  }
}

/**
 * Monta a Session Slice a partir do estado já resolvido do Learning Engine
 * (mesmas saídas oficiais de updateLearningState).
 */
export function buildSessionSlice(input: {
  snapshot: LearningEngineSnapshot
  mission: DailyMission | null
  preparation?: PreparationIndex | null
  missionCard?: MissionCard | null
  runtime?: SessionSliceRuntimeInput
}): SessionSlice {
  const { snapshot, mission } = input
  const preparation =
    input.preparation === undefined
      ? preparationFromSnapshot(snapshot)
      : input.preparation

  const missionCard =
    input.missionCard !== undefined
      ? input.missionCard
      : mission != null
        ? buildMissionCard({ snapshot, mission })
        : null

  const nextStudy = pickNextStudy(snapshot)
  const weakSubjects = getWeakSubjects(snapshot, 5)
  const momentum = calculateStudyMomentum(snapshot)
  const estimatedCompletion = calculateEstimatedCompletion(snapshot)
  const studyProgress = buildContinueStudyingFromSnapshot(snapshot, 3)
  const coachPreview = buildCoachPreview({
    preparation,
    momentum,
    nextStudy,
    weak: weakSubjects,
    mission,
  })

  const base: SessionSlice = {
    mission,
    missionCard,
    preparationIndex: preparation,
    currentStep: null,
    currentTopic: mission
      ? mission.topicId
        ? { id: mission.topicId, name: mission.topicName }
        : null
      : null,
    currentSubtopic: mission
      ? mission.subtopicId
        ? { id: mission.subtopicId, name: mission.subtopicName ?? '' }
        : null
      : null,
    studyProgress,
    sessionStatus: 'idle',
    timerStatus: 'idle',
    elapsedTime: 0,
    remainingTime: 0,
    notes: {},
    currentNote: '',
    checklist: {},
    objectives: [],
    officialContent: null,
    mindMap: [],
    videos: [],
    questionsSummary: emptyQuestionsSummary(),
    flashcardsSummary: emptyFlashcardsSummary(),
    coachPreview,
    sessionSummary: null,
    completionProgress: {
      stepPercent: 0,
      stepIndex: { current: 1, total: 1 },
      stepsTotal: 0,
      stepsDone: 0,
      estimatedCompletion,
    },
    navigationState: emptyNavigation({
      hasActiveContest: Boolean(snapshot.contest.userContestId),
      userContestId: snapshot.contest.userContestId,
      contestName: snapshot.contest.contestName,
    }),
    selection: null,
    manualMatterOptions: manualMatterOptionsFromSnapshot(snapshot),
    videosWatchedIds: [],
    videosFavoritedIds: [],
  }

  if (!input.runtime) return base
  return applySessionRuntime(base, input.runtime)
}

/**
 * Aplica estado de runtime (timer, etapas, conteúdo oficial) sem recalcular o LE.
 */
export function applySessionRuntime(
  base: SessionSlice,
  runtime: SessionSliceRuntimeInput,
): SessionSlice {
  const selection = runtime.selection ?? base.selection
  const { topic, subtopic } = topicRefFromSelection(selection ?? null)
  const steps = runtime.steps ?? base.navigationState.steps
  const currentStepId =
    runtime.currentStepId !== undefined
      ? runtime.currentStepId
      : base.navigationState.currentStepId
  const currentStep = currentStepId
    ? (steps.find((s) => s.id === currentStepId) ?? null)
    : null
  const metrics = runtime.metrics
  const content =
    runtime.officialContent !== undefined
      ? runtime.officialContent
      : base.officialContent
  const stepsDone = steps.filter((s) => s.status === 'done').length
  const stepPercent =
    steps.length > 0 ? Math.round((stepsDone / steps.length) * 100) : 0
  const totalForIndex =
    steps.filter((s) => s.id !== 'coach').length || steps.length || 1
  const currentIdx = steps.findIndex((s) => s.status === 'current')
  const stepIndexCurrent =
    currentIdx >= 0
      ? Math.min(stepsDone + 1, totalForIndex)
      : Math.min(stepsDone, totalForIndex)

  return {
    ...base,
    selection: selection ?? null,
    currentStep,
    currentTopic: topic ?? base.currentTopic,
    currentSubtopic: subtopic ?? base.currentSubtopic,
    sessionStatus: runtime.sessionLifecycleStatus ?? base.sessionStatus,
    timerStatus: runtime.timerStatus ?? base.timerStatus,
    elapsedTime: runtime.elapsedSeconds ?? base.elapsedTime,
    remainingTime: runtime.remainingSeconds ?? base.remainingTime,
    notes: runtime.notes ?? base.notes,
    currentNote: runtime.currentNote ?? base.currentNote,
    checklist: metrics?.checklist ?? base.checklist,
    objectives: content?.objectives ?? base.objectives,
    officialContent: content,
    mindMap: content?.mindMaps ?? base.mindMap,
    videos: content?.videos ?? base.videos,
    questionsSummary: metrics
      ? questionsFromMetrics(metrics)
      : base.questionsSummary,
    flashcardsSummary: metrics
      ? { reviewed: metrics.flashcardsReviewed }
      : base.flashcardsSummary,
    sessionSummary:
      runtime.sessionSummary !== undefined
        ? runtime.sessionSummary
        : base.sessionSummary,
    completionProgress: {
      ...base.completionProgress,
      stepPercent:
        runtime.steps !== undefined
          ? stepPercent
          : base.completionProgress.stepPercent,
      stepIndex:
        runtime.steps !== undefined
          ? {
              current: Math.max(1, stepIndexCurrent),
              total: Math.max(1, totalForIndex),
            }
          : base.completionProgress.stepIndex,
      stepsTotal:
        runtime.steps !== undefined
          ? steps.length
          : base.completionProgress.stepsTotal,
      stepsDone:
        runtime.steps !== undefined
          ? stepsDone
          : base.completionProgress.stepsDone,
    },
    navigationState: {
      ...base.navigationState,
      phase: runtime.phase ?? base.navigationState.phase,
      currentStepId,
      steps,
      canGoBack: runtime.canGoBack ?? base.navigationState.canGoBack,
      hideNavigator: hideNavigatorForStep(currentStepId),
      missingOfficialLink:
        runtime.missingOfficialLink ?? base.navigationState.missingOfficialLink,
      contentReady: runtime.contentReady ?? base.navigationState.contentReady,
      guidedHydrated:
        runtime.guidedHydrated ?? base.navigationState.guidedHydrated,
      isGuidedActive:
        runtime.isGuidedActive ?? base.navigationState.isGuidedActive,
    },
    videosWatchedIds: metrics?.videosWatched ?? base.videosWatchedIds,
    videosFavoritedIds: metrics?.videosFavorited ?? base.videosFavoritedIds,
  }
}
