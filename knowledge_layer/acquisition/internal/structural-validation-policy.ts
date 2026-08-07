/**
 * knowledge_layer/acquisition/internal/structural-validation-policy
 *
 * Política estrutural padrão (PR-KA-03).
 * Sem providers externos, sem storage, sem OCR, sem IA.
 */

import type { ValidationPolicyPort } from '../ports/validation-policy.port'
import type { AcquisitionChannel } from '../ports/public-types'
import { ACQUISITION_INTAKE_CHANNELS } from '../ports/public-types'

/** Formatos estruturalmente admitidos (KA-01 §5) — sem sniffing. */
export const STRUCTURAL_SUPPORTED_FORMATS = [
  'pdf',
  'image',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'text',
  'txt',
  'url',
  'markdown',
  'md',
  'doc',
  'docx',
  'office',
] as const

/** Limite estrutural placeholder (50 MiB). */
export const STRUCTURAL_MAX_SIZE_BYTES = 52_428_800

export function createStructuralValidationPolicy(): ValidationPolicyPort {
  const formats = new Set<string>(
    STRUCTURAL_SUPPORTED_FORMATS.map((f) => f.toLowerCase()),
  )
  const channels = new Set<string>(ACQUISITION_INTAKE_CHANNELS)

  return {
    isChannelAllowed(channel: AcquisitionChannel): boolean {
      return channels.has(channel)
    },

    isFormatSupported(formatHint: string | null): boolean {
      if (formatHint == null) return false
      const normalized = formatHint.trim().toLowerCase()
      if (!normalized) return false
      return formats.has(normalized)
    },

    isSizeAllowed(sizeBytes: number | null): boolean {
      if (sizeBytes == null) return true
      if (!Number.isFinite(sizeBytes) || sizeBytes < 0) return false
      return sizeBytes <= STRUCTURAL_MAX_SIZE_BYTES
    },

    supportedFormats(): readonly string[] {
      return [...STRUCTURAL_SUPPORTED_FORMATS]
    },

    maxSizeBytes(): number | null {
      return STRUCTURAL_MAX_SIZE_BYTES
    },
  }
}
