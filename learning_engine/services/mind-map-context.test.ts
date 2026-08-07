/**
 * LE-08 — Mind Map Context: composição a partir da Mentor Slice + topic tree.
 * Executar: npm run test:mind-map-context
 */
import assert from 'node:assert/strict'
import {
  buildMindMapContext,
  buildEmptyMindMapContext,
  resolvePathSubtopicIds,
  resolveReviewPendingSubtopicIds,
} from '../utils/mind-map-context'
import { buildEmptyMentorSlice, buildMentorSlice } from '../utils/mentor-slice'
import type {
  DailyMission,
  LearningEngineSnapshot,
  PreparationIndex,
} from '../types'
import type { ContestTopicTree } from '@/types/knowledge'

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
    subtopicsByTopicId: {
      t1: [
        {
          id: 's1',
          name: 'Art. 5º',
          masteryPercent: 30,
          hoursStudied: 1,
          questionsAnswered: 5,
          correctAnswers: 2,
          accuracyPercent: 40,
          flashcardsReviewed: 1,
          lastStudiedAt: null,
          estimatedMinutes: 20,
        },
        {
          id: 's2',
          name: 'Remédios Constitucionais',
          masteryPercent: 80,
          hoursStudied: 3,
          questionsAnswered: 15,
          correctAnswers: 12,
          accuracyPercent: 80,
          flashcardsReviewed: 4,
          lastStudiedAt: '2026-07-12T12:00:00.000Z',
          estimatedMinutes: 25,
        },
      ],
    },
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
    subtopicName: 'Art. 5º',
    matterId: 'm1',
    topicId: 't1',
    subtopicId: 's1',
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
    generatedAt: '2026-07-14T08:00:00.000Z',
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
    strongPoints: ['Remédios'],
    attentionPoints: ['Art. 5º'],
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

function sampleTopicTree(): ContestTopicTree {
  return {
    id: 't1',
    contestSubjectId: 'm1',
    officialTopicId: 'ot-1',
    name: 'Direitos Fundamentais',
    description: null,
    sortOrder: 1,
    priority: 80,
    difficulty: 'medium',
    weight: 5,
    completionPercent: 35,
    hoursStudied: 4,
    questionsAnswered: 20,
    correctAnswers: 12,
    accuracyPercent: 60,
    flashcardsCount: 8,
    lastReview: null,
    status: 'in_progress',
    statusLabel: 'Em andamento',
    subtopics: [
      {
        id: 's1',
        contestTopicId: 't1',
        officialSubtopicId: 'os-1',
        name: 'Art. 5º',
        description: null,
        sortOrder: 1,
        difficulty: 'medium',
        estimatedMinutes: 20,
        masteryPercent: 30,
        hoursStudied: 1,
        questionsAnswered: 5,
        correctAnswers: 2,
        accuracyPercent: 40,
        flashcardsReviewed: 1,
        objectivesCompleted: 0,
        lastStudiedAt: null,
        status: 'in_progress',
        statusLabel: 'Em andamento',
        objectives: [],
        objectivesTotal: 0,
        objectivesDone: 0,
      },
      {
        id: 's2',
        contestTopicId: 't1',
        officialSubtopicId: 'os-2',
        name: 'Remédios Constitucionais',
        description: null,
        sortOrder: 2,
        difficulty: 'medium',
        estimatedMinutes: 25,
        masteryPercent: 80,
        hoursStudied: 3,
        questionsAnswered: 15,
        correctAnswers: 12,
        accuracyPercent: 80,
        flashcardsReviewed: 4,
        objectivesCompleted: 2,
        lastStudiedAt: '2026-07-12T12:00:00.000Z',
        status: 'completed',
        statusLabel: 'Concluído',
        objectives: [],
        objectivesTotal: 2,
        objectivesDone: 2,
      },
      {
        id: 's3',
        contestTopicId: 't1',
        officialSubtopicId: 'os-3',
        name: 'Nacionalidade',
        description: null,
        sortOrder: 3,
        difficulty: 'easy',
        estimatedMinutes: 15,
        masteryPercent: 10,
        hoursStudied: 0,
        questionsAnswered: 0,
        correctAnswers: 0,
        accuracyPercent: 0,
        flashcardsReviewed: 0,
        objectivesCompleted: 0,
        lastStudiedAt: null,
        status: 'not_started',
        statusLabel: 'Não iniciado',
        objectives: [],
        objectivesTotal: 0,
        objectivesDone: 0,
      },
    ],
    subtopicsTotal: 3,
    subtopicsDone: 1,
    objectivesTotal: 2,
  }
}

const snapshot = minimalSnapshot()
const mission = sampleMission()
const preparation = samplePreparation()
const mentor = buildMentorSlice({ snapshot, mission, preparation })
const topicTree = sampleTopicTree()

// --- progress mode ---
const progressCtx = buildMindMapContext({
  mentor,
  topicTree,
  mode: 'progress',
  matters: snapshot.matters.map((m, i) => ({
    id: m.id,
    name: m.name,
    progressPercent: m.progressPercent,
    isEnabled: m.isEnabled,
    sortOrder: i,
  })),
})

assert.equal(progressCtx.contest.userContestId, 'uc-1')
assert.equal(progressCtx.mission?.subtopicId, 's1')
assert.equal(progressCtx.currentTopic?.id, 't1')
assert.ok(progressCtx.currentSubtopic)
assert.ok(progressCtx.highlightedPath.length > 0)
assert.ok(progressCtx.nodeStates.length === 3)
assert.ok(progressCtx.visualMetadata.overlays.length === 3)
assert.equal(progressCtx.mode, 'progress')
assert.ok(progressCtx.coachMatters.length >= 1)
assert.equal(progressCtx.suggestedNavigation.missionSubtopicId, 's1')

// --- mission mode highlights mission target ---
const missionCtx = buildMindMapContext({
  mentor,
  topicTree,
  mode: 'mission',
})
const missionOverlay = missionCtx.visualMetadata.overlays.find(
  (o) => o.contestSubtopicId === 's1',
)
assert.ok(missionOverlay?.highlight)
assert.ok(missionOverlay?.isMissionTarget)

// --- review mode hides strong completed nodes ---
const reviewCtx = buildMindMapContext({
  mentor,
  topicTree,
  mode: 'review',
})
const strongInReview = reviewCtx.visualMetadata.overlays.find(
  (o) => o.contestSubtopicId === 's2',
)
assert.equal(strongInReview?.hidden, true)
const weakInReview = reviewCtx.visualMetadata.overlays.find(
  (o) => o.contestSubtopicId === 's1',
)
assert.equal(weakInReview?.hidden, false)
assert.equal(weakInReview?.highlight, true)

// --- path / review helpers ---
const pathIds = resolvePathSubtopicIds({ mentor, topicId: 't1', topicTree })
assert.ok(pathIds.includes('s1') || pathIds.length > 0)

const pending = resolveReviewPendingSubtopicIds({
  mentor,
  topicId: 't1',
  topicTree,
})
assert.ok(Array.isArray(pending))

// --- empty ---
const empty = buildEmptyMindMapContext()
assert.equal(empty.topicTree, null)
assert.equal(empty.nodeStates.length, 0)
assert.deepEqual(
  buildMindMapContext({
    mentor: buildEmptyMentorSlice(),
    topicTree: null,
  }).contest.hasActiveContest,
  false,
)

// --- weak / strong nodes ---
assert.ok(progressCtx.weakNodes.some((n) => n.contestSubtopicId === 's1'))
assert.ok(progressCtx.strongNodes.some((n) => n.contestSubtopicId === 's2'))

console.log('LE-08 mind-map-context: ok')
