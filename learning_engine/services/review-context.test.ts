/**
 * LE-09 — Review Context: composição a partir da Mentor Slice / Snapshot.
 * Executar: npm run test:review-context
 */
import assert from 'node:assert/strict'
import {
  buildEmptyReviewContext,
  buildReviewContextFromMentor,
  buildReviewContextFromSnapshot,
  buildNextReviewsFromSnapshot,
  buildReviewEstimatesFromSchedule,
} from '../utils/review-context'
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
        lastReview: '2026-06-01T12:00:00.000Z',
        estimatedMinutes: 45,
        difficulty: 'medium',
      },
      {
        id: 't2',
        contestSubjectId: 'm1',
        matterName: 'Direito Constitucional',
        name: 'Controle de Constitucionalidade',
        weight: 4,
        priority: 70,
        completionPercent: 50,
        hoursStudied: 3,
        questionsAnswered: 15,
        correctAnswers: 10,
        accuracyPercent: 66,
        flashcardsCount: 5,
        lastReview: '2026-07-13T12:00:00.000Z',
        estimatedMinutes: 40,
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
    includeReview: true,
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

const empty = buildEmptyReviewContext()
assert.equal(empty.reviewPriority, 'none')
assert.equal(empty.nextReviews.length, 0)
assert.equal(empty.pendingReviews.length, 0)
assert.equal(empty.reviewMetrics.pendingCount, 0)
assert.equal(empty.flashcardReviews.executionOwnedBy, 'learning_engine')

const snapshot = minimalSnapshot()
const fromSnap = buildReviewContextFromSnapshot(snapshot)

assert.equal(fromSnap.schedule.algorithmVersion, 'heuristic_v1')
assert.ok(Array.isArray(fromSnap.nextReviews))
assert.ok(Array.isArray(fromSnap.reviewQueue))
assert.ok(Array.isArray(fromSnap.estimates))
assert.equal(
  fromSnap.reviewMetrics.pendingCount,
  fromSnap.pendingReviews.length,
)
assert.equal(
  fromSnap.overdueReviews.length + fromSnap.todaysReviews.length,
  fromSnap.pendingReviews.length,
)
assert.equal(fromSnap.flashcardReviews.reviewedToday, 2)

// Reutiliza o schedule já composto em fromSnap (evita flake de Date.now() entre builds).
const nextFromSnap = buildNextReviewsFromSnapshot(
  snapshot,
  3,
  fromSnap.schedule,
)
assert.deepEqual(fromSnap.nextReviews, nextFromSnap)
// estimates embute nowIso em critical/today — compara identidade estável (topicIds).
assert.deepEqual(
  fromSnap.estimates.map((e) => e.topicId),
  buildReviewEstimatesFromSchedule(fromSnap.schedule).map((e) => e.topicId),
)

const mentor = buildMentorSlice({
  snapshot,
  mission: sampleMission(),
  preparation: samplePreparation(),
})
const fromMentor = buildReviewContextFromMentor(mentor)

assert.deepEqual(fromMentor.schedule, mentor.reviewSchedule)
assert.deepEqual(fromMentor.nextReviews, mentor.nextReviews)
assert.equal(fromMentor.nextReview?.id, mentor.nextReviews[0]?.id)
assert.equal(fromMentor.flashcardReviews.reviewedTotal, mentor.contestProgress.flashcardsReviewed)

/** Mentor e Snapshot compartilham a mesma agenda (fonte única). */
assert.equal(fromMentor.schedule.algorithmVersion, fromSnap.schedule.algorithmVersion)
assert.deepEqual(
  fromMentor.schedule.critical.map((i) => i.topicId),
  fromSnap.schedule.critical.map((i) => i.topicId),
)
assert.deepEqual(
  fromMentor.nextReviews.map((r) => r.id),
  fromSnap.nextReviews.map((r) => r.id),
)

const emptyMentor = buildReviewContextFromMentor(buildEmptyMentorSlice())
assert.equal(emptyMentor.reviewPriority, 'none')

console.log('review-context tests passed')
