/**
 * PR-PUB-13 — Product Publication Runtime (AT-PUB-04).
 *
 * Valida:
 * - publish apenas em ready_for_publication
 * - histórico append-only
 * - resolução da publicação
 * - integração exclusiva via Knowledge Services
 * - ausência de upload / processamento / Search / Intelligence
 *
 * Executar: npm run test:kl-product-publication-publication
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
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  PUBLICATION_TERMINAL_STATUSES,
  READY_FOR_PUBLICATION,
  canPublishFromAcquisitionState,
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

const SCOPE = { workspace_id: 'ws-pub-1', user_id: 'u-1', scope: 'personal' }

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
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.publication, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.publishesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.publishesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.publicationStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.knowledgePublicationAdapter, true)
  assert.equal(READY_FOR_PUBLICATION, 'ready_for_publication')
  assert.ok(PUBLICATION_TERMINAL_STATUSES.includes('published'))
  assert.ok(PUBLICATION_TERMINAL_STATUSES.includes('failed'))
  assert.equal(canPublishFromAcquisitionState('ready_for_publication'), true)
  assert.equal(canPublishFromAcquisitionState('pending'), false)
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Runtime com KnowledgePublicationPort injetado ─────────────────────────
  let seq = 0
  let resolveCalls = 0
  const jobs = new Map<string, AcquisitionJobView>()
  jobs.set('job-ready', fakeJob('job-ready', 'ready_for_publication'))
  jobs.set('job-pending', fakeJob('job-pending', 'pending'))
  jobs.set('job-extracted', fakeJob('job-extracted', 'extracted'))

  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T21:${String(seq).padStart(2, '0')}:00.000Z`,
    knowledgePublication: {
      resolveJob: async (jobId) => {
        resolveCalls += 1
        const job = jobs.get(jobId)
        if (!job) throw new Error(`job missing: ${jobId}`)
        return job
      },
    },
  })

  // ── publish apenas em ready_for_publication ───────────────────────────────
  const published = await runtime.publication.publish({
    intent: 'publish',
    scope: SCOPE,
    job_ref: 'job-ready',
    item_ref: 'item-1',
    channel_hint: 'manual',
  })
  assert.equal(published.status, 'published')
  assert.equal(published.job_ref, 'job-ready')
  assert.equal(published.item_ref, 'item-1')
  assert.equal(published.acquisition_state, 'ready_for_publication')
  assert.equal(published.metadata.wired, true)
  assert.equal(published.metadata.status, 'monitoring-surface-runtime')
  assert.equal(published.metadata.publishes_only, true)
  assert.equal(published.metadata.acquire_equals_publish, false)
  assert.equal(published.metadata.upload, false)
  assert.equal(published.metadata.processing, false)
  assert.equal(published.metadata.search, false)
  assert.equal(published.metadata.intelligence, false)
  assert.ok(resolveCalls >= 1)
  console.log('ok — publish → published (ready_for_publication)')

  const rejected = await runtime.publication.publish({
    intent: 'publish',
    scope: SCOPE,
    job_ref: 'job-pending',
    item_ref: null,
    channel_hint: null,
  })
  assert.equal(rejected.status, 'failed')
  assert.equal(rejected.acquisition_state, 'pending')
  assert.match(rejected.reason ?? '', /ready_for_publication/)
  console.log('ok — publish fora de ready_for_publication → failed')

  const rejectedExtracted = await runtime.publication.publish({
    intent: 'publish',
    scope: SCOPE,
    job_ref: 'job-extracted',
    item_ref: null,
    channel_hint: null,
  })
  assert.equal(rejectedExtracted.status, 'failed')
  console.log('ok — publish em extracted → failed (não executa Acquisition)')

  // ── resolvePublication / getPublication / buildPublicationView ────────────
  const resolved = await runtime.publication.resolvePublication(
    published.publication_id,
  )
  assert.equal(resolved.publication_id, published.publication_id)
  assert.equal(resolved.status, 'published')

  const got = await runtime.publication.getPublication(published.publication_id)
  assert.equal(got.status, 'published')

  const view = await runtime.publication.buildPublicationView(
    published.publication_id,
  )
  assert.equal(view.published, true)
  assert.equal(view.status, 'published')
  assert.equal(view.job_ref, 'job-ready')
  assert.equal(view.metadata.publishes_only, true)

  await assert.rejects(
    () => runtime.publication.resolvePublication('missing'),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'NOT_FOUND',
  )
  console.log('ok — resolvePublication / getPublication / buildPublicationView')

  // ── listPublications ──────────────────────────────────────────────────────
  const listed = await runtime.publication.listPublications(SCOPE)
  assert.ok(listed.length >= 2)
  assert.ok(listed.some((p) => p.status === 'published'))
  assert.ok(listed.some((p) => p.status === 'failed'))
  const pubSummary = listed.find(
    (p) => p.publication_id === published.publication_id,
  )
  assert.ok(pubSummary)
  assert.ok((pubSummary?.history_entries ?? 0) >= 2)
  console.log('ok — listPublications')

  // ── histórico append-only ─────────────────────────────────────────────────
  const storeSrc = read(
    'knowledge_layer/product_publication/internal/in-memory-publication-store.ts',
  )
  assert.match(storeSrc, /appendHistory/)
  assert.match(storeSrc, /\[\.\.\.current\.entries/)
  assert.doesNotMatch(stripComments(storeSrc), /\.entries\s*=\s*\[/)
  assert.ok((pubSummary?.history_entries ?? 0) >= 2)
  console.log('ok — histórico append-only')

  // ── Integração exclusiva via KS (resolveJob) ──────────────────────────────
  const pubService = read(
    'knowledge_layer/product_publication/services/publication.service.ts',
  )
  const pubCode = stripComments(pubService)
  assert.match(pubCode, /resolveJob/)
  assert.doesNotMatch(pubCode, /\.preparePublication\s*\(/)
  assert.doesNotMatch(pubCode, /\.validate\s*\(/)
  assert.doesNotMatch(pubCode, /\.normalize\s*\(/)
  assert.doesNotMatch(pubCode, /\.extract\s*\(/)
  assert.doesNotMatch(pubCode, /\.createJob\s*\(/)
  assert.doesNotMatch(pubCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(pubCode, /createSearchRuntime|createIntelligenceRuntime/)

  const adapterSrc = read(
    'knowledge_layer/product_publication/internal/knowledge-publication.adapter.ts',
  )
  assert.match(adapterSrc, /ks\.acquisition\.resolveJob/)
  assert.doesNotMatch(stripComments(adapterSrc), /\.preparePublication\s*\(/)
  assert.doesNotMatch(adapterSrc, /createAcquisitionRuntime/)

  const portSrc = stripComments(
    read(
      'knowledge_layer/product_publication/ports/knowledge-publication.port.ts',
    ),
  )
  assert.match(portSrc, /resolveJob/)
  assert.doesNotMatch(
    portSrc,
    /\b(preparePublication|validate|normalize|extract)\b/,
  )
  console.log('ok — integração exclusiva via Knowledge Services (resolveJob)')

  // ── Ausência de upload / processing / Search / Intelligence ───────────────
  const pubFiles = listTsFiles('knowledge_layer/product_publication').filter(
    (f) =>
      f.includes('publication') &&
      (f.endsWith('.ts') || f.endsWith('.tsx')),
  )
  for (const file of pubFiles) {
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
  console.log('ok — ausência de upload / processamento / Search / Intelligence')

  // ── History wired; ProductPublication ainda NOT_WIRED ─────────────────────
  await assert.rejects(
    () =>
      runtime.history.listHistory({
        workspace_id: '',
        user_id: null,
        scope: null,
      }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
  )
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
  console.log('ok — History wired; ProductPublication NOT_WIRED')

  // ── Permanentes + Acquisition preservados ─────────────────────────────────
  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    acquisitionMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )
  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  console.log('ok — Acquisition / Search / Intelligence intocados')

  console.log(
    'ok — kl-product-publication-publication (AT-PUB-04) — Product Publication Runtime + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
