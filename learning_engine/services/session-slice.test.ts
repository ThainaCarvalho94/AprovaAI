/**
 * LE-05 — Session Slice: composição única a partir do snapshot / updateLearningState.
 * Executar: npm run test:session-slice
 */
import assert from 'node:assert/strict'
import {
  applySessionRuntime,
  buildEmptySessionSlice,
  buildSessionSlice,
} from '../utils/session-slice'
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
  const empty = buildEmptySessionSlice({ userId: 'u', userName: 'Teste' })
  assert.equal(empty.mission, null)
  assert.equal(empty.missionCard, null)
  assert.equal(empty.preparationIndex, null)
  assert.equal(empty.timerStatus, 'idle')
  assert.equal(empty.sessionStatus, 'idle')
  assert.equal(empty.navigationState.phase, 'mission')

  const snapshot = minimalSnapshot()
  const mission = sampleMission()
  const preparation = samplePreparation()
  const slice = buildSessionSlice({ snapshot, mission, preparation })

  assert.equal(slice.mission?.id, 'rec-1')
  assert.ok(slice.missionCard)
  assert.equal(slice.missionCard?.matterId, 'm1')
  assert.equal(slice.preparationIndex?.index, 42)
  assert.ok(slice.coachPreview.headline)
  assert.ok(Array.isArray(slice.studyProgress))
  assert.ok(Array.isArray(slice.manualMatterOptions))
  assert.equal(slice.navigationState.hasActiveContest, true)
  assert.equal(slice.navigationState.userContestId, 'uc-1')
  assert.equal(slice.currentTopic?.id, 't1')
  assert.ok(slice.completionProgress.estimatedCompletion)

  const withRuntime = applySessionRuntime(slice, {
    phase: 'guided',
    timerStatus: 'running',
    elapsedSeconds: 120,
    remainingSeconds: 1380,
    currentStepId: 'theory',
    steps: [
      {
        id: 'intro',
        label: 'Introdução',
        shortLabel: 'Intro',
        achievementLabel: 'ok',
        achievementIcon: '✓',
        optional: false,
        status: 'done',
        available: true,
      },
      {
        id: 'theory',
        label: 'Teoria',
        shortLabel: 'Teoria',
        achievementLabel: 'ok',
        achievementIcon: '✓',
        optional: false,
        status: 'current',
        available: true,
      },
    ],
    canGoBack: true,
    metrics: {
      questionsAnswered: 4,
      questionsCorrect: 3,
      questionsWrong: 1,
      flashcardsReviewed: 2,
      videosWatched: ['v1'],
      videosFavorited: [],
      checklist: { understand: true },
    },
    officialContent: {
      officialSubtopicId: 'os-1',
      theory: null,
      objectives: [
        {
          id: 'o1',
          officialSubtopicId: 'os-1',
          code: null,
          title: 'Objetivo 1',
          description: null,
          bloomLevel: null,
          sortOrder: 1,
        },
      ],
      examples: [],
      tips: [],
      mistakes: [],
      summary: null,
      laws: [],
      jurisprudence: [],
      videos: [],
      mindMaps: [],
      hasContent: true,
    },
    selection: {
      sessionId: 's1',
      userContestId: 'uc-1',
      contestSubjectId: 'm1',
      contestTopicId: 't1',
      contestSubtopicId: 'st1',
      matterName: 'Direito Constitucional',
      topicName: 'Direitos Fundamentais',
      subtopicName: 'Art. 5º',
      title: null,
      objective: 'Estudar',
      plannedMinutes: 25,
      source: 'mission',
      recommendationId: 'rec-1',
      masteryPercent: 35,
      matterWeight: 5,
    },
  })

  assert.equal(withRuntime.navigationState.phase, 'guided')
  assert.equal(withRuntime.timerStatus, 'running')
  assert.equal(withRuntime.elapsedTime, 120)
  assert.equal(withRuntime.remainingTime, 1380)
  assert.equal(withRuntime.currentStep?.id, 'theory')
  assert.equal(withRuntime.questionsSummary.answered, 4)
  assert.equal(withRuntime.questionsSummary.accuracyPercent, 75)
  assert.equal(withRuntime.flashcardsSummary.reviewed, 2)
  assert.equal(withRuntime.objectives.length, 1)
  assert.equal(withRuntime.checklist.understand, true)
  assert.equal(withRuntime.currentSubtopic?.name, 'Art. 5º')
  assert.equal(withRuntime.completionProgress.stepsDone, 1)
  assert.equal(withRuntime.navigationState.canGoBack, true)
  assert.equal(withRuntime.navigationState.hideNavigator, false)

  const noMission = buildSessionSlice({
    snapshot,
    mission: null,
    preparation,
  })
  assert.equal(noMission.mission, null)
  assert.equal(noMission.missionCard, null)
  assert.equal(noMission.preparationIndex?.index, 42)

  console.log('ok — LE-05 session slice')
}

run()
