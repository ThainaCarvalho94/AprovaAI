/**
 * PR-PUB-13 — Import Orchestration Runtime (AT-PUB-02).
 *
 * Valida:
 * - lifecycle create → register → queue → dispatch → waiting_acquisition
 * - histórico append-only
 * - queue + dispatch
 * - integração exclusiva via Knowledge Services (createJob / registerSource)
 * - ausência de upload / processamento / publicação
 * - ausência de bypass Acquisition Runtime
 *
 * Executar: npm run test:kl-product-publication-import
 * Suite: npm run test:kl-product-publication · npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  IMPORT_STATE_TRANSITIONS,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  canDispatchImport,
  canQueueImport,
  canRegisterImport,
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

const SCOPE = { workspace_id: 'ws-imp-1', user_id: 'u-1', scope: 'personal' }

const NEED = {
  intent: 'import-doc',
  scope: SCOPE,
  channel: 'manual' as const,
  asset_ref: 'asset-ref-opaque-1',
  source_label: 'Edital 2026',
  source_kind: 'imported' as const,
  format_hint: 'pdf',
  library_id: null,
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.status, 'product-publication-runtime-complete')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.orchestratesImportOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.orchestratesImportOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.importStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.knowledgeAcquisitionAdapter, true)
  assert.ok(IMPORT_STATE_TRANSITIONS.created?.includes('queued'))
  assert.ok(IMPORT_STATE_TRANSITIONS.queued?.includes('waiting_acquisition'))
  assert.equal(canRegisterImport('created', null), true)
  assert.equal(canQueueImport('created', 'src-1'), true)
  assert.equal(canDispatchImport('queued'), true)
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13) · Import preservado')

  let seq = 0
  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T19:${String(seq).padStart(2, '0')}:00.000Z`,
  })

  // ── Lifecycle: create → register → queue → dispatch ───────────────────────
  const created = await runtime.import.createImport(NEED)
  assert.equal(created.state, 'created')
  assert.equal(created.channel, 'manual')
  assert.equal(created.asset_ref, 'asset-ref-opaque-1')
  assert.equal(created.source_ref, null)
  assert.equal(created.job_ref, null)
  assert.equal(created.metadata.wired, true)
  assert.equal(created.metadata.status, 'monitoring-surface-runtime')
  assert.equal(created.metadata.orchestrates_only, true)
  assert.equal(created.metadata.upload, false)
  assert.equal(created.metadata.processing, false)
  assert.equal(created.metadata.publication, false)
  console.log('ok — createImport → created')

  const registered = await runtime.import.registerImport(created.import_id)
  assert.equal(registered.state, 'created')
  assert.ok(registered.source_ref, 'source_ref via KS.registerSource')
  assert.equal(registered.job_ref, null)
  console.log('ok — registerImport → source_ref (KS.registerSource)')

  const queued = await runtime.import.queueImport(created.import_id)
  assert.equal(queued.state, 'queued')
  assert.equal(queued.source_ref, registered.source_ref)
  console.log('ok — queueImport → queued')

  const dispatched = await runtime.import.dispatchToAcquisition(
    created.import_id,
  )
  assert.equal(dispatched.state, 'waiting_acquisition')
  assert.ok(dispatched.job_ref, 'job_ref via KS.createJob')
  assert.equal(dispatched.metadata.publication, false)
  assert.equal(dispatched.metadata.processing, false)
  console.log('ok — dispatchToAcquisition → waiting_acquisition')

  const resolved = await runtime.import.resolveImport(created.import_id)
  assert.equal(resolved.state, 'waiting_acquisition')
  assert.equal(resolved.job_ref, dispatched.job_ref)

  const listed = await runtime.import.listImports(SCOPE)
  assert.equal(listed.length, 1)
  assert.equal(listed[0]?.import_id, created.import_id)

  const summary = await runtime.import.getSummary(created.import_id)
  assert.equal(summary.state, 'waiting_acquisition')
  assert.equal(summary.job_ref, dispatched.job_ref)
  assert.ok(summary.history_entries >= 4)
  console.log('ok — resolveImport / listImports / getSummary')

  // ── Append-only history ───────────────────────────────────────────────────
  const history = await runtime.import.getHistory(created.import_id)
  assert.equal(history.metadata.append_only, true)
  const events = history.entries.map((e) => e.event)
  assert.ok(events.includes('import_created'))
  assert.ok(events.includes('import_registered'))
  assert.ok(events.includes('import_queued'))
  assert.ok(events.includes('import_dispatched'))
  assert.equal(history.entries.length, events.length)
  const createdIdx = events.indexOf('import_created')
  const dispatchedIdx = events.indexOf('import_dispatched')
  assert.ok(createdIdx >= 0 && dispatchedIdx > createdIdx)
  console.log('ok — histórico append-only')

  // ── Transições inválidas ──────────────────────────────────────────────────
  await assert.rejects(
    () => runtime.import.registerImport(created.import_id),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_STATE',
  )
  await assert.rejects(
    () => runtime.import.queueImport(created.import_id),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_STATE',
  )
  await assert.rejects(
    () => runtime.import.dispatchToAcquisition(created.import_id),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_STATE',
  )
  console.log('ok — estados terminais / transições inválidas')

  // ── Integração exclusiva via Knowledge Services ───────────────────────────
  const importService = read(
    'knowledge_layer/product_publication/services/import.service.ts',
  )
  const importCode = stripComments(importService)
  assert.match(importService, /acquisition\.registerSource/)
  assert.match(importService, /acquisition\.createJob/)
  assert.doesNotMatch(importCode, /\.validate\s*\(/)
  assert.doesNotMatch(importCode, /\.normalize\s*\(/)
  assert.doesNotMatch(importCode, /\.extract\s*\(/)
  assert.doesNotMatch(importCode, /\.preparePublication\s*\(/)
  assert.doesNotMatch(
    importService,
    /from\s+['"](?:@\/knowledge_layer\/acquisition|\.\.\/(?:\.\.\/)*acquisition)(?:\/[^'"]*)?['"]/,
  )
  assert.doesNotMatch(importCode, /createAcquisitionRuntime/)

  const adapter = read(
    'knowledge_layer/product_publication/internal/knowledge-acquisition.adapter.ts',
  )
  assert.match(adapter, /createKnowledgeServices/)
  assert.match(adapter, /ks\.acquisition\.createJob/)
  assert.match(adapter, /ks\.acquisition\.registerSource/)
  assert.doesNotMatch(stripComments(adapter), /createAcquisitionRuntime/)
  assert.doesNotMatch(
    adapter,
    /from\s+['"][^'"]*\/acquisition(?:\/[^'"]*)?['"]/,
  )

  const kaPort = read(
    'knowledge_layer/product_publication/ports/knowledge-acquisition.port.ts',
  )
  assert.match(kaPort, /Pick<\s*AcquisitionServicePort/)
  assert.match(kaPort, /'createJob'\s*\|\s*'registerSource'/)
  console.log(
    'ok — integração exclusiva KS.acquisition (createJob + registerSource)',
  )

  // ── Ausência de upload / processing / publication / bypass (Import surface)
  const importSurface = [
    'knowledge_layer/product_publication/services/import.service.ts',
    'knowledge_layer/product_publication/services/import-lifecycle.ts',
    'knowledge_layer/product_publication/internal/in-memory-import-store.ts',
    'knowledge_layer/product_publication/internal/knowledge-acquisition.adapter.ts',
    'knowledge_layer/product_publication/ports/import.port.ts',
    'knowledge_layer/product_publication/ports/import-read.port.ts',
    'knowledge_layer/product_publication/ports/import-write.port.ts',
    'knowledge_layer/product_publication/ports/import-repository.port.ts',
    'knowledge_layer/product_publication/ports/import-records.ts',
    'knowledge_layer/product_publication/ports/knowledge-acquisition.port.ts',
  ]
  for (const file of importSurface) {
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

  // Bypass Acquisition Runtime em todo o BC
  for (const file of listTsFiles('knowledge_layer/product_publication')) {
    assert.doesNotMatch(
      stripComments(read(file)),
      /createAcquisitionRuntime/,
      `sem bypass Acquisition em ${file}`,
    )
  }

  const importStore = read(
    'knowledge_layer/product_publication/internal/in-memory-import-store.ts',
  )
  assert.doesNotMatch(importStore, /supabase|createClient|\.from\(/i)
  assert.doesNotMatch(importStore, /create\s+table/i)

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    acquisitionMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  console.log(
    'ok — sem upload/processamento/publicação; sem bypass Acquisition',
  )

  console.log(
    'ok — kl-product-publication-import (AT-PUB-02) — Import Orchestration Runtime + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
