/**
 * knowledge_layer/core — domínio canônico / Aggregates & Freeze Rules (PR-KL-03).
 *
 * Applications NÃO importam este diretório (Boundary Freeze).
 * Sem OCR, embeddings, Search, Retrieval, Publication Runtime, Consumers.
 */

export {
  KL_VERSION_FROZEN_STATES,
  KlInvariantError,
  assertNeverState,
  isVersionFrozen,
  isVersionReady,
} from './invariants'
export type { KlInvariantCode, KlSoftDeleteTarget } from './invariants'

export {
  KL_DOCUMENT_STATE_TRANSITIONS,
  KL_VERSION_IMMUTABLE_FIELDS,
  KL_VERSION_STATE_TRANSITIONS,
  assertCanFreeze,
  assertDocumentTransition,
  assertVersionTransition,
  canTransitionDocument,
  canTransitionVersion,
} from './freeze-rules'
export type { KlVersionImmutableField } from './freeze-rules'

export {
  KL_VERSION_AGGREGATE,
  applyVersionContentPatch,
  assertCanBecomeCurrent,
  assertVersionContentMutable,
  assertVersionStructuralStable,
  assertVersionUpdateAllowed,
  canBecomeCurrent,
  createVersionDraft,
  freezeVersion,
  requireNewVersionForStructuralChange,
  transitionFrozenVersion,
  transitionVersionToProcessing,
} from './aggregates/version.aggregate'
export type {
  KlCreateVersionDraftInput,
  KlVersionAggregateView,
  KlVersionContentPatch,
  KlVersionSnapshot,
} from './aggregates/version.aggregate'

export {
  KL_DOCUMENT_AGGREGATE,
  assertSingleCurrent,
  assertSoftDeleteOnly,
  assertUniqueCurrentAmong,
  createDocument,
  cutoverCurrentVersion,
  setCurrentVersion,
  softDeleteDocument,
  transitionDocumentState,
} from './aggregates/document.aggregate'
export type {
  KlCreateDocumentInput,
  KlDocumentSnapshot,
} from './aggregates/document.aggregate'

export {
  KL_CHUNK_OWNERSHIP,
  assertChunkBelongsToVersion,
  assertChunkMutable,
  assertChunkNotReassigned,
  assertChunkOrdering,
  assertChunkUpdateAllowed,
  assertUniformChunkOwnership,
  createChunk,
} from './aggregates/chunk.ownership'
export type {
  KlChunkSnapshot,
  KlCreateChunkInput,
} from './aggregates/chunk.ownership'

export {
  KL_ASSET_SURFACE,
  assertAssetNotOnSurface,
  isAssetAllowedOnSurface,
} from './aggregates/asset.internal'

export const KL_CORE = {
  area: 'core',
  phase: 'PR-KL-03',
  status: 'aggregates-freeze-rules',
  aggregateRoots: ['document', 'version'] as const,
  freezeEffect: 'ready-immutable' as const,
} as const
