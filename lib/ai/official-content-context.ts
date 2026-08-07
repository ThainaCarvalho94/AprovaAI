import type {
  OfficialContentAiContext,
  OfficialContentBundle,
} from '@/types/official-content'

/**
 * Converte o pacote oficial em contexto textual para prompts futuros.
 * A IA nunca deve responder sem este contexto do subassunto.
 */
export function buildOfficialContentAiContext(
  bundle: OfficialContentBundle,
): OfficialContentAiContext {
  return {
    officialSubtopicId: bundle.officialSubtopicId,
    theoryMarkdown: bundle.theory?.markdownContent ?? null,
    summaryMarkdown: bundle.summary?.markdownContent ?? null,
    objectiveTitles: bundle.objectives.map((o) => o.title),
    exampleTitles: bundle.examples.map((e) => e.title),
    tipTitles: bundle.tips.map((t) => t.title),
    mistakeTitles: bundle.mistakes.map((m) => m.title),
    lawCitations: bundle.laws.map((l) =>
      [l.lawName, l.article].filter(Boolean).join(' — '),
    ),
    jurisprudenceSummaries: bundle.jurisprudence.map(
      (j) => `${j.court}: ${j.summary}`,
    ),
    videoTitles: bundle.videos.map((v) => v.title),
    mindMapTitles: bundle.mindMaps.map((m) => m.title),
    instructions: [
      'Use APENAS o conteúdo oficial fornecido como fonte de verdade.',
      'Não substitua a teoria oficial por conhecimento genérico.',
      'Você pode explicar de outra forma, gerar novos exemplos, resumir ou tirar dúvidas.',
      'Cite leis e jurisprudência apenas se estiverem no contexto oficial.',
      'Para flashcards e questões, baseie-se na teoria e nos objetivos oficiais.',
    ],
  }
}
