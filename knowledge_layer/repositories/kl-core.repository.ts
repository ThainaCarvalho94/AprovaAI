/**
 * knowledge_layer/repositories/kl-core.repository — acesso canônico.
 *
 * PR-KL-02: estrutura mínima / ownership de schema.
 * PR-KL-03: contratos mínimos de Aggregate (sem queries, sem superfície de busca).
 *
 * Ownership: schema kl_core apenas.
 * Applications NÃO importam este módulo (Boundary Freeze).
 * Asset permanece interno — nunca projetado para superfície.
 */

import { KL_CORE_STRUCTURES } from '../constants/schemas'
import type {
  KlChunkSnapshot,
  KlDocumentSnapshot,
  KlVersionSnapshot,
} from '../core'
import type {
  KlAssetRow,
  KlChunkRow,
  KlDocumentRow,
  KlPublicationStateDocument,
  KlPublicationStateVersion,
  KlSourceRow,
  KlVersionRow,
  KlWorkspaceRow,
} from '../types/persistence'

/** Handles tipados das estruturas físicas. */
export type KlCoreRepositoryHandles = {
  workspace: KlWorkspaceRow
  source: KlSourceRow
  document: KlDocumentRow
  version: KlVersionRow
  chunk: KlChunkRow
  asset: KlAssetRow
}

/**
 * Contratos mínimos — assinaturas de domínio para Storage interno.
 * Sem implementação de I/O nesta PR (sem client SQL / queries).
 */
export type KlSourceRepositoryContract = {
  /** Registra Source (procedência). */
  register(input: {
    source_id: string
    workspace_id: string
    source_type: string
  }): KlSourceRow
  /** Soft-path: descontinua Source (não hard delete). */
  discontinue(source_id: string): KlSourceRow
}

export type KlDocumentRepositoryContract = {
  create(input: {
    document_id: string
    workspace_id: string
    source_id: string
    title: string
    document_type: string
  }): KlDocumentSnapshot
  /**
   * Cutover: exatamente uma current_version.
   * Exige Version ready do mesmo Document.
   */
  setCurrentVersion(
    document_id: string,
    version: KlVersionSnapshot,
  ): KlDocumentSnapshot
  /** Soft delete — preserva Versions/Chunks para Citations futuras. */
  softDelete(document_id: string, deletedAtIso: string): KlDocumentSnapshot
  transitionPublicationState(
    document_id: string,
    to: KlPublicationStateDocument,
  ): KlDocumentSnapshot
}

export type KlVersionRepositoryContract = {
  /** Append-only: nova Version draft (nunca overwrite de ready). */
  createDraft(input: {
    version_id: string
    document_id: string
    version_number: number
  }): KlVersionSnapshot
  transitionToProcessing(version_id: string): KlVersionSnapshot
  /** Freeze canônico → ready (conteúdo imutável daí em diante). */
  freeze(version_id: string): KlVersionSnapshot
  transitionAfterFreeze(
    version_id: string,
    to: Extract<KlPublicationStateVersion, 'superseded' | 'deprecated'>,
  ): KlVersionSnapshot
  /**
   * UPDATE de conteúdo — permitido só antes de ready.
   * Após Freeze: deve falhar (VERSION_CONTENT_IMMUTABLE).
   */
  updateContentBeforeFreeze(
    version_id: string,
    patch: { content_hash?: string | null; metadata?: Record<string, unknown> },
  ): KlVersionSnapshot
}

export type KlChunkRepositoryContract = {
  /** Append Chunk à Version em preparação; ownership fixo. */
  append(
    version: KlVersionSnapshot,
    input: {
      chunk_id: string
      content: string
      position: number
    },
  ): KlChunkSnapshot
  /**
   * Reassociação version_id é proibida em qualquer estado.
   * Após Freeze: UPDATE/DELETE também proibidos.
   */
  assertOwnedBy(chunk_id: string, version_id: string): void
}

/**
 * Asset — somente Acquisition/Storage internos.
 * Nunca retornado por superfície pública futura.
 */
export type KlAssetRepositoryContract = {
  readonly surface: 'internal-only'
  associate(input: {
    asset_id: string
    document_id: string
    version_id: string | null
    asset_type: string
  }): KlAssetRow
}

export type KlCoreRepositoryContracts = {
  source: KlSourceRepositoryContract
  document: KlDocumentRepositoryContract
  version: KlVersionRepositoryContract
  chunk: KlChunkRepositoryContract
  asset: KlAssetRepositoryContract
}

/**
 * Catálogo de operações contratadas (sem binding de I/O).
 * Implementação de persistência real entra com o Ingestion Job (PR-KL-04+).
 */
export const KL_CORE_REPOSITORY_CONTRACTS = {
  source: ['register', 'discontinue'] as const,
  document: [
    'create',
    'setCurrentVersion',
    'softDelete',
    'transitionPublicationState',
  ] as const,
  version: [
    'createDraft',
    'transitionToProcessing',
    'freeze',
    'transitionAfterFreeze',
    'updateContentBeforeFreeze',
  ] as const,
  chunk: ['append', 'assertOwnedBy'] as const,
  asset: ['associate'] as const,
} as const

export const KL_CORE_REPOSITORY = {
  schema: 'kl_core' as const,
  class: 'canonical' as const,
  structures: KL_CORE_STRUCTURES,
  status: 'contracts' as const,
  phase: 'PR-KL-03' as const,
  /** Contratos tipados; sem client SQL / queries nesta PR. */
  operations: 'contracts' as const,
  contracts: KL_CORE_REPOSITORY_CONTRACTS,
  assetSurface: 'internal-only' as const,
  exposesSearch: false as const,
  exposesPublicApi: false as const,
} as const
