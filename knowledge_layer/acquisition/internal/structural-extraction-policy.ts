/**
 * knowledge_layer/acquisition/internal/structural-extraction-policy
 *
 * Política estrutural padrão (PR-KA-05).
 * Extração determinística — nunca interpreta conteúdo.
 * Sem OCR inteligente, sem IA, sem embeddings.
 */

import type {
  ExtractionPolicyPort,
  PlannedStructuralChunk,
} from '../ports/extraction-policy.port'

function stripPath(name: string): string {
  const parts = name.split(/[/\\]/)
  return parts[parts.length - 1] ?? name
}

function stemFromFilename(filename: string | null): string | null {
  if (filename == null || filename.trim() === '') return null
  const base = stripPath(filename.trim())
  const dot = base.lastIndexOf('.')
  const stem = dot > 0 ? base.slice(0, dot) : base
  const cleaned = stem.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  return cleaned || null
}

/** Hash estrutural simples (não criptográfico) — identidade declarada. */
function structuralHash(value: string): string {
  let h = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `struct:${(h >>> 0).toString(16).padStart(8, '0')}`
}

export function createStructuralExtractionPolicy(): ExtractionPolicyPort {
  return {
    resolveTitle(
      titleHint: string | null,
      filename: string | null,
      sourceLabel: string | null,
    ): string {
      if (titleHint != null && titleHint.trim() !== '') {
        return titleHint.trim()
      }
      const fromFile = stemFromFilename(filename)
      if (fromFile) return fromFile
      if (sourceLabel != null && sourceLabel.trim() !== '') {
        return sourceLabel.trim()
      }
      return 'untitled'
    },

    resolveDocumentType(
      typeHint: string | null,
      formatHint: string | null,
    ): string {
      if (typeHint != null && typeHint.trim() !== '') {
        return typeHint.trim().toLowerCase()
      }
      if (formatHint != null && formatHint.trim() !== '') {
        return formatHint.trim().toLowerCase()
      }
      return 'document'
    },

    planChunks(
      contentText: string | null,
      contentRef: string | null,
    ): readonly PlannedStructuralChunk[] {
      const text =
        contentText != null && contentText.trim() !== ''
          ? contentText.trim()
          : null
      const ref =
        contentRef != null && contentRef.trim() !== ''
          ? contentRef.trim()
          : null

      // Segmentação estrutural mínima: blocos separados por linha em branco.
      // Sem OCR; sem IA; sem embeddings.
      if (text != null && text.includes('\n\n')) {
        const parts = text
          .split(/\n\n+/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0)
        if (parts.length > 1) {
          return parts.map((part, i) => ({
            ordinal: i,
            text: part,
            content_ref: ref,
          }))
        }
      }

      return [
        {
          ordinal: 0,
          text,
          content_ref: ref,
        },
      ]
    },

    contentHash(
      contentText: string | null,
      contentRef: string | null,
    ): string | null {
      const material =
        (contentText != null && contentText.trim() !== ''
          ? contentText.trim()
          : null) ??
        (contentRef != null && contentRef.trim() !== ''
          ? contentRef.trim()
          : null)
      if (material == null) return null
      return structuralHash(material)
    },

    nextVersionNumber(existingCount: number): number {
      const n = Number.isFinite(existingCount) ? Math.max(0, existingCount) : 0
      return n + 1
    },
  }
}
