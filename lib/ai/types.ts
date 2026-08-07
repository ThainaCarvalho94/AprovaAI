import type { ContestStudyContext } from '@/types/intelligence'
import type { SubjectDifficulty } from '@/types/subject'

/** Contexto enviado a qualquer provedor de IA (OpenAI no futuro). */
export type AiContestContext = ContestStudyContext & {
  activeMatterNames: string[]
  userLevelLabel: string
  overallCompletionPercent: number
}

export type ExplainTopicInput = {
  topicId: string
  topicName: string
  matterName?: string | null
  difficulty?: SubjectDifficulty
  focus?: string | null
  contest: AiContestContext
}

export type ExplainTopicResult = {
  title: string
  explanation: string
  keyPoints: string[]
  examples: string[]
}

export type SummarizeTopicInput = {
  topicId: string
  topicName: string
  matterName?: string | null
  maxLength?: 'short' | 'medium' | 'long'
  contest: AiContestContext
}

export type SummarizeTopicResult = {
  title: string
  summary: string
  bullets: string[]
}

export type GenerateFlashcardsInput = {
  topicId: string
  topicName: string
  matterName?: string | null
  count?: number
  difficulty?: SubjectDifficulty
  contest: AiContestContext
}

export type GeneratedFlashcardDraft = {
  front: string
  back: string
  hint?: string | null
}

export type GenerateFlashcardsResult = {
  topicId: string
  cards: GeneratedFlashcardDraft[]
}

export type GenerateMindmapInput = {
  topicId: string
  topicName: string
  matterName?: string | null
  contest: AiContestContext
}

export type MindmapNode = {
  id: string
  label: string
  children?: MindmapNode[]
}

export type GenerateMindmapResult = {
  topicId: string
  root: MindmapNode
  /** Código Mermaid gerado — persistir em official_mindmaps.content (type=mermaid). */
  mermaid?: string
  /** Rascunhos futuros: type ai_pending até revisão editorial. */
  suggestedStatus?: 'draft' | 'published'
}

export type GenerateMockExamInput = {
  userContestId: string
  matterIds?: string[]
  questionCount?: number
  difficulty?: SubjectDifficulty
  contest: AiContestContext
}

export type MockExamQuestionDraft = {
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  matterName?: string
  topicName?: string
}

export type GenerateMockExamResult = {
  title: string
  questions: MockExamQuestionDraft[]
}

export type GenerateScheduleInput = {
  contest: AiContestContext
  weeks?: number
  preferencesNote?: string | null
}

export type ScheduleDayDraft = {
  date: string
  tasks: Array<{
    title: string
    estimatedMinutes: number
    matterName?: string
    topicName?: string
  }>
}

export type GenerateScheduleResult = {
  title: string
  weeks: number
  days: ScheduleDayDraft[]
}

export type AnswerDoubtInput = {
  question: string
  topicId?: string | null
  topicName?: string | null
  matterName?: string | null
  conversationId?: string | null
  contest: AiContestContext
}

export type AnswerDoubtResult = {
  answer: string
  citations: string[]
  followUpSuggestions: string[]
}

/**
 * Contrato do provedor de IA.
 * A implementação OpenAI deve satisfazer esta interface sem alterar os serviços.
 */
export interface AiProvider {
  readonly name: string
  readonly isEnabled: boolean

  explainTopic(input: ExplainTopicInput): Promise<ExplainTopicResult>
  summarizeTopic(input: SummarizeTopicInput): Promise<SummarizeTopicResult>
  generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsResult>
  generateMindmap(input: GenerateMindmapInput): Promise<GenerateMindmapResult>
  generateMockExam(input: GenerateMockExamInput): Promise<GenerateMockExamResult>
  generateSchedule(input: GenerateScheduleInput): Promise<GenerateScheduleResult>
  answerDoubt(input: AnswerDoubtInput): Promise<AnswerDoubtResult>
}
