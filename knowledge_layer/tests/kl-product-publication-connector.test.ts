/**
 * PR-PUB-13 — Connector Framework (AT-PUB-08).
 *
 * Valida:
 * - registro estrutural (registerConnector)
 * - resolução (resolveConnector / buildConnectorView)
 * - enumeração (listConnectors)
 * - connectors disabled por padrão
 * - nenhuma comunicação externa / upload / processamento / autenticação
 * - ausência de Search / Intelligence
 * - Knowledge Services thin (kl.productPublication.connectors)
 *
 * Executar: npm run test:kl-product-publication-connector
 * Suite: npm run test:kl-product-publication · npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  CONNECTOR_IDS,
  KNOWLEDGE_LAYER_RUNTIME,
  type ConnectorDescriptor,
  type ConnectorId,
} from '@/knowledge_layer'

import {
  CONNECTOR_FRAMEWORK_STATUS,
  CONNECTOR_META,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_FACTORIES,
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

const EXPECTED_IDS: readonly ConnectorId[] = [
  'google_drive',
  'onedrive',
  'dropbox',
  'sharepoint',
  'gmail',
  'outlook',
  'manual',
  'drag_drop',
  'batch',
]

const EXTERNAL_IO =
  /\b(fetch\s*\(|axios\.|googleapis|gapi\.|microsoft\.graph|dropboxapi|oauth|OAuth|passport\.|multer|formidable|createReadStream|fs\.readFile)\b/i

const SEARCH_OR_INT =
  /\b(createSearchRuntime|createIntelligenceRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|\.search\s*\(|\.interpret\s*\()\b/

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.connectorFramework, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.channelMatrix, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoringSurface, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ui, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.status, CONNECTOR_FRAMEWORK_STATUS)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.registersConnectorsOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.connectorFramework, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesAuth, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesExternalConnectors, false)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.connectorStore, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.structuralConnectorProvider, true)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.externalAuth, false)
  assert.deepEqual([...CONNECTOR_IDS], [...EXPECTED_IDS])
  assert.equal(CONNECTOR_META.enabled, false)
  assert.equal(CONNECTOR_META.auth, false)
  assert.equal(CONNECTOR_META.external, false)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension, 'PR-PUB-13')
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Artefatos estruturais ─────────────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/product_publication/ports/connector.port.ts',
    'knowledge_layer/product_publication/ports/connector-read.port.ts',
    'knowledge_layer/product_publication/ports/connector-write.port.ts',
    'knowledge_layer/product_publication/ports/connector-repository.port.ts',
    'knowledge_layer/product_publication/ports/connector-provider.port.ts',
    'knowledge_layer/product_publication/ports/connector-records.ts',
    'knowledge_layer/product_publication/services/connector.service.ts',
    'knowledge_layer/product_publication/services/connector-lifecycle.ts',
    'knowledge_layer/product_publication/internal/in-memory-connector-store.ts',
    'knowledge_layer/product_publication/internal/structural-connector-provider.ts',
    'implementation/product_publication/PR_PUB_10_CONNECTOR_FRAMEWORK.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos Connector Framework presentes')

  // ── Fluxo: register → resolve → list → buildView ──────────────────────────
  let seq = 0
  const runtime = createProductPublicationRuntime({
    createId: () => `conn-${++seq}`,
    now: () => `2026-08-06T20:${String(seq).padStart(2, '0')}:00.000Z`,
  })

  assert.ok(runtime.connectors, 'connectors service composto')

  const listed = await runtime.connectors.listConnectors()
  assert.equal(listed.length, EXPECTED_IDS.length)
  for (const view of listed) {
    assert.equal(view.enabled, false)
    assert.equal(view.status, 'disabled')
    assert.equal(view.metadata.status, 'product-publication-runtime-complete')
    assert.equal(view.metadata.phase, 'PR-PUB-13')
    assert.equal(view.metadata.connectorFramework, true)
    assert.equal(view.metadata.channelMatrix, true)
    assert.equal(view.metadata.auth, false)
    assert.equal(view.metadata.external, false)
    assert.equal(view.metadata.upload, false)
    assert.equal(view.metadata.processing, false)
    assert.equal(view.metadata.search, false)
    assert.equal(view.metadata.intelligence, false)
    assert.equal(await runtime.connectors.isConnectorEnabled(view.connector_id), false)
  }
  console.log('ok — listConnectors · todos disabled por padrão')

  const resolved = await runtime.connectors.resolveConnector('google_drive')
  assert.equal(resolved.connector_id, 'google_drive')
  assert.equal(resolved.enabled, false)
  assert.equal(resolved.status, 'disabled')
  assert.equal(resolved.label, 'Google Drive')
  assert.ok(resolved.summary)
  assert.equal(resolved.summary?.total, EXPECTED_IDS.length)
  assert.equal(resolved.summary?.enabled_count, 0)
  assert.equal(resolved.summary?.disabled_count, EXPECTED_IDS.length)
  console.log('ok — resolveConnector(google_drive)')

  const built = await runtime.connectors.buildConnectorView('manual')
  assert.equal(built.connector_id, 'manual')
  assert.equal(built.enabled, false)
  assert.equal(built.channel_hint, 'manual')
  console.log('ok — buildConnectorView(manual)')

  const descriptor: ConnectorDescriptor = {
    connector_id: 'dropbox',
    label: 'Dropbox Re-registered',
    capabilities: ['register', 'resolve', 'list', 'cloud_intent'],
    status: 'enabled', // forçado a disabled pelo framework
    enabled: true,
    channel_hint: 'connector',
    reason: 'attempt enable — must remain disabled',
  }
  const registered = await runtime.connectors.registerConnector(descriptor)
  assert.equal(registered.connector_id, 'dropbox')
  assert.equal(registered.enabled, false)
  assert.equal(registered.status, 'disabled')
  assert.equal(registered.label, 'Dropbox Re-registered')
  assert.equal(await runtime.connectors.isConnectorEnabled('dropbox'), false)
  console.log('ok — registerConnector força disabled (sem auth / sem enable)')

  await assert.rejects(
    () => runtime.connectors.resolveConnector('not_a_connector' as ConnectorId),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
    'resolveConnector rejeita id inválido',
  )
  console.log('ok — validação de connector_id')

  // ── Knowledge Services thin ───────────────────────────────────────────────
  const kl = createKnowledgeServices()
  assert.equal(
    typeof kl.productPublication.connectors.listConnectors,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.resolveConnector,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.isConnectorEnabled,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.buildConnectorView,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.registerConnector,
    'function',
  )

  const viaKs = await kl.productPublication.connectors.listConnectors()
  assert.equal(viaKs.length, EXPECTED_IDS.length)
  assert.ok(viaKs.every((c) => c.enabled === false && c.status === 'disabled'))
  const drive = await kl.productPublication.connectors.resolveConnector(
    'google_drive',
  )
  assert.equal(drive.enabled, false)
  assert.equal(drive.metadata.auth, false)
  console.log('ok — kl.productPublication.connectors (thin KS)')

  // ── Sem I/O externo / Search / Intelligence nos artefatos connector ───────
  const connectorFiles = [
    ...listTsFiles('knowledge_layer/product_publication/services').filter((f) =>
      f.includes('connector'),
    ),
    ...listTsFiles('knowledge_layer/product_publication/internal').filter((f) =>
      f.includes('connector'),
    ),
    ...listTsFiles('knowledge_layer/product_publication/ports').filter((f) =>
      f.includes('connector'),
    ),
  ]
  assert.ok(connectorFiles.length >= 8, 'artefatos connector insuficientes')
  for (const file of connectorFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      EXTERNAL_IO,
      `Connector Framework sem I/O externo: ${file}`,
    )
    assert.doesNotMatch(
      code,
      SEARCH_OR_INT,
      `Connector Framework sem Search/Intelligence: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(createAcquisitionRuntime|ACQUISITION_RUNTIME)\b/,
      `Connector Framework sem Acquisition Runtime: ${file}`,
    )
  }
  console.log(
    `ok — sem comunicação externa / upload / auth / Search / Intelligence (${connectorFiles.length} arquivos)`,
  )

  console.log(
    'ok — kl-product-publication-connector (AT-PUB-08) — Connector Framework + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
