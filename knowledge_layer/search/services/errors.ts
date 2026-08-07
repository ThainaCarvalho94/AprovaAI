/**
 * knowledge_layer/search/services/errors — erros de superfície do Search Runtime.
 *
 * Locais ao bounded context Search. Sem dependência da Foundation Runtime.
 */

export type KlSearchErrorCode =
  | 'NOT_WIRED'
  | 'FREEZE_REQUIRED'
  | 'EMBEDDING_NOT_FOUND'
  | 'EMBEDDING_INVALID_STATE'
  | 'EMBEDDING_ACTIVE_REQUIRED'
  | 'CHUNK_REQUIRED'
  | 'INDEX_NOT_FOUND'
  | 'INDEX_INVALID_STATE'
  | 'PROJECTION_REQUIRED'
  | 'INVALID_RETRIEVAL_SET'

export class KlSearchError extends Error {
  readonly code: KlSearchErrorCode

  constructor(code: KlSearchErrorCode, message: string) {
    super(message)
    this.name = 'KlSearchError'
    this.code = code
  }
}

/** Capability / adapter ainda não composto (skeleton PR-SR-01). */
export function notWired(operation: string): never {
  throw new KlSearchError(
    'NOT_WIRED',
    `Search Runtime: '${operation}' permanece NOT_WIRED (skeleton PR-SR-01).`,
  )
}

export function freezeRequired(operation: string, versionId: string): never {
  throw new KlSearchError(
    'FREEZE_REQUIRED',
    `Search Runtime: '${operation}' requer Freeze (VersionReady) para version_id=${versionId}.`,
  )
}

export function embeddingNotFound(embeddingId: string): never {
  throw new KlSearchError(
    'EMBEDDING_NOT_FOUND',
    `Search Runtime: embedding não encontrado: ${embeddingId}.`,
  )
}

export function embeddingInvalidState(
  embeddingId: string,
  expected: string,
  actual: string,
): never {
  throw new KlSearchError(
    'EMBEDDING_INVALID_STATE',
    `Search Runtime: embedding ${embeddingId} esperado ${expected}, atual ${actual}.`,
  )
}

export function embeddingActiveRequired(
  operation: string,
  chunkId: string,
): never {
  throw new KlSearchError(
    'EMBEDDING_ACTIVE_REQUIRED',
    `Search Runtime: '${operation}' exige Embedding Active para chunk_id=${chunkId}.`,
  )
}

export function chunkRequired(operation: string): never {
  throw new KlSearchError(
    'CHUNK_REQUIRED',
    `Search Runtime: '${operation}' exige chunk_id (I14 — sem Chunk → sem Embedding).`,
  )
}

export function indexNotFound(indexId: string): never {
  throw new KlSearchError(
    'INDEX_NOT_FOUND',
    `Search Runtime: search index não encontrado: ${indexId}.`,
  )
}

export function indexInvalidState(
  indexId: string,
  expected: string,
  actual: string,
): never {
  throw new KlSearchError(
    'INDEX_INVALID_STATE',
    `Search Runtime: search index ${indexId} esperado ${expected}, atual ${actual}.`,
  )
}

export function projectionRequired(operation: string, field: string): never {
  throw new KlSearchError(
    'PROJECTION_REQUIRED',
    `Search Runtime: '${operation}' exige ${field}.`,
  )
}

export function invalidRetrievalSet(reason: string): never {
  throw new KlSearchError(
    'INVALID_RETRIEVAL_SET',
    `Search Runtime: Context Assembly exige RetrievalSet válido — ${reason}.`,
  )
}
