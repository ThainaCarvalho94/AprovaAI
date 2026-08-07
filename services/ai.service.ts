import { buildAiContestContextFromLearning, getAiProvider } from '@/lib/ai'
import { learningEngineService } from '@/learning_engine'
import { contentService } from '@/services/content.service'
import type { ChatMessage } from '@/types'
import type { AiCapabilityInfo } from '@/types/intelligence'
import type {
  AnswerDoubtInput,
  ExplainTopicInput,
  GenerateFlashcardsInput,
  GenerateMindmapInput,
  GenerateMockExamInput,
  GenerateScheduleInput,
  SummarizeTopicInput,
} from '@/lib/ai/types'

const CAPABILITIES: AiCapabilityInfo[] = [
  {
    capability: 'explain_topic',
    status: 'stub',
    label: 'Explicar assunto',
    description: 'Explica o conteúdo do assunto no contexto do concurso ativo.',
  },
  {
    capability: 'summarize_topic',
    status: 'stub',
    label: 'Criar resumo',
    description: 'Gera resumo objetivo do assunto para revisão rápida.',
  },
  {
    capability: 'generate_flashcards',
    status: 'stub',
    label: 'Criar flashcards',
    description: 'Produz flashcards a partir do assunto selecionado.',
  },
  {
    capability: 'generate_mindmap',
    status: 'stub',
    label: 'Gerar mapa mental',
    description: 'Estrutura um mapa mental hierárquico do tema.',
  },
  {
    capability: 'generate_mock_exam',
    status: 'stub',
    label: 'Gerar simulado',
    description: 'Monta um simulado alinhado ao peso das matérias do concurso.',
  },
  {
    capability: 'generate_schedule',
    status: 'stub',
    label: 'Cronograma personalizado',
    description: 'Cria cronograma multi-semanas respeitando meta diária e prova.',
  },
  {
    capability: 'answer_question',
    status: 'stub',
    label: 'Tirar dúvidas',
    description: 'Responde dúvidas considerando o concurso e o assunto ativos.',
  },
]

/**
 * Injeta contexto LE no transporte LLM (não é API de leitura para Applications).
 * LE-07 / PR-S2-08 — leitura de contexto pedagógico: `useAiContext` / `getAiContext`.
 */
async function resolveAiContest(userContestId?: string | null, userId?: string) {
  const aiContext = await learningEngineService.getAiContext(userContestId, userId)
  const contest = buildAiContestContextFromLearning(aiContext)
  return { aiContext, contest }
}

/**
 * Transporte LLM + stubs da UI.
 * Applications leem contexto pedagógico via `@/learning_engine` (`useAiContext`).
 * Este serviço não reexporta getAiContext (BP-13 fechado em PR-S2-08).
 */
export const aiService = {
  /** Mensagens mock da tela atual — até persistir em ai_conversations. */
  getMessages(): ChatMessage[] {
    return [
      {
        from: 'ai',
        text: 'Olá! Sou seu tutor de estudos. A IA ainda não está conectada — a arquitetura já está pronta para OpenAI.',
      },
      {
        from: 'user',
        text: 'Me explique o princípio da legalidade no Direito Administrativo.',
      },
      {
        from: 'ai',
        text: 'Quando a integração estiver ativa, eu responderei com base no seu concurso ativo e no assunto selecionado.',
      },
    ]
  },

  listCapabilities(): AiCapabilityInfo[] {
    const provider = getAiProvider()
    return CAPABILITIES.map((cap) => ({
      ...cap,
      status: provider.isEnabled ? 'ready' : 'stub',
    }))
  },

  isEnabled(): boolean {
    return getAiProvider().isEnabled
  },

  async explainTopic(
    input: Omit<ExplainTopicInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().explainTopic({ ...input, contest })
  },

  async summarizeTopic(
    input: Omit<SummarizeTopicInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().summarizeTopic({ ...input, contest })
  },

  async generateFlashcards(
    input: Omit<GenerateFlashcardsInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().generateFlashcards({ ...input, contest })
  },

  async generateMindmap(
    input: Omit<GenerateMindmapInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().generateMindmap({ ...input, contest })
  },

  async generateMockExam(
    input: Omit<GenerateMockExamInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().generateMockExam({
      ...input,
      userContestId: input.userContestId ?? contest.userContestId,
      contest,
    })
  },

  async generateSchedule(
    input: Omit<GenerateScheduleInput, 'contest'> & { userContestId?: string | null } = {
      userContestId: null,
    },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().generateSchedule({ ...input, contest })
  },

  async answerDoubt(
    input: Omit<AnswerDoubtInput, 'contest'> & { userContestId?: string | null },
  ) {
    const { contest } = await resolveAiContest(input.userContestId)
    return getAiProvider().answerDoubt({ ...input, contest })
  },

  /**
   * Conteúdo oficial do subassunto (pacote textual).
   * Não chama OpenAI — referência editorial separada do Learning Engine.
   */
  async getOfficialContentContext(officialSubtopicId: string) {
    return contentService.getAiContext(officialSubtopicId)
  },
}
