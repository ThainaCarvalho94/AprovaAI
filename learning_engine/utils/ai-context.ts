/**
 * LE-07 — AI Context Builder (puro).
 * Mapeia Mentor Slice → AiLearningContext.
 * Sem I/O, sem React Query, sem regras de algoritmo novas.
 * LE-09 — revisões via Review Context (sem recalcular).
 */
import type { MentorSlice } from './mentor-slice'
import type { AiLearningContext } from '@/learning_engine/types/ai-context'
import { AI_CONTEXT_READY_CAPABILITIES } from '@/learning_engine/types/ai-context'
import { buildEmptyMentorSlice } from './mentor-slice'
import { buildReviewContextFromMentor } from './review-context'

function uniqueNames(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of values) {
    const name = value?.trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    out.push(name)
  }
  return out
}

/**
 * Monta o contexto oficial da IA a partir da Mentor Slice.
 * Mesmas informações já utilizadas pelo Mentor — zero recálculo.
 */
export function buildAiContextFromMentor(mentor: MentorSlice): AiLearningContext {
  const preparation = mentor.preparation
  const nextStudy = mentor.nextStudy
  const mission = mentor.mission
  /** LE-09 — mesma fonte oficial de revisões; zero recálculo. */
  const review = buildReviewContextFromMentor(mentor)

  const objectiveTitles = mentor.session.objectives.map((o) => o.title)
  const recentSubjects = uniqueNames([
    ...mentor.dashboard.continueStudying.map((item) => item.name),
    ...mentor.priorities.map((item) => item.matterName),
  ]).slice(0, 5)

  const activeMatterNames = uniqueNames([
    ...mentor.priorities.map((item) => item.matterName),
    ...mentor.weakSubjects.map((item) => item.matterName),
    ...mentor.strongSubjects.map((item) => item.matterName),
    mission?.matterName,
    nextStudy?.matterName,
  ])

  return {
    contest: {
      hasActiveContest: mentor.contest.hasActiveContest,
      userContestId: mentor.contest.userContestId,
      name: mentor.contest.contestName,
      organization: mentor.contest.organization,
      positionName: mentor.contest.positionName,
      examDate: mentor.contest.examDate,
      daysRemaining: mentor.contest.daysRemaining,
      missionStatus: mentor.contest.missionStatus,
      dailyGoalMinutes: mentor.dailyPlan.dailyGoalMinutes,
    },
    cargo: mentor.contest.positionName,
    edital: {
      contestName: mentor.contest.contestName,
      organization: mentor.contest.organization,
      examDate: mentor.contest.examDate,
      daysRemaining: mentor.contest.daysRemaining,
    },
    mission,
    missionCard: mentor.missionCard,
    preparation,
    coachSummary: mentor.coachPreview,
    nextStudy,
    nextReviews: review.nextReviews,
    reviewSchedule: review.schedule,
    priorities: mentor.priorities,
    dailyPlan: mentor.dailyPlan,
    studyStreak: mentor.studyStreak,
    momentum: mentor.momentum,
    weakSubjects: mentor.weakSubjects,
    strongSubjects: mentor.strongSubjects,
    contestProgress: mentor.contestProgress,
    learningMetrics: mentor.learningMetrics,
    completion: mentor.completion,
    objectives: mentor.session.objectives,
    officialContentRelated: mentor.session.officialContent,
    focus: {
      matter: nextStudy?.matterName ?? mission?.matterName ?? null,
      topic: nextStudy?.topicName ?? mission?.topicName ?? null,
      subtopic: nextStudy?.subtopicName ?? mission?.subtopicName ?? null,
      learningObjectives: objectiveTitles,
    },
    userState: {
      preparationIndex: preparation?.index ?? 0,
      masteryAverage: preparation?.factors.masteryAverage ?? 0,
      accuracyPercent: preparation?.factors.accuracy ?? 0,
      streakDays: mentor.studyStreak,
      completionPercent: preparation?.factors.editalCompletion ?? 0,
      momentum: mentor.momentum,
    },
    today: {
      mission,
      dailyPlan: mentor.dailyPlan,
      nextStudy,
      recommendedSession: null,
      reviews: review.schedule,
    },
    history: {
      recentSubjects,
      weakSubjects: preparation?.attentionPoints ?? mentor.weakSubjects.map((s) => s.matterName),
      strongSubjects: preparation?.strongPoints ?? mentor.strongSubjects.map((s) => s.matterName),
      lastSession: mentor.session.sessionSummary,
      lastQuestions: {
        answered: mentor.session.questionsSummary.answered,
        correct: mentor.session.questionsSummary.correct,
        wrong: mentor.session.questionsSummary.wrong,
        accuracyPercent: mentor.session.questionsSummary.accuracyPercent,
        totalAnswered: mentor.contestProgress.totalQuestions,
        totalCorrect: mentor.contestProgress.correctQuestions,
      },
      lastFlashcards: {
        reviewed: mentor.session.flashcardsSummary.reviewed,
        totalReviewed: mentor.contestProgress.flashcardsReviewed,
      },
    },
    presentation: {
      userLevelLabel: preparation?.bandLabel ?? 'Iniciante',
      overallCompletionPercent: mentor.contestProgress.overallPercent,
      activeMatterNames,
    },
    capabilitiesReadyFor: [...AI_CONTEXT_READY_CAPABILITIES],
  }
}

export function buildEmptyAiContext(options?: {
  userId?: string
}): AiLearningContext {
  return buildAiContextFromMentor(buildEmptyMentorSlice(options))
}
