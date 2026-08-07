'use client'

import { useQuery } from '@tanstack/react-query'
import { officialContentKeys } from '@/lib/react-query/query-keys'
import { mindMapService } from '@/services/mindmap.service'
import { useMindMapContext, useReviewContext } from '@/learning_engine'
import type { MindMapViewMode } from '@/types/mindmap'

export function useSubtopicMindMaps(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.mindMap(officialSubtopicId ?? 'none'),
    queryFn: () => mindMapService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
  })
}

/** Alias compatível com o hook legado. */
export function useMindMap(officialSubtopicId: string | null) {
  return useSubtopicMindMaps(officialSubtopicId)
}

/**
 * LE-09 — Agenda de revisões via Review Context (mesma query mentorSlice).
 */
export function useMindMapReviewSchedule() {
  const review = useReviewContext()
  return {
    ...review,
    data: review.data?.schedule,
  }
}

/**
 * Sessão do mapa no Assunto: consome apenas useMindMapContext() para inteligência.
 * Resolve Mermaid (publicado/gerado) como camada de apresentação — sem heurísticas.
 */
export function useTopicMindMapSession(
  topicId: string,
  mode: MindMapViewMode = 'progress',
) {
  const context = useMindMapContext(topicId, mode)
  const mindMapCtx = context.data

  const resolvedQuery = useQuery({
    queryKey: [
      ...officialContentKeys.topicMindMap(topicId, mode),
      mindMapCtx?.highlightedPath.join(',') ?? '',
      mindMapCtx?.reviewMetadata.pendingSubtopicIds.join(',') ?? '',
      mindMapCtx?.currentSubtopic?.contestSubtopicId ?? 'none',
      mindMapCtx?.mission?.subtopicId ?? 'none',
    ],
    queryFn: () =>
      mindMapService.resolveTopicMindMap(mindMapCtx!.topicTree!, {
        mode,
        overlays: mindMapCtx!.visualMetadata.overlays,
        pathLabels: mindMapCtx!.visualMetadata.pathLabels,
      }),
    enabled: Boolean(mindMapCtx?.topicTree),
  })

  const isLoading =
    context.isLoading ||
    (Boolean(mindMapCtx?.topicTree) && resolvedQuery.isLoading)

  const isError = context.isError || resolvedQuery.isError

  return {
    /** LE-08 — contexto oficial completo. */
    context: mindMapCtx,
    topicTree: mindMapCtx?.topicTree ?? null,
    resolved: resolvedQuery.data,
    coachMatters: mindMapCtx?.coachMatters ?? [],
    weakSubjects: mindMapCtx?.weakSubjects ?? [],
    mode,
    isLoading,
    isError,
    isFetching: context.isFetching || resolvedQuery.isFetching,
  }
}

export function useTopicMindMap(
  topicId: string,
  mode: MindMapViewMode = 'progress',
) {
  return useTopicMindMapSession(topicId, mode)
}
