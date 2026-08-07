/**
 * consumer_integration/ports/knowledge-services.port — contrato de consumo KS.
 *
 * PR-CI-02: alias do contrato público Knowledge Services.
 * Não duplica DTOs do Knowledge Layer. Sem lógica. Sem segunda porta.
 */

import type { KnowledgeServices } from '@/knowledge_layer'

/**
 * Port de consumo — reutiliza exclusivamente a superfície pública
 * `@/knowledge_layer` (`KnowledgeServices`).
 */
export type KnowledgeServicesPort = KnowledgeServices

/** Dependência estrutural injetada nos consumers (acesso ao contrato; sem wiring funcional). */
export type ConsumerKnowledgeDeps = {
  knowledgeServices: KnowledgeServicesPort
}
