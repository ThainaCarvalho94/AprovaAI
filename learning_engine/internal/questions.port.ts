/**
 * LE-12 / PR-S2-06 — Port interno de Questions.
 *
 * Único caminho do Learning Engine para questionsService.submitAttempt.
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 */
import { questionsService } from '@/services/questions.service'
import type {
  SubmitQuestionAttemptInput,
  SubmitQuestionAttemptResult,
} from '@/types'

export const questionsPort = {
  submitAttempt(
    input: SubmitQuestionAttemptInput,
    userId?: string,
  ): Promise<SubmitQuestionAttemptResult> {
    return questionsService.submitAttempt(input, userId)
  },
}
