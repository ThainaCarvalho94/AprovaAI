/**
 * PR-KA-04 — Normalization Runtime (AT-KA-03).
 *
 * Valida:
 * - metadata normalizada
 * - mime normalizado
 * - encoding normalizado
 * - filename normalizado
 * - regras determinísticas
 * - runtime termina em ready_for_extraction
 * - nenhum conteúdo interpretado
 * - nenhum chunk criado
 *
 * Executar: npm run test:kl-acquisition-normalization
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
  STRUCTURAL_DEFAULT_ENCODING,
  STRUCTURAL_DEFAULT_LANGUAGE,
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

async function readyForNormalization(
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
  const job = await runtime.acquisition.getJob(pending.job_id)
  assert.equal(job.state, 'ready_for_normalization')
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
  assert.equal(ACQUISITION_RUNTIME_META.upload, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.normalization, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.normalization, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.normalizationPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesDocument, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesVersion, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesChunk, false)
  console.log('ok — meta Normalization sob Acquisition Services Extension (PR-KA-09)')

  let seq = 0
  const runtime = createAcquisitionRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T18:00:${String(seq).padStart(2, '0')}.000Z`,
  })

  // ── Normalização → ready_for_extraction ───────────────────────────────────
  const ready = await readyForNormalization(runtime)
  assert.equal(isAcquisitionJobTerminal(ready.state), false)

  const result = await runtime.normalization.normalize(
    validNormalizationNeed(ready.job_id),
  )
  assert.equal(result.normalized, true)
  assert.equal(result.next_state, 'ready_for_extraction')
  assert.equal(result.descriptor.filename, 'Minha_Apostila_Final.pdf')
  assert.equal(result.descriptor.extension, 'pdf')
  assert.equal(result.descriptor.mime, 'application/pdf')
  assert.equal(result.descriptor.encoding, STRUCTURAL_DEFAULT_ENCODING)
  assert.equal(result.descriptor.language, STRUCTURAL_DEFAULT_LANGUAGE)
  assert.equal(result.descriptor.format, 'pdf')
  assert.ok(result.rules.length >= 6)
  assert.ok(result.summary.applied >= 6)
  assert.ok(result.summary.placeholders >= 1)
  assert.equal(result.metadata.wired, true)
  assert.equal(result.metadata.phase, 'PR-KA-06')
  assert.equal(result.metadata.status, 'publication-preparation-runtime')
  assert.equal(result.metadata.ocr, false)
  assert.equal(result.metadata.processing, false)
  assert.equal(result.metadata.extraction, true)
  assert.equal(result.metadata.publication, false)
  assert.equal(result.metadata.interpreted, false)
  assert.equal(result.metadata.chunking, false)

  const after = await runtime.acquisition.getJob(ready.job_id)
  assert.equal(after.state, 'ready_for_extraction')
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
    ],
  )
  assert.equal(after.metadata.normalization, true)
  assert.equal(after.metadata.extraction, true)
  console.log('ok — normalize → normalized → ready_for_extraction')

  // ── Metadata / MIME / encoding / filename (métodos independentes) ─────────
  const ready2 = await readyForNormalization(runtime, { format_hint: 'docx' })
  const need2: NormalizationNeed = {
    job_id: ready2.job_id,
    filename: 'C:\\\\docs\\\\Edital 2026.DOCX',
    mime_hint: 'Application/VND.openxmlformats-officedocument.wordprocessingml.document',
    encoding_hint: 'UTF8',
    language_hint: 'pt',
  }

  const metaRule = await runtime.normalization.normalizeMetadata(need2)
  assert.equal(metaRule.id, 'metadata_canonical')
  assert.equal(metaRule.applied, true)
  assert.equal(metaRule.output, 'docx')

  const mimeRule = await runtime.normalization.normalizeMime(need2)
  assert.equal(mimeRule.id, 'mime_canonical')
  assert.equal(
    mimeRule.output,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  )

  const encodingRule = await runtime.normalization.normalizeEncoding(need2)
  assert.equal(encodingRule.id, 'encoding_canonical')
  assert.equal(encodingRule.output, 'utf-8')
  assert.equal(encodingRule.placeholder, false)

  const filenameRule = await runtime.normalization.normalizeFilename(need2)
  assert.equal(filenameRule.id, 'filename_canonical')
  assert.equal(filenameRule.output, 'Edital_2026.docx')

  const built = runtime.normalization.buildNormalizationResult(
    need2,
    [metaRule, mimeRule, encodingRule, filenameRule],
    {
      filename: 'Edital_2026.docx',
      extension: 'docx',
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      encoding: 'utf-8',
      language: 'pt',
      format: 'docx',
    },
  )
  assert.equal(built.normalized, true)
  assert.equal(built.next_state, 'ready_for_extraction')
  assert.equal(built.descriptor.filename, 'Edital_2026.docx')
  // buildNormalizationResult não altera o Job
  const untouched = await runtime.acquisition.getJob(ready2.job_id)
  assert.equal(untouched.state, 'ready_for_normalization')
  console.log('ok — metadata/mime/encoding/filename; buildNormalizationResult só estrutura')

  // ── Regras determinísticas + idioma placeholder ───────────────────────────
  const ready3 = await readyForNormalization(runtime, { format_hint: 'TXT' })
  const det = await runtime.normalization.normalize({
    job_id: ready3.job_id,
    filename: null,
    mime_hint: null,
    encoding_hint: 'latin1',
    language_hint: null,
  })
  assert.equal(det.descriptor.filename, 'content.txt')
  assert.equal(det.descriptor.extension, 'txt')
  assert.equal(det.descriptor.mime, 'text/plain')
  assert.equal(det.descriptor.encoding, 'iso-8859-1')
  assert.equal(det.descriptor.language, STRUCTURAL_DEFAULT_LANGUAGE)
  assert.equal(det.descriptor.format, 'txt')
  assert.ok(
    det.rules.some(
      (r) => r.id === 'language_placeholder' && r.placeholder === true,
    ),
  )
  assert.ok(
    det.issues.some((i) => i.rule_id === 'language_placeholder'),
  )

  // Job já saiu de ready_for_normalization — re-normalize é INVALID_STATE
  await assert.rejects(
    () =>
      runtime.normalization.normalize(validNormalizationNeed(ready3.job_id)),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  console.log('ok — regras determinísticas; idioma placeholder; INVALID_STATE')

  // ── Transições Normalization ──────────────────────────────────────────────
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_normalization, [
    'normalized',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.normalized, [
    'ready_for_extraction',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_extraction, [
    'extracted',
  ])
  assert.equal(
    canTransitionAcquisitionJob('ready_for_normalization', 'normalized'),
    true,
  )
  assert.equal(
    canTransitionAcquisitionJob('normalized', 'ready_for_extraction'),
    true,
  )
  assert.equal(
    canTransitionAcquisitionJob('ready_for_extraction', 'normalized'),
    false,
  )
  assert.equal(isAcquisitionJobTerminal('ready_for_normalization'), false)
  assert.equal(isAcquisitionJobTerminal('ready_for_extraction'), false)
  console.log('ok — transições Normalization determinísticas')

  // ── Normalization não interpreta; PubPrep wired sem publicar ──────────────
  assert.equal(typeof runtime.extraction.extract, 'function')
  assert.equal(
    typeof runtime.publicationPreparation.preparePublication,
    'function',
  )

  const normalizationSrc = read(
    'knowledge_layer/acquisition/services/normalization.service.ts',
  )
  assert.doesNotMatch(
    normalizationSrc,
    /\b(ocr|parse|chunk|embed|publish|upload|interpret|recommend|search)\s*\(/i,
  )
  assert.doesNotMatch(
    normalizationSrc,
    /\b(KlDocument|KlVersion|KlChunk|DocumentRepository|VersionRepository|ChunkRepository)\b/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/ports/public-types.ts'),
    /\b(export type (Document|Version|Chunk|Knowledge)|KlDocument|KlVersion|KlChunk)\b/,
  )
  assert.doesNotMatch(
    read(
      'knowledge_layer/acquisition/internal/structural-normalization-policy.ts',
    ),
    /\b(detectLanguage|embed|tokenize|tesseract)\s*\(/i,
  )
  console.log(
    'ok — zero OCR/interpretação em Normalization; PubPrep wired sem publicar',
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
    'ok — kl-acquisition-normalization (AT-KA-03) — Normalization Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
