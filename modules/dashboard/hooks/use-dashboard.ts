'use client'

import { useMentorSlice, useReviewContext } from '@/learning_engine'

/**
 * LE-06 / LE-09 — Dashboard consome Mentor Slice + Review Context.
 * Nenhuma composição ou regra de negócio permanece neste módulo.
 * Revisões: exclusivamente useReviewContext() (sem cálculo local).
 */
export function useDashboard() {
  const mentor = useMentorSlice()
  const review = useReviewContext()

  return {
    slice: mentor.data?.dashboard ?? null,
    mentor: mentor.data ?? null,
    /** LE-09 — fonte oficial de revisões. */
    review: review.data ?? null,
    nextReviews: review.data?.nextReviews ?? [],
    isLoading: mentor.isLoading || review.isLoading,
    isFetching: mentor.isFetching || review.isFetching,
    isError: mentor.isError || review.isError,
    error: mentor.error ?? review.error,
    refetch: async () => {
      await Promise.all([mentor.refetch(), review.refetch()])
    },
  }
}
