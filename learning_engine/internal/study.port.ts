/**
 * LE-12 / PR-S2-06 — Port interno de Study (sessões Contest).
 *
 * Único caminho do Learning Engine para studyService.
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 */
import { studyService } from '@/services/study.service'
import type {
  FinishContestStudySessionInput,
  StartStudySessionInput,
  StudySessionRecord,
} from '@/types'

export const studyPort = {
  findActiveSession(
    input: {
      userContestId: string
      contestSubtopicId?: string | null
      contestTopicId?: string | null
    },
    userId?: string,
  ): Promise<StudySessionRecord | null> {
    return studyService.findActiveSession(input, userId)
  },

  startSession(
    input: StartStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    return studyService.startSession(input, userId)
  },

  finishContestSession(
    input: FinishContestStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    return studyService.finishContestSession(input, userId)
  },
}
