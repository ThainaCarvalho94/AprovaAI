/**
 * Asset — origem física interna (PR-KL-03).
 *
 * Asset nunca é superfície de consumo, Citation, Graph ou Search.
 * Contratos de repositório expõem Asset apenas para Acquisition/Storage internos.
 */

import { KlInvariantError } from '../invariants'

export const KL_ASSET_SURFACE = {
  public: false as const,
  citation: false as const,
  search: false as const,
  graph: false as const,
  consumers: false as const,
  acquisitionInternal: true as const,
} as const

/** Qualquer tentativa de projetar Asset para superfície futura-ready falha. */
export function assertAssetNotOnSurface(context: string): never {
  throw new KlInvariantError(
    'ASSET_INTERNAL_ONLY',
    `Asset é interno — proibido em superfície (${context})`,
  )
}

export function isAssetAllowedOnSurface(): false {
  return false
}
