import type { PrepareMindMapAiDraft } from '@/types/mindmap'

/**
 * Contratos prontos para a IA gerar/atualizar mapas no futuro.
 * Não chama OpenAI — apenas prepara o rascunho estruturado.
 */
export function prepareGenerateMermaid(input: {
  topicId: string
  topicName: string
  officialTopicId: string | null
  subtopicNames: string[]
}): PrepareMindMapAiDraft {
  return {
    kind: 'generate_mermaid',
    topicId: input.topicId,
    topicName: input.topicName,
    officialTopicId: input.officialTopicId,
    suggestedType: 'mermaid',
    promptHints: [
      'Gere um flowchart Mermaid TD a partir da Base Oficial.',
      'Cada nó deve corresponder a um subassunto oficial.',
      `Subassuntos: ${input.subtopicNames.join(', ')}`,
      'Não invente tópicos fora da lista oficial.',
    ],
    status: 'draft',
  }
}

export function prepareUpdateMap(input: {
  topicId: string
  topicName: string
  officialTopicId: string | null
  currentMermaid: string
}): PrepareMindMapAiDraft {
  return {
    kind: 'update_map',
    topicId: input.topicId,
    topicName: input.topicName,
    officialTopicId: input.officialTopicId,
    suggestedType: 'mermaid',
    promptHints: [
      'Atualize o Mermaid mantendo os nodeIds existentes quando possível.',
      'Preserve vínculos com a Base Oficial.',
      `Mermaid atual:\n${input.currentMermaid}`,
    ],
    status: 'draft',
  }
}

export function prepareReviewMap(input: {
  topicId: string
  topicName: string
  officialTopicId: string | null
  pendingLabels: string[]
}): PrepareMindMapAiDraft {
  return {
    kind: 'review_map',
    topicId: input.topicId,
    topicName: input.topicName,
    officialTopicId: input.officialTopicId,
    suggestedType: 'mermaid',
    promptHints: [
      'Crie um mapa de revisão apenas com subassuntos pendentes ou fracos.',
      `Pendências: ${input.pendingLabels.join(', ')}`,
    ],
    status: 'draft',
  }
}

export function preparePersonalizedMap(input: {
  topicId: string
  topicName: string
  officialTopicId: string | null
  weakLabels: string[]
  strongLabels: string[]
}): PrepareMindMapAiDraft {
  return {
    kind: 'personalized_map',
    topicId: input.topicId,
    topicName: input.topicName,
    officialTopicId: input.officialTopicId,
    suggestedType: 'ai_pending',
    promptHints: [
      'Personalize o mapa priorizando pontos fracos do usuário.',
      `Fracos: ${input.weakLabels.join(', ')}`,
      `Fortes: ${input.strongLabels.join(', ')}`,
    ],
    status: 'draft',
  }
}

export function prepareSummaryMap(input: {
  topicId: string
  topicName: string
  officialTopicId: string | null
}): PrepareMindMapAiDraft {
  return {
    kind: 'summary_map',
    topicId: input.topicId,
    topicName: input.topicName,
    officialTopicId: input.officialTopicId,
    suggestedType: 'mermaid',
    promptHints: [
      'Gere um mapa resumido (máx. 8 nós) do Assunto oficial.',
      'Mantenha hierarquia Assunto → Subassuntos principais.',
    ],
    status: 'draft',
  }
}
