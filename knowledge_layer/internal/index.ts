/**
 * knowledge_layer/internal — adapters / ports internos.
 *
 * Reservado para adapters de infraestrutura (ex.: persistência wired).
 * Sem implementação na Sprint 1 Foundation Runtime.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export const KL_INTERNAL = {
  area: 'internal',
  status: 'reserved',
  sprint1Runtime: false as const,
} as const
