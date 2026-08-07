/**
 * LE-06 — Mentor Slice: composição única a partir de updateLearningState.
 * Executar: npm run test:mentor-slice
 */
import assert from 'node:assert/strict'
import {
  buildEmptyMentorSlice,
  buildMentorSlice,
} from '../utils/mentor-slice'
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
        lastStudiedAt: '2026-07-10T12:00:00.000Z',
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
  const snapshot = minimalSnapshot()
  const mission = sampleMission()
  const preparation = samplePreparation()

  const mentor = buildMentorSlice({
    snapshot,
    mission,
    preparation,
  })

  assert.equal(mentor.contest.hasActiveContest, true)
  assert.equal(mentor.contest.userContestId, 'uc-1')
  assert.equal(mentor.mission?.id, 'rec-1')
  assert.ok(mentor.missionCard)
  assert.equal(mentor.preparation?.index, 42)

  assert.equal(mentor.dashboard.mission?.id, 'rec-1')
  assert.equal(mentor.session.mission?.id, 'rec-1')
  assert.equal(
    mentor.session.missionCard?.recommendationId,
    mentor.missionCard?.recommendationId,
  )

  assert.equal(
    mentor.coachPreview.nextMissionLabel,
    mentor.dashboard.coachPreview.nextMissionLabel,
  )
  assert.equal(mentor.nextStudy?.topicId, mentor.dashboard.nextStudy?.topicId)
  assert.equal(mentor.dailyPlan.userContestId, 'uc-1')
  assert.deepEqual(mentor.priorities, mentor.dashboard.priorities)
  assert.equal(mentor.studyStreak, 3)
  assert.equal(
    mentor.completion.completionPercent,
    mentor.dashboard.estimatedCompletion.completionPercent,
  )

  assert.equal(mentor.contestProgress.overallPercent, 40)
  assert.equal(mentor.contestProgress.totalQuestions, 50)
  assert.equal(mentor.contestProgress.correctQuestions, 30)
  assert.equal(mentor.contestProgress.totalStudyMinutes, 600)
  assert.equal(mentor.contestProgress.lastStudiedAt, '2026-07-10T12:00:00.000Z')

  assert.ok(mentor.learningMetrics)
  assert.equal(mentor.learningMetrics?.preparationIndex, 42)
  assert.equal(mentor.learningMetrics?.streakDays, 3)
  assert.equal(mentor.reviewSchedule.algorithmVersion, 'heuristic_v1')

  const empty = buildEmptyMentorSlice({ userId: 'anon' })
  assert.equal(empty.mission, null)
  assert.equal(empty.dashboard.contestStatus.hasActiveContest, false)
  assert.equal(empty.session.mission, null)
  assert.equal(empty.learningMetrics, null)
  assert.equal(empty.contestProgress.overallPercent, 0)

  const noMission = buildMentorSlice({
    snapshot,
    mission: null,
    preparation,
  })
  assert.equal(noMission.mission, null)
  assert.equal(noMission.missionCard, null)
  assert.equal(noMission.preparation?.index, 42)
  assert.equal(noMission.dashboard.mission, null)
  assert.equal(noMission.session.mission, null)

  console.log('ok — LE-06 mentor slice')
}

run()
