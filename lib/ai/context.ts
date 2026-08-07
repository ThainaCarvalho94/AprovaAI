import type { AiContestContext } from '@/lib/ai/types'
import type { AiLearningContext } from '@/learning_engine'
import type { StudyHoursOption } from '@/types/contest'

function dailyHoursFromMinutes(minutes: number): StudyHoursOption {
  if (minutes <= 30) return '30min'
  if (minutes <= 60) return '1h'
  if (minutes <= 120) return '2h'
  if (minutes <= 180) return '3h'
  if (minutes <= 240) return '4h'
  return '4h_plus'
}

/**
 * LE-07 — monta AiContestContext exclusivamente a partir do AI Context do Learning Engine.
 * Sem repositories, sem intelligenceService, sem regras de domínio.
 */
export function buildAiContestContextFromLearning(
  ctx: AiLearningContext,
): AiContestContext {
  return {
    userContestId: ctx.contest.userContestId,
    contestName: ctx.contest.name,
    positionName: ctx.contest.positionName,
    organization: ctx.contest.organization,
    examDate: ctx.contest.examDate,
    daysRemaining: ctx.contest.daysRemaining,
    dailyHours: dailyHoursFromMinutes(ctx.contest.dailyGoalMinutes),
    daysPerWeek: 5,
    dailyGoalMinutes: ctx.contest.dailyGoalMinutes,
    experienceLevel: null,
    questionDifficulty: 'medium',
    activeMatterNames: ctx.presentation.activeMatterNames,
    userLevelLabel: ctx.presentation.userLevelLabel,
    overallCompletionPercent: ctx.presentation.overallCompletionPercent,
  }
}
