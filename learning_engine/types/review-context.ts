/**
 * LE-09 — Contratos do Review Context (fonte oficial de revisões).
 * ViewModel pronto para renderização — Dashboard, Sessão, Coach, IA, Mind Map.
 * Sem regras de algoritmo novas: composição a partir da Mentor Slice / schedule.
 */

import type { NextReview } from '@/types/dashboard'
import type { NextReviewEstimate } from '@/types/intelligence'
import type { ContentNodeRef, ReviewSchedule } from './learning-engine'

export type ReviewPriorityBucket = 'critical' | 'today' | 'upcoming'

export type ReviewQueueItem = ContentNodeRef & {
  priority: ReviewPriorityBucket
  dueAt: string | null
  intervalDays: number | null
  whenLabel: string
  reason: string
}

export type ReviewMetrics = {
  overdueCount: number
  todayCount: number
  upcomingCount: number
  pendingCount: number
  totalScheduled: number
  algorithmVersion: ReviewSchedule['algorithmVersion']
}

export type ReviewProgress = {
  topicsWithReview: number
  topicsTotal: number
  coveragePercent: number
  flashcardsReviewedTotal: number
}

export type SubjectReviewGroup = {
  matterId: string
  matterName: string
  items: ReviewQueueItem[]
  pendingCount: number
}

export type TopicReviewGroup = {
  topicId: string
  topicName: string
  matterId: string
  matterName: string
  items: ReviewQueueItem[]
  pendingCount: number
}

export type SubtopicReviewGroup = {
  subtopicId: string
  subtopicName: string
  topicId: string
  topicName: string
  matterId: string
  matterName: string
  items: ReviewQueueItem[]
  pendingCount: number
}

/** Histórico agregado — fila SRS de cards via listDueFlashcards / useDueFlashcards. */
export type ReviewHistorySummary = {
  lastReviewAt: string | null
  recentMatterNames: string[]
  flashcardsReviewedToday: number
  flashcardsReviewedTotal: number
}

export type ReviewRecommendation = {
  topicId: string
  topicName: string
  matterId: string
  matterName: string
  subtopicId: string | null
  subtopicName: string | null
  reason: string
  priority: ReviewPriorityBucket
  recommendedMinutes: number
}

/**
 * Resumo de flashcards no domínio de revisão (tópico / progresso).
 * A fila `due_at` de cards é descoberta via Review Schedule API do LE
 * (`listDueFlashcards` / `useDueFlashcards` — PR-S2-04). Persistência SRS
 * permanece no adapter flashcardsService.
 */
export type FlashcardReviewsSummary = {
  reviewedToday: number
  reviewedTotal: number
  /** Descoberta da fila due: Learning Engine Review Schedule (PR-S2-04). */
  executionOwnedBy: 'learning_engine'
}

/**
 * Contexto completo de revisões — única API oficial (LE-09).
 */
export type ReviewContext = {
  schedule: ReviewSchedule
  nextReviews: NextReview[]
  nextReview: NextReview | null
  pendingReviews: ReviewQueueItem[]
  overdueReviews: ReviewQueueItem[]
  todaysReviews: ReviewQueueItem[]
  reviewPriority: ReviewPriorityBucket | 'none'
  reviewQueue: ReviewQueueItem[]
  reviewMetrics: ReviewMetrics
  reviewProgress: ReviewProgress
  flashcardReviews: FlashcardReviewsSummary
  subjectReviews: SubjectReviewGroup[]
  topicReviews: TopicReviewGroup[]
  subtopicReviews: SubtopicReviewGroup[]
  reviewHistory: ReviewHistorySummary
  reviewRecommendations: ReviewRecommendation[]
  /** Adapter legado (intelligence / review-schedule.service). */
  estimates: NextReviewEstimate[]
  algorithmNotes: string
}
