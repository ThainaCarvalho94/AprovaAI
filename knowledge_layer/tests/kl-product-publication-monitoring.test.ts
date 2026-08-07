/**
 * PR-PUB-13 — Job Queue & Visual Pipeline Runtime (AT-PUB-03).
 *
 * Valida:
 * - projeções (create / update / resolve / list)
 * - progresso visual do pipeline
 * - estados / mapeamento Acquisition → PipelineStage
 * - append-only
 * - leitura exclusiva via Knowledge Services (resolveJob)
 * - ausência de processamento / publicação / upload
 *
 * Executar: npm run test:kl-product-publication-monitoring
 * Suite: npm run test:kl-product-publication · npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import type { AcquisitionJobView } from '@/knowledge_layer'

import {
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  PIPELINE_HAPPY_PATH,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  buildPipelineStageFlags,
  createProductPublicationRuntime,
  pipelinePercent,
  projectAcquisitionStateToStage,
  KlProductPublicationError,
} from '../product_publication'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function listTsFiles(dirRel: string): string[] {
  const abs = join(root, dirRel)
  if (!existsSync(abs)) return []
  const out: string[] = []

  function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      if (
        name === 'node_modules' ||
        name === '.next' ||
        name === 'dist' ||
        name === 'coverage'
      ) {
        continue
      }
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (/\.(ts|tsx)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const SCOPE = { workspace_id: 'ws-mon-1', user_id: 'u-1', scope: 'personal' }

function fakeJob(
  jobId: string,
  state: string,
  reason: string | null = null,
): AcquisitionJobView {
  return {
    job_id: jobId,
    state: state as AcquisitionJobView['state'],
    channel: 'manual',
    source_id: 'src-1',
    source: {
      source_id: 'src-1',
      kind: 'imported',
      label: 'Doc',
      external_ref: 'ref-1',
      channel: 'manual',
      scope: SCOPE,
      registered_at: '2026-08-03T00:00:00.000Z',
    },
    scope: SCOPE,
    format_hint: 'pdf',
    history: [],
    reason,
    metadata: {
      wired: true,
      phase: 'PR-KA-06',
      status: 'publication-preparation-runtime',
      processing: false,
      publication: false,
      validation: true,
      normalization: true,
      extraction: true,
      publicationPreparation: true,
    },
  }
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.status, 'product-publication-runtime-complete')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.projectsPipelineOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.projectsPipelineOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.monitoringStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.acquisitionMonitoringAdapter, true)
  assert.equal(PIPELINE_HAPPY_PATH[0], 'queued')
  assert.equal(PIPELINE_HAPPY_PATH.at(-1), 'completed')
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Mapeamento de estados ─────────────────────────────────────────────────
  assert.equal(projectAcquisitionStateToStage('pending'), 'queued')
  assert.equal(
    projectAcquisitionStateToStage('ready_for_validation'),
    'waiting_validation',
  )
  assert.equal(
    projectAcquisitionStateToStage('ready_for_normalization'),
    'waiting_normalization',
  )
  assert.equal(
    projectAcquisitionStateToStage('ready_for_extraction'),
    'waiting_extraction',
  )
  assert.equal(
    projectAcquisitionStateToStage('ready_for_publication_preparation'),
    'waiting_publication_preparation',
  )
  assert.equal(
    projectAcquisitionStateToStage('publication_prepared'),
    'ready_for_publication',
  )
  assert.equal(
    projectAcquisitionStateToStage('ready_for_publication'),
    'completed',
  )
  assert.equal(projectAcquisitionStateToStage('rejected'), 'failed')
  assert.equal(projectAcquisitionStateToStage('validation_failed'), 'failed')

  const failedFlags = buildPipelineStageFlags('failed')
  assert.ok(failedFlags.every((f) => !f.reached && !f.current))
  assert.equal(pipelinePercent('failed'), 0)
  assert.equal(pipelinePercent('completed'), 100)
  console.log('ok — mapeamento Acquisition → PipelineStage (Failed sem intermediários)')

  // ── Runtime com AcquisitionMonitoringPort injetado ────────────────────────
  let seq = 0
  const jobs = new Map<string, AcquisitionJobView>()
  jobs.set('job-1', fakeJob('job-1', 'pending'))

  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T20:${String(seq).padStart(2, '0')}:00.000Z`,
    acquisitionMonitoring: {
      resolveJob: async (jobId) => {
        const job = jobs.get(jobId)
        if (!job) throw new Error(`job missing: ${jobId}`)
        return job
      },
    },
  })

  // ── createProjection ──────────────────────────────────────────────────────
  const created = await runtime.monitoring.createProjection({
    intent: 'track',
    scope: SCOPE,
    job_ref: 'job-1',
    import_ref: 'imp-1',
  })
  assert.equal(created.stage, 'queued')
  assert.equal(created.job_ref, 'job-1')
  assert.equal(created.import_ref, 'imp-1')
  assert.equal(created.acquisition_state, 'pending')
  assert.equal(created.metadata.wired, true)
  assert.equal(created.metadata.status, 'monitoring-surface-runtime')
  assert.equal(created.metadata.projects_only, true)
  assert.equal(created.metadata.owns_job_truth, false)
  assert.equal(created.metadata.upload, false)
  assert.equal(created.metadata.processing, false)
  assert.equal(created.metadata.publication, false)
  console.log('ok — createProjection → queued')

  // ── updateProjection ao avançar Acquisition ───────────────────────────────
  jobs.set('job-1', fakeJob('job-1', 'ready_for_validation'))
  const waitingVal = await runtime.monitoring.updateProjection(
    created.projection_id,
  )
  assert.equal(waitingVal.stage, 'waiting_validation')
  assert.equal(waitingVal.acquisition_state, 'ready_for_validation')

  jobs.set('job-1', fakeJob('job-1', 'ready_for_normalization'))
  assert.equal(
    (await runtime.monitoring.updateProjection(created.projection_id)).stage,
    'waiting_normalization',
  )

  jobs.set('job-1', fakeJob('job-1', 'ready_for_extraction'))
  assert.equal(
    (await runtime.monitoring.updateProjection(created.projection_id)).stage,
    'waiting_extraction',
  )

  jobs.set('job-1', fakeJob('job-1', 'ready_for_publication_preparation'))
  assert.equal(
    (await runtime.monitoring.updateProjection(created.projection_id)).stage,
    'waiting_publication_preparation',
  )

  jobs.set('job-1', fakeJob('job-1', 'publication_prepared'))
  assert.equal(
    (await runtime.monitoring.updateProjection(created.projection_id)).stage,
    'ready_for_publication',
  )

  jobs.set('job-1', fakeJob('job-1', 'ready_for_publication'))
  const completed = await runtime.monitoring.updateProjection(
    created.projection_id,
  )
  assert.equal(completed.stage, 'completed')
  console.log('ok — updateProjection percorre pipeline visual')

  // ── progresso / resolvePipeline / JobProjection ───────────────────────────
  const progress = await runtime.monitoring.getProgress(created.projection_id)
  assert.equal(progress.stage, 'completed')
  assert.equal(progress.percent, 100)
  assert.equal(progress.failed, false)
  assert.ok(progress.stages.every((s) => s.reached))
  assert.ok(progress.stages.some((s) => s.stage === 'completed' && s.current))

  const pipeline = await runtime.monitoring.resolvePipeline(
    created.projection_id,
  )
  assert.equal(pipeline.stage, 'completed')

  const jobProj = await runtime.monitoring.resolveJobProjection(
    created.projection_id,
  )
  assert.equal(jobProj.job_ref, 'job-1')
  assert.equal(jobProj.stage, 'completed')
  assert.equal(jobProj.metadata.owns_job_truth, false)
  console.log('ok — getProgress / resolvePipeline / resolveJobProjection')

  // ── Failed sem vazar intermediários ───────────────────────────────────────
  jobs.set('job-fail', fakeJob('job-fail', 'validation_failed', 'bad'))
  const failedProj = await runtime.monitoring.createProjection({
    intent: 'track-fail',
    scope: SCOPE,
    job_ref: 'job-fail',
    import_ref: null,
  })
  assert.equal(failedProj.stage, 'failed')
  const failProgress = await runtime.monitoring.getProgress(
    failedProj.projection_id,
  )
  assert.equal(failProgress.failed, true)
  assert.equal(failProgress.percent, 0)
  assert.ok(failProgress.stages.every((s) => !s.reached && !s.current))
  console.log('ok — Failed sem vazar intermediários')

  // ── list / getMonitoring / resolve ────────────────────────────────────────
  const listed = await runtime.monitoring.listProjections(SCOPE)
  assert.equal(listed.length, 2)
  const resolved = await runtime.monitoring.resolveProjection(
    created.projection_id,
  )
  assert.equal(resolved.projection_id, created.projection_id)

  const view = await runtime.monitoring.getMonitoring(SCOPE)
  assert.equal(view.metadata.wired, true)
  assert.equal(view.metadata.owns_job_truth, false)
  assert.equal(view.projection_count, 2)
  assert.equal(view.failed_jobs, 1)
  assert.equal(view.published_items, 0)
  assert.equal(view.metadata.publication, false)
  console.log('ok — listProjections / resolveProjection / getMonitoring')

  // ── Append-only (histórico interno via updates) ───────────────────────────
  await assert.rejects(
    () => runtime.monitoring.resolveProjection('missing'),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'NOT_FOUND',
  )
  const storeSrc = read(
    'knowledge_layer/product_publication/internal/in-memory-monitoring-store.ts',
  )
  assert.match(storeSrc, /appendHistory/)
  assert.match(
    read('knowledge_layer/product_publication/services/monitoring.service.ts'),
    /projection_created/,
  )
  assert.match(
    read('knowledge_layer/product_publication/services/monitoring.service.ts'),
    /projection_updated/,
  )
  console.log('ok — append-only + NOT_FOUND')

  // ── Integração exclusiva via Knowledge Services ───────────────────────────
  const monService = read(
    'knowledge_layer/product_publication/services/monitoring.service.ts',
  )
  const monCode = stripComments(monService)
  assert.match(monService, /acquisition\.resolveJob/)
  assert.doesNotMatch(monCode, /\.validate\s*\(/)
  assert.doesNotMatch(monCode, /\.normalize\s*\(/)
  assert.doesNotMatch(monCode, /\.extract\s*\(/)
  assert.doesNotMatch(monCode, /\.preparePublication\s*\(/)
  assert.doesNotMatch(monCode, /\.createJob\s*\(/)
  assert.doesNotMatch(
    monService,
    /from\s+['"](?:@\/knowledge_layer\/acquisition|\.\.\/(?:\.\.\/)*acquisition)(?:\/[^'"]*)?['"]/,
  )
  assert.doesNotMatch(monCode, /createAcquisitionRuntime/)

  const adapter = read(
    'knowledge_layer/product_publication/internal/acquisition-monitoring.adapter.ts',
  )
  assert.match(adapter, /createKnowledgeServices/)
  assert.match(adapter, /ks\.acquisition\.resolveJob/)
  assert.doesNotMatch(stripComments(adapter), /createAcquisitionRuntime/)
  assert.doesNotMatch(
    adapter,
    /from\s+['"][^'"]*\/acquisition(?:\/[^'"]*)?['"]/,
  )

  const monPort = read(
    'knowledge_layer/product_publication/ports/acquisition-monitoring.port.ts',
  )
  assert.match(monPort, /Pick<\s*AcquisitionServicePort/)
  assert.match(monPort, /'resolveJob'/)
  console.log('ok — leitura exclusiva KS.acquisition.resolveJob')

  // ── Path real via KS (createJob → resolveJob → projeção) ──────────────────
  const live = createProductPublicationRuntime({
    createId: () => `live-${++seq}`,
    now: () => `2026-08-03T21:${String(seq).padStart(2, '0')}:00.000Z`,
  })
  const imp = await live.import.createImport({
    intent: 'mon-live',
    scope: SCOPE,
    channel: 'manual',
    asset_ref: 'asset-live',
    source_label: 'Live Doc',
    source_kind: 'imported',
    format_hint: 'pdf',
    library_id: null,
  })
  await live.import.registerImport(imp.import_id)
  await live.import.queueImport(imp.import_id)
  const dispatched = await live.import.dispatchToAcquisition(imp.import_id)
  assert.ok(dispatched.job_ref)
  const liveProj = await live.monitoring.createProjection({
    intent: 'track-live',
    scope: SCOPE,
    job_ref: dispatched.job_ref!,
    import_ref: imp.import_id,
  })
  assert.equal(liveProj.stage, 'queued')
  assert.equal(liveProj.acquisition_state, 'pending')
  const refreshed = await live.monitoring.updateProjection(
    liveProj.projection_id,
  )
  assert.equal(refreshed.stage, 'queued')
  console.log('ok — path real Import → KS.createJob → Monitoring.resolveJob')

  // ── Ausência de upload / processing / publication ─────────────────────────
  const monSurface = [
    'knowledge_layer/product_publication/services/monitoring.service.ts',
    'knowledge_layer/product_publication/services/monitoring-lifecycle.ts',
    'knowledge_layer/product_publication/internal/in-memory-monitoring-store.ts',
    'knowledge_layer/product_publication/internal/acquisition-monitoring.adapter.ts',
    'knowledge_layer/product_publication/ports/monitoring.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-read.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-write.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-repository.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-records.ts',
    'knowledge_layer/product_publication/ports/acquisition-monitoring.port.ts',
  ]
  for (const file of monSurface) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      code,
      /\b(multer|formidable|pdf-parse|tesseract|FormData|createReadStream)\b/,
      `sem upload/OCR em ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(uploadBytes|storeFile|putObject|supabase\.storage)\b/,
      `sem Storage em ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(publishKnowledge|requestPublish|preparePublication)\s*\(/,
      `sem publicação em ${file}`,
    )
    assert.doesNotMatch(
      code,
      /createAcquisitionRuntime/,
      `sem bypass Acquisition em ${file}`,
    )
  }

  for (const file of listTsFiles('knowledge_layer/product_publication')) {
    assert.doesNotMatch(
      stripComments(read(file)),
      /createAcquisitionRuntime/,
      `sem bypass Acquisition em ${file}`,
    )
  }

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    acquisitionMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  console.log(
    'ok — sem upload/processamento/publicação; Acquisition intocado',
  )

  console.log(
    'ok — kl-product-publication-monitoring (AT-PUB-03) — Job Queue & Visual Pipeline + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
