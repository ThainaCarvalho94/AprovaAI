/**
 * Placeholder do OpenAiProvider — NÃO implementar chamadas agora.
 *
 * Quando integrar:
 * - Instalar `openai` (SDK oficial)
 * - Ler OPENAI_API_KEY de variáveis de ambiente (somente server)
 * - Implementar cada método de AiProvider com prompts + schema JSON
 * - Injetar via setAiProvider(new OpenAiProvider(...))
 *
 * @see lib/ai/types.ts — contrato
 * @see lib/ai/provider.ts — registry
 */

import type { AiProvider } from '@/lib/ai/types'
import { StubAiProvider } from '@/lib/ai/provider'

export type OpenAiProviderConfig = {
  apiKey: string
  model?: string
  organization?: string
}

/**
 * Factory que hoje devolve o stub.
 * Substituir o corpo por `return new OpenAiProvider(config)` após a integração.
 */
export function createOpenAiProvider(_config?: OpenAiProviderConfig): AiProvider {
  return new StubAiProvider()
}
