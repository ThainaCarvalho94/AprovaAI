export type ContestCategory =
  | 'tribunais'
  | 'fiscal'
  | 'policial'
  | 'bancario'
  | 'controle'
  | 'administrativo'
  | 'militar'
  | 'saude'
  | 'educacao'
  | 'empresas_publicas'
  | 'prefeituras'
  | 'universidades'

export type ContestStatus =
  | 'previsto'
  | 'edital_publicado'
  | 'inscricoes_abertas'
  | 'inscricoes_encerradas'
  | 'provas'
  | 'resultado'
  | 'arquivado'

export type EducationLevel = 'fundamental' | 'medio' | 'tecnico' | 'superior'

export type ExperienceLevel =
  | 'nunca_estudei'
  | 'iniciante'
  | 'intermediario'
  | 'avancado'

export type StudyHoursOption = '30min' | '1h' | '2h' | '3h' | '4h' | '4h_plus'

export type UserContestStatus = 'ativo' | 'pausado' | 'concluido' | 'arquivado'

export type ContestQuestionDifficulty = 'easy' | 'medium' | 'hard'

export type UserPreferences = {
  userId: string
  dailyHours: StudyHoursOption
  daysPerWeek: number
  experienceLevel: ExperienceLevel
  onboardingCompletedAt: string | null
}

export type CompleteOnboardingInput = {
  fullName: string
  avatarUrl?: string | null
  dailyHours: StudyHoursOption
  daysPerWeek: number
  experienceLevel: ExperienceLevel
}

export type OfficialContest = {
  id: string
  slug: string
  name: string
  shortName: string | null
  organization: string
  organizationAcronym: string | null
  category: ContestCategory
  area: string
  stateCode: string | null
  examBoardId: string | null
  examBoardName: string | null
  educationLevel: EducationLevel | null
  status: ContestStatus
  salaryMin: number | null
  salaryMax: number | null
  lastEdictYear: number | null
  examDate: string | null
  description: string | null
  positionsCount?: number
}

export type OfficialSubjectWeight = {
  id: string
  name: string
  weight: number
  priority: number
  estimatedQuestions: number | null
  area: string | null
}

export type OfficialPosition = {
  id: string
  officialContestId: string
  slug: string
  name: string
  educationLevel: EducationLevel
  salary: number | null
  area: string | null
  description: string | null
  subjects: OfficialSubjectWeight[]
}

export type OfficialContestDetail = OfficialContest & {
  positions: OfficialPosition[]
}

export type CatalogFilters = {
  search?: string
  category?: ContestCategory | 'all'
  area?: string | 'all'
  stateCode?: string | 'all'
  organization?: string | 'all'
  educationLevel?: EducationLevel | 'all'
  examBoardId?: string | 'all'
  status?: ContestStatus | 'all'
}

/**
 * Linha leve de matéria na configuração do concurso (`contest_subjects`).
 * Para progresso/UI do módulo Matérias use `ContestMatter` (types/subject).
 */
export type ContestSubject = {
  id: string
  userContestId: string
  name: string
  weight: number
  priority: number
  difficulty?: ContestQuestionDifficulty
  estimatedQuestions: number | null
  isEnabled: boolean
  progressPercent: number
  sortOrder: number
}

export type ContestProgress = {
  totalStudyMinutes: number
  totalQuestions: number
  correctQuestions: number
  flashcardsReviewed: number
  subjectsCompleted: number
  overallPercent: number
  lastStudiedAt: string | null
}

export type UserContest = {
  id: string
  userId: string
  officialContestId: string | null
  officialPositionId: string | null
  name: string
  positionName: string
  organization: string
  organizationAcronym: string | null
  examBoardName: string | null
  category: ContestCategory | null
  examDate: string | null
  status: UserContestStatus
  isActive: boolean
  dailyHours: StudyHoursOption
  daysPerWeek: number
  weeklyHours: number | null
  dailyGoalMinutes: number
  questionDifficulty: ContestQuestionDifficulty
  salary: number | null
  educationLevel: EducationLevel | null
  notes: string | null
  daysRemaining: number | null
  progress?: ContestProgress | null
  subjects?: ContestSubject[]
}

export type UpdateUserContestConfigInput = {
  dailyHours?: StudyHoursOption
  daysPerWeek?: number
  dailyGoalMinutes?: number
  questionDifficulty?: ContestQuestionDifficulty
  weeklyHours?: number | null
}

export type UpdateContestSubjectInput = {
  id: string
  priority?: number
  isEnabled?: boolean
  weight?: number
}
