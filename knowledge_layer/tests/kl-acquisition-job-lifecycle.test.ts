/**
 * PR-KA-02 — Acquisition Job Runtime & Intake Channels (AT-KA-01).
 *
 * Valida:
 * - lifecycle do AcquisitionJob até ready_for_validation
 * - transições válidas / inválidas
 * - canais registrados
 * - nenhum processamento iniciado
 * - nenhum runtime inferior alterado
 * - Acquire continua separado de Publish
 *
 * Executar: npm run test:kl-acquisition-job
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  ACQUISITION_INTAKE_CHANNELS,
  ACQUISITION_JOB_TRANSITIONS,
  ACQUISITION_RUNTIME_META,
  canTransitionAcquisitionJob,
  createAcquisitionRuntime,
  isAcquisitionJobTerminal,
  KlAcquisitionError,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_SERVICES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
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

async function run() {
  // ── Meta de fase (PR-KA-06 hospeda Job … Publication Preparation)
  assert.equal(
    ACQUISITION_RUNTIME_META.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.acquisitionJob, true)
  assert.deepEqual([...ACQUISITION_RUNTIME_META.channels], [
    'manual',
    'drag_drop',
    'batch',
    'connector',
  ])
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.upload, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.acquisitionJob, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesPublication, false)
  console.log(
    'ok — meta Acquisition Job sob Acquisition Services Extension (PR-KA-09)',
  )

  let seq = 0
  const runtime = createAcquisitionRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T12:00:${String(seq).padStart(2, '0')}.000Z`,
  })

  // ── Intake channels estruturais ───────────────────────────────────────────
  const channels = await runtime.channels.listChannels()
  assert.deepEqual([...channels], [...ACQUISITION_INTAKE_CHANNELS])
  for (const ch of ['manual', 'drag_drop', 'batch', 'connector'] as const) {
    assert.equal(await runtime.channels.isRegistered(ch), true)
  }
  console.log('ok — intake channels registrados (manual/drag_drop/batch/connector)')

  // ── Source registration + createJob → pending ─────────────────────────────
  const pending = await runtime.acquisition.createJob(BASE_REQUEST)
  assert.equal(pending.state, 'pending')
  assert.equal(pending.channel, 'manual')
  assert.equal(pending.source.kind, 'personal')
  assert.equal(pending.source.label, 'Apostila')
  assert.ok(pending.source_id)
  assert.equal(pending.scope.workspace_id, 'ws-1')
  assert.equal(pending.format_hint, 'pdf')
  assert.deepEqual(
    pending.history.map((h) => h.state),
    ['created', 'pending'],
  )
  assert.equal(pending.metadata.wired, true)
  assert.equal(pending.metadata.phase, 'PR-KA-06')
  assert.equal(pending.metadata.status, 'publication-preparation-runtime')
  assert.equal(pending.metadata.processing, false)
  assert.equal(pending.metadata.publication, false)
  assert.equal(pending.metadata.validation, true)
  assert.equal(pending.metadata.normalization, true)
  assert.equal(pending.metadata.extraction, true)
  assert.equal(pending.metadata.publicationPreparation, true)

  const resolved = await runtime.source.resolveSource(pending.source_id)
  assert.equal(resolved.source_id, pending.source_id)
  assert.equal(resolved.channel, 'manual')
  console.log('ok — createJob: Source Registration → created → pending')

  // ── accept → ready_for_validation ─────────────────────────────────────────
  const accepted = await runtime.acquisition.accept(pending.job_id)
  assert.equal(accepted.state, 'accepted')
  assert.deepEqual(
    accepted.history.map((h) => h.state),
    ['created', 'pending', 'accepted'],
  )

  const ready = await runtime.acquisition.markReadyForValidation(
    pending.job_id,
  )
  assert.equal(ready.state, 'ready_for_validation')
  assert.equal(isAcquisitionJobTerminal(ready.state), false)
  assert.deepEqual(
    ready.history.map((h) => h.state),
    ['created', 'pending', 'accepted', 'ready_for_validation'],
  )
  assert.equal(ready.metadata.processing, false)
  assert.equal(ready.metadata.publication, false)

  const fetched = await runtime.acquisition.getJob(pending.job_id)
  assert.equal(fetched.state, 'ready_for_validation')
  assert.equal(fetched.history.length, 4)
  console.log('ok — lifecycle pending → accepted → ready_for_validation')

  // ── reject path ───────────────────────────────────────────────────────────
  const pending2 = await runtime.acquisition.createJob({
    ...BASE_REQUEST,
    channel: 'drag_drop',
    source: { kind: 'imported', label: 'Lote', external_ref: null },
  })
  assert.equal(pending2.channel, 'drag_drop')
  const rejected = await runtime.acquisition.reject(
    pending2.job_id,
    'formato não admitido',
  )
  assert.equal(rejected.state, 'rejected')
  assert.equal(rejected.reason, 'formato não admitido')
  assert.equal(isAcquisitionJobTerminal(rejected.state), true)
  assert.deepEqual(
    rejected.history.map((h) => h.state),
    ['created', 'pending', 'rejected'],
  )
  console.log('ok — lifecycle pending → rejected (terminal)')

  // ── Transições inválidas ──────────────────────────────────────────────────
  assert.equal(canTransitionAcquisitionJob('pending', 'accepted'), true)
  assert.equal(canTransitionAcquisitionJob('pending', 'rejected'), true)
  assert.equal(
    canTransitionAcquisitionJob('pending', 'ready_for_validation'),
    false,
  )
  assert.equal(canTransitionAcquisitionJob('rejected', 'accepted'), false)
  assert.equal(
    canTransitionAcquisitionJob('ready_for_validation', 'pending'),
    false,
  )
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.created, ['pending'])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.accepted, [
    'ready_for_validation',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.rejected, [])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_validation, [
    'validation_passed',
    'validation_failed',
  ])

  await assert.rejects(
    () => runtime.acquisition.accept(pending.job_id),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  await assert.rejects(
    () => runtime.acquisition.markReadyForValidation(pending2.job_id),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  await assert.rejects(
    () => runtime.acquisition.getJob('missing-job'),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'NOT_FOUND')
      return true
    },
  )
  await assert.rejects(
    () => runtime.source.resolveSource('missing-source'),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'NOT_FOUND')
      return true
    },
  )
  console.log('ok — transições inválidas rejeitadas; histórico preservado')

  // ── Canais batch / connector (estruturais) ────────────────────────────────
  for (const channel of ['batch', 'connector'] as const) {
    const job = await runtime.acquisition.createJob({
      ...BASE_REQUEST,
      channel,
      source: {
        kind: channel === 'connector' ? 'connector' : 'imported',
        label: channel,
        external_ref: null,
      },
    })
    assert.equal(job.channel, channel)
    assert.equal(job.state, 'pending')
    assert.equal(job.metadata.processing, false)
  }
  console.log('ok — canais batch/connector estruturais sem processamento')

  // ── Acquisition Job sem Publish; PubPrep wired sem autorizar ──────────────
  assert.equal(typeof runtime.extraction.extract, 'function')
  assert.equal(
    typeof runtime.publicationPreparation.preparePublication,
    'function',
  )

  const pubPrepSrc = read(
    'knowledge_layer/acquisition/services/publication-preparation.service.ts',
  )
  assert.doesNotMatch(pubPrepSrc, /notWired|NOT_WIRED/)
  assert.doesNotMatch(
    pubPrepSrc,
    /\b(authorize|publish|freeze)\s*\(/i,
    'PublicationPreparation não autoriza publish',
  )

  const acqServiceSrc = read(
    'knowledge_layer/acquisition/services/acquisition.service.ts',
  )
  assert.doesNotMatch(
    acqServiceSrc,
    /\b(ocr|parse|embed|publish|upload)\s*\(/i,
  )
  assert.doesNotMatch(
    acqServiceSrc,
    /\b(KlDocument|KlVersion|KlChunk|DocumentRepository|VersionRepository|ChunkRepository)\b/,
  )
  console.log(
    'ok — Acquisition Job intacto; PublicationPreparation wired; Acquire ≠ Publish',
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
    'ok — kl-acquisition-job-lifecycle (AT-KA-01) — Acquisition Job Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
