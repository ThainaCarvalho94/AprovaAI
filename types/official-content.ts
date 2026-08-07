import type { SubjectDifficulty } from '@/types/subject'

/** Ciclo de vida do conteúdo no CMS futuro. */
export type OfficialContentStatus = 'draft' | 'published' | 'archived'

export type OfficialContentMeta = {
  version: number
  status: OfficialContentStatus
  createdAt: string
  updatedAt: string
}

export type OfficialTheory = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  title: string
  markdownContent: string
  estimatedReadingMinutes: number | null
  difficulty: SubjectDifficulty
}

export type OfficialExample = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  title: string
  markdownContent: string
  sortOrder: number
}

export type OfficialTip = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  title: string
  markdownContent: string
  sortOrder: number
}

export type OfficialCommonMistake = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  title: string
  markdownContent: string
  sortOrder: number
}

export type OfficialLawReference = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  lawName: string
  article: string | null
  markdownContent: string
  url: string | null
  sortOrder: number
}

export type OfficialJurisprudence = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  court: string
  summary: string
  processNumber: string | null
  url: string | null
  sortOrder: number
}

export type OfficialVideo = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  title: string
  provider: string
  url: string
  durationMinutes: number | null
  sortOrder: number
}

export type MindMapType = 'mermaid' | 'image' | 'pdf' | 'svg' | 'ai_pending'

export type OfficialMindMap = OfficialContentMeta & {
  id: string
  officialSubtopicId: string | null
  officialTopicId: string | null
  title: string
  type: MindMapType
  /** Mermaid source, SVG markup ou URL de PDF conforme `type`. */
  content: string | null
  imageUrl: string | null
  /** Mermaid nodeId → official_subtopic_id. */
  nodeLinks: Record<string, string>
  sortOrder: number
}

export type OfficialSummary = OfficialContentMeta & {
  id: string
  officialSubtopicId: string
  markdownContent: string
}

export type OfficialLearningObjective = {
  id: string
  officialSubtopicId: string
  code: string | null
  title: string
  description: string | null
  bloomLevel: number | null
  sortOrder: number
}

/**
 * Pacote completo montado pelo ContentService para a tela de estudo.
 * A IA futura deve consumir este mesmo shape como contexto obrigatório.
 */
export type OfficialContentBundle = {
  officialSubtopicId: string
  theory: OfficialTheory | null
  objectives: OfficialLearningObjective[]
  examples: OfficialExample[]
  tips: OfficialTip[]
  mistakes: OfficialCommonMistake[]
  summary: OfficialSummary | null
  laws: OfficialLawReference[]
  jurisprudence: OfficialJurisprudence[]
  videos: OfficialVideo[]
  mindMaps: OfficialMindMap[]
  /** true se houver ao menos uma seção publicada com conteúdo. */
  hasContent: boolean
}

/**
 * Contexto textual compacto para prompts de IA (sem chamar OpenAI ainda).
 * Sempre derivado do conteúdo oficial — nunca de conhecimento genérico.
 */
export type OfficialContentAiContext = {
  officialSubtopicId: string
  theoryMarkdown: string | null
  summaryMarkdown: string | null
  objectiveTitles: string[]
  exampleTitles: string[]
  tipTitles: string[]
  mistakeTitles: string[]
  lawCitations: string[]
  jurisprudenceSummaries: string[]
  videoTitles: string[]
  mindMapTitles: string[]
  instructions: string[]
}
