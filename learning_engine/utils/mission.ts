import {
  DEFAULT_FLASHCARDS_COUNT,
  DEFAULT_QUESTIONS_COUNT,
  MISSION_BASE_XP,
  MISSION_XP_PER_MINUTE,
} from '@/learning_engine/constants'
import type {
  DailyMission,
  DailyMissionStep,
  LearningEngineSnapshot,
  RecommendationStatus,
  RecommendedSession,
} from '@/learning_engine/types'
import { pickNextStudy, buildRecommendedSession } from './decision'
import { formatMinutesLabel, round0, todayIsoDate } from './math'

/**
 * Estados oficiais da Missão do Dia (ordem canônica de documentação).
 * Fluxo: pending → in_progress ⇄ paused → done | expired | cancelled
 */
export const DAILY_MISSION_STATUS_FLOW = [
  'pending',
  'in_progress',
  'paused',
  'done',
  'expired',
  'cancelled',
] as const satisfies readonly RecommendationStatus[]

/**
 * Máquina de estados oficial — única fonte de verdade das transições.
 * Mesmo status é idempotente (no-op permitido).
 */
const ALLOWED_MISSION_TRANSITIONS: Record<
  RecommendationStatus,
  readonly RecommendationStatus[]
> = {
  pending: ['in_progress', 'expired', 'cancelled'],
  in_progress: ['paused', 'done', 'expired', 'cancelled'],
  paused: ['in_progress', 'done', 'expired', 'cancelled'],
  done: [],
  expired: [],
  cancelled: [],
  skipped: [],
}

export function canTransitionDailyMissionStatus(
  from: RecommendationStatus,
  to: RecommendationStatus,
): boolean {
  if (from === to) return true
  return ALLOWED_MISSION_TRANSITIONS[from]?.includes(to) ?? false
}

export function assertDailyMissionStatusTransition(
  from: RecommendationStatus,
  to: RecommendationStatus,
): void {
  if (!canTransitionDailyMissionStatus(from, to)) {
    throw new Error(
      `Transição inválida da Missão do Dia: ${from} → ${to}. ` +
        `Fluxo oficial: pending → in_progress ⇄ paused → done | expired | cancelled.`,
    )
  }
}

/** Lista de destinos válidos a partir de um estado (exceto idempotência). */
export function getAllowedDailyMissionTransitions(
  from: RecommendationStatus,
): readonly RecommendationStatus[] {
  return ALLOWED_MISSION_TRANSITIONS[from] ?? []
}

/** Versão do payload congelado em study_recommendations_user.payload. */
export const FROZEN_DAILY_MISSION_PAYLOAD_VERSION = 1 as const

export type FrozenDailyMissionPayload = {
  version: typeof FROZEN_DAILY_MISSION_PAYLOAD_VERSION
  dailyMission: DailyMission
}

export type PersistedMissionRecommendation = {
  id: string
  status: string
  kind?: string
  matter_name: string | null
  topic_name: string | null
  subtopic_name: string | null
  recommended_minutes: number | null
  recommended_questions: number | null
  recommended_flashcards: number | null
  contest_subject_id: string | null
  contest_topic_id: string | null
  contest_subtopic_id: string | null
  priority_score?: number | null
  reason?: string | null
  recommendation_date?: string | null
  created_at?: string | null
  payload: Record<string, unknown> | null
}

function greetingFromHour(now = new Date()): string {
  const hour = now.getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

function firstName(fullName: string): string {
  const part = fullName.trim().split(/\s+/)[0]
  return part || 'Estudante'
}

function isDailyMissionShape(value: unknown): value is DailyMission {
  if (!value || typeof value !== 'object') return false
  const m = value as Record<string, unknown>
  return (
    typeof m.matterId === 'string' &&
    typeof m.topicId === 'string' &&
    typeof m.matterName === 'string' &&
    typeof m.topicName === 'string' &&
    Array.isArray(m.steps)
  )
}

export function buildFrozenMissionPayload(mission: DailyMission): FrozenDailyMissionPayload {
  return {
    version: FROZEN_DAILY_MISSION_PAYLOAD_VERSION,
    dailyMission: {
      ...mission,
      id: null,
    },
  }
}

function completionMessageFor(
  mission: Pick<DailyMission, 'xpReward' | 'streakDays' | 'masteryPercent'>,
  status: RecommendationStatus,
  existing?: string | null,
): string | null {
  if (status !== 'done') return null
  return (
    existing ??
    `Missão concluída · +${mission.xpReward} XP · Sequência: ${mission.streakDays} dias · Domínio: ${mission.masteryPercent}%`
  )
}

/**
 * Reconstrói a Missão do Dia exatamente a partir do registro persistido.
 * Não recalcula conteúdo (pickNextStudy / buildRecommendedSession).
 */
export function hydrateDailyMissionFromRecommendation(
  row: PersistedMissionRecommendation,
  snapshot?: LearningEngineSnapshot | null,
  now = new Date(),
): DailyMission {
  const status = (row.status as RecommendationStatus) || 'pending'
  const frozen = row.payload?.dailyMission

  if (isDailyMissionShape(frozen)) {
    return {
      ...frozen,
      id: row.id,
      status,
      completionMessage: completionMessageFor(
        frozen,
        status,
        frozen.completionMessage,
      ),
    }
  }

  // Legado: colunas + payload parcial (xpReward/steps), sem recalcular o alvo.
  const name = snapshot
    ? firstName(snapshot.userName)
    : 'Estudante'
  const steps = Array.isArray(row.payload?.steps)
    ? (row.payload!.steps as DailyMissionStep[])
    : []
  const xpReward =
    typeof row.payload?.xpReward === 'number'
      ? row.payload.xpReward
      : round0(
          MISSION_BASE_XP +
            (row.recommended_minutes ?? 0) * MISSION_XP_PER_MINUTE,
        )
  const studyMinutes = row.recommended_minutes ?? 0
  const questions = row.recommended_questions ?? DEFAULT_QUESTIONS_COUNT
  const flashcards = row.recommended_flashcards ?? DEFAULT_FLASHCARDS_COUNT
  const includeReview = steps.some((s) => s.kind === 'review')
  const masteryPercent =
    snapshot?.matters.find((m) => m.id === row.contest_subject_id)?.progressPercent ??
    0
  const streakDays = snapshot?.streakDays ?? 0

  const mission: DailyMission = {
    id: row.id,
    date: row.recommendation_date ?? todayIsoDate(now),
    greeting: `${greetingFromHour(now)}, ${name}.`,
    userName: name,
    contestName: snapshot?.contest.contestName ?? '',
    positionName: snapshot?.contest.positionName ?? '',
    matterName: row.matter_name ?? '',
    topicName: row.topic_name ?? '',
    subtopicName: row.subtopic_name,
    matterId: row.contest_subject_id ?? '',
    topicId: row.contest_topic_id ?? '',
    subtopicId: row.contest_subtopic_id,
    studyMinutes,
    questionsCount: questions,
    flashcardsCount: flashcards,
    includeReview,
    estimatedTotalMinutes: studyMinutes,
    dailyGoalMinutes: snapshot?.contest.dailyGoalMinutes ?? studyMinutes,
    steps,
    status,
    xpReward,
    streakDays,
    masteryPercent,
    completionMessage: null,
    generatedAt: row.created_at ?? now.toISOString(),
  }

  mission.completionMessage = completionMessageFor(mission, status)
  return mission
}

/**
 * Monta a Missão do Dia automaticamente a partir da sessão recomendada.
 * Usar apenas na primeira geração do dia — depois a fonte é o registro persistido.
 */
export function buildDailyMission(
  snapshot: LearningEngineSnapshot,
  session?: RecommendedSession | null,
  now = new Date(),
): DailyMission | null {
  const recommended = session ?? buildRecommendedSession(snapshot, now)
  const next = pickNextStudy(snapshot, now)
  if (!recommended || !next) return null

  const studyMinutes = recommended.recommendedMinutes
  const questions = recommended.recommendedQuestions || DEFAULT_QUESTIONS_COUNT
  const flashcards = recommended.recommendedFlashcards || DEFAULT_FLASHCARDS_COUNT
  const reviewMinutes = recommended.includeReview ? 10 : 0
  const questionsMinutes = Math.round(questions * 1.5)
  const flashcardsMinutes = Math.round(flashcards * 0.75)
  const estimatedTotalMinutes =
    studyMinutes + questionsMinutes + flashcardsMinutes + reviewMinutes

  const steps: DailyMissionStep[] = [
    {
      order: 1,
      kind: 'study',
      iconKey: 'study',
      title: 'Estudar',
      detail: [
        recommended.matterName,
        recommended.topicName,
        recommended.subtopicName,
        formatMinutesLabel(studyMinutes),
      ]
        .filter(Boolean)
        .join(' · '),
    },
    {
      order: 2,
      kind: 'questions',
      iconKey: 'questions',
      title: 'Resolver',
      detail: `${questions} questões`,
    },
    {
      order: 3,
      kind: 'flashcards',
      iconKey: 'flashcards',
      title: 'Revisar',
      detail: `${flashcards} flashcards`,
    },
  ]

  if (recommended.includeReview) {
    steps.push({
      order: 4,
      kind: 'review',
      iconKey: 'review',
      title: 'Revisão',
      detail: 'Revisão rápida pendente',
    })
  }

  const xpReward = round0(MISSION_BASE_XP + studyMinutes * MISSION_XP_PER_MINUTE)
  const status: RecommendationStatus = 'pending'
  const name = firstName(snapshot.userName)

  return {
    id: null,
    date: todayIsoDate(now),
    greeting: `${greetingFromHour(now)}, ${name}.`,
    userName: name,
    contestName: snapshot.contest.contestName,
    positionName: snapshot.contest.positionName,
    matterName: recommended.matterName,
    topicName: recommended.topicName,
    subtopicName: recommended.subtopicName,
    matterId: recommended.matterId,
    topicId: recommended.topicId,
    subtopicId: recommended.subtopicId,
    studyMinutes,
    questionsCount: questions,
    flashcardsCount: flashcards,
    includeReview: recommended.includeReview,
    estimatedTotalMinutes,
    dailyGoalMinutes: snapshot.contest.dailyGoalMinutes,
    steps,
    status,
    xpReward,
    streakDays: snapshot.streakDays,
    masteryPercent: next.masteryPercent,
    completionMessage: null,
    generatedAt: now.toISOString(),
  }
}
