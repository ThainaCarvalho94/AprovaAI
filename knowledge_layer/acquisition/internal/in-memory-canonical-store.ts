/**
 * knowledge_layer/acquisition/internal/in-memory-canonical-store
 *
 * Store estrutural em memória para CanonicalReadPort + CanonicalWritePort.
 * Projeção dos contratos públicos KL — sem SQL, sem Aggregates Foundation,
 * sem Repositories, sem publication, sem Search.
 */

import type { CanonicalReadPort } from '../ports/canonical-read.port'
import type {
  CanonicalCreateChunkInput,
  CanonicalCreateDocumentInput,
  CanonicalCreateVersionInput,
  CanonicalWritePort,
} from '../ports/canonical-write.port'
import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
} from '../ports/public-types'

export type CanonicalStore = CanonicalReadPort & CanonicalWritePort

export function createInMemoryCanonicalStore(): CanonicalStore {
  const documents = new Map<string, ExtractedDocument>()
  const versions = new Map<string, ExtractedVersion>()
  const chunks = new Map<string, ExtractedChunk>()
  /** workspace_id::source_id → document_id */
  const bySource = new Map<string, string>()

  function sourceKey(workspaceId: string, sourceId: string): string {
    return `${workspaceId}::${sourceId}`
  }

  return {
    async findDocumentBySource(
      workspaceId: string,
      sourceId: string,
    ): Promise<ExtractedDocument | null> {
      const id = bySource.get(sourceKey(workspaceId, sourceId))
      if (!id) return null
      const doc = documents.get(id)
      if (!doc) return null
      return { ...doc, resolved_existing: true }
    },

    async getDocument(documentId: string): Promise<ExtractedDocument | null> {
      const doc = documents.get(documentId)
      return doc ? { ...doc } : null
    },

    async getVersion(versionId: string): Promise<ExtractedVersion | null> {
      const version = versions.get(versionId)
      return version ? { ...version } : null
    },

    async listVersionsByDocument(
      documentId: string,
    ): Promise<readonly ExtractedVersion[]> {
      return [...versions.values()]
        .filter((v) => v.document_id === documentId)
        .sort((a, b) => a.version_number - b.version_number)
        .map((v) => ({ ...v }))
    },

    async listChunksByVersion(
      versionId: string,
    ): Promise<readonly ExtractedChunk[]> {
      return [...chunks.values()]
        .filter((c) => c.version_id === versionId)
        .sort((a, b) => a.ordinal - b.ordinal)
        .map((c) => ({ ...c }))
    },

    async resolveTrail(input: {
      chunk_id: string
      version_id: string
      document_id: string
    }) {
      const chunk = chunks.get(input.chunk_id)
      const version = versions.get(input.version_id)
      const document = documents.get(input.document_id)
      if (!chunk || !version || !document) return null
      if (chunk.version_id !== version.version_id) return null
      if (chunk.document_id !== document.document_id) return null
      if (version.document_id !== document.document_id) return null
      return {
        chunk_id: chunk.chunk_id,
        version_id: version.version_id,
        document_id: document.document_id,
        source_id: document.source_id,
      }
    },

    async createDocument(
      input: CanonicalCreateDocumentInput,
    ): Promise<ExtractedDocument> {
      const doc: ExtractedDocument = {
        document_id: input.document_id,
        workspace_id: input.workspace_id,
        source_id: input.source_id,
        title: input.title,
        document_type: input.document_type,
        scope: input.scope,
        publication_state: 'draft',
        current_version_id: null,
        resolved_existing: false,
      }
      documents.set(doc.document_id, doc)
      bySource.set(sourceKey(input.workspace_id, input.source_id), doc.document_id)
      return { ...doc }
    },

    async createVersion(
      input: CanonicalCreateVersionInput,
    ): Promise<ExtractedVersion> {
      const version: ExtractedVersion = {
        version_id: input.version_id,
        document_id: input.document_id,
        version_number: input.version_number,
        publication_state: 'draft',
        content_hash: input.content_hash,
      }
      versions.set(version.version_id, version)
      return { ...version }
    },

    async createChunks(
      inputs: readonly CanonicalCreateChunkInput[],
    ): Promise<readonly ExtractedChunk[]> {
      const created: ExtractedChunk[] = []
      for (const input of inputs) {
        const chunk: ExtractedChunk = {
          chunk_id: input.chunk_id,
          version_id: input.version_id,
          document_id: input.document_id,
          ordinal: input.ordinal,
          content_ref: input.content_ref,
          text: input.text,
        }
        chunks.set(chunk.chunk_id, chunk)
        created.push({ ...chunk })
      }
      return created
    },

    async linkVersionAsCurrent(
      documentId: string,
      versionId: string,
    ): Promise<ExtractedDocument> {
      const doc = documents.get(documentId)
      if (!doc) {
        throw new Error(`Canonical store: document não encontrado: ${documentId}`)
      }
      const version = versions.get(versionId)
      if (!version) {
        throw new Error(`Canonical store: version não encontrada: ${versionId}`)
      }
      const updated: ExtractedDocument = {
        ...doc,
        current_version_id: versionId,
        publication_state: 'processing',
      }
      documents.set(documentId, updated)
      versions.set(versionId, {
        ...version,
        publication_state: 'processing',
      })
      return { ...updated }
    },
  }
}
