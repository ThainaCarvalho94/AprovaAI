/**
 * ParserRegistryPort — registro de DocumentParserAdapter (PR-DOC2-02).
 *
 * Registra adapters; não executa parsing.
 */

import type { DocumentParserAdapterPort } from './document-parser-adapter.port'
import type { DocumentFormat, ParserAdapterName } from './public-types'

export type ParserRegistryPort = {
  /** Registra um adapter (idempotente por format). */
  register(adapter: DocumentParserAdapterPort): void

  /** Resolve adapter por formato — null se ausente. */
  resolve(format: DocumentFormat | string): DocumentParserAdapterPort | null

  /** Lista adapters registrados (ordem de registro). */
  list(): readonly DocumentParserAdapterPort[]

  /** Nomes dos adapters registrados. */
  registeredNames(): readonly ParserAdapterName[]

  /** True se formato tem adapter registrado. */
  has(format: DocumentFormat | string): boolean
}
