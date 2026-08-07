import type {
  CatalogFilters,
  ContestProgress,
  ContestSubject,
  OfficialContest,
  OfficialContestDetail,
  OfficialPosition,
  OfficialSubjectWeight,
  UpdateContestSubjectInput,
  UpdateUserContestConfigInput,
  UserContest,
  UserPreferences,
  CompleteOnboardingInput,
} from '@/types/contest'
import { createClient } from '@/lib/supabase/client'

type DbOfficialContest = {
  id: string
  slug: string
  name: string
  short_name: string | null
  organization: string
  organization_acronym: string | null
  category: OfficialContest['category']
  area: string
  state_code: string | null
  exam_board_id: string | null
  education_level: OfficialContest['educationLevel']
  status: OfficialContest['status']
  salary_min: number | null
  salary_max: number | null
  last_edict_year: number | null
  exam_date: string | null
  description: string | null
  exam_boards?: { acronym: string; name: string } | null
  official_positions?: { count: number }[]
}

type DbUserContest = {
  id: string
  user_id: string
  official_contest_id: string | null
  official_position_id: string | null
  name: string
  position_name: string
  organization: string
  organization_acronym: string | null
  exam_board_name: string | null
  category: UserContest['category']
  exam_date: string | null
  status: UserContest['status']
  is_active: boolean
  daily_hours: UserContest['dailyHours']
  days_per_week: number
  weekly_hours: number | null
  daily_goal_minutes: number
  question_difficulty: UserContest['questionDifficulty']
  salary: number | null
  education_level: UserContest['educationLevel']
  notes: string | null
  contest_progress?: Array<{
    total_study_minutes: number
    total_questions: number
    correct_questions: number
    flashcards_reviewed: number
    subjects_completed: number
    overall_percent: number
    last_studied_at: string | null
  }> | null
  contest_subjects?: Array<{
    id: string
    user_contest_id: string
    name: string
    weight: number
    priority: number
    difficulty?: string | null
    estimated_questions: number | null
    is_enabled: boolean
    progress_percent: number
    sort_order: number
  }> | null
}

function daysRemaining(examDate: string | null): number | null {
  if (!examDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exam = new Date(examDate + 'T00:00:00')
  const diff = Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

function mapOfficialContest(row: DbOfficialContest): OfficialContest {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name,
    organization: row.organization,
    organizationAcronym: row.organization_acronym,
    category: row.category,
    area: row.area,
    stateCode: row.state_code,
    examBoardId: row.exam_board_id,
    examBoardName: row.exam_boards?.acronym ?? row.exam_boards?.name ?? null,
    educationLevel: row.education_level,
    status: row.status,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    lastEdictYear: row.last_edict_year,
    examDate: row.exam_date,
    description: row.description,
    positionsCount: row.official_positions?.[0]?.count,
  }
}

function mapProgress(
  row: NonNullable<DbUserContest['contest_progress']>[number] | undefined,
): ContestProgress | null {
  if (!row) return null
  return {
    totalStudyMinutes: row.total_study_minutes,
    totalQuestions: row.total_questions,
    correctQuestions: row.correct_questions,
    flashcardsReviewed: row.flashcards_reviewed,
    subjectsCompleted: row.subjects_completed,
    overallPercent: Number(row.overall_percent),
    lastStudiedAt: row.last_studied_at,
  }
}

function mapSubject(row: NonNullable<DbUserContest['contest_subjects']>[number]): ContestSubject {
  return {
    id: row.id,
    userContestId: row.user_contest_id,
    name: row.name,
    weight: Number(row.weight),
    priority: row.priority,
    difficulty: row.difficulty === 'easy' || row.difficulty === 'hard' ? row.difficulty : 'medium',
    estimatedQuestions: row.estimated_questions,
    isEnabled: row.is_enabled,
    progressPercent: Number(row.progress_percent),
    sortOrder: row.sort_order,
  }
}

function mapUserContest(row: DbUserContest): UserContest {
  return {
    id: row.id,
    userId: row.user_id,
    officialContestId: row.official_contest_id,
    officialPositionId: row.official_position_id,
    name: row.name,
    positionName: row.position_name,
    organization: row.organization,
    organizationAcronym: row.organization_acronym,
    examBoardName: row.exam_board_name,
    category: row.category,
    examDate: row.exam_date,
    status: row.status,
    isActive: row.is_active,
    dailyHours: row.daily_hours,
    daysPerWeek: row.days_per_week,
    weeklyHours: row.weekly_hours != null ? Number(row.weekly_hours) : null,
    dailyGoalMinutes: row.daily_goal_minutes,
    questionDifficulty: row.question_difficulty,
    salary: row.salary != null ? Number(row.salary) : null,
    educationLevel: row.education_level,
    notes: row.notes,
    daysRemaining: daysRemaining(row.exam_date),
    progress: mapProgress(row.contest_progress?.[0]),
    subjects: row.contest_subjects?.map(mapSubject),
  }
}

export const contestsRepository = {
  async getPreferences(userId: string): Promise<UserPreferences | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) throw error
    if (!data) return null

    return {
      userId: data.user_id,
      dailyHours: data.daily_hours,
      daysPerWeek: data.days_per_week,
      experienceLevel: data.experience_level,
      onboardingCompletedAt: data.onboarding_completed_at,
    }
  },

  async completeOnboarding(input: CompleteOnboardingInput): Promise<UserPreferences> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('complete_onboarding', {
      p_full_name: input.fullName,
      p_avatar_url: input.avatarUrl ?? null,
      p_daily_hours: input.dailyHours,
      p_days_per_week: input.daysPerWeek,
      p_experience_level: input.experienceLevel,
    })

    if (error) throw error

    return {
      userId: data.user_id,
      dailyHours: data.daily_hours,
      daysPerWeek: data.days_per_week,
      experienceLevel: data.experience_level,
      onboardingCompletedAt: data.onboarding_completed_at,
    }
  },

  async listUserContests(userId: string): Promise<UserContest[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('user_contests')
      .select('*, contest_progress(*), contest_subjects(*)')
      .eq('user_id', userId)
      .order('is_active', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as DbUserContest[]).map(mapUserContest)
  },

  async getUserContest(id: string): Promise<UserContest | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('user_contests')
      .select('*, contest_progress(*), contest_subjects(*)')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapUserContest(data as DbUserContest)
  },

  async getActiveUserContest(userId: string): Promise<UserContest | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('user_contests')
      .select('*, contest_progress(*), contest_subjects(*)')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapUserContest(data as DbUserContest)
  },

  async setActive(userContestId: string): Promise<UserContest> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('set_active_user_contest', {
      p_user_contest_id: userContestId,
    })
    if (error) throw error
    return mapUserContest(data as DbUserContest)
  },

  async startStudying(officialPositionId: string, setActive = true): Promise<UserContest> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('start_studying_position', {
      p_official_position_id: officialPositionId,
      p_set_active: setActive,
    })
    if (error) throw error
    return mapUserContest(data as DbUserContest)
  },

  async duplicate(userContestId: string): Promise<UserContest> {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('duplicate_user_contest', {
      p_user_contest_id: userContestId,
    })
    if (error) throw error
    return mapUserContest(data as DbUserContest)
  },

  async delete(userContestId: string): Promise<void> {
    const supabase = createClient()
    const { error } = await supabase.from('user_contests').delete().eq('id', userContestId)
    if (error) throw error
  },

  async updateConfig(
    userContestId: string,
    input: UpdateUserContestConfigInput,
  ): Promise<UserContest> {
    const supabase = createClient()
    const patch: Record<string, unknown> = {}
    if (input.dailyHours !== undefined) patch.daily_hours = input.dailyHours
    if (input.daysPerWeek !== undefined) patch.days_per_week = input.daysPerWeek
    if (input.dailyGoalMinutes !== undefined) patch.daily_goal_minutes = input.dailyGoalMinutes
    if (input.questionDifficulty !== undefined) patch.question_difficulty = input.questionDifficulty
    if (input.weeklyHours !== undefined) patch.weekly_hours = input.weeklyHours

    if (input.dailyHours !== undefined && input.daysPerWeek !== undefined) {
      const minutesMap: Record<string, number> = {
        '30min': 30,
        '1h': 60,
        '2h': 120,
        '3h': 180,
        '4h': 240,
        '4h_plus': 300,
      }
      const minutes = minutesMap[input.dailyHours] ?? 120
      patch.weekly_hours = (minutes / 60) * input.daysPerWeek
      patch.daily_goal_minutes = minutes
    }

    const { data, error } = await supabase
      .from('user_contests')
      .update(patch)
      .eq('id', userContestId)
      .select('*, contest_progress(*), contest_subjects(*)')
      .single()

    if (error) throw error

    if (input.dailyGoalMinutes !== undefined || input.dailyHours !== undefined) {
      const minutes =
        input.dailyGoalMinutes ??
        ((data as DbUserContest).daily_goal_minutes)
      const days = input.daysPerWeek ?? (data as DbUserContest).days_per_week
      await supabase
        .from('study_goals')
        .update({
          daily_study_minutes: minutes,
          weekly_study_minutes: minutes * days,
        })
        .eq('user_contest_id', userContestId)
    }

    return mapUserContest(data as DbUserContest)
  },

  async updateSubjects(inputs: UpdateContestSubjectInput[]): Promise<void> {
    const supabase = createClient()
    for (const item of inputs) {
      const patch: Record<string, unknown> = {}
      if (item.priority !== undefined) patch.priority = item.priority
      if (item.isEnabled !== undefined) patch.is_enabled = item.isEnabled
      if (item.weight !== undefined) patch.weight = item.weight
      const { error } = await supabase.from('contest_subjects').update(patch).eq('id', item.id)
      if (error) throw error
    }
  },

  async listOfficialContests(filters: CatalogFilters = {}): Promise<OfficialContest[]> {
    const supabase = createClient()
    let query = supabase
      .from('official_contests')
      .select(
        '*, exam_boards(acronym, name), official_positions(count)',
      )
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (filters.category && filters.category !== 'all') {
      query = query.eq('category', filters.category)
    }
    if (filters.area && filters.area !== 'all') {
      query = query.eq('area', filters.area)
    }
    if (filters.stateCode && filters.stateCode !== 'all') {
      query = query.eq('state_code', filters.stateCode)
    }
    if (filters.educationLevel && filters.educationLevel !== 'all') {
      query = query.eq('education_level', filters.educationLevel)
    }
    if (filters.examBoardId && filters.examBoardId !== 'all') {
      query = query.eq('exam_board_id', filters.examBoardId)
    }
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }
    if (filters.search?.trim()) {
      const q = filters.search.trim().replace(/[%_,]/g, '')
      if (q) {
        query = query.or(
          `name.ilike.%${q}%,organization.ilike.%${q}%,organization_acronym.ilike.%${q}%,short_name.ilike.%${q}%`,
        )
      }
    }

    const { data, error } = await query
    if (error) throw error
    return (data as DbOfficialContest[]).map(mapOfficialContest)
  },

  async getOfficialContestDetail(id: string): Promise<OfficialContestDetail | null> {
    const supabase = createClient()
    const { data: contest, error } = await supabase
      .from('official_contests')
      .select('*, exam_boards(acronym, name)')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    if (!contest) return null

    const { data: positions, error: posError } = await supabase
      .from('official_positions')
      .select(
        `
        *,
        official_subject_weights (
          id,
          weight,
          priority,
          estimated_questions,
          area,
          official_subjects ( name )
        )
      `,
      )
      .eq('official_contest_id', id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (posError) throw posError

    const mappedPositions: OfficialPosition[] = (positions ?? []).map((p) => {
      const subjects: OfficialSubjectWeight[] = (
        p.official_subject_weights as Array<{
          id: string
          weight: number
          priority: number
          estimated_questions: number | null
          area: string | null
          official_subjects: { name: string } | null
        }>
      ).map((w) => ({
        id: w.id,
        name: w.official_subjects?.name ?? 'Matéria',
        weight: Number(w.weight),
        priority: w.priority,
        estimatedQuestions: w.estimated_questions,
        area: w.area,
      }))

      return {
        id: p.id,
        officialContestId: p.official_contest_id,
        slug: p.slug,
        name: p.name,
        educationLevel: p.education_level,
        salary: p.salary != null ? Number(p.salary) : null,
        area: p.area,
        description: p.description,
        subjects,
      }
    })

    return {
      ...mapOfficialContest(contest as DbOfficialContest),
      positions: mappedPositions,
    }
  },
}
