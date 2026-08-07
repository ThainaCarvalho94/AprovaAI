/**
 * PR-PUB-13 ? Product Publication Boundary (AT-PUB-00).
 *
 * Valida isolamento do m?dulo Product Publication, barrels, metadata,
 * Library + Import + Monitoring + Publication + History wired + ProductPublication NOT_WIRED,
 * factories composi??o-only, imports proibidos e preserva??o de
 * Foundation / Search / Intelligence / CI / Acquisition.
 *
 * Executar: npm run test:kl-product-publication-boundary
 * Suite: npm run test:kl-product-publication ? npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_FACTORIES,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  KL_PRODUCT_PUBLICATION_TYPES,
  KlProductPublicationError,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  createProductPublicationRuntime,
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

const PUB_DIRS = [
  'knowledge_layer/product_publication/ports',
  'knowledge_layer/product_publication/services',
  'knowledge_layer/product_publication/factories',
  'knowledge_layer/product_publication/internal',
  'knowledge_layer/product_publication/types',
] as const

/** Product Publication ? Acquisition/Foundation/Search/Intelligence/CI/LE/Mentor. */
const FORBIDDEN_PUB_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence|acquisition)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

/** I/O real de upload/OCR ? flags metadata `ocr: false` / `upload: false` s?o permitidas. */
const UPLOAD_OR_OCR =
  /from\s+['"][^'"]*(multer|formidable|pdf-parse|tesseract|ocr)[^'"]*['"]|\b(multer|formidable|pdf-parse|tesseract)\b|\bFormData\b|\bcreateReadStream\b|\bfs\.readFile\b/i

const NEED = {
  intent: 'x',
  scope: { workspace_id: 'w', user_id: null, scope: null },
  job_ref: 'job-x',
  item_ref: null,
  channel_hint: null,
}

const SCOPE = { workspace_id: 'w', user_id: null, scope: null }

async function run() {
  // -- Estrutura do bounded context ------------------------------------------
  assert.equal(
    existsSync(join(root, 'knowledge_layer/product_publication/index.ts')),
    true,
  )
  assert.equal(
    existsSync(
      join(root, 'knowledge_layer/product_publication/runtime-meta.ts'),
    ),
    true,
  )
  for (const dir of PUB_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diret?rio Product Publication ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok ? bounded context knowledge_layer/product_publication/** presente')

  // -- Metadata do runtime ---------------------------------------------------
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.status, 'product-publication-runtime-complete')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoringSurface, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.connectorFramework, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.channelMatrix, true)
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.search,
    'search-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.acquisition,
    'acquisition-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.learningEngine, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ui, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publicApi, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.status, 'product-publication-runtime-complete')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.library, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.publication, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.history, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoringSurface, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.placeholders, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.composesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.library, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.publication, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.history, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.monitoringSurface, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.library, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.publication, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.monitoringSurface, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesRepositories, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesUpload, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesOcr, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesIntelligence, false)
  assert.equal(
    KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAcquisitionInternals,
    false,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_TYPES.exposesAggregates, false)
  assert.equal(KL_PRODUCT_PUBLICATION_TYPES.exposesRepositories, false)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.libraryStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.importStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.monitoringStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.publicationStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.knowledgeAcquisitionAdapter, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.acquisitionMonitoringAdapter,
    true,
  )
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.knowledgePublicationAdapter,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.historyStore, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.monitoringSurfaceRepository,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.connectorStore, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.structuralConnectorProvider,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.channelMatrixStore, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.structuralChannelCapabilityProvider,
    true,
  )
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.canonicalReferenceAdapter,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.sql, false)
  console.log('ok ? metadata product-publication-runtime-complete (PR-PUB-13)')

  // -- Barrel do m?dulo Product Publication ----------------------------------
  const barrel = read('knowledge_layer/product_publication/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Applications N?O importam|Boundary Freeze/i)
  assert.match(barrelCode, /PRODUCT_PUBLICATION_RUNTIME/)
  assert.match(barrelCode, /createProductPublicationRuntime/)
  assert.match(barrelCode, /ProductPublicationServicePort/)
  assert.match(barrelCode, /LibraryServicePort/)
  assert.match(barrelCode, /LibraryRepositoryPort/)
  assert.match(barrelCode, /ImportServicePort/)
  assert.match(barrelCode, /ImportRepositoryPort/)
  assert.match(barrelCode, /KnowledgeAcquisitionPort/)
  assert.match(barrelCode, /AcquisitionMonitoringPort/)
  assert.match(barrelCode, /KnowledgePublicationPort/)
  assert.match(barrelCode, /CanonicalReferencePort/)
  assert.match(barrelCode, /MonitoringRepositoryPort/)
  assert.match(barrelCode, /PublicationRepositoryPort/)
  assert.match(barrelCode, /HistoryRepositoryPort/)
  assert.match(barrelCode, /PublicationServicePort/)
  assert.match(barrelCode, /HistoryServicePort/)
  assert.match(barrelCode, /MonitoringServicePort/)
  assert.match(barrelCode, /MonitoringSurfacePort/)
  assert.match(barrelCode, /MonitoringSurfaceRepositoryPort/)
  assert.match(barrelCode, /ConnectorServicePort/)
  assert.match(barrelCode, /ConnectorRepositoryPort/)
  assert.match(barrelCode, /ConnectorProviderPort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  console.log('ok ? barrel do m?dulo Product Publication organizado')

  // -- Isolamento: Product Publication ? Acquisition/Foundation/? ------------
  const pubFiles = listTsFiles('knowledge_layer/product_publication').filter(
    (f) => f.endsWith('.ts') || f.endsWith('.tsx'),
  )
  assert.ok(
    pubFiles.length >= 10,
    'esperado c?digo runtime em product_publication/',
  )
  for (const file of pubFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_PUB_IMPORT,
      `Product Publication isolado ? import proibido em ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `Product Publication sem s?mbolos de runtime alheio: ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Product Publication sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      code,
      UPLOAD_OR_OCR,
      `Product Publication sem upload/OCR: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components|services\/knowledge)/,
      `Product Publication ? Product UI/Contest: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /create\s+table\s+kl_/i,
      `Product Publication sem DDL: ${file}`,
    )
  }
  console.log(
    `ok ? isolamento Product Publication (${pubFiles.length} arquivos; sem Acquisition/Foundation/Search/Intelligence/CI/LE/Mentor/SQL/upload)`,
  )

  // -- Ports desacoplados ----------------------------------------------------
  const portFiles = listTsFiles('knowledge_layer/product_publication/ports')
  for (const file of portFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal|core|processing|repositories|search|intelligence|acquisition)/,
      `Ports sem Services/Factories/Internal/Domain: ${file}`,
    )
    assert.doesNotMatch(
      code,
      AGGREGATE_OR_REPO,
      `Ports sem aggregates/repos: ${file}`,
    )
  }
  const expectedPorts = [
    'knowledge_layer/product_publication/ports/product-publication.port.ts',
    'knowledge_layer/product_publication/ports/library.port.ts',
    'knowledge_layer/product_publication/ports/library-read.port.ts',
    'knowledge_layer/product_publication/ports/library-write.port.ts',
    'knowledge_layer/product_publication/ports/library-repository.port.ts',
    'knowledge_layer/product_publication/ports/import.port.ts',
    'knowledge_layer/product_publication/ports/import-read.port.ts',
    'knowledge_layer/product_publication/ports/import-write.port.ts',
    'knowledge_layer/product_publication/ports/import-repository.port.ts',
    'knowledge_layer/product_publication/ports/knowledge-acquisition.port.ts',
    'knowledge_layer/product_publication/ports/acquisition-monitoring.port.ts',
    'knowledge_layer/product_publication/ports/knowledge-publication.port.ts',
    'knowledge_layer/product_publication/ports/publication.port.ts',
    'knowledge_layer/product_publication/ports/publication-read.port.ts',
    'knowledge_layer/product_publication/ports/publication-write.port.ts',
    'knowledge_layer/product_publication/ports/publication-repository.port.ts',
    'knowledge_layer/product_publication/ports/history.port.ts',
    'knowledge_layer/product_publication/ports/history-read.port.ts',
    'knowledge_layer/product_publication/ports/history-write.port.ts',
    'knowledge_layer/product_publication/ports/history-repository.port.ts',
    'knowledge_layer/product_publication/ports/canonical-reference.port.ts',
    'knowledge_layer/product_publication/ports/monitoring.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-read.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-write.port.ts',
    'knowledge_layer/product_publication/ports/monitoring-repository.port.ts',
  ]
  for (const rel of expectedPorts) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-library-store.ts',
      ),
    ),
    true,
    'in-memory library store ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-import-store.ts',
      ),
    ),
    true,
    'in-memory import store ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-monitoring-store.ts',
      ),
    ),
    true,
    'in-memory monitoring store ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/knowledge-acquisition.adapter.ts',
      ),
    ),
    true,
    'knowledge acquisition adapter ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/acquisition-monitoring.adapter.ts',
      ),
    ),
    true,
    'acquisition monitoring adapter ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-publication-store.ts',
      ),
    ),
    true,
    'in-memory publication store ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/knowledge-publication.adapter.ts',
      ),
    ),
    true,
    'knowledge publication adapter ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-history-store.ts',
      ),
    ),
    true,
    'in-memory history store ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/canonical-reference.adapter.ts',
      ),
    ),
    true,
    'canonical reference adapter ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/ports/monitoring-surface.port.ts',
      ),
    ),
    true,
    'monitoring surface port ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/monitoring-surface-repository.ts',
      ),
    ),
    true,
    'monitoring surface repository ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/ports/connector.port.ts',
      ),
    ),
    true,
    'connector port ausente',
  )
  assert.equal(
    existsSync(
      join(
        root,
        'knowledge_layer/product_publication/internal/in-memory-connector-store.ts',
      ),
    ),
    true,
    'in-memory connector store ausente',
  )
  console.log(
    'ok ? ports Product Publication desacoplados + Library/Import/Monitoring/Publication/History/MonitoringSurface ports',
  )

  // -- Services: Library + Import + Monitoring + Publication + History + Surface --
  const runtime = createProductPublicationRuntime({
    createId: () => 'id-boundary',
    now: () => '2026-08-03T00:00:00.000Z',
  })
  assert.ok(runtime.productPublication, 'productPublication service composto')
  assert.ok(runtime.library, 'library service composto')
  assert.ok(runtime.import, 'import service composto')
  assert.ok(runtime.publication, 'publication service composto')
  assert.ok(runtime.history, 'history service composto')
  assert.ok(runtime.monitoring, 'monitoring service composto')
  assert.ok(runtime.monitoringSurface, 'monitoringSurface service composto')
  assert.ok(runtime.connectors, 'connectors service composto')
  assert.ok(runtime.channelMatrix, 'channelMatrix service composto')

  const created = await runtime.library.createLibrary({
    intent: 'organize',
    scope: SCOPE,
    label: 'Boundary Lib',
    library_id: null,
    folder_id: null,
    collection_id: null,
    publication_ref: null,
    asset_ref: null,
    history_ref: null,
  })
  assert.equal(created.metadata.status, 'monitoring-surface-runtime')
  assert.equal(created.metadata.organizes_only, true)
  const listed = await runtime.library.listItems(created.library_id)
  assert.equal(listed.length, 0)
  const current = await runtime.library.resolveCurrent(SCOPE)
  assert.equal(current.library_id, created.library_id)
  console.log('ok ? LibraryService wired (createLibrary / listItems / resolveCurrent)')

  const createdImport = await runtime.import.createImport({
    intent: 'boundary-import',
    scope: SCOPE,
    channel: 'manual',
    asset_ref: null,
    source_label: 'Boundary Source',
    source_kind: 'imported',
    format_hint: null,
    library_id: null,
  })
  assert.equal(createdImport.state, 'created')
  assert.equal(createdImport.metadata.status, 'monitoring-surface-runtime')
  assert.equal(createdImport.metadata.orchestrates_only, true)
  console.log('ok ? ImportService wired (createImport)')

  const monitoringView = await runtime.monitoring.getMonitoring(SCOPE)
  assert.equal(monitoringView.metadata.wired, true)
  assert.equal(monitoringView.metadata.status, 'monitoring-surface-runtime')
  assert.equal(monitoringView.metadata.owns_job_truth, false)
  assert.equal(monitoringView.published_items, 0)
  console.log('ok ? MonitoringService wired (getMonitoring)')

  await assert.rejects(
    () =>
      runtime.publication.publish({
        ...NEED,
        job_ref: '',
      }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
    'PublicationService.publish exige job_ref',
  )
  console.log('ok ? PublicationService wired (publish valida input)')

  const notWiredCalls: Array<{
    name: string
    call: () => Promise<unknown>
  }> = [
    {
      name: 'ProductPublicationService.fulfill',
      call: () => runtime.productPublication.fulfill(NEED),
    },
    {
      name: 'ProductPublicationService.getPublication',
      call: () => runtime.productPublication.getPublication('x'),
    },
  ]

  for (const entry of notWiredCalls) {
    await assert.rejects(
      entry.call,
      (err: unknown) =>
        err instanceof KlProductPublicationError && err.code === 'NOT_WIRED',
      `${entry.name} deve retornar NOT_WIRED`,
    )
  }

  await assert.rejects(
    () => runtime.history.listHistory({ workspace_id: '', user_id: null, scope: null }),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
    'HistoryService.listHistory valida input',
  )
  console.log('ok ? HistoryService wired (listHistory valida input)')

  const surfaceView = await runtime.monitoringSurface.resolveMonitoring(SCOPE)
  assert.equal(surfaceView.metadata.wired, true)
  assert.equal(surfaceView.metadata.status, 'monitoring-surface-runtime')
  assert.equal(surfaceView.metadata.read_only, true)
  assert.equal(surfaceView.metadata.mutates_states, false)
  assert.equal(surfaceView.empty, true)
  console.log('ok ? MonitoringSurfaceService wired (resolveMonitoring)')

  const connectors = await runtime.connectors.listConnectors()
  assert.equal(connectors.length, 9)
  assert.ok(connectors.every((x) => x.enabled === false && x.status === 'disabled'))
  const formats = await runtime.channelMatrix.listSupportedFormats()
  assert.equal(formats.length, 10)
  const channel = await runtime.channelMatrix.resolveChannel('manual')
  assert.equal(channel.metadata.channelMatrix, true)
  assert.equal(channel.capabilities.ocr_declarative_only, true)
  assert.equal(channel.capabilities.capabilities.processing, false)
  console.log('ok ? ConnectorService + ChannelMatrixService wired')

  const serviceFiles = listTsFiles(
    'knowledge_layer/product_publication/services',
  ).filter((f) => f.endsWith('.service.ts'))
  assert.equal(serviceFiles.length, 9, 'esperado 9 services')
  const stillPlaceholder = serviceFiles.filter(
    (f) =>
      !f.endsWith('/library.service.ts') &&
      !f.endsWith('/import.service.ts') &&
      !f.endsWith('/monitoring.service.ts') &&
      !f.endsWith('/publication.service.ts') &&
      !f.endsWith('/history.service.ts') &&
      !f.endsWith('/monitoring-surface.service.ts') &&
      !f.endsWith('/connector.service.ts') &&
      !f.endsWith('/channel-matrix.service.ts'),
  )
  for (const file of stillPlaceholder) {
    const src = read(file)
    assert.match(src, /notWired/, `service placeholder: ${file}`)
  }
  const libraryServiceSrc = read(
    'knowledge_layer/product_publication/services/library.service.ts',
  )
  assert.doesNotMatch(libraryServiceSrc, /notWired/)
  const importServiceSrc = read(
    'knowledge_layer/product_publication/services/import.service.ts',
  )
  assert.doesNotMatch(importServiceSrc, /notWired/)
  const monitoringServiceSrc = read(
    'knowledge_layer/product_publication/services/monitoring.service.ts',
  )
  assert.doesNotMatch(monitoringServiceSrc, /notWired/)
  const publicationServiceSrc = read(
    'knowledge_layer/product_publication/services/publication.service.ts',
  )
  assert.doesNotMatch(publicationServiceSrc, /notWired/)
  const historyServiceSrc = read(
    'knowledge_layer/product_publication/services/history.service.ts',
  )
  assert.doesNotMatch(historyServiceSrc, /notWired/)
  const monitoringSurfaceServiceSrc = read(
    'knowledge_layer/product_publication/services/monitoring-surface.service.ts',
  )
  assert.doesNotMatch(monitoringSurfaceServiceSrc, /notWired/)
  const connectorServiceSrc = read(
    'knowledge_layer/product_publication/services/connector.service.ts',
  )
  assert.doesNotMatch(connectorServiceSrc, /notWired/)
  const channelMatrixServiceSrc = read(
    'knowledge_layer/product_publication/services/channel-matrix.service.ts',
  )
  assert.doesNotMatch(channelMatrixServiceSrc, /notWired/)
  console.log(
    'ok ? Library + Import + Monitoring + Publication + History + MonitoringSurface + Connectors + ChannelMatrix wired; ProductPublication NOT_WIRED',
  )

  // -- Factories sem l?gica de neg?cio ---------------------------------------
  const factorySrc = read(
    'knowledge_layer/product_publication/factories/create-product-publication-runtime.ts',
  )
  assert.match(factorySrc, /composi|composes/i)
  assert.match(factorySrc, /createProductPublicationRuntime/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.match(factorySrc, /createInMemoryLibraryStore/)
  assert.match(factorySrc, /createInMemoryImportStore/)
  assert.match(factorySrc, /createInMemoryMonitoringStore/)
  assert.match(factorySrc, /createInMemoryPublicationStore/)
  assert.match(factorySrc, /createInMemoryHistoryStore/)
  assert.match(factorySrc, /createMonitoringSurfaceRepository/)
  assert.match(factorySrc, /createMonitoringSurfaceService/)
  assert.match(factorySrc, /createInMemoryConnectorStore/)
  assert.match(factorySrc, /createStructuralConnectorProvider/)
  assert.match(factorySrc, /createConnectorService/)
  assert.match(factorySrc, /createInMemoryChannelMatrixStore/)
  assert.match(factorySrc, /createStructuralChannelCapabilityProvider/)
  assert.match(factorySrc, /createChannelMatrixService/)
  assert.match(factorySrc, /createKnowledgeAcquisitionAdapter/)
  assert.match(factorySrc, /createAcquisitionMonitoringAdapter/)
  assert.match(factorySrc, /createKnowledgePublicationAdapter/)
  assert.match(factorySrc, /createCanonicalReferenceAdapter/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(fulfill|requestPublish|createLibrary|moveItem|archiveItem|getMonitoring|upload|ocr|registerImport|queueImport|dispatchToAcquisition|createProjection|updateProjection|resolveMonitoring)\s*\(/,
  )
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\.publish\s*\(|\.resolvePublication\s*\(|\.listPublications\s*\(/,
  )
  for (const file of listTsFiles(
    'knowledge_layer/product_publication/services',
  )) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services ? Factories: ${file}`,
    )
  }
  console.log(
    'ok ? factories composi??o-only; Library+Import+Monitoring+Publication+History+MonitoringSurface wired; sem ciclo',
  )

  // -- Foundation + Search + Intelligence + CI + Acquisition preservados -----
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(
    foundationMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(
    searchMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(
    intelligenceMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  const ciMeta = read('consumer_integration/runtime-meta.ts')
  assert.match(ciMeta, /consumer-integration-complete/)
  assert.doesNotMatch(
    ciMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    acquisitionMeta,
    /product-publication|monitoring-surface-runtime|monitoring-runtime|import-runtime/,
  )

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/product_publication/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createProductPublicationRuntime|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME_META)\b/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /\b(createIntelligenceRuntime|createSearchRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime)\b/,
  )

  const eslint = read('eslint.config.mjs')
  assert.match(
    eslint,
    /['"]product_publication['"]/,
    'ESLint klInternalSegments deve incluir product_publication',
  )

  console.log(
    'ok ? Foundation + Search + Intelligence + Consumer Integration + Acquisition + KS barrel preservados',
  )

  console.log(
    'ok ? kl-product-publication-boundary (AT-PUB-00) ? boundary Product Publication Runtime + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
