/**
 * PR-PUB-13 — Knowledge Services Product Extension (AT-PUB-07).
 *
 * Garante:
 * - Product Publication Runtime inacessível externamente (só via `@/knowledge_layer`)
 * - Knowledge Services = única porta pública
 * - adapters thin (library / import / monitoring / publication / history / monitoringSurface)
 * - nenhum tipo interno vazou (repos / stores / runtime factory)
 * - barrel público permanece único
 * - consumers continuam sem dependência direta
 * - Foundation / Search / Intelligence / Acquisition preservados
 *
 * Executar: npm run test:kl-product-publication-services
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
  type LibraryNeed,
  type LibraryView,
} from '@/knowledge_layer'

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

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createProductPublicationRuntime|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME_META|createInMemoryLibraryStore|createInMemoryImportStore|createInMemoryMonitoringStore|createInMemoryPublicationStore|createInMemoryHistoryStore|createInMemoryConnectorStore|createInMemoryChannelMatrixStore|createStructuralConnectorProvider|createStructuralChannelCapabilityProvider|createMonitoringSurfaceRepository|createKnowledgeAcquisitionAdapter|createAcquisitionMonitoringAdapter|createKnowledgePublicationAdapter|createCanonicalReferenceAdapter|LibraryRepositoryPort|ImportRepositoryPort|MonitoringRepositoryPort|PublicationRepositoryPort|HistoryRepositoryPort|MonitoringSurfaceRepositoryPort|ConnectorRepositoryPort|ChannelMatrixRepositoryPort|createAcquisitionRuntime|createIntelligenceRuntime|createSearchRuntime)\b/

const FORBIDDEN_EXTERNAL_PRODUCT_PUBLICATION =
  /from\s+['"]@\/knowledge_layer\/product_publication(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/product_publication(?:\/[^'"]*)?['"]/

async function run() {
  // ── Estrutura de extensão pública ─────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/ports/product-publication.port.ts',
    'knowledge_layer/services/product-publication.service.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — ports/services públicos Product Publication presentes')

  // ── Factory pública compõe Product Publication Runtime ────────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.recommendationRuntime, true)
  assert.equal(status.derivedRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.productPublicationRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(status.phase, 'PR-KL-08')
  assert.equal(status.status, 'foundation-runtime-complete')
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
  assert.equal(typeof kl.acquisition.createJob, 'function')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.intelligence.interpret, 'function')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceExtension, 'PR-INT-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionExtension, 'PR-KA-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension, 'PR-PUB-13')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAcquisitionRuntimeFactory, false)
  assert.equal(
    KL_PUBLIC_CONTRACTS.exposesProductPublicationRuntimeFactory,
    false,
  )
  assert.equal(KL_PUBLIC_CONTRACTS.intelligenceRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.acquisitionRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.productPublicationRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesUpload, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesOcr, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesStorage, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesProcessing, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesUi, false)
  console.log(
    'ok — createKnowledgeServices expõe kl.productPublication (library…monitoringSurface)',
  )

  // ── Wiring funcional thin (library via KS) ────────────────────────────────
  const need: LibraryNeed = {
    intent: 'organize',
    scope: { workspace_id: 'ws-pub-09', user_id: 'u-1', scope: 'personal' },
    label: 'Lib PR-PUB-13',
    library_id: null,
    folder_id: null,
    collection_id: null,
    publication_ref: null,
    asset_ref: null,
    history_ref: null,
  }

  const library: LibraryView =
    await kl.productPublication.library.createLibrary(need)
  assert.equal(library.metadata.organizes_only, true)
  assert.equal(library.metadata.exposes_asset, false)
  assert.equal(library.workspace_id, 'ws-pub-09')
  assert.equal(typeof library.library_id, 'string')

  const summary = await kl.productPublication.library.resolveCurrent(need.scope)
  assert.equal(summary.library_id, library.library_id)
  assert.equal(summary.workspace_id, 'ws-pub-09')

  const monitoring =
    await kl.productPublication.monitoringSurface.resolveMonitoring(need.scope)
  assert.equal(monitoring.metadata.read_only, true)
  assert.equal(monitoring.metadata.monitoring_surface, true)
  assert.equal(monitoring.metadata.mutates_states, false)
  console.log('ok — library/monitoringSurface wired via Knowledge Services')

  // ── Barrel público único; sem vazamento interno ───────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrelCode, /ProductPublicationServicePort/)
  assert.match(barrelCode, /LibraryServicePort/)
  assert.match(barrelCode, /ImportServicePort/)
  assert.match(barrelCode, /HistoryServicePort/)
  assert.match(barrelCode, /MonitoringServicePort/)
  assert.match(barrelCode, /MonitoringSurfaceServicePort/)
  assert.match(barrelCode, /ConnectorServicePort/)
  assert.match(barrelCode, /ConnectorView/)
  assert.match(barrelCode, /ProductLogicalPublicationServicePort/)
  assert.match(barrelCode, /createProductPublicationService/)
  assert.match(barrelCode, /LibraryView/)
  assert.match(barrelCode, /ImportView/)
  assert.match(barrelCode, /PublicationResult/)
  assert.match(barrelCode, /MonitoringSurfaceView/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/product_publication/)
  assert.doesNotMatch(barrelCode, /createProductPublicationRuntime/)
  assert.doesNotMatch(barrelCode, /PRODUCT_PUBLICATION_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /PRODUCT_PUBLICATION_RUNTIME_META\b/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/acquisition/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(barrelCode, /createSearchRuntime/)
  assert.doesNotMatch(barrelCode, /createIntelligenceRuntime/)
  assert.doesNotMatch(barrelCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrelCode,
    /\b(LibraryRepositoryPort|ImportRepositoryPort|MonitoringRepositoryPort|PublicationRepositoryPort|HistoryRepositoryPort|MonitoringSurfaceRepositoryPort)\b/,
  )
  assert.doesNotMatch(
    barrelCode,
    /\b(createInMemoryLibraryStore|createKnowledgeAcquisitionAdapter)\b/,
  )
  console.log('ok — barrel único; DTOs limpos; runtime Product Publication ausente')

  // ── KnowledgeServicePort contém sub-porta productPublication ──────────────
  const knowledgePort = stripComments(
    read('knowledge_layer/ports/knowledge.port.ts'),
  )
  assert.match(knowledgePort, /\bproductPublication\b/)
  assert.match(knowledgePort, /ProductPublicationServicePort/)
  console.log('ok — KnowledgeServicePort += productPublication')

  // ── Ports públicos thin (fachada aninhada) ────────────────────────────────
  const pubPort = stripComments(
    read('knowledge_layer/ports/product-publication.port.ts'),
  )
  assert.match(pubPort, /\blibrary\b/)
  assert.match(pubPort, /\bimport\b/)
  assert.match(pubPort, /\bmonitoring\b/)
  assert.match(pubPort, /\bpublication\b/)
  assert.match(pubPort, /\bhistory\b/)
  assert.match(pubPort, /\bmonitoringSurface\b/)
  assert.match(pubPort, /\bconnectors\b/)
  assert.match(pubPort, /\bchannelMatrix\b/)
  assert.doesNotMatch(pubPort, /\b(fulfill|getPublication)\b/)
  assert.doesNotMatch(
    pubPort,
    /\b(LibraryRepositoryPort|ImportRepositoryPort|createProductPublicationRuntime)\b/,
  )
  console.log(
    'ok — port público thin (library/import/monitoring/publication/history/monitoringSurface)',
  )

  // ── Externos não importam product_publication/* ───────────────────────────
  const externalDirs = [
    'app',
    'modules',
    'components',
    'services',
    'learning_engine',
    'consumer_integration',
  ]
  for (const dir of externalDirs) {
    for (const file of listTsFiles(dir)) {
      const src = read(file)
      assert.doesNotMatch(
        src,
        FORBIDDEN_EXTERNAL_PRODUCT_PUBLICATION,
        `Product Publication Runtime inacessível externamente: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search|intelligence|acquisition|product_publication)/,
        `porta profunda proibida: ${file}`,
      )
    }
  }
  console.log(
    'ok — Product Publication Runtime inacessível fora de knowledge_layer/**',
  )

  // ── Dependência unidirecional: KS → Product Publication ───────────────────
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createProductPublicationRuntime/)
  assert.match(factorySrc, /createProductPublicationService/)
  assert.match(factorySrc, /createAcquisitionRuntime/)
  assert.match(factorySrc, /createSearchRuntime/)
  assert.match(factorySrc, /createIntelligenceRuntime/)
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
  assert.doesNotMatch(
    adapterSrc,
    /from\s+['"]\.\.\/(core|processing|repositories|search|intelligence|acquisition)/,
  )
  assert.doesNotMatch(adapterSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(adapterSrc, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(adapterSrc, /createProductPublicationRuntime/)

  // Product Publication não importa porta pública KS (services/ports/factories)
  // exceto adapters internos via `@/knowledge_layer` (Product → KS).
  const pubFiles = listTsFiles('knowledge_layer/product_publication')
  for (const file of pubFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Product Publication ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(?:services|ports|factories)(?:\/[^'"]*)?['"]/,
      `Product Publication ↛ porta profunda KS: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/\.\.\/(services|ports|factories)(?:\/[^'"]*)?['"]/,
      `Product Publication ↛ Knowledge Services públicos: ${file}`,
    )
  }
  console.log(
    'ok — dependências unidirecionais Consumers → KS → Product Publication',
  )

  // ── Foundation + Search + Intelligence + Acquisition intocados ────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(
    stripComments(foundationMeta),
    /product-publication-services/,
  )

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(
    stripComments(searchMeta),
    /product-publication-services/,
  )

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(
    stripComments(intelligenceMeta),
    /product-publication-services/,
  )

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    stripComments(acquisitionMeta),
    /product-publication-services/,
  )
  console.log(
    'ok — Foundation + Search + Intelligence + Acquisition Runtime preservados',
  )

  console.log(
    'ok — kl-product-publication-services-extension (AT-PUB-07) — PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
