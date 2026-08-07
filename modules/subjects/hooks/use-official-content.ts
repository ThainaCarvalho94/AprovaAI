import { useQuery } from '@tanstack/react-query'
import { STRUCTURAL_STALE_MS, officialContentKeys } from '@/lib/react-query'
import { contentService } from '@/services/content.service'
import { exampleService } from '@/services/example.service'
import { lawService } from '@/services/law.service'
import { mindMapService } from '@/services/mindmap.service'
import { summaryService } from '@/services/summary.service'
import { theoryService } from '@/services/theory.service'
import { tipService } from '@/services/tip.service'
import { videoService } from '@/services/video.service'

export function useTheory(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.theory(officialSubtopicId ?? 'none'),
    queryFn: () => theoryService.getBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useExamples(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.examples(officialSubtopicId ?? 'none'),
    queryFn: () => exampleService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useSummary(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.summary(officialSubtopicId ?? 'none'),
    queryFn: () => summaryService.getBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useTips(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.tips(officialSubtopicId ?? 'none'),
    queryFn: () => tipService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useVideos(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.videos(officialSubtopicId ?? 'none'),
    queryFn: () => videoService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useMindMap(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.mindMap(officialSubtopicId ?? 'none'),
    queryFn: () => mindMapService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useLawReferences(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.lawReferences(officialSubtopicId ?? 'none'),
    queryFn: () => lawService.listBySubtopic(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

/** Pacote completo para a tela de detalhes do subassunto. */
export function useContent(officialSubtopicId: string | null) {
  return useQuery({
    queryKey: officialContentKeys.content(officialSubtopicId ?? 'none'),
    queryFn: () => contentService.getBundle(officialSubtopicId!),
    enabled: Boolean(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}
