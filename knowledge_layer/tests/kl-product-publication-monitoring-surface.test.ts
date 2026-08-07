/**
 * PR-PUB-13 — Monitoring Surface Runtime (AT-PUB-06).
 *
 * Valida:
 * - consultas (resolveMonitoring / resolveJob / resolvePublication)
 * - agregação (buildMonitoringView / listActiveJobs / listPublishedItems)
 * - somente leitura
 * - nenhuma alteração de estados
 * - nenhuma publicação
 * - nenhum processamento
 * - ausência de Search
 * - ausência de Intelligence
 *
 * Executar: npm run test:kl-product-publication-monitoring-surface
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
  MONITORING_SURFACE_STATUS,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  createProductPublicationRuntime,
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

const SCOPE = { workspace_id: 'ws-msurf-1', user_id: 'u-1', scope: 'personal' }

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
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoringSurface, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.sprint, 2)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoringSurface, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_SERVICES.queriesMonitoringSurfaceOnly,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.monitoringSurface, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.monitoringSurfaceRepository,
    true,
  )
  assert.equal(MONITORING_SURFACE_STATUS, 'monitoring_surface')
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Runtime com ports injetados ───────────────────────────────────────────
  let seq = 0
  let resolveJobCalls = 0
  const jobs = new Map<string, AcquisitionJobView>()
  jobs.set('job-active', fakeJob('job-active', 'ready_for_validation'))
  jobs.set('job-ready', fakeJob('job-ready', 'ready_for_publication'))
  jobs.set('job-failed', fakeJob('job-failed', 'validation_failed', 'boom'))

  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T23:${String(seq).padStart(2, '0')}:00.000Z`,
    acquisitionMonitoring: {
      resolveJob: async (jobId) => {
        resolveJobCalls += 1
        const job = jobs.get(jobId)
        if (!job) throw new Error(`job missing: ${jobId}`)
        return job
      },
    },
    knowledgePublication: {
      resolveJob: async (jobId) => {
        const job = jobs.get(jobId)
        if (!job) throw new Error(`job missing: ${jobId}`)
        return job
      },
    },
  })

  // ── Projeções + publicação de produto (setup via runtimes existentes) ─────
  const projActive = await runtime.monitoring.createProjection({
    intent: 'proj',
    scope: SCOPE,
    job_ref: 'job-active',
    import_ref: 'imp-1',
  })
  assert.equal(projActive.stage, 'waiting_validation') // ready_for_validation → waiting_validation

  await runtime.monitoring.createProjection({
    intent: 'proj-failed',
    scope: SCOPE,
    job_ref: 'job-failed',
    import_ref: null,
  })

  const published = await runtime.publication.publish({
    intent: 'publish',
    scope: SCOPE,
    job_ref: 'job-ready',
    item_ref: 'item-msurf-1',
    channel_hint: 'manual',
  })
  assert.equal(published.status, 'published')
  const pubStatusBefore = published.status
  const pubJobBefore = published.job_ref
  console.log('ok — setup projeções + publicação')

  // ── resolveJob (consulta + KS read) ───────────────────────────────────────
  const beforeCalls = resolveJobCalls
  const jobView = await runtime.monitoringSurface.resolveJob('job-active')
  assert.equal(jobView.job_ref, 'job-active')
  assert.equal(jobView.projection_id, projActive.projection_id)
  assert.equal(jobView.active, true)
  assert.equal(jobView.failed, false)
  assert.equal(jobView.stage, 'waiting_validation')
  assert.equal(jobView.metadata.read_only, true)
  assert.equal(jobView.metadata.monitoring_surface, true)
  assert.equal(jobView.metadata.mutates_states, false)
  assert.equal(jobView.metadata.owns_job_truth, false)
  assert.ok(resolveJobCalls > beforeCalls)
  console.log('ok — resolveJob')

  // ── resolvePublication ────────────────────────────────────────────────────
  const pubView = await runtime.monitoringSurface.resolvePublication(
    published.publication_id,
  )
  assert.equal(pubView.publication_id, published.publication_id)
  assert.equal(pubView.published, true)
  assert.equal(pubView.status, 'published')
  assert.equal(pubView.metadata.read_only, true)
  assert.equal(pubView.metadata.publishes, false)
  console.log('ok — resolvePublication')

  // ── listActiveJobs / listPublishedItems ───────────────────────────────────
  const active = await runtime.monitoringSurface.listActiveJobs(SCOPE)
  assert.ok(active.some((j) => j.job_ref === 'job-active'))
  assert.ok(!active.some((j) => j.job_ref === 'job-failed'))
  assert.ok(active.every((j) => j.active))

  const publishedItems =
    await runtime.monitoringSurface.listPublishedItems(SCOPE)
  assert.ok(
    publishedItems.some((p) => p.publication_id === published.publication_id),
  )
  assert.ok(publishedItems.every((p) => p.published))
  console.log('ok — listActiveJobs / listPublishedItems')

  // ── buildMonitoringView / resolveMonitoring (agregação) ───────────────────
  const built = await runtime.monitoringSurface.buildMonitoringView(SCOPE)
  assert.equal(built.scope.workspace_id, SCOPE.workspace_id)
  assert.ok(built.jobs.length >= 2)
  assert.ok(built.publications.length >= 1)
  assert.ok(built.summary.published_items >= 1)
  assert.ok(built.summary.failed_jobs >= 1)
  assert.ok(built.summary.active_jobs >= 1)
  assert.equal(built.summary.healthy, false)
  assert.equal(built.metadata.read_only, true)
  assert.equal(built.metadata.status, 'monitoring-surface-runtime')
  assert.ok(built.items.some((i) => i.kind === 'job'))
  assert.ok(built.items.some((i) => i.kind === 'publication'))

  const resolved = await runtime.monitoringSurface.resolveMonitoring(SCOPE)
  assert.equal(resolved.summary.workspace_id, SCOPE.workspace_id)
  assert.equal(resolved.metadata.monitoring_surface, true)
  assert.equal(resolved.metadata.mutates_states, false)
  assert.equal(resolved.metadata.processing, false)
  assert.equal(resolved.metadata.search, false)
  assert.equal(resolved.metadata.intelligence, false)
  console.log('ok — buildMonitoringView / resolveMonitoring')

  // ── Somente leitura: nenhuma alteração de estados ─────────────────────────
  const projAfter = await runtime.monitoring.resolveProjection(
    projActive.projection_id,
  )
  assert.equal(projAfter.stage, projActive.stage)
  assert.equal(projAfter.job_ref, projActive.job_ref)

  const pubAfter = await runtime.publication.getPublication(
    published.publication_id,
  )
  assert.equal(pubAfter.status, pubStatusBefore)
  assert.equal(pubAfter.job_ref, pubJobBefore)

  const surfaceSrc = stripComments(
    read(
      'knowledge_layer/product_publication/services/monitoring-surface.service.ts',
    ),
  )
  assert.doesNotMatch(surfaceSrc, /\.publish\s*\(/)
  assert.doesNotMatch(surfaceSrc, /saveProjection|updateProjection|createProjection/)
  assert.doesNotMatch(surfaceSrc, /savePublication|createJob/)
  assert.doesNotMatch(surfaceSrc, /\.validate\s*\(|\.normalize\s*\(|\.extract\s*\(/)
  assert.doesNotMatch(surfaceSrc, /preparePublication/)
  console.log('ok — somente leitura · sem alteração de estados / publicação / processamento')

  // ── Integração KS somente leitura (AcquisitionMonitoringPort) ─────────────
  assert.match(surfaceSrc, /acquisition\.resolveJob/)
  assert.doesNotMatch(surfaceSrc, /createAcquisitionRuntime/)
  assert.doesNotMatch(surfaceSrc, /createSearchRuntime|createIntelligenceRuntime/)
  assert.doesNotMatch(surfaceSrc, /\.search\b|\.intelligence\b/)

  const adapterSrc = stripComments(
    read(
      'knowledge_layer/product_publication/internal/acquisition-monitoring.adapter.ts',
    ),
  )
  assert.match(adapterSrc, /ks\.acquisition\.resolveJob/)
  assert.doesNotMatch(adapterSrc, /createAcquisitionRuntime/)
  assert.doesNotMatch(adapterSrc, /ks\.search|ks\.intelligence/)

  const repoSrc = stripComments(
    read(
      'knowledge_layer/product_publication/internal/monitoring-surface-repository.ts',
    ),
  )
  assert.doesNotMatch(repoSrc, /saveProjection|savePublication|appendHistory/)
  console.log('ok — KS resolveJob somente leitura · repository sem escrita')

  // ── Ausência de Search / Intelligence / upload ────────────────────────────
  const surfaceFiles = listTsFiles('knowledge_layer/product_publication').filter(
    (f) => f.includes('monitoring-surface'),
  )
  assert.ok(surfaceFiles.length >= 3)
  for (const file of surfaceFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      code,
      /\b(multer|formidable|tesseract|pdf-parse|FormData|createReadStream)\b/,
      `sem upload/OCR: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(createSearchRuntime|createIntelligenceRuntime|createAcquisitionRuntime)\b/,
      `sem Search/Intelligence/Acquisition runtime: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(?:search|intelligence|acquisition)/,
      `sem import Search/INT/Acquisition: ${file}`,
    )
  }
  console.log('ok — ausência de Search / Intelligence / upload')

  // ── Erros de consulta ─────────────────────────────────────────────────────
  await assert.rejects(
    () => runtime.monitoringSurface.resolveJob(''),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
  )
  await assert.rejects(
    () => runtime.monitoringSurface.resolvePublication('missing-pub'),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'NOT_FOUND',
  )
  console.log('ok — erros INVALID_INPUT / NOT_FOUND')

  // ── ProductPublication ainda NOT_WIRED ────────────────────────────────────
  await assert.rejects(
    () =>
      runtime.productPublication.fulfill({
        intent: 'x',
        scope: SCOPE,
        job_ref: 'job-ready',
        item_ref: null,
        channel_hint: null,
      }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'NOT_WIRED',
  )
  console.log('ok — ProductPublication NOT_WIRED')

  // ── Permanentes + Acquisition preservados ─────────────────────────────────
  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    acquisitionMeta,
    /product-publication|monitoring-surface-runtime|monitoring-surface-runtime/,
  )
  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  console.log('ok — Acquisition / Search / Intelligence intocados')

  console.log(
    'ok — kl-product-publication-monitoring-surface (AT-PUB-06) — Monitoring Surface + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
