import { buildOfficialContentAiContext } from '@/lib/ai/official-content-context'
import { exampleRepository } from '@/repositories/example.repository'
import { lawRepository } from '@/repositories/law.repository'
import { mindMapRepository } from '@/repositories/mindmap.repository'
import { objectiveRepository } from '@/repositories/objective.repository'
import { summaryRepository } from '@/repositories/summary.repository'
import { theoryRepository } from '@/repositories/theory.repository'
import { tipRepository } from '@/repositories/tip.repository'
import { videoRepository } from '@/repositories/video.repository'
import type {
  OfficialContentAiContext,
  OfficialContentBundle,
} from '@/types/official-content'

function computeHasContent(bundle: Omit<OfficialContentBundle, 'hasContent'>): boolean {
  return Boolean(
    bundle.theory ||
      bundle.summary ||
      bundle.objectives.length > 0 ||
      bundle.examples.length > 0 ||
      bundle.tips.length > 0 ||
      bundle.mistakes.length > 0 ||
      bundle.laws.length > 0 ||
      bundle.jurisprudence.length > 0 ||
      bundle.videos.length > 0 ||
      bundle.mindMaps.length > 0,
  )
}

/**
 * Orquestra o carregamento de todas as seções da tela de conteúdo oficial.
 * Único ponto usado pela UI e pela preparação de contexto para IA futura.
 */
export const contentService = {
  async getBundle(officialSubtopicId: string): Promise<OfficialContentBundle> {
    const [
      theory,
      objectives,
      examples,
      tips,
      mistakes,
      summary,
      laws,
      jurisprudence,
      videos,
      mindMaps,
    ] = await Promise.all([
      theoryRepository.getPublishedBySubtopic(officialSubtopicId),
      objectiveRepository.listActiveBySubtopic(officialSubtopicId),
      exampleRepository.listPublishedBySubtopic(officialSubtopicId),
      tipRepository.listPublishedBySubtopic(officialSubtopicId),
      lawRepository.listPublishedMistakesBySubtopic(officialSubtopicId),
      summaryRepository.getPublishedBySubtopic(officialSubtopicId),
      lawRepository.listPublishedBySubtopic(officialSubtopicId),
      lawRepository.listPublishedJurisprudenceBySubtopic(officialSubtopicId),
      videoRepository.listPublishedBySubtopic(officialSubtopicId),
      mindMapRepository.listPublishedBySubtopic(officialSubtopicId),
    ])

    const partial = {
      officialSubtopicId,
      theory,
      objectives,
      examples,
      tips,
      mistakes,
      summary,
      laws,
      jurisprudence,
      videos,
      mindMaps,
    }

    return {
      ...partial,
      hasContent: computeHasContent(partial),
    }
  },

  /** Monta contexto obrigatório para IA — sem chamar provedor externo. */
  async getAiContext(officialSubtopicId: string): Promise<OfficialContentAiContext> {
    const bundle = await contentService.getBundle(officialSubtopicId)
    return buildOfficialContentAiContext(bundle)
  },
}
