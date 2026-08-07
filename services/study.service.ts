import { studyRepository } from '@/repositories/study.repository'
import type {
  FinishContestStudySessionInput,
  StartStudySessionInput,
  StudySessionRecord,
} from '@/types'

/**
 * Sessões de estudo no modelo Contest
 * (user_contests → contest_subjects → contest_topics → contest_subtopics).
 *
 * LE-12 / PR-S2-02 — `findActiveSession` é adapter interno do Learning Engine.
 * Applications devem usar `learningEngineService.getActiveSession` /
 * `useActiveLearningSession` (não chamar findActiveSession diretamente).
 */
export const studyService = {
  /** @internal Prefer `learningEngineService.getActiveSession`. */
  async findActiveSession(
    input: {
      userContestId: string
      contestSubtopicId?: string | null
      contestTopicId?: string | null
    },
    userId?: string,
  ): Promise<StudySessionRecord | null> {
    return studyRepository.findActiveContestSession(input, userId)
  },

  async startSession(
    input: StartStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    return studyRepository.startContestSession(input, userId)
  },

  async finishContestSession(
    input: FinishContestStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    return studyRepository.finishContestSession(input, userId)
  },
}
