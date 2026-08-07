/**
 * LE-12 / PR-S2-06 — Port interno de Intelligence (snapshot Contest).
 *
 * Único caminho do Learning Engine para intelligenceRepository.
 * Applications NÃO importam intelligenceRepository nem este módulo
 * (ESLint LE-11/LE-12).
 */
import {
  intelligenceRepository,
  type IntelligenceSnapshot,
} from '@/repositories/intelligence.repository'

export type { IntelligenceSnapshot }

export const intelligencePort = {
  loadSnapshot(
    userContestId?: string | null,
    userId?: string,
  ): Promise<IntelligenceSnapshot> {
    return intelligenceRepository.loadSnapshot(userContestId, userId)
  },
}
