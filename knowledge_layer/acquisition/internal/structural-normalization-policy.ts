/**
 * knowledge_layer/acquisition/internal/structural-normalization-policy
 *
 * Política estrutural padrão (PR-KA-04).
 * Padroniza representação — nunca interpreta conteúdo.
 * Sem providers externos, sem storage, sem OCR, sem IA.
 */

import type { NormalizationPolicyPort } from '../ports/normalization-policy.port'

/** Encoding padrão estrutural. */
export const STRUCTURAL_DEFAULT_ENCODING = 'utf-8'

/** Idioma placeholder — não detectado (ISO 639 undetermined). */
export const STRUCTURAL_DEFAULT_LANGUAGE = 'und'

/** Mapa determinístico format_hint / extensão → MIME. */
const FORMAT_TO_MIME: Readonly<Record<string, string>> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  image: 'image/*',
  text: 'text/plain',
  txt: 'text/plain',
  markdown: 'text/markdown',
  md: 'text/markdown',
  url: 'text/uri-list',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  office: 'application/octet-stream',
}

/** Aliases determinísticos de encoding. */
const ENCODING_ALIASES: Readonly<Record<string, string>> = {
  utf8: 'utf-8',
  'utf-8': 'utf-8',
  ascii: 'us-ascii',
  'us-ascii': 'us-ascii',
  latin1: 'iso-8859-1',
  'iso-8859-1': 'iso-8859-1',
}

function stripPath(name: string): string {
  const parts = name.split(/[/\\]/)
  return parts[parts.length - 1] ?? name
}

function extensionFromName(filename: string | null): string | null {
  if (filename == null) return null
  const base = stripPath(filename.trim())
  if (!base) return null
  const dot = base.lastIndexOf('.')
  if (dot <= 0 || dot === base.length - 1) return null
  return base.slice(dot + 1).toLowerCase()
}

export function createStructuralNormalizationPolicy(): NormalizationPolicyPort {
  return {
    canonicalizeExtension(
      filename: string | null,
      formatHint: string | null,
    ): string {
      const fromName = extensionFromName(filename)
      if (fromName) return fromName
      if (formatHint != null) {
        const hint = formatHint.trim().toLowerCase()
        if (hint === 'jpeg') return 'jpg'
        if (hint === 'markdown') return 'md'
        if (hint === 'text') return 'txt'
        if (hint === 'image') return 'png'
        if (hint === 'office') return 'bin'
        if (hint === 'url') return 'url'
        if (hint) return hint
      }
      return 'bin'
    },

    canonicalizeFilename(
      filename: string | null,
      extension: string,
    ): string {
      const ext = extension.trim().toLowerCase() || 'bin'
      let base =
        filename == null || filename.trim() === ''
          ? `content.${ext}`
          : stripPath(filename.trim())

      // Remove caracteres de controle / path residual.
      base = base.replace(/[\u0000-\u001f\u007f]/g, '')
      base = base.replace(/[<>:"|?*]+/g, '_')
      base = base.replace(/\s+/g, '_')

      if (!base || base === '.' || base === '..') {
        base = `content.${ext}`
      }

      const dot = base.lastIndexOf('.')
      const stem =
        dot > 0 ? base.slice(0, dot) : base.replace(/\.$/, '') || 'content'
      const safeStem = stem.replace(/^\.+/, '') || 'content'
      return `${safeStem}.${ext}`
    },

    canonicalizeMime(
      mimeHint: string | null,
      formatHint: string | null,
      extension: string | null,
    ): string {
      if (mimeHint != null && mimeHint.trim() !== '') {
        return mimeHint.trim().toLowerCase()
      }
      const key =
        (formatHint != null && formatHint.trim() !== ''
          ? formatHint.trim().toLowerCase()
          : null) ??
        (extension != null && extension.trim() !== ''
          ? extension.trim().toLowerCase()
          : null)
      if (key && FORMAT_TO_MIME[key]) return FORMAT_TO_MIME[key]
      return 'application/octet-stream'
    },

    canonicalizeEncoding(encodingHint: string | null): string {
      if (encodingHint == null || encodingHint.trim() === '') {
        return STRUCTURAL_DEFAULT_ENCODING
      }
      const key = encodingHint.trim().toLowerCase()
      return ENCODING_ALIASES[key] ?? key
    },

    canonicalizeLanguage(languageHint: string | null): string {
      if (languageHint == null || languageHint.trim() === '') {
        return STRUCTURAL_DEFAULT_LANGUAGE
      }
      // Placeholder: aceita declaração estrutural sem detectar conteúdo.
      return languageHint.trim().toLowerCase()
    },

    canonicalizeFormat(
      formatHint: string | null,
      extension: string,
    ): string {
      if (formatHint != null && formatHint.trim() !== '') {
        return formatHint.trim().toLowerCase()
      }
      return extension.trim().toLowerCase() || 'bin'
    },

    defaultEncoding(): string {
      return STRUCTURAL_DEFAULT_ENCODING
    },

    defaultLanguage(): string {
      return STRUCTURAL_DEFAULT_LANGUAGE
    },
  }
}
