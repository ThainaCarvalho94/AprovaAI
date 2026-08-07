/**
 * PR-PUB-13 � Library Conceptual Runtime (AT-PUB-01).
 *
 * Valida:
 * - lifecycle organizacional (create / move / archive / restore)
 * - resolveCurrent
 * - hist�rico append-only
 * - Collections / Folders
 * - sem upload / publica��o / processamento
 * - sem Acquisition / Search / Intelligence
 * - History wired (AT-PUB-05); ProductPublication permanece NOT_WIRED
 *
 * Executar: npm run test:kl-product-publication-library
 * Suite: npm run test:kl-product-publication � npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  LIBRARY_ITEM_TRANSITIONS,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  canArchiveLibraryItem,
  canMoveLibraryItem,
  canRestoreLibraryItem,
  createProductPublicationRuntime,
  KlProductPublicationError,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_SERVICES,
} from '../product_publication'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

const SCOPE = { workspace_id: 'ws-lib-1', user_id: 'u-1', scope: 'personal' }

async function run() {
  // -- Meta de fase ----------------------------------------------------------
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
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.library, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.organizesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.organizesOnly, true)
  console.log('ok � meta product-publication-runtime-complete (PR-PUB-13) � Library preservada')

  let seq = 0
  const runtime = createProductPublicationRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T15:${String(seq).padStart(2, '0')}:00.000Z`,
  })

  // -- createLibrary ---------------------------------------------------------
  const library = await runtime.library.createLibrary({
    intent: 'organize',
    scope: SCOPE,
    label: 'Minha Biblioteca',
    library_id: null,
    folder_id: null,
    collection_id: null,
    publication_ref: null,
    asset_ref: null,
    history_ref: null,
  })
  assert.equal(library.label, 'Minha Biblioteca')
  assert.equal(library.workspace_id, 'ws-lib-1')
  assert.equal(library.item_count, 0)
  assert.equal(library.empty, true)
  assert.equal(library.metadata.wired, true)
  assert.equal(library.metadata.status, 'monitoring-surface-runtime')
  assert.equal(library.metadata.organizes_only, true)
  assert.equal(library.metadata.upload, false)
  assert.equal(library.metadata.publication, false)
  assert.equal(library.metadata.processing, false)
  console.log('ok � createLibrary')

  // -- createFolder + createCollection + itens estruturais -------------------
  const folder = await runtime.library.createFolder({
    library_id: library.library_id,
    label: 'Direito',
    parent_folder_id: null,
    items: [
      {
        label: 'Apostila A',
        publication_ref: 'pub-ref-a',
        asset_ref: 'asset-ref-a',
        history_ref: 'hist-ref-a',
      },
    ],
  })
  assert.equal(folder.label, 'Direito')
  assert.equal(folder.item_count, 1)
  assert.equal(folder.metadata.filesystem, false)

  const collection = await runtime.library.createCollection({
    library_id: library.library_id,
    label: 'Edital 2026',
    folder_id: folder.folder_id,
    items: [
      {
        label: 'Resumo B',
        publication_ref: 'pub-ref-b',
        asset_ref: null,
        history_ref: null,
      },
    ],
  })
  assert.equal(collection.label, 'Edital 2026')
  assert.equal(collection.folder_id, folder.folder_id)
  assert.equal(collection.item_count, 1)
  assert.equal(collection.metadata.canonical_collection, false)
  console.log('ok � Collections / Folders + itens estruturais')

  // -- listItems / getItem ---------------------------------------------------
  const items = await runtime.library.listItems(library.library_id)
  assert.equal(items.length, 2)
  const itemA = items.find((i) => i.label === 'Apostila A')
  const itemB = items.find((i) => i.label === 'Resumo B')
  assert.ok(itemA)
  assert.ok(itemB)
  assert.equal(itemA.state, 'draft')
  assert.equal(itemA.folder_id, folder.folder_id)
  assert.equal(itemA.publication_ref, 'pub-ref-a')
  assert.equal(itemA.asset_ref, 'asset-ref-a')
  assert.equal(itemA.metadata.exposes_asset, false)
  assert.equal(itemA.metadata.upload, false)
  assert.equal(itemB.collection_id, collection.collection_id)

  const fetched = await runtime.library.getItem(itemA.item_id)
  assert.equal(fetched.item_id, itemA.item_id)
  console.log('ok � listItems / getItem')

  // -- moveItem --------------------------------------------------------------
  const moved = await runtime.library.moveItem(itemA.item_id, {
    folder_id: folder.folder_id,
    collection_id: collection.collection_id,
  })
  assert.equal(moved.collection_id, collection.collection_id)
  assert.equal(moved.folder_id, folder.folder_id)
  assert.equal(moved.state, 'draft')
  console.log('ok � moveItem')

  // -- archiveItem / restoreItem ---------------------------------------------
  assert.equal(canArchiveLibraryItem('draft'), true)
  assert.equal(canRestoreLibraryItem('archived'), true)
  assert.equal(canMoveLibraryItem('archived'), false)
  assert.deepEqual(LIBRARY_ITEM_TRANSITIONS.draft, ['archived'])
  assert.deepEqual(LIBRARY_ITEM_TRANSITIONS.archived, ['draft'])

  const archived = await runtime.library.archiveItem(
    itemA.item_id,
    'organizar arquivo',
  )
  assert.equal(archived.state, 'archived')

  await assert.rejects(
    () => runtime.library.moveItem(itemA.item_id, { folder_id: null, collection_id: null }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_STATE',
  )

  const restored = await runtime.library.restoreItem(itemA.item_id)
  assert.equal(restored.state, 'draft')
  console.log('ok � archiveItem / restoreItem (lifecycle)')

  // -- resolveCurrent --------------------------------------------------------
  const summary = await runtime.library.resolveCurrent(SCOPE)
  assert.equal(summary.library_id, library.library_id)
  assert.equal(summary.item_count, 2)
  assert.equal(summary.active_item_count, 2)
  assert.equal(summary.archived_item_count, 0)
  assert.equal(summary.collection_count, 1)
  assert.equal(summary.folder_count, 1)
  assert.equal(summary.metadata.organizes_only, true)

  const view = await runtime.library.getLibrary(SCOPE)
  assert.equal(view.library_id, library.library_id)
  assert.equal(view.item_count, 2)
  console.log('ok � resolveCurrent / getLibrary')

  // -- Append-only history ---------------------------------------------------
  const history = await runtime.library.getHistory(library.library_id)
  assert.equal(history.metadata.append_only, true)
  const events = history.entries.map((e) => e.event)
  assert.ok(events.includes('library_created'))
  assert.ok(events.includes('folder_created'))
  assert.ok(events.includes('collection_created'))
  assert.ok(events.includes('item_placed'))
  assert.ok(events.includes('item_moved'))
  assert.ok(events.includes('item_archived'))
  assert.ok(events.includes('item_restored'))
  assert.equal(history.entries.length, events.length)
  // append-only: ordem preservada; nenhuma reescrita
  const archivedIdx = events.indexOf('item_archived')
  const restoredIdx = events.indexOf('item_restored')
  assert.ok(archivedIdx >= 0 && restoredIdx > archivedIdx)
  console.log('ok � hist�rico append-only')

  // -- History + Publication + Monitoring + Surface wired (AT-PUB-06) ---------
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
      runtime.publication.publish({
        intent: 'x',
        scope: SCOPE,
        job_ref: '',
        item_ref: null,
        channel_hint: null,
      }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
  )
  const mon = await runtime.monitoring.getMonitoring(SCOPE)
  assert.equal(mon.metadata.wired, true)
  assert.equal(mon.metadata.owns_job_truth, false)
  const surface = await runtime.monitoringSurface.resolveMonitoring(SCOPE)
  assert.equal(surface.metadata.read_only, true)
  assert.equal(surface.metadata.monitoring_surface, true)
  console.log(
    'ok � History + Publication + Monitoring + MonitoringSurface wired (AT-PUB-06)',
  )

  // -- Isolamento: sem Acquisition / Search / Intelligence / upload ----------
  const libService = read(
    'knowledge_layer/product_publication/services/library.service.ts',
  )
  assert.doesNotMatch(libService, /acquisition|createAcquisitionRuntime/i)
  assert.doesNotMatch(libService, /createSearchRuntime|createIntelligenceRuntime/)
  assert.doesNotMatch(libService, /\b(multer|tesseract|FormData|uploadBytes)\b/)
  assert.doesNotMatch(libService, /\b(publishKnowledge|requestPublish|\.publish\s*\()\b/)

  const store = read(
    'knowledge_layer/product_publication/internal/in-memory-library-store.ts',
  )
  assert.doesNotMatch(store, /supabase|createClient|\.from\(/i)
  assert.doesNotMatch(store, /create\s+table/i)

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

  console.log(
    'ok � sem upload/publica��o/processamento; Acquisition/Search/Intelligence intocados',
  )

  console.log(
    'ok � kl-product-publication-library (AT-PUB-01) � Library Conceptual Runtime + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
