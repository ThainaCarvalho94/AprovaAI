import type {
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
  SummarizeTopicInput,
  SummarizeTopicResult,
} from '@/lib/ai/types'

/**
 * Provedor stub: preserva o contrato sem chamar OpenAI.
 * Troque por OpenAiProvider quando a integração for habilitada.
 */
export class StubAiProvider implements AiProvider {
  readonly name = 'stub'
  readonly isEnabled = false

  private notReady(capability: string): never {
    throw new AiNotConfiguredError(capability)
  }

  explainTopic(_input: ExplainTopicInput): Promise<ExplainTopicResult> {
    return this.notReady('explain_topic')
  }

  summarizeTopic(_input: SummarizeTopicInput): Promise<SummarizeTopicResult> {
    return this.notReady('summarize_topic')
  }

  generateFlashcards(
    _input: GenerateFlashcardsInput,
  ): Promise<GenerateFlashcardsResult> {
    return this.notReady('generate_flashcards')
  }

  generateMindmap(_input: GenerateMindmapInput): Promise<GenerateMindmapResult> {
    return this.notReady('generate_mindmap')
  }

  generateMockExam(_input: GenerateMockExamInput): Promise<GenerateMockExamResult> {
    return this.notReady('generate_mock_exam')
  }

  generateSchedule(_input: GenerateScheduleInput): Promise<GenerateScheduleResult> {
    return this.notReady('generate_schedule')
  }

  answerDoubt(_input: AnswerDoubtInput): Promise<AnswerDoubtResult> {
    return this.notReady('answer_question')
  }
}

export class AiNotConfiguredError extends Error {
  readonly code = 'AI_NOT_CONFIGURED'
  readonly capability: string

  constructor(capability: string) {
    super(
      `Capacidade de IA "${capability}" ainda não está integrada. ` +
        'Configure um AiProvider (ex.: OpenAI) em lib/ai.',
    )
    this.name = 'AiNotConfiguredError'
    this.capability = capability
  }
}

let activeProvider: AiProvider = new StubAiProvider()

/** Permite injetar OpenAiProvider no futuro sem alterar os serviços. */
export function setAiProvider(provider: AiProvider): void {
  activeProvider = provider
}

export function getAiProvider(): AiProvider {
  return activeProvider
}
