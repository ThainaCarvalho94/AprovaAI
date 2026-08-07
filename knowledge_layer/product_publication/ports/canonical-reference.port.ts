/**
 * knowledge_layer/product_publication/ports/canonical-reference.port
 *
 * Port de leitura exclusiva de Knowledge Services · versions (PR-PUB-08).
 * Resolve referências canônicas opacas — nunca cria Version / Document / Chunk.
 * Sem Search / Intelligence / Acquisition internals / createAcquisitionRuntime.
 */

import type { VersionServicePort } from '@/knowledge_layer'

/**
 * Superfície mínima KS.versions para resolução de referências canônicas.
 * History observa; Foundation permanece dona da verdade de Version.
 */
export type CanonicalReferencePort = Pick<
  VersionServicePort,
  'getById' | 'getHistory' | 'getCurrentForDocument' | 'isReady'
>
