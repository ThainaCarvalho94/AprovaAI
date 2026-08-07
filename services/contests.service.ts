import { contestsRepository } from '@/repositories/contests.repository'
import type {
  CatalogFilters,
  CompleteOnboardingInput,
  UpdateContestSubjectInput,
  UpdateUserContestConfigInput,
} from '@/types/contest'

export const contestsService = {
  getPreferences: contestsRepository.getPreferences,
  completeOnboarding: contestsRepository.completeOnboarding,
  listUserContests: contestsRepository.listUserContests,
  getUserContest: contestsRepository.getUserContest,
  getActiveUserContest: contestsRepository.getActiveUserContest,
  setActive: contestsRepository.setActive,
  startStudying: contestsRepository.startStudying,
  duplicate: contestsRepository.duplicate,
  delete: contestsRepository.delete,
  updateConfig: contestsRepository.updateConfig,
  updateSubjects: contestsRepository.updateSubjects,
  listOfficialContests: (filters?: CatalogFilters) =>
    contestsRepository.listOfficialContests(filters),
  getOfficialContestDetail: contestsRepository.getOfficialContestDetail,
}

export type { CompleteOnboardingInput, UpdateUserContestConfigInput, UpdateContestSubjectInput }
