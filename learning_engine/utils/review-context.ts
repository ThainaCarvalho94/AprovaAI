/**
 * LE-09 — Review Context Builder (puro).
 * Fonte oficial de revisões do Mentor Concursos.
 * Sem I/O, sem React Query, sem regras de algoritmo novas —
 * consolida mapeamentos que estavam em dashboard-slice / review-schedule.service.
 */
import type { NextReview } from '@/types/dashboard'
import type { NextReviewEstimate } from '@/types/intelligence'
import type {
  ContentNodeRef,
  DailyPlan,
  LearningEngineSnapshot,
  ReviewSchedule,
} from '@/learning_engine/types'
import type {
  ReviewContext,
  ReviewPriorityBucket,
  ReviewQueueItem,
  ReviewRecommendation,
  SubjectReviewGroup,
  SubtopicReviewGroup,
  TopicReviewGroup,
} from '@/learning_engine/types/review-context'
import { buildDailyPlan, buildReviewSchedule } from './decision'
import type { MentorSlice } from './mentor-slice'

const DEFAULT_NEXT_REVIEWS_LIMIT = 3
const DEFAULT_RECOMMENDED_MINUTES = 25

export function reviewWhenLabel(
  dueAt?: string | null,
  bucket?: ReviewPriorityBucket,
): string {
  if (bucket === 'critical') return 'Crítica'
  if (bucket === 'today') return 'Hoje'
  if (!dueAt) return 'Em breve'
  const due = new Date(dueAt)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDay = new Date(due)
  dueDay.setHours(0, 0, 0, 0)
  const diff = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000)
  if (diff <= 0) return 'Hoje'
  if (diff === 1) return 'Amanhã'
  return `Em ${diff} dias`
}

function subjectLabel(item: ContentNodeRef): string {
  return (
    [item.subtopicName, item.topicName, item.matterName].find(Boolean) ??
    'Revisão'
  )
}

function reasonForBucket(bucket: ReviewPriorityBucket): string {
  if (bucket === 'critical') return 'Revisão crítica pelo Learning Engine'
  if (bucket === 'today') return 'Revisão de hoje'
  return 'Revisão agendada'
}

function toQueueItem(
  item: ContentNodeRef & { dueAt?: string; intervalDays?: number },
  bucket: ReviewPriorityBucket,
): ReviewQueueItem {
  const dueAt = item.dueAt ?? null
  return {
    matterId: item.matterId,
    matterName: item.matterName,
    topicId: item.topicId,
    topicName: item.topicName,
    subtopicId: item.subtopicId,
    subtopicName: item.subtopicName,
    matterWeight: item.matterWeight,
    masteryPercent: item.masteryPercent,
    priorityScore: item.priorityScore,
    priority: bucket,
    dueAt,
    intervalDays: item.intervalDays ?? null,
    whenLabel: reviewWhenLabel(dueAt, bucket),
    reason: reasonForBucket(bucket),
  }
}

function buildQueue(schedule: ReviewSchedule): ReviewQueueItem[] {
  const seen = new Set<string>()
  const queue: ReviewQueueItem[] = []

  const push = (
    item: ContentNodeRef & { dueAt?: string; intervalDays?: number },
    bucket: ReviewPriorityBucket,
  ) => {
    if (seen.has(item.topicId)) return
    seen.add(item.topicId)
    queue.push(toQueueItem(item, bucket))
  }

  for (const item of schedule.critical) push(item, 'critical')
  for (const item of schedule.today) push(item, 'today')
  for (const item of schedule.upcoming) push(item, 'upcoming')

  return queue
}

/**
 * Próximas revisões (DTO Dashboard) — único mapeador oficial.
 * Antes em dashboard-slice.buildNextReviewsFromSnapshot.
 */
export function buildNextReviewsFromSnapshot(
  snapshot: LearningEngineSnapshot,
  limit = DEFAULT_NEXT_REVIEWS_LIMIT,
  schedule?: ReviewSchedule,
  dailyPlan?: DailyPlan,
): NextReview[] {
  const resolvedSchedule = schedule ?? buildReviewSchedule(snapshot)
  const plan = dailyPlan ?? buildDailyPlan(snapshot)
  const first =
    resolvedSchedule.critical[0] ??
    resolvedSchedule.today[0] ??
    resolvedSchedule.upcoming[0] ??
    null
  const reviews: NextReview[] = []

  if (first) {
    const bucket: ReviewPriorityBucket =
      first.masteryPercent < 40
        ? 'critical'
        : resolvedSchedule.today.some((r) => r.topicId === first.topicId)
          ? 'today'
          : resolvedSchedule.critical.some((r) => r.topicId === first.topicId)
            ? 'critical'
            : 'upcoming'
    reviews.push({
      id: first.topicId,
      subject: subjectLabel(first),
      when: reviewWhenLabel(
        'dueAt' in first ? (first as { dueAt?: string }).dueAt : null,
        bucket,
      ),
      dueAt:
        'dueAt' in first
          ? String((first as { dueAt?: string }).dueAt ?? '')
          : '',
    })
  }

  const planReviews = (plan.items ?? [])
    .filter((item) => item.action === 'review')
    .slice(0, Math.max(0, limit - reviews.length))
    .map((item) => ({
      id: `plan-${item.topicId}-${item.order}`,
      subject:
        [item.subtopicName, item.topicName].find(Boolean) ?? item.matterName,
      when: 'Hoje',
      dueAt: plan.date ?? '',
    }))

  for (const item of planReviews) {
    if (reviews.some((r) => r.id === item.id || r.subject === item.subject)) {
      continue
    }
    reviews.push(item)
  }

  return reviews.slice(0, limit)
}

/**
 * Estimates legados (NextReviewEstimate) — único mapeador oficial.
 * Antes em reviewScheduleService.listUpcoming.
 */
export function buildReviewEstimatesFromSchedule(
  schedule: ReviewSchedule,
  limit = 20,
): NextReviewEstimate[] {
  const items: NextReviewEstimate[] = []
  const nowIso = new Date().toISOString()

  for (const item of schedule.critical) {
    items.push({
      topicId: item.topicId,
      topicName: item.topicName,
      contestSubjectId: item.matterId,
      dueAt: nowIso,
      intervalDays: 1,
      reason: reasonForBucket('critical'),
      urgency: 'overdue',
    })
  }

  for (const item of schedule.today) {
    if (items.some((r) => r.topicId === item.topicId)) continue
    items.push({
      topicId: item.topicId,
      topicName: item.topicName,
      contestSubjectId: item.matterId,
      dueAt: nowIso,
      intervalDays: 1,
      reason: reasonForBucket('today'),
      urgency: 'today',
    })
  }

  for (const item of schedule.upcoming) {
    if (items.some((r) => r.topicId === item.topicId)) continue
    items.push({
      topicId: item.topicId,
      topicName: item.topicName,
      contestSubjectId: item.matterId,
      dueAt: item.dueAt,
      intervalDays: item.intervalDays,
      reason: reasonForBucket('upcoming'),
      urgency: item.intervalDays <= 3 ? 'soon' : 'later',
    })
  }

  return items.slice(0, limit)
}

function groupBySubject(queue: ReviewQueueItem[]): SubjectReviewGroup[] {
  const map = new Map<string, SubjectReviewGroup>()
  for (const item of queue) {
    let group = map.get(item.matterId)
    if (!group) {
      group = {
        matterId: item.matterId,
        matterName: item.matterName,
        items: [],
        pendingCount: 0,
      }
      map.set(item.matterId, group)
    }
    group.items.push(item)
    if (item.priority === 'critical' || item.priority === 'today') {
      group.pendingCount += 1
    }
  }
  return [...map.values()]
}

function groupByTopic(queue: ReviewQueueItem[]): TopicReviewGroup[] {
  const map = new Map<string, TopicReviewGroup>()
  for (const item of queue) {
    let group = map.get(item.topicId)
    if (!group) {
      group = {
        topicId: item.topicId,
        topicName: item.topicName,
        matterId: item.matterId,
        matterName: item.matterName,
        items: [],
        pendingCount: 0,
      }
      map.set(item.topicId, group)
    }
    group.items.push(item)
    if (item.priority === 'critical' || item.priority === 'today') {
      group.pendingCount += 1
    }
  }
  return [...map.values()]
}

function groupBySubtopic(queue: ReviewQueueItem[]): SubtopicReviewGroup[] {
  const map = new Map<string, SubtopicReviewGroup>()
  for (const item of queue) {
    if (!item.subtopicId) continue
    let group = map.get(item.subtopicId)
    if (!group) {
      group = {
        subtopicId: item.subtopicId,
        subtopicName: item.subtopicName ?? item.topicName,
        topicId: item.topicId,
        topicName: item.topicName,
        matterId: item.matterId,
        matterName: item.matterName,
        items: [],
        pendingCount: 0,
      }
      map.set(item.subtopicId, group)
    }
    group.items.push(item)
    if (item.priority === 'critical' || item.priority === 'today') {
      group.pendingCount += 1
    }
  }
  return [...map.values()]
}

function buildRecommendations(
  queue: ReviewQueueItem[],
  limit = 5,
): ReviewRecommendation[] {
  return queue
    .filter((item) => item.priority === 'critical' || item.priority === 'today')
    .slice(0, limit)
    .map((item) => ({
      topicId: item.topicId,
      topicName: item.topicName,
      matterId: item.matterId,
      matterName: item.matterName,
      subtopicId: item.subtopicId,
      subtopicName: item.subtopicName,
      reason: item.reason,
      priority: item.priority,
      recommendedMinutes: DEFAULT_RECOMMENDED_MINUTES,
    }))
}

function composeReviewContext(input: {
  schedule: ReviewSchedule
  nextReviews: NextReview[]
  topicsWithReview: number
  topicsTotal: number
  flashcardsReviewedToday: number
  flashcardsReviewedTotal: number
  lastReviewAt: string | null
  recentMatterNames: string[]
}): ReviewContext {
  const { schedule, nextReviews } = input
  const reviewQueue = buildQueue(schedule)
  const overdueReviews = reviewQueue.filter((r) => r.priority === 'critical')
  const todaysReviews = reviewQueue.filter((r) => r.priority === 'today')
  const pendingReviews = [...overdueReviews, ...todaysReviews]
  const reviewPriority: ReviewContext['reviewPriority'] =
    overdueReviews.length > 0
      ? 'critical'
      : todaysReviews.length > 0
        ? 'today'
        : reviewQueue.length > 0
          ? 'upcoming'
          : 'none'

  const coveragePercent =
    input.topicsTotal > 0
      ? Math.round((input.topicsWithReview / input.topicsTotal) * 100)
      : 0

  return {
    schedule,
    nextReviews,
    nextReview: nextReviews[0] ?? null,
    pendingReviews,
    overdueReviews,
    todaysReviews,
    reviewPriority,
    reviewQueue,
    reviewMetrics: {
      overdueCount: overdueReviews.length,
      todayCount: todaysReviews.length,
      upcomingCount: schedule.upcoming.length,
      pendingCount: pendingReviews.length,
      totalScheduled: reviewQueue.length,
      algorithmVersion: schedule.algorithmVersion,
    },
    reviewProgress: {
      topicsWithReview: input.topicsWithReview,
      topicsTotal: input.topicsTotal,
      coveragePercent,
      flashcardsReviewedTotal: input.flashcardsReviewedTotal,
    },
    flashcardReviews: {
      reviewedToday: input.flashcardsReviewedToday,
      reviewedTotal: input.flashcardsReviewedTotal,
      executionOwnedBy: 'learning_engine',
    },
    subjectReviews: groupBySubject(reviewQueue),
    topicReviews: groupByTopic(reviewQueue),
    subtopicReviews: groupBySubtopic(reviewQueue),
    reviewHistory: {
      lastReviewAt: input.lastReviewAt,
      recentMatterNames: input.recentMatterNames,
      flashcardsReviewedToday: input.flashcardsReviewedToday,
      flashcardsReviewedTotal: input.flashcardsReviewedTotal,
    },
    reviewRecommendations: buildRecommendations(reviewQueue),
    estimates: buildReviewEstimatesFromSchedule(schedule),
    algorithmNotes: schedule.notes,
  }
}

/**
 * Monta o Review Context a partir do snapshot (pipeline / Mentor).
 * Uma única chamada a buildReviewSchedule — sem algoritmos paralelos.
 */
export function buildReviewContextFromSnapshot(
  snapshot: LearningEngineSnapshot,
  options?: {
    nextReviewsLimit?: number
    schedule?: ReviewSchedule
    dailyPlan?: DailyPlan
  },
): ReviewContext {
  const schedule = options?.schedule ?? buildReviewSchedule(snapshot)
  const dailyPlan = options?.dailyPlan ?? buildDailyPlan(snapshot)
  const nextReviews = buildNextReviewsFromSnapshot(
    snapshot,
    options?.nextReviewsLimit ?? DEFAULT_NEXT_REVIEWS_LIMIT,
    schedule,
    dailyPlan,
  )

  const topicsWithReview = snapshot.topics.filter(
    (t) => t.lastReview != null,
  ).length
  const lastReviewAt =
    snapshot.topics
      .map((t) => t.lastReview)
      .filter((v): v is string => Boolean(v))
      .sort()
      .at(-1) ?? null

  const recentMatterNames = [
    ...new Set(
      [...schedule.critical, ...schedule.today, ...schedule.upcoming]
        .map((r) => r.matterName)
        .filter(Boolean),
    ),
  ].slice(0, 5)

  let flashcardsReviewedTotal = 0
  for (const list of Object.values(snapshot.subtopicsByTopicId)) {
    for (const sub of list) {
      flashcardsReviewedTotal += sub.flashcardsReviewed
    }
  }

  return composeReviewContext({
    schedule,
    nextReviews,
    topicsWithReview,
    topicsTotal: snapshot.topics.length,
    flashcardsReviewedToday: snapshot.today.flashcardsReviewed,
    flashcardsReviewedTotal,
    lastReviewAt,
    recentMatterNames,
  })
}

/**
 * Monta o Review Context a partir da Mentor Slice.
 * Zero recálculo de schedule — reutiliza mentor.reviewSchedule / nextReviews.
 */
export function buildReviewContextFromMentor(mentor: MentorSlice): ReviewContext {
  const schedule = mentor.reviewSchedule
  const nextReviews = mentor.nextReviews
  const queueLen =
    schedule.critical.length + schedule.today.length + schedule.upcoming.length

  const lastReviewAt = mentor.contestProgress.lastStudiedAt
  const recentMatterNames = [
    ...new Set(
      [
        ...mentor.dashboard.continueStudying.map((s) => s.name),
        ...schedule.critical.map((r) => r.matterName),
        ...schedule.today.map((r) => r.matterName),
        ...schedule.upcoming.map((r) => r.matterName),
      ].filter(Boolean),
    ),
  ].slice(0, 5)

  return composeReviewContext({
    schedule,
    nextReviews,
    /** Proxy: itens ainda no horizonte (não overdue/hoje). */
    topicsWithReview: schedule.upcoming.length,
    topicsTotal: Math.max(queueLen, 1),
    flashcardsReviewedToday: 0,
    flashcardsReviewedTotal: mentor.contestProgress.flashcardsReviewed,
    lastReviewAt,
    recentMatterNames,
  })
}

export function buildEmptyReviewContext(): ReviewContext {
  const emptySchedule: ReviewSchedule = {
    critical: [],
    today: [],
    upcoming: [],
    algorithmVersion: 'heuristic_v1',
    notes: '',
  }
  return composeReviewContext({
    schedule: emptySchedule,
    nextReviews: [],
    topicsWithReview: 0,
    topicsTotal: 0,
    flashcardsReviewedToday: 0,
    flashcardsReviewedTotal: 0,
    lastReviewAt: null,
    recentMatterNames: [],
  })
}
