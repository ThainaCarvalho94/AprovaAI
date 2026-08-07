/**
 * ParserRegistryService — registra DocumentParserAdapter (PR-DOC2-02).
 *
 * Registro estrutural. Nenhum parse executado.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import type { ParserRegistryPort } from '../ports/parser-registry.port'
import type {
  DocumentFormat,
  ParserAdapterName,
} from '../ports/public-types'
import { DocumentProcessingError } from './errors'

export function createParserRegistryService(
  adapters: readonly DocumentParserAdapterPort[] = [],
): ParserRegistryPort {
  const byFormat = new Map<DocumentFormat, DocumentParserAdapterPort>()
  const order: DocumentParserAdapterPort[] = []

  const registry: ParserRegistryPort = {
    register(adapter: DocumentParserAdapterPort): void {
      if (!adapter?.format || !adapter?.name) {
        throw new DocumentProcessingError(
          'INVALID_CONTRACT',
          'Parser Registry: adapter sem name/format.',
        )
      }
      if (byFormat.has(adapter.format)) {
        // Idempotente: substitui mantendo posição.
        const idx = order.findIndex((a) => a.format === adapter.format)
        if (idx >= 0) order[idx] = adapter
        byFormat.set(adapter.format, adapter)
        return
      }
      byFormat.set(adapter.format, adapter)
      order.push(adapter)
    },

    resolve(format: DocumentFormat | string): DocumentParserAdapterPort | null {
      return byFormat.get(format as DocumentFormat) ?? null
    },

    list(): readonly DocumentParserAdapterPort[] {
      return [...order]
    },

    registeredNames(): readonly ParserAdapterName[] {
      return order.map((a) => a.name)
    },

    has(format: DocumentFormat | string): boolean {
      return byFormat.has(format as DocumentFormat)
    },
  }

  for (const adapter of adapters) {
    registry.register(adapter)
  }

  return registry
}
