export type {
  AiContestContext,
  AiProvider,
  AnswerDoubtInput,
  AnswerDoubtResult,
  ExplainTopicInput,
  ExplainTopicResult,
  GenerateFlashcardsInput,
  GenerateFlashcardsResult,
  GenerateMindmapInput,
  GenerateMindmapResult,
  GenerateMockExamInput,
  GenerateMockExamResult,
  GenerateScheduleInput,
  GenerateScheduleResult,
  GeneratedFlashcardDraft,
  MindmapNode,
  MockExamQuestionDraft,
  ScheduleDayDraft,
  SummarizeTopicInput,
  SummarizeTopicResult,
} from './types'

export {
  AiNotConfiguredError,
  StubAiProvider,
  getAiProvider,
  setAiProvider,
} from './provider'

export { buildAiContestContextFromLearning } from './context'
export { buildOfficialContentAiContext } from './official-content-context'

/**
 * Ponto futuro de integração OpenAI (e outros provedores):
 * 1. Criar provider implementando AiProvider (ex.: `lib/ai/openai-provider.ts`)
 * 2. Chamar setAiProvider(...) no bootstrap
 * 3. Serviços em services/ai.service.ts já delegam para getAiProvider()
 * 4. Contexto do aluno: exclusivamente `getAiContext()` / `useAiContext()` (LE-07)
 * 5. Sempre injetar OfficialContentAiContext (contentService.getAiContext)
 *    — a IA nunca responde só com conhecimento próprio.
 */
