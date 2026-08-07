/**
 * PR-KA-03 — Validation Runtime (AT-KA-02).
 *
 * Valida:
 * - validação aprovada / reprovada
 * - checks independentes
 * - issues estruturais
 * - regras determinísticas
 * - runtime termina em ready_for_normalization (handoff Normalization)
 * - nenhum processamento iniciado (OCR/parsing/extraction/publication)
 *
 * Executar: npm run test:kl-acquisition-validation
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
  STRUCTURAL_MAX_SIZE_BYTES,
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

function validNeed(jobId: string): ValidationNeed {
  return {
    job_id: jobId,
    file_ref: 'asset-ref-1',
    checksum: 'sha256:abc',
    size_bytes: 1024,
  }
}

async function readyJob(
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
  return runtime.acquisition.markReadyForValidation(pending.job_id)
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
  assert.equal(KL_ACQUISITION_SERVICES.validation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.validation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.validationPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesDocument, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesVersion, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesChunk, false)
  console.log('ok — meta Validation sob Acquisition Services Extension (PR-KA-09)')

  let seq = 0
  const runtime = createAcquisitionRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T15:00:${String(seq).padStart(2, '0')}.000Z`,
  })

  // ── Validação aprovada → ready_for_normalization ──────────────────────────
  const ready = await readyJob(runtime)
  assert.equal(ready.state, 'ready_for_validation')
  assert.equal(isAcquisitionJobTerminal(ready.state), false)

  const passed = await runtime.validation.validate(validNeed(ready.job_id))
  assert.equal(passed.status, 'passed')
  assert.equal(passed.accepted, true)
  assert.equal(passed.next_state, 'ready_for_normalization')
  assert.equal(passed.summary.failed, 0)
  assert.ok(passed.checks.length >= 8)
  assert.equal(passed.issues.length, 0)
  assert.equal(passed.metadata.wired, true)
  assert.equal(passed.metadata.phase, 'PR-KA-06')
  assert.equal(passed.metadata.status, 'publication-preparation-runtime')
  assert.equal(passed.metadata.ocr, false)
  assert.equal(passed.metadata.processing, false)
  assert.equal(passed.metadata.normalization, true)
  assert.equal(passed.metadata.publication, false)

  const afterPass = await runtime.acquisition.getJob(ready.job_id)
  assert.equal(afterPass.state, 'ready_for_normalization')
  assert.equal(isAcquisitionJobTerminal(afterPass.state), false)
  assert.deepEqual(
    afterPass.history.map((h) => h.state),
    [
      'created',
      'pending',
      'accepted',
      'ready_for_validation',
      'validation_passed',
      'ready_for_normalization',
    ],
  )
  assert.equal(afterPass.metadata.validation, true)
  assert.equal(afterPass.metadata.processing, false)
  console.log('ok — validação aprovada → ready_for_normalization')

  // ── Validação reprovada → validation_failed ───────────────────────────────
  const readyFail = await readyJob(runtime, { format_hint: 'exe' })
  const failed = await runtime.validation.validate({
    ...validNeed(readyFail.job_id),
    file_ref: null,
  })
  assert.equal(failed.status, 'failed')
  assert.equal(failed.accepted, false)
  assert.equal(failed.next_state, 'validation_failed')
  assert.ok(failed.summary.failed >= 1)
  assert.ok(failed.issues.length >= 1)
  assert.ok(failed.reasons.length >= 1)
  assert.ok(
    failed.issues.some((i) => i.check_id === 'format_supported'),
  )
  assert.ok(
    failed.issues.some((i) => i.check_id === 'file_referenced'),
  )

  const afterFail = await runtime.acquisition.getJob(readyFail.job_id)
  assert.equal(afterFail.state, 'validation_failed')
  assert.equal(isAcquisitionJobTerminal(afterFail.state), true)
  assert.ok(
    afterFail.history.map((h) => h.state).includes('validation_failed'),
  )
  assert.doesNotMatch(
    afterFail.history.map((h) => h.state).join(','),
    /ready_for_normalization/,
  )
  console.log('ok — validação reprovada → validation_failed (terminal)')

  // ── Checks independentes + regras determinísticas ─────────────────────────
  const readyChecks = await readyJob(runtime)
  const need = validNeed(readyChecks.job_id)

  const sourceCheck = await runtime.validation.validateSource(need)
  assert.equal(sourceCheck.id, 'source_registered')
  assert.equal(sourceCheck.outcome, 'passed')

  const channelCheck = await runtime.validation.validateChannel(need)
  assert.equal(channelCheck.id, 'channel_allowed')
  assert.equal(channelCheck.outcome, 'passed')

  const metaCheck = await runtime.validation.validateMetadata(need)
  assert.equal(metaCheck.id, 'metadata_required')
  assert.equal(metaCheck.outcome, 'passed')

  const formatCheck = await runtime.validation.validateFormat(need)
  assert.equal(formatCheck.id, 'format_supported')
  assert.equal(formatCheck.outcome, 'passed')

  const built = runtime.validation.buildValidationResult(need, [
    sourceCheck,
    channelCheck,
    metaCheck,
    formatCheck,
    {
      id: 'file_referenced',
      outcome: 'failed',
      message: 'arquivo não referenciado',
    },
  ])
  assert.equal(built.accepted, false)
  assert.equal(built.status, 'failed')
  assert.equal(built.summary.failed, 1)
  assert.equal(built.issues.length, 1)
  assert.equal(built.issues[0]?.check_id, 'file_referenced')
  assert.equal(built.next_state, 'validation_failed')
  // buildValidationResult não altera o Job
  const untouched = await runtime.acquisition.getJob(readyChecks.job_id)
  assert.equal(untouched.state, 'ready_for_validation')
  console.log('ok — checks independentes; buildValidationResult só estrutura')

  // ── Issues estruturais / placeholders determinísticos ─────────────────────
  const readyPh = await readyJob(runtime)
  const phResult = await runtime.validation.validate({
    job_id: readyPh.job_id,
    file_ref: 'ref-ph',
    checksum: null,
    size_bytes: null,
  })
  assert.equal(phResult.accepted, true)
  assert.ok(
    phResult.checks.some(
      (c) => c.id === 'checksum_available' && c.outcome === 'placeholder',
    ),
  )
  assert.ok(
    phResult.checks.some(
      (c) => c.id === 'size_allowed' && c.outcome === 'placeholder',
    ),
  )
  assert.equal(phResult.summary.failed, 0)
  assert.ok(phResult.summary.placeholders >= 2)

  const readySize = await readyJob(runtime)
  const sizeFail = await runtime.validation.validate({
    job_id: readySize.job_id,
    file_ref: 'ref-big',
    checksum: 'x',
    size_bytes: STRUCTURAL_MAX_SIZE_BYTES + 1,
  })
  assert.equal(sizeFail.accepted, false)
  assert.ok(sizeFail.issues.some((i) => i.check_id === 'size_allowed'))
  console.log('ok — issues estruturais; placeholders determinísticos')

  // ── Transições Validation ─────────────────────────────────────────────────
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_validation, [
    'validation_passed',
    'validation_failed',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.validation_passed, [
    'ready_for_normalization',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.validation_failed, [])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_normalization, [
    'normalized',
  ])
  assert.equal(
    canTransitionAcquisitionJob('ready_for_validation', 'validation_passed'),
    true,
  )
  assert.equal(
    canTransitionAcquisitionJob(
      'validation_failed',
      'ready_for_normalization',
    ),
    false,
  )

  await assert.rejects(
    () => runtime.validation.validate(validNeed(ready.job_id)),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  console.log('ok — transições Validation determinísticas')

  // ── Nenhum OCR/parsing; PubPrep wired sem publicar; Acquire ≠ Publish ─────
  assert.equal(typeof runtime.extraction.extract, 'function')
  assert.equal(
    typeof runtime.publicationPreparation.preparePublication,
    'function',
  )

  const validationSrc = read(
    'knowledge_layer/acquisition/services/validation.service.ts',
  )
  assert.doesNotMatch(
    validationSrc,
    /\b(ocr|parse|chunk|embed|publish|upload)\s*\(/i,
  )
  assert.doesNotMatch(
    validationSrc,
    /\b(KlDocument|KlVersion|KlChunk|DocumentRepository|VersionRepository|ChunkRepository)\b/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/ports/public-types.ts'),
    /\b(export type (Document|Version|Chunk)|KlDocument|KlVersion|KlChunk)\b/,
  )
  console.log(
    'ok — zero OCR/parsing/publication; Acquire separado de Validation',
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
    'ok — kl-acquisition-validation (AT-KA-02) — Validation Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
