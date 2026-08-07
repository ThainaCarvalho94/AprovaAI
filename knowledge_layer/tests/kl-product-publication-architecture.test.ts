/**
 * PR-PUB-12 — Architecture Tests & Cleanup (identidade sincronizada em PR-PUB-13).
 * AT-PUB-10 — Product Publication Architecture.
 *
 * Consolida invariantes da Sprint de Product Publication sem alterar comportamento:
 * - Boundary
 * - Dependency Direction
 * - Knowledge Services
 * - Library / Import / Monitoring / Publication / History / Monitoring Surface
 * - Connector Framework / Channel Matrix
 * - Public Surface `@/knowledge_layer`
 * - Runtime Metadata `product-publication-runtime-complete`
 * - Registry AT-PUB-00…11
 * - Documentation Sync
 * - Invariantes AV-PUB-01
 *
 * Executar: npm run test:kl-product-publication-architecture
 * Suite Product Publication: npm run test:kl-product-publication
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
} from '@/knowledge_layer'
import { ACQUISITION_RUNTIME_META } from '../acquisition'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence'
import {
  CHANNEL_MATRIX_META,
  CONNECTOR_META,
  FORMAT_CHANNEL_STATUS,
  CONNECTOR_FRAMEWORK_STATUS,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_FACTORIES,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  KL_PRODUCT_PUBLICATION_TYPES,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
} from '../product_publication'
import { SEARCH_RUNTIME_META } from '../search'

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
      if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const EXTERNAL_SCAN_ROOTS = [
  'app',
  'components',
  'hooks',
  'lib',
  'modules',
  'platform',
  'repositories',
  'services',
  'learning_engine',
  'consumer_integration',
  'types',
  'utils',
] as const

const FORBIDDEN_EXTERNAL_PRODUCT_PUBLICATION =
  /from\s+['"]@\/knowledge_layer\/product_publication(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/product_publication(?:\/[^'"]*)?['"]/

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createProductPublicationRuntime|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME_META|createInMemoryLibraryStore|createInMemoryImportStore|createInMemoryMonitoringStore|createInMemoryPublicationStore|createInMemoryHistoryStore|createInMemoryConnectorStore|createInMemoryChannelMatrixStore|createStructuralConnectorProvider|createStructuralChannelCapabilityProvider|createKnowledgeAcquisitionAdapter|createAcquisitionMonitoringAdapter|createKnowledgePublicationAdapter|createCanonicalReferenceAdapter|createAcquisitionRuntime|createSearchRuntime|createIntelligenceRuntime)\b/

const FORBIDDEN_PRODUCT_TO_LOWER =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence|acquisition)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition)(?:\/[^'"]*)?['"]/

const FORBIDDEN_PRODUCT_TO_LE_CI =
  /from\s+['"]@\/(?:learning_engine|consumer_integration)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:learning_engine|consumer_integration)(?:\/[^'"]*)?['"]/

const AT_PUB_REGISTRY = [
  {
    id: 'AT-PUB-00',
    script: 'test:kl-product-publication-boundary',
    file: 'knowledge_layer/tests/kl-product-publication-boundary.test.ts',
    covers: 'Boundary',
  },
  {
    id: 'AT-PUB-01',
    script: 'test:kl-product-publication-library',
    file: 'knowledge_layer/tests/kl-product-publication-library.test.ts',
    covers: 'Library',
  },
  {
    id: 'AT-PUB-02',
    script: 'test:kl-product-publication-import',
    file: 'knowledge_layer/tests/kl-product-publication-import.test.ts',
    covers: 'Import',
  },
  {
    id: 'AT-PUB-03',
    script: 'test:kl-product-publication-monitoring',
    file: 'knowledge_layer/tests/kl-product-publication-monitoring.test.ts',
    covers: 'Monitoring Runtime',
  },
  {
    id: 'AT-PUB-04',
    script: 'test:kl-product-publication-publication',
    file: 'knowledge_layer/tests/kl-product-publication-publication.test.ts',
    covers: 'Publication Runtime',
  },
  {
    id: 'AT-PUB-05',
    script: 'test:kl-product-publication-history',
    file: 'knowledge_layer/tests/kl-product-publication-history.test.ts',
    covers: 'History Runtime',
  },
  {
    id: 'AT-PUB-06',
    script: 'test:kl-product-publication-monitoring-surface',
    file: 'knowledge_layer/tests/kl-product-publication-monitoring-surface.test.ts',
    covers: 'Monitoring Surface',
  },
  {
    id: 'AT-PUB-07',
    script: 'test:kl-product-publication-services',
    file: 'knowledge_layer/tests/kl-product-publication-services-extension.test.ts',
    covers: 'Knowledge Services',
  },
  {
    id: 'AT-PUB-08',
    script: 'test:kl-product-publication-connector',
    file: 'knowledge_layer/tests/kl-product-publication-connector.test.ts',
    covers: 'Connector Framework',
  },
  {
    id: 'AT-PUB-09',
    script: 'test:kl-product-publication-channel-matrix',
    file: 'knowledge_layer/tests/kl-product-publication-channel-matrix.test.ts',
    covers: 'Channel Matrix',
  },
  {
    id: 'AT-PUB-10',
    script: 'test:kl-product-publication-architecture',
    file: 'knowledge_layer/tests/kl-product-publication-architecture.test.ts',
    covers: 'Architecture / Registry / Docs Sync',
  },
  {
    id: 'AT-PUB-11',
    script: 'test:kl-product-publication-docs',
    file: 'knowledge_layer/tests/kl-product-publication-docs-sync.test.ts',
    covers: 'Docs / Runtime Complete Sync',
  },
] as const

function listExternalTsFiles(): string[] {
  const files: string[] = []
  for (const dir of EXTERNAL_SCAN_ROOTS) {
    files.push(...listTsFiles(dir))
  }
  return files.filter((f) => !f.startsWith('knowledge_layer/'))
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Runtime Metadata (PR-PUB-13)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publicApi, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoringSurface, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.connectorFramework, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.channelMatrix, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ui, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.learningEngine, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.mentorAi, false)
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

  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.phase, 'PR-PUB-13')
  assert.equal(
    KL_PRODUCT_PUBLICATION_SERVICES.status,
    'product-publication-runtime-complete',
  )
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.wired, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.composesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_TYPES.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesRepositories, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesUpload, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesOcr, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesIntelligence, false)
  assert.equal(
    KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAcquisitionInternals,
    false,
  )

  assert.equal(FORMAT_CHANNEL_STATUS, 'product-publication-runtime-complete')
  assert.equal(
    CONNECTOR_FRAMEWORK_STATUS,
    'product-publication-runtime-complete',
  )
  assert.equal(CHANNEL_MATRIX_META.phase, 'PR-PUB-13')
  assert.equal(CONNECTOR_META.phase, 'PR-PUB-13')
  assert.equal(CHANNEL_MATRIX_META.channelMatrix, true)
  assert.equal(CONNECTOR_META.connectorFramework, true)
  assert.equal(CHANNEL_MATRIX_META.ocr, false)
  assert.equal(CONNECTOR_META.enabled, false)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension, 'PR-PUB-13')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationRuntime, true)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.status, 'acquisition-runtime-complete')
  assert.equal(KL_PUBLIC_CONTRACTS.productPublicationRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesProductPublicationRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesUpload, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesOcr, false)
  console.log(
    'ok — AT-PUB-10: identidade PR-PUB-13 / product-publication-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Public Surface + Knowledge Services
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)

  assert.match(barrel, /@\/knowledge_layer/)
  assert.match(barrelCode, /createKnowledgeServices/)
  assert.match(barrelCode, /ProductPublicationServicePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils|domain|persistence|search|intelligence|acquisition|product_publication)/,
  )
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrelCode, /createProductPublicationRuntime/)
  assert.doesNotMatch(barrelCode, /PRODUCT_PUBLICATION_RUNTIME\b/)

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.productPublicationRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.assetOnSurface, false)

  assert.equal(typeof kl.productPublication.library.createLibrary, 'function')
  assert.equal(typeof kl.productPublication.import.createImport, 'function')
  assert.equal(typeof kl.productPublication.monitoring.getMonitoring, 'function')
  assert.equal(typeof kl.productPublication.publication.publish, 'function')
  assert.equal(typeof kl.productPublication.history.recordHistory, 'function')
  assert.equal(
    typeof kl.productPublication.monitoringSurface.resolveMonitoring,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.listConnectors,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.resolveChannel,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.listSupportedFormats,
    'function',
  )
  console.log(
    'ok — AT-PUB-10: Public Surface única; Knowledge Services thin (library…channelMatrix)',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Encapsulamento — externos ↛ knowledge_layer/product_publication
  // ═══════════════════════════════════════════════════════════════════════════
  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_EXTERNAL_PRODUCT_PUBLICATION,
      `AT-PUB-10: ${file} não pode importar knowledge_layer/product_publication`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search|intelligence|acquisition|product_publication)/,
      `AT-PUB-10: porta profunda proibida: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /\bcreateProductPublicationRuntime\b/,
      `AT-PUB-10: createProductPublicationRuntime vazou: ${file}`,
    )
  }
  console.log(
    `ok — AT-PUB-10: encapsulamento Boundary (${externalFiles.length} arquivos externos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction
  // Product → KS → Product Publication; Product Publication ↛ Acquisition/Search/INT/core/LE/CI
  // ═══════════════════════════════════════════════════════════════════════════
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createProductPublicationRuntime/)
  assert.match(factorySrc, /createProductPublicationService/)
  assert.doesNotMatch(factorySrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  const adapterSrc = stripComments(
    read('knowledge_layer/services/product-publication.service.ts'),
  )
  assert.match(adapterSrc, /deps\.runtime\.library/)
  assert.match(adapterSrc, /deps\.runtime\.import/)
  assert.match(adapterSrc, /deps\.runtime\.monitoring/)
  assert.match(adapterSrc, /deps\.runtime\.publication/)
  assert.match(adapterSrc, /deps\.runtime\.history/)
  assert.match(adapterSrc, /deps\.runtime\.monitoringSurface/)
  assert.match(adapterSrc, /deps\.runtime\.connectors/)
  assert.match(adapterSrc, /deps\.runtime\.channelMatrix/)
  assert.doesNotMatch(adapterSrc, /createProductPublicationRuntime/)
  assert.doesNotMatch(adapterSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    adapterSrc,
    /from\s+['"]\.\.\/product_publication\/(?:internal|factories)/,
  )

  const productTs = listTsFiles('knowledge_layer/product_publication').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of productTs) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      FORBIDDEN_PRODUCT_TO_LE_CI,
      `AT-PUB-10: Product Publication ↛ LE/CI: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_PRODUCT_TO_LOWER,
      `AT-PUB-10: Product Publication ↛ core/search/intelligence/acquisition: ${file}`,
    )
    // Thin `@/knowledge_layer` permitido; portas profundas proibidas.
    assert.doesNotMatch(
      code,
      /from\s+['"]@\/knowledge_layer\/(?:services|ports|factories|search|intelligence|acquisition|core|processing|repositories)(?:\/[^'"]*)?['"]/,
      `AT-PUB-10: Product Publication ↛ porta profunda KS: ${file}`,
    )
  }

  // Adapters KS usam thin ports — não importam Acquisition Runtime direto
  const kaAdapter = stripComments(
    read(
      'knowledge_layer/product_publication/internal/knowledge-acquisition.adapter.ts',
    ),
  )
  assert.match(kaAdapter, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(kaAdapter, /ks\.acquisition\.(createJob|registerSource)/)
  assert.doesNotMatch(kaAdapter, /createAcquisitionRuntime/)
  assert.doesNotMatch(
    kaAdapter,
    /from\s+['"](?:\.\.\/)+acquisition(?:\/[^'"]*)?['"]/,
  )

  const servicesTs = listTsFiles('knowledge_layer/services')
  for (const file of servicesTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `KS ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/consumer_integration/,
      `KS ↛ CI: ${file}`,
    )
  }
  console.log(
    'ok — AT-PUB-10: Dependency Direction Product→KS→Product Publication sem bypass',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Surface capabilities (Library…Channel Matrix) — wired flags preservados
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.library, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.import, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoring, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.publication, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.history, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.monitoringSurface, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.organizesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.orchestratesImportOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.projectsPipelineOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.publishesOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.recordsHistoryOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.queriesMonitoringSurfaceOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.registersConnectorsOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.declaresChannelMatrixOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.createsCanonicalVersion, false)
  console.log(
    'ok — AT-PUB-10: Library / Import / Monitoring / Publication / History / Monitoring Surface / Connector / Channel Matrix',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Sprint invariants (AV-PUB-01) — runtimes permanentes preservados
  // ═══════════════════════════════════════════════════════════════════════════
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(
    stripComments(foundationMeta),
    /product-publication-runtime-complete/,
  )

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(
    stripComments(searchMeta),
    /product-publication-runtime-complete/,
  )

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(
    stripComments(intelligenceMeta),
    /product-publication-runtime-complete/,
  )

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    stripComments(acquisitionMeta),
    /product-publication-runtime-complete/,
  )
  console.log(
    'ok — AT-PUB-10: invariantes AV-PUB-01 — Foundation/Search/Intelligence/CI/Acquisition preservados',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-PUB-00…11 + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const pubSuite = read('knowledge_layer/tests/kl-product-publication-suite.ts')

  assert.match(packageJson, /"test:kl-product-publication-architecture"/)
  assert.match(packageJson, /"test:kl-product-publication-docs"/)
  assert.match(packageJson, /"test:kl-product-publication"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-PUB-10/)
  assert.match(suite, /AT-PUB-11/)
  assert.match(suite, /kl-product-publication-architecture\.test\.ts/)
  assert.match(suite, /kl-product-publication-docs-sync\.test\.ts/)
  assert.match(pubSuite, /AT-PUB-10/)
  assert.match(pubSuite, /AT-PUB-11/)
  assert.match(pubSuite, /kl-product-publication-architecture\.test\.ts/)
  assert.match(pubSuite, /kl-product-publication-docs-sync\.test\.ts/)

  for (const at of AT_PUB_REGISTRY) {
    assert.equal(
      existsSync(join(root, at.file)),
      true,
      `${at.id} arquivo ausente: ${at.file}`,
    )
    assert.match(
      packageJson,
      new RegExp(`"${at.script}"`),
      `${at.id} script ausente: ${at.script}`,
    )
    assert.match(suite, new RegExp(at.file.replace(/\./g, '\\.')))
    assert.match(pubSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-PUB-10: registry AT-PUB-00…11 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Documentation Sync
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/product_publication/PR_PUB_12_ARCHITECTURE_TESTS_CLEANUP.md',
    'implementation/product_publication/PR_PUB_13_FINAL_CLEANUP.md',
    'implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md',
    'implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md',
    'implementation/product_publication/AV_PUB_02_PREPARATION.md',
    'implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md',
    'implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md',
    'implementation/product_publication/PR_PUB_11_FORMAT_CHANNEL_MATRIX.md',
    'knowledge_layer/README.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr12 = read(
    'implementation/product_publication/PR_PUB_12_ARCHITECTURE_TESTS_CLEANUP.md',
  )
  assert.match(pr12, /Status.*Implementado|Concluído/i)
  assert.match(pr12, /AT-PUB-10/)
  assert.match(pr12, /PR-PUB-13/)
  assert.match(pr12, /product-publication-architecture-tests-cleanup/)

  const pr13 = read(
    'implementation/product_publication/PR_PUB_13_FINAL_CLEANUP.md',
  )
  assert.match(pr13, /Status.*Implementado|Concluído/i)
  assert.match(pr13, /product-publication-runtime-complete/)
  assert.match(pr13, /AT-PUB-11/)
  assert.match(pr13, /AV-PUB-02/)

  const acceptance = read(
    'implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-PUB-13/)
  assert.match(acceptance, /AT-PUB-11/)
  assert.match(acceptance, /product-publication-runtime-complete/)

  const matrix = read(
    'implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-PUB-13/)
  assert.match(matrix, /product-publication-runtime-complete/)
  assert.match(matrix, /AV-PUB-01/)
  assert.match(matrix, /AT-PUB-11/)

  const avPrep = read(
    'implementation/product_publication/AV_PUB_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-PUB-13/)
  assert.match(avPrep, /AV-PUB-02/)
  assert.match(avPrep, /product-publication-runtime-complete/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-PUB-13/)
  assert.match(readme, /product-publication-runtime-complete/)
  assert.match(readme, /AT-PUB-00/)
  assert.match(readme, /AT-PUB-11|AT-PUB-00…AT-PUB-11|AT-PUB-00…11/)

  const epic = read(
    'implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-PUB-13/)
  assert.match(epic, /product-publication-runtime-complete/)
  assert.match(epic, /AT-PUB-11/)

  console.log('ok — AT-PUB-10: Documentation Sync')

  console.log(
    'ok — kl-product-publication-architecture (AT-PUB-10) — Product Publication Architecture',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
