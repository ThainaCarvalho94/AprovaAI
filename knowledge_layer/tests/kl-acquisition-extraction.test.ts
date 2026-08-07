/**
 * PR-KA-06 — Extraction Runtime (AT-KA-04).
 *
 * Valida:
 * - resolução de Source
 * - criação/resolução de Document
 * - criação de Version
 * - criação de Chunk
 * - cadeia canônica preservada
 * - ausência de Publication
 * - ausência de Search
 * - ausência de Intelligence
 * - runtime termina em ready_for_publication_preparation
 *
 * Executar: npm run test:kl-acquisition-extraction
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  ACQUISITION_JOB_TRANSITIONS,
  ACQUISITION_RUNTIME_META,
  canTransitionAcquisitionJob,
  createAcquisitionRuntime,
  isAcquisitionJobTerminal,
  KlAcquisitionError,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_SERVICES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
  type ExtractionNeed,
  type NormalizationNeed,
  type ValidationNeed,
} from '../acquisition'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

const BASE_REQUEST = {
  intent: 'admit',
  channel: 'manual' as const,
  scope: { workspace_id: 'ws-1', user_id: 'u-1', scope: 'personal' },
  source: {
    kind: 'personal' as const,
    label: 'Apostila',
    external_ref: 'ref-1',
  },
  format_hint: 'pdf',
}

function validValidationNeed(jobId: string): ValidationNeed {
  return {
    job_id: jobId,
    file_ref: 'asset-ref-1',
    checksum: 'sha256:abc',
    size_bytes: 1024,
  }
}

function validNormalizationNeed(jobId: string): NormalizationNeed {
  return {
    job_id: jobId,
    filename: 'Minha Apostila Final.PDF',
    mime_hint: null,
    encoding_hint: null,
    language_hint: null,
  }
}

function validExtractionNeed(jobId: string): ExtractionNeed {
  return {
    job_id: jobId,
    title: 'Minha Apostila Final',
    document_type: 'pdf',
    content_ref: 'content-ref-1',
    content_text: 'Bloco A estrutural.\n\nBloco B estrutural.',
    filename: 'Minha_Apostila_Final.pdf',
    format: 'pdf',
  }
}

async function readyForExtraction(
  runtime: ReturnType<typeof createAcquisitionRuntime>,
  overrides: Partial<typeof BASE_REQUEST> = {},
) {
  const pending = await runtime.acquisition.createJob({
    ...BASE_REQUEST,
    ...overrides,
    scope: { ...BASE_REQUEST.scope, ...(overrides.scope ?? {}) },
    source: { ...BASE_REQUEST.source, ...(overrides.source ?? {}) },
  })
  await runtime.acquisition.accept(pending.job_id)
  await runtime.acquisition.markReadyForValidation(pending.job_id)
  const validated = await runtime.validation.validate(
    validValidationNeed(pending.job_id),
  )
  assert.equal(validated.accepted, true)
  await runtime.normalization.normalize(
    validNormalizationNeed(pending.job_id),
  )
  const job = await runtime.acquisition.getJob(pending.job_id)
  assert.equal(job.state, 'ready_for_extraction')
  return job
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(ACQUISITION_RUNTIME_META.status, 'acquisition-runtime-complete')
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.search, 'search-runtime-complete')
  assert.equal(
    ACQUISITION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.extraction, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.extraction, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.extractionPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.canonicalRead, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.canonicalWrite, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesIntelligence, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesPublication, false)
  console.log('ok — meta Acquisition Services Extension (PR-KA-09)')

  let seq = 0
  const runtime = createAcquisitionRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T20:00:${String(seq).padStart(2, '0')}.000Z`,
  })

  // ── extract → Source/Document/Version/Chunk → ready_for_publication_preparation
  const ready = await readyForExtraction(runtime)
  assert.equal(isAcquisitionJobTerminal(ready.state), false)

  const result = await runtime.extraction.extract(
    validExtractionNeed(ready.job_id),
  )
  assert.equal(result.extracted, true)
  assert.equal(result.next_state, 'ready_for_publication_preparation')
  assert.equal(result.source_id, ready.source_id)
  assert.equal(result.document.source_id, ready.source_id)
  assert.equal(result.document.workspace_id, 'ws-1')
  assert.equal(result.document.title, 'Minha Apostila Final')
  assert.equal(result.document.document_type, 'pdf')
  assert.equal(result.document.resolved_existing, false)
  assert.ok(result.document.document_id)
  assert.equal(result.version.document_id, result.document.document_id)
  assert.equal(result.version.version_number, 1)
  assert.ok(
    result.version.publication_state === 'draft' ||
      result.version.publication_state === 'processing',
  )
  assert.ok(result.chunks.length >= 1)
  assert.equal(result.chunks[0]?.document_id, result.document.document_id)
  assert.equal(result.chunks[0]?.version_id, result.version.version_id)
  assert.equal(result.summary.source_resolved, true)
  assert.equal(result.summary.document_created, true)
  assert.equal(result.summary.version_created, true)
  assert.ok(result.summary.chunks_created >= 1)
  assert.equal(result.metadata.wired, true)
  assert.equal(result.metadata.phase, 'PR-KA-06')
  assert.equal(result.metadata.status, 'publication-preparation-runtime')
  assert.equal(result.metadata.ocr, false)
  assert.equal(result.metadata.publication, false)
  assert.equal(result.metadata.publicationPreparation, true)
  assert.equal(result.metadata.search, false)
  assert.equal(result.metadata.intelligence, false)
  assert.equal(result.metadata.interpreted, false)
  assert.equal(result.metadata.embeddings, false)

  const after = await runtime.acquisition.getJob(ready.job_id)
  assert.equal(after.state, 'ready_for_publication_preparation')
  assert.equal(isAcquisitionJobTerminal(after.state), false)
  assert.deepEqual(
    after.history.map((h) => h.state),
    [
      'created',
      'pending',
      'accepted',
      'ready_for_validation',
      'validation_passed',
      'ready_for_normalization',
      'normalized',
      'ready_for_extraction',
      'extracted',
      'ready_for_publication_preparation',
    ],
  )
  console.log(
    'ok — extract → Source/Document/Version/Chunk → ready_for_publication_preparation',
  )

  // ── Cadeia canônica preservada ────────────────────────────────────────────
  for (const chunk of result.chunks) {
    const trail = await runtime.canonicalRead.resolveTrail({
      chunk_id: chunk.chunk_id,
      version_id: result.version.version_id,
      document_id: result.document.document_id,
    })
    assert.ok(trail, `trail para ${chunk.chunk_id}`)
    assert.equal(trail.source_id, result.source_id)
    assert.equal(trail.document_id, result.document.document_id)
    assert.equal(trail.version_id, result.version.version_id)
    assert.equal(trail.chunk_id, chunk.chunk_id)
  }
  assert.equal(result.issues.length, 0)
  console.log('ok — cadeia canônica Source → Document → Version → Chunk')

  // ── Resolução de Document existente (mesmo Source) ────────────────────────
  const ready2 = await readyForExtraction(runtime, {
    source: {
      kind: 'personal',
      label: 'Apostila',
      external_ref: 'ref-reuse',
    },
  })
  // Força mesmo source_id do primeiro job via segunda extração no mesmo source
  // (cada createJob registra Source nova). Reusa Document via find-by-source
  // no mesmo source: extrai duas vezes no mesmo job não é permitido;
  // simula resolveDocument direto após primeira extração.
  const source = await runtime.source.resolveSource(ready.source_id)
  const resolvedDoc = await runtime.extraction.resolveDocument(
    {
      ...validExtractionNeed(ready.job_id),
      title: 'Republicação',
    },
    source,
  )
  assert.equal(resolvedDoc.resolved_existing, true)
  assert.equal(resolvedDoc.document_id, result.document.document_id)

  const newVersion = await runtime.extraction.createVersion(
    {
      ...validExtractionNeed(ready2.job_id),
      content_text: 'Nova versão estrutural',
      content_ref: 'content-ref-2',
    },
    resolvedDoc,
  )
  assert.equal(newVersion.document_id, resolvedDoc.document_id)
  assert.equal(newVersion.version_number, 2)
  const chunks2 = await runtime.extraction.buildChunks(
    {
      ...validExtractionNeed(ready2.job_id),
      content_text: 'Nova versão estrutural',
      content_ref: 'content-ref-2',
    },
    newVersion,
  )
  assert.ok(chunks2.length >= 1)
  assert.equal(chunks2[0]?.version_id, newVersion.version_id)
  console.log('ok — resolve Document existente; nova Version + Chunks')

  // ── buildExtractionResult só estrutura (não altera Job) ───────────────────
  const ready3 = await readyForExtraction(runtime)
  const built = runtime.extraction.buildExtractionResult(
    validExtractionNeed(ready3.job_id),
    ready3.source_id,
    {
      document_id: 'doc-x',
      workspace_id: 'ws-1',
      source_id: ready3.source_id,
      title: 'X',
      document_type: 'pdf',
      scope: 'personal',
      publication_state: 'draft',
      current_version_id: null,
      resolved_existing: false,
    },
    {
      version_id: 'ver-x',
      document_id: 'doc-x',
      version_number: 1,
      publication_state: 'draft',
      content_hash: null,
    },
    [
      {
        chunk_id: 'chk-x',
        version_id: 'ver-x',
        document_id: 'doc-x',
        ordinal: 0,
        content_ref: null,
        text: 'x',
      },
    ],
  )
  assert.equal(built.extracted, true)
  assert.equal(built.next_state, 'ready_for_publication_preparation')
  const untouched = await runtime.acquisition.getJob(ready3.job_id)
  assert.equal(untouched.state, 'ready_for_extraction')
  console.log('ok — buildExtractionResult só estrutura')

  // ── INVALID_STATE se não ready_for_extraction ─────────────────────────────
  await assert.rejects(
    () => runtime.extraction.extract(validExtractionNeed(ready.job_id)),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  console.log('ok — INVALID_STATE fora de ready_for_extraction')

  // ── Transições Extraction ─────────────────────────────────────────────────
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_extraction, [
    'extracted',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.extracted, [
    'ready_for_publication_preparation',
  ])
  assert.deepEqual(
    ACQUISITION_JOB_TRANSITIONS.ready_for_publication_preparation,
    ['publication_prepared'],
  )
  assert.equal(
    canTransitionAcquisitionJob('ready_for_extraction', 'extracted'),
    true,
  )
  assert.equal(
    canTransitionAcquisitionJob(
      'extracted',
      'ready_for_publication_preparation',
    ),
    true,
  )
  assert.equal(
    isAcquisitionJobTerminal('ready_for_publication_preparation'),
    false,
  )
  assert.equal(isAcquisitionJobTerminal('extracted'), false)
  console.log('ok — transições Extraction determinísticas')

  // ── Ausência de Publication / Search / Intelligence ───────────────────────
  assert.equal(
    typeof runtime.publicationPreparation.preparePublication,
    'function',
  )

  const extractionSrc = read(
    'knowledge_layer/acquisition/services/extraction.service.ts',
  )
  assert.doesNotMatch(
    extractionSrc,
    /\b(publish|embed|recommend|interpret|search|authorize)\s*\(/i,
  )
  assert.doesNotMatch(
    extractionSrc,
    /\b(KlDocumentSnapshot|KlVersionSnapshot|DocumentRepository|VersionRepository|ChunkRepository|createSearchRuntime|createIntelligenceRuntime)\b/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/ports/public-types.ts'),
    /\b(KlSearchResultView|KlInterpretationView|KlRecommendationView|KlDocumentView|KlVersionView)\b/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/internal/structural-extraction-policy.ts'),
    /\b(openai|tesseract|embed|tokenize)\s*\(/i,
  )
  console.log(
    'ok — zero Publication / Search / Intelligence / embeddings / OCR inteligente',
  )

  // ── Runtimes inferiores intactos ──────────────────────────────────────────
  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.match(
    read('consumer_integration/runtime-meta.ts'),
    /consumer-integration-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/index.ts'),
    /from\s+['"]\.\/acquisition/,
  )
  console.log(
    'ok — Foundation / Search / Intelligence / CI intactos; KS sem export Acquisition',
  )

  console.log(
    'ok — kl-acquisition-extraction (AT-KA-04) — Extraction Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
