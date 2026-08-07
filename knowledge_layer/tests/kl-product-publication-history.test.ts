/**
 * PR-PUB-13 — History & Versioning Surface (AT-PUB-05).
 *
 * Valida:
 * - histórico append-only
 * - timeline consistente
 * - resolução de versões de superfície
 * - nenhuma alteração da cadeia canônica
 * - leitura somente via Knowledge Services (CanonicalReferencePort)
 * - ausência de upload / processamento / Search / Intelligence
 *
 * Executar: npm run test:kl-product-publication-history
 * Suite: npm run test:kl-product-publication · npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import type { AcquisitionJobView, KlVersionView } from '@/knowledge_layer'

import {
  HISTORY_AVAILABLE,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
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

const SCOPE = { workspace_id: 'ws-hist-1', user_id: 'u-1', scope: 'personal' }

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
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.sprint, 2)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.history, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.recordsHistoryOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.createsCanonicalVersion, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.recordsHistoryOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.historyStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.canonicalReferenceAdapter, true)
  assert.equal(HISTORY_AVAILABLE, 'history_available')
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Runtime com ports injetados ───────────────────────────────────────────
  let seq = 0
  let canonicalGetCalls = 0
  const jobs = new Map<string, AcquisitionJobView>()
  jobs.set('job-ready', fakeJob('job-ready', 'ready_for_publication'))

  const canonicalVersions = new Map<string, KlVersionView>()
  canonicalVersions.set('can-v1', {
    version_id: 'can-v1',
    document_id: 'doc-1',
    version_number: 1,
    publication_state: 'ready',
    content_hash: null,
  })

  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T22:${String(seq).padStart(2, '0')}:00.000Z`,
    knowledgePublication: {
      resolveJob: async (jobId) => {
        const job = jobs.get(jobId)
        if (!job) throw new Error(`job missing: ${jobId}`)
        return job
      },
    },
    canonicalReference: {
      getById: async (versionId) => {
        canonicalGetCalls += 1
        return canonicalVersions.get(versionId) ?? null
      },
      getHistory: async () => [],
      getCurrentForDocument: async () => null,
      isReady: (state) => state === 'ready',
    },
  })

  // ── published → recordHistory → history_available ─────────────────────────
  const published = await runtime.publication.publish({
    intent: 'publish',
    scope: SCOPE,
    job_ref: 'job-ready',
    item_ref: 'item-hist-1',
    channel_hint: 'manual',
  })
  assert.equal(published.status, 'published')

  const history = await runtime.history.recordHistory({
    intent: 'record',
    scope: SCOPE,
    publication_ref: published.publication_id,
    item_ref: 'item-hist-1',
    version_ref: 'surf-v1',
    document_ref: 'doc-1',
    canonical_version_ref: 'can-v1',
    event: null,
    reason: null,
  })
  assert.equal(history.status, 'history_available')
  assert.equal(history.publication_ref, published.publication_id)
  assert.equal(history.item_ref, 'item-hist-1')
  assert.equal(history.version_ref, 'surf-v1')
  assert.equal(history.metadata.wired, true)
  assert.equal(history.metadata.status, 'monitoring-surface-runtime')
  assert.equal(history.metadata.append_only, true)
  assert.equal(history.metadata.history_service, true)
  assert.equal(history.metadata.creates_canonical_version, false)
  assert.equal(history.metadata.mutates_foundation, false)
  assert.ok(history.entries.length >= 2)
  assert.ok(history.entries.some((e) => e.event === 'published'))
  assert.ok(history.entries.some((e) => e.event === 'history_recorded'))
  console.log('ok — published → recordHistory → history_available')

  // ── listHistory ───────────────────────────────────────────────────────────
  const listed = await runtime.history.listHistory(SCOPE)
  assert.ok(listed.length >= 1)
  assert.ok(
    listed.some((h) => h.history_id === history.history_id),
  )
  console.log('ok — listHistory')

  // ── resolvePublicationVersion ─────────────────────────────────────────────
  const version = await runtime.history.resolvePublicationVersion('surf-v1')
  assert.equal(version.version_ref, 'surf-v1')
  assert.equal(version.publication_ref, published.publication_id)
  assert.equal(version.sequence, 1)
  assert.equal(version.canonical_version_ref, 'can-v1')
  assert.equal(version.canonical_ready, true)
  assert.equal(version.metadata.creates_canonical_version, false)
  assert.equal(version.metadata.mutates_foundation, false)
  assert.ok(canonicalGetCalls >= 1)
  console.log('ok — resolvePublicationVersion (superfície + KS read)')

  // ── append-only: segundo record não apaga entradas ────────────────────────
  const beforeCount = history.entries.length
  const again = await runtime.history.recordHistory({
    intent: 'record-again',
    scope: SCOPE,
    publication_ref: published.publication_id,
    item_ref: 'item-hist-1',
    version_ref: 'surf-v2',
    document_ref: 'doc-1',
    canonical_version_ref: null,
    event: 'history_recorded',
    reason: 'nova superfície',
  })
  assert.ok(again.entries.length > beforeCount)
  assert.equal(again.version_ref, 'surf-v2')
  const v2 = await runtime.history.resolvePublicationVersion('surf-v2')
  assert.equal(v2.sequence, 2)
  assert.equal(v2.canonical_ready, null)

  const storeSrc = read(
    'knowledge_layer/product_publication/internal/in-memory-history-store.ts',
  )
  assert.match(storeSrc, /appendHistory/)
  assert.match(storeSrc, /\[\.\.\.current\.entries/)
  assert.doesNotMatch(stripComments(storeSrc), /\.entries\s*=\s*\[/)
  assert.match(storeSrc, /já existe \(append-only\)/)
  console.log('ok — histórico append-only')

  // ── resolveTimeline ───────────────────────────────────────────────────────
  const timeline = await runtime.history.resolveTimeline('item-hist-1')
  assert.equal(timeline.item_ref, 'item-hist-1')
  assert.ok(timeline.events.length >= 3)
  assert.ok(timeline.version_count >= 2)
  assert.ok(timeline.history_count >= 1)
  assert.equal(timeline.metadata.append_only, true)
  assert.equal(timeline.metadata.creates_canonical_version, false)
  for (let i = 1; i < timeline.events.length; i++) {
    assert.ok(
      timeline.events[i]!.at >= timeline.events[i - 1]!.at,
      'timeline ordenada por at',
    )
  }
  console.log('ok — timeline consistente')

  // ── getHistorySummary ─────────────────────────────────────────────────────
  const summary = await runtime.history.getHistorySummary(SCOPE)
  assert.equal(summary.workspace_id, SCOPE.workspace_id)
  assert.ok(summary.history_count >= 1)
  assert.ok(summary.entry_count >= 2)
  assert.ok(summary.version_count >= 2)
  assert.equal(summary.metadata.history_service, true)
  console.log('ok — getHistorySummary')

  // ── rejeita publicação não published ──────────────────────────────────────
  await assert.rejects(
    () =>
      runtime.history.recordHistory({
        intent: 'bad',
        scope: SCOPE,
        publication_ref: 'missing-pub',
        item_ref: null,
        version_ref: null,
        document_ref: null,
        canonical_version_ref: null,
        event: null,
        reason: null,
      }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'NOT_FOUND',
  )
  console.log('ok — recordHistory exige publicação existente')

  // ── Integração KS somente leitura (CanonicalReference) ────────────────────
  const histService = read(
    'knowledge_layer/product_publication/services/history.service.ts',
  )
  const histCode = stripComments(histService)
  assert.match(histCode, /canonical\.getById|canonicalReady/)
  assert.doesNotMatch(histCode, /createVersion|createDocument|createChunk/)
  assert.doesNotMatch(histCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(histCode, /createSearchRuntime|createIntelligenceRuntime/)
  assert.doesNotMatch(histCode, /\.search\b|\.intelligence\b/)

  const adapterSrc = read(
    'knowledge_layer/product_publication/internal/canonical-reference.adapter.ts',
  )
  const adapterCode = stripComments(adapterSrc)
  assert.match(adapterCode, /ks\.versions\./)
  assert.doesNotMatch(adapterCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(adapterCode, /ks\.search|ks\.intelligence/)

  const portSrc = stripComments(
    read(
      'knowledge_layer/product_publication/ports/canonical-reference.port.ts',
    ),
  )
  assert.match(portSrc, /getById/)
  assert.match(portSrc, /isReady/)
  assert.doesNotMatch(
    portSrc,
    /\b(createVersion|saveVersion|updateVersion|deleteVersion)\b/,
  )
  console.log('ok — CanonicalReferencePort somente leitura via KS.versions')

  // ── Nenhuma alteração da cadeia canônica ──────────────────────────────────
  assert.doesNotMatch(histCode, /\.createJob\s*\(/)
  assert.doesNotMatch(histCode, /\.preparePublication\s*\(/)
  assert.doesNotMatch(histCode, /savePublication/)
  const pubAfter = await runtime.publication.getPublication(
    published.publication_id,
  )
  assert.equal(pubAfter.status, 'published')
  assert.equal(pubAfter.job_ref, 'job-ready')
  console.log('ok — cadeia canônica / publicação de produto intocada')

  // ── Ausência de upload / processing / Search / Intelligence ───────────────
  const histFiles = listTsFiles('knowledge_layer/product_publication').filter(
    (f) => f.includes('history') || f.includes('canonical'),
  )
  for (const file of histFiles) {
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
    /product-publication|monitoring-surface-runtime|publication-runtime/,
  )
  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  console.log('ok — Acquisition / Search / Intelligence intocados')

  console.log(
    'ok — kl-product-publication-history (AT-PUB-05) — History & Versioning Surface + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
