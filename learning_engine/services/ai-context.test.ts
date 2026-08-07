/**
 * LE-07 — AI Context: composição a partir da Mentor Slice.
 * Executar: npm run test:ai-context
 */
import assert from 'node:assert/strict'
import { buildAiContextFromMentor, buildEmptyAiContext } from '../utils/ai-context'
import { buildEmptyMentorSlice, buildMentorSlice } from '../utils/mentor-slice'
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
    strongPoints: ['Direito Constitucional'],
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
  const empty = buildEmptyAiContext({ userId: 'u-empty' })
  assert.equal(empty.contest.hasActiveContest, false)
  assert.equal(empty.mission, null)
  assert.equal(empty.preparation, null)
  assert.equal(empty.userState.preparationIndex, 0)
  assert.ok(empty.capabilitiesReadyFor.length > 0)

  const snapshot = minimalSnapshot()
  const mission = sampleMission()
  const preparation = samplePreparation()
  const mentor = buildMentorSlice({ snapshot, mission, preparation })
  const ctx = buildAiContextFromMentor(mentor)

  // Mesmas informações do Mentor — sem inventar scores
  assert.equal(ctx.contest.userContestId, mentor.contest.userContestId)
  assert.equal(ctx.contest.name, mentor.contest.contestName)
  assert.equal(ctx.cargo, mentor.contest.positionName)
  assert.equal(ctx.edital.contestName, mentor.contest.contestName)
  assert.equal(ctx.mission?.id, mentor.mission?.id)
  assert.equal(
    ctx.missionCard?.recommendationId,
    mentor.missionCard?.recommendationId,
  )
  assert.equal(ctx.preparation?.index, mentor.preparation?.index)
  assert.equal(ctx.coachSummary.headline, mentor.coachPreview.headline)
  assert.equal(ctx.nextStudy?.topicId, mentor.nextStudy?.topicId)
  assert.deepEqual(ctx.nextReviews, mentor.nextReviews)
  assert.deepEqual(ctx.priorities, mentor.priorities)
  assert.equal(ctx.dailyPlan.userContestId, mentor.dailyPlan.userContestId)
  assert.equal(ctx.studyStreak, mentor.studyStreak)
  assert.equal(ctx.momentum.streakDays, mentor.momentum.streakDays)
  assert.deepEqual(ctx.weakSubjects, mentor.weakSubjects)
  assert.deepEqual(ctx.strongSubjects, mentor.strongSubjects)
  assert.deepEqual(ctx.contestProgress, mentor.contestProgress)
  assert.equal(
    ctx.learningMetrics?.preparationIndex,
    mentor.learningMetrics?.preparationIndex,
  )
  assert.equal(
    ctx.completion.completionPercent,
    mentor.completion.completionPercent,
  )

  assert.equal(ctx.focus.matter, 'Direito Constitucional')
  assert.equal(ctx.focus.topic, 'Direitos Fundamentais')
  assert.equal(ctx.userState.preparationIndex, 42)
  assert.equal(ctx.userState.streakDays, 3)
  assert.equal(ctx.today.mission?.id, 'rec-1')
  assert.equal(ctx.history.lastQuestions.totalAnswered, 50)
  assert.equal(ctx.history.lastQuestions.totalCorrect, 30)
  assert.equal(ctx.presentation.userLevelLabel, 'Em desenvolvimento')
  assert.equal(ctx.presentation.overallCompletionPercent, 40)

  // Identidade: remapear a mesma mentor slice produz o mesmo contexto
  const again = buildAiContextFromMentor(mentor)
  assert.deepEqual(again, ctx)

  // Empty mentor → empty context
  const fromEmptyMentor = buildAiContextFromMentor(buildEmptyMentorSlice())
  assert.equal(fromEmptyMentor.contest.hasActiveContest, false)
  assert.equal(fromEmptyMentor.mission, null)

  console.log('ai-context.test.ts: ok')
}

run()
