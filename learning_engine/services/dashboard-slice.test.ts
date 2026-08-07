/**
 * LE-04 — Dashboard Slice: composição única a partir do snapshot.
 * Executar: npm run test:dashboard-slice
 */
import assert from 'node:assert/strict'
import {
  buildCoachPreview,
  buildDashboardSlice,
  buildEmptyDashboardSlice,
} from '../utils/dashboard-slice'
import type {
  DailyMission,
  LearningEngineSnapshot,
  PreparationIndex,
} from '../types'

function minimalSnapshot(
  overrides?: Partial<LearningEngineSnapshot>,
): LearningEngineSnapshot {
  return {
    userId: 'user-1',
    userName: 'Ana Silva',
    streakDays: 3,
    contest: {
      userContestId: 'uc-1',
      contestName: 'TRF',
      positionName: 'Analista',
      organization: 'TRF',
      examDate: null,
      daysRemaining: 120,
      dailyGoalMinutes: 120,
      daysPerWeek: 5,
      experienceLevel: 'intermediate',
    },
    matters: [
      {
        id: 'm1',
        name: 'Direito Constitucional',
        weight: 5,
        priority: 80,
        isEnabled: true,
        progressPercent: 40,
        hoursStudied: 10,
        questionsAnswered: 50,
        correctAnswers: 30,
        accuracyPercent: 60,
        lastStudiedAt: null,
      },
    ],
    topics: [
      {
        id: 't1',
        contestSubjectId: 'm1',
        matterName: 'Direito Constitucional',
        name: 'Direitos Fundamentais',
        weight: 5,
        priority: 80,
        completionPercent: 35,
        hoursStudied: 4,
        questionsAnswered: 20,
        correctAnswers: 12,
        accuracyPercent: 60,
        flashcardsCount: 8,
        lastReview: null,
        estimatedMinutes: 45,
        difficulty: 'medium',
      },
    ],
    subtopicsByTopicId: {},
    today: {
      date: '2026-07-14',
      studySeconds: 1800,
      questionsAnswered: 5,
      flashcardsReviewed: 2,
      dailyGoalMinutes: 120,
      missionStatus: 'pending',
    },
    recentStudyDays: 5,
    studiedDaysLast14: 5,
    ...overrides,
  }
}

function sampleMission(): DailyMission {
  return {
    id: 'rec-1',
    date: '2026-07-14',
    greeting: 'Bom dia,',
    userName: 'Ana Silva',
    contestName: 'TRF',
    positionName: 'Analista',
    matterName: 'Direito Constitucional',
    topicName: 'Direitos Fundamentais',
    subtopicName: null,
    matterId: 'm1',
    topicId: 't1',
    subtopicId: null,
    studyMinutes: 40,
    questionsCount: 10,
    flashcardsCount: 8,
    includeReview: false,
    estimatedTotalMinutes: 55,
    dailyGoalMinutes: 120,
    steps: [],
    status: 'pending',
    xpReward: 50,
    streakDays: 3,
    masteryPercent: 35,
    completionMessage: null,
    generatedAt: '2026-07-14T12:00:00.000Z',
  }
}

function samplePreparation(): PreparationIndex {
  return {
    index: 42,
    band: 'developing',
    bandLabel: 'Em desenvolvimento',
    colorToken: 'chart-4',
    headline: 'Você está construindo base sólida.',
    summary: 'Continue a missão diária para avançar.',
    strongPoints: [],
    attentionPoints: [],
    recommendation: 'Foque na missão do dia.',
    factors: {
      editalCompletion: 40,
      masteryAverage: 35,
      regularity: 50,
      reviewCompletion: 40,
      accuracy: 60,
      missionCompletion: 0,
      timeRemaining: 70,
    },
    estimatedCompletionDate: null,
    computedAt: '2026-07-14T12:00:00.000Z',
  }
}

function run() {
  const empty = buildEmptyDashboardSlice({ userId: 'u', userName: 'Teste' })
  assert.equal(empty.contestStatus.hasActiveContest, false)
  assert.equal(empty.mission, null)
  assert.equal(empty.preparationIndex, null)
  assert.equal(empty.profile.name, 'Teste')

  const snapshot = minimalSnapshot()
  const mission = sampleMission()
  const preparation = samplePreparation()
  const slice = buildDashboardSlice({ snapshot, mission, preparation })

  assert.ok(slice.profile)
  assert.equal(slice.mission?.id, 'rec-1')
  assert.ok(slice.missionCard)
  assert.equal(slice.missionCard?.matterId, 'm1')
  assert.equal(slice.preparationIndex?.index, 42)
  assert.ok(slice.dailyPlan)
  assert.ok(Array.isArray(slice.priorities))
  assert.ok(Array.isArray(slice.nextReviews))
  assert.ok(Array.isArray(slice.continueStudying))
  assert.ok(slice.coachPreview.headline)
  assert.ok(Array.isArray(slice.weakSubjects))
  assert.ok(Array.isArray(slice.strongSubjects))
  assert.ok(slice.momentum)
  assert.equal(slice.studyStreak, 3)
  assert.ok(slice.quickStats)
  assert.ok(slice.dailyGoal)
  assert.equal(slice.dailyGoal.streakDays, 3)
  assert.ok(slice.estimatedCompletion)
  assert.equal(slice.contestStatus.userContestId, 'uc-1')
  assert.equal(slice.contestStatus.hasActiveContest, true)

  assert.equal(slice.dailyGoal.percent > 0, true)
  assert.equal(slice.dailyGoal.targetHours, 2)

  const preview = buildCoachPreview({
    preparation,
    momentum: slice.momentum,
    nextStudy: slice.nextStudy,
    weak: slice.weakSubjects,
    mission,
  })
  assert.ok(preview.paragraphs.length >= 1)
  assert.equal(preview.nextMissionLabel, 'Direitos Fundamentais')

  const noMission = buildDashboardSlice({
    snapshot,
    mission: null,
    preparation,
  })
  assert.equal(noMission.mission, null)
  assert.equal(noMission.missionCard, null)
  assert.equal(noMission.preparationIndex?.index, 42)

  console.log('ok — LE-04 dashboard slice')
}

run()
