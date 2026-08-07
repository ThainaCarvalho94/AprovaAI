import { requireUserId } from '@/lib/supabase/require-user'
import { contestsRepository } from '@/repositories/contests.repository'
import { subjectsRepository } from '@/repositories/subjects.repository'
import type { ExperienceLevel, UserContest } from '@/types/contest'
import type {
  ContestStudyContext,
  MatterSnapshot,
  TopicSnapshot,
} from '@/types/intelligence'
import type { ContestMatter, ContestTopic } from '@/types/subject'

function mapMatterSnapshot(matter: ContestMatter): MatterSnapshot {
  return {
    id: matter.id,
    name: matter.name,
    weight: matter.weight,
    priority: matter.priority,
    difficulty: matter.difficulty,
    isEnabled: matter.isEnabled,
    progressPercent: matter.progressPercent,
    estimatedQuestions: matter.estimatedQuestions,
    topicsTotal: matter.topicsTotal,
    topicsDone: matter.topicsDone,
    hoursStudied: matter.hoursStudied,
    questionsAnswered: matter.questionsAnswered,
    correctAnswers: matter.correctAnswers,
    accuracyPercent: matter.accuracyPercent,
  }
}

function mapTopicSnapshot(
  topic: ContestTopic,
  matterName?: string,
  extras?: { officialTopicId?: string | null; estimatedMinutes?: number | null },
): TopicSnapshot {
  return {
    id: topic.id,
    contestSubjectId: topic.contestSubjectId,
    matterName,
    name: topic.name,
    weight: topic.weight,
    priority: topic.priority,
    difficulty: topic.difficulty,
    completionPercent: topic.completionPercent,
    hoursStudied: topic.hoursStudied,
    questionsAnswered: topic.questionsAnswered,
    correctAnswers: topic.correctAnswers,
    accuracyPercent: topic.accuracyPercent,
    flashcardsCount: topic.flashcardsCount,
    lastReview: topic.lastReview,
    estimatedMinutes: extras?.estimatedMinutes ?? null,
    status: topic.status,
    officialTopicId: extras?.officialTopicId ?? null,
  }
}

function mapContestContext(
  contest: UserContest,
  experienceLevel: ExperienceLevel | null,
): ContestStudyContext {
  return {
    userContestId: contest.id,
    contestName: contest.name,
    positionName: contest.positionName,
    organization: contest.organization,
    examDate: contest.examDate,
    daysRemaining: contest.daysRemaining,
    dailyHours: contest.dailyHours,
    daysPerWeek: contest.daysPerWeek,
    dailyGoalMinutes: contest.dailyGoalMinutes,
    experienceLevel,
    questionDifficulty: contest.questionDifficulty,
  }
}

export type IntelligenceSnapshot = {
  userId: string
  contest: ContestStudyContext
  matters: MatterSnapshot[]
  topics: TopicSnapshot[]
}

/**
 * Adapter de snapshot pedagógico para o Learning Engine (via intelligencePort).
 * Learning Path / content-graph recommendations: somente via API LE quando existirem.
 */
export const intelligenceRepository = {
  async resolveUserContestId(
    userContestId?: string | null,
    userId?: string,
  ): Promise<{ userId: string; userContestId: string }> {
    const uid = await requireUserId(userId)
    if (userContestId) return { userId: uid, userContestId }

    const active = await contestsRepository.getActiveUserContest(uid)
    if (!active) throw new Error('Nenhum concurso ativo encontrado.')
    return { userId: uid, userContestId: active.id }
  },

  async loadContestContext(
    userContestId: string,
    userId?: string,
  ): Promise<ContestStudyContext> {
    const uid = await requireUserId(userId)
    const contest = await contestsRepository.getUserContest(userContestId)
    if (!contest || contest.userId !== uid) {
      throw new Error('Concurso não encontrado.')
    }
    const prefs = await contestsRepository.getPreferences(uid)
    return mapContestContext(contest, prefs?.experienceLevel ?? null)
  },

  async loadMattersAndTopics(
    userContestId: string,
    userId?: string,
  ): Promise<{ matters: MatterSnapshot[]; topics: TopicSnapshot[] }> {
    const matters = await subjectsRepository.listMatters(userContestId, userId)

    return {
      matters: matters.map(mapMatterSnapshot),
      topics: matters.flatMap((matter) =>
        matter.topics.map((topic) => mapTopicSnapshot(topic, matter.name)),
      ),
    }
  },

  async loadSnapshot(
    userContestId?: string | null,
    userId?: string,
  ): Promise<IntelligenceSnapshot> {
    const resolved = await this.resolveUserContestId(userContestId, userId)
    const [contest, { matters, topics }] = await Promise.all([
      this.loadContestContext(resolved.userContestId, resolved.userId),
      this.loadMattersAndTopics(resolved.userContestId, resolved.userId),
    ])

    return {
      userId: resolved.userId,
      contest,
      matters,
      topics,
    }
  },
}
