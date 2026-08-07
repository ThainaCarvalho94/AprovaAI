import type {
  DailyMission,
  LearningEngineSnapshot,
  PriorityResult,
} from '@/learning_engine/types'
import { calculatePriority } from './priority'
import { daysBetween, round0 } from './math'
import { userLevelScore } from './decision'

export type MissionCard = {
  greeting: string
  userName: string
  contestName: string
  positionName: string
  matterId: string
  matterName: string
  topicId: string
  topicName: string
  subtopicId: string | null
  subtopicName: string | null
  objective: string
  recommendedMinutes: number
  matterWeight: number
  weightStars: number
  masteryPercent: number
  lastReviewLabel: string
  lastReviewDaysAgo: number | null
  accuracyPercent: number
  reasons: string[]
  recommendationId: string | null
  missionStatus: DailyMission['status'] | null
  priorityScore: number
  questionsCount: number
  flashcardsCount: number
  xpReward: number
  source: 'mission' | 'recommended'
}

function weightToStars(weight: number): number {
  return Math.max(1, Math.min(5, Math.round(weight)))
}

function lastReviewLabel(daysAgo: number | null): string {
  if (daysAgo == null) return 'ainda não revisado'
  if (daysAgo === 0) return 'hoje'
  if (daysAgo === 1) return 'há 1 dia'
  return `há ${daysAgo} dias`
}

function buildObjective(mission: DailyMission): string {
  const focus = mission.subtopicName ?? mission.topicName
  if (mission.includeReview) {
    return `Revisar ${focus} e consolidar o que já foi estudado.`
  }
  return `Aprender ${focus} com foco no edital do concurso.`
}

function buildReasons(input: {
  priority: PriorityResult
  matterWeight: number
  accuracyPercent: number
  questionsAnswered: number
  masteryPercent: number
  daysSince: number | null
}): string[] {
  const reasons: string[] = []

  if (input.matterWeight >= 4) {
    reasons.push('Este assunto possui peso alto no edital.')
  } else if (input.priority.reasons.includes('Alto peso no edital')) {
    reasons.push('Este assunto possui peso relevante no edital.')
  }

  if (input.questionsAnswered >= 5) {
    reasons.push(`Você acertou apenas ${round0(input.accuracyPercent)}% das questões.`)
  } else if (input.questionsAnswered === 0) {
    reasons.push('Você ainda não praticou questões deste conteúdo.')
  }

  if (input.daysSince != null && input.daysSince >= 3) {
    reasons.push(
      input.daysSince === 1
        ? 'Está há 1 dia sem revisar.'
        : `Está há ${input.daysSince} dias sem revisar.`,
    )
  } else if (input.daysSince == null) {
    reasons.push('Este conteúdo ainda não foi estudado.')
  }

  reasons.push(`Seu domínio atual é ${round0(input.masteryPercent)}%.`)
  reasons.push('Estudar hoje aumenta seu Índice de Preparação.')

  return reasons.slice(0, 6)
}

/**
 * Cartão da Missão do Dia — conteúdo idêntico à missão persistida (fonte oficial).
 * Métricas contextuais (última revisão, acurácia) vêm do snapshot do mesmo alvo.
 */
export function buildMissionCard(input: {
  snapshot: LearningEngineSnapshot
  mission: DailyMission
}): MissionCard {
  const { snapshot, mission } = input
  const matter = snapshot.matters.find((m) => m.id === mission.matterId)
  const topic = snapshot.topics.find((t) => t.id === mission.topicId)
  const sub =
    mission.subtopicId != null
      ? (snapshot.subtopicsByTopicId[mission.topicId] ?? []).find(
          (s) => s.id === mission.subtopicId,
        )
      : null

  const lastAt =
    sub?.lastStudiedAt ?? topic?.lastReview ?? matter?.lastStudiedAt ?? null
  const daysSinceRaw = daysBetween(lastAt)
  const daysSince =
    daysSinceRaw == null ? null : Math.max(0, Math.floor(daysSinceRaw))
  const accuracy =
    sub?.accuracyPercent ?? topic?.accuracyPercent ?? matter?.accuracyPercent ?? 0
  const questions =
    sub?.questionsAnswered ?? topic?.questionsAnswered ?? matter?.questionsAnswered ?? 0
  const matterWeight = matter?.weight ?? 1
  const masteryPercent = round0(
    sub?.masteryPercent ?? topic?.completionPercent ?? mission.masteryPercent,
  )

  const priority = calculatePriority({
    matterWeight,
    progressPercent: topic?.completionPercent ?? 0,
    lastStudiedAt: lastAt,
    daysRemainingExam: snapshot.contest.daysRemaining,
    userLevelScore: userLevelScore(snapshot),
    accuracyPercent: accuracy,
    questionsAnswered: questions,
  })

  return {
    greeting: mission.greeting,
    userName: mission.userName,
    contestName: mission.contestName,
    positionName: mission.positionName,
    matterId: mission.matterId,
    matterName: mission.matterName,
    topicId: mission.topicId,
    topicName: mission.topicName,
    subtopicId: mission.subtopicId,
    subtopicName: mission.subtopicName,
    objective: buildObjective(mission),
    recommendedMinutes: mission.studyMinutes,
    matterWeight,
    weightStars: weightToStars(matterWeight),
    masteryPercent,
    lastReviewLabel: lastReviewLabel(daysSince),
    lastReviewDaysAgo: daysSince,
    accuracyPercent: round0(accuracy),
    reasons: buildReasons({
      priority,
      matterWeight,
      accuracyPercent: accuracy,
      questionsAnswered: questions,
      masteryPercent,
      daysSince,
    }),
    recommendationId: mission.id,
    missionStatus: mission.status,
    priorityScore: priority.score,
    questionsCount: mission.questionsCount,
    flashcardsCount: mission.flashcardsCount,
    xpReward: mission.xpReward,
    source: 'mission',
  }
}
