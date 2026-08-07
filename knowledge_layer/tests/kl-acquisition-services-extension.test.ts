/**
 * PR-KA-07 — Knowledge Services Extension (AT-KA-06).
 * Identidade de fase sincronizada sob PR-KA-09.
 *
 * Garante:
 * - Acquisition Runtime inacessível externamente (só via `@/knowledge_layer`)
 * - Knowledge Services = única porta pública
 * - adapters thin (createJob / registerSource / validate / normalize / extract / preparePublication)
 * - nenhum tipo interno vazou (repos / providers / runtime factory)
 * - barrel público permanece único
 * - consumers continuam sem dependência direta
 * - Foundation / Search / Intelligence preservados
 *
 * Executar: npm run test:kl-acquisition-services
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
  type AcquisitionJobView,
  type AcquisitionRequest,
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
  /\b(createAcquisitionRuntime|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|createInMemoryAcquisitionJobStore|createInMemoryAcquisitionSourceStore|createInMemoryCanonicalStore|createStructuralValidationPolicy|createStructuralNormalizationPolicy|createStructuralExtractionPolicy|createStructuralPublicationEligibility|createIntelligenceRuntime|createSearchRuntime|KlOrganizationalRepositoryPort|CanonicalReadPort|CanonicalWritePort|AcquisitionJobPort|ValidationPolicyPort|NormalizationPolicyPort|ExtractionPolicyPort|PublicationEligibilityPort)\b/

const FORBIDDEN_EXTERNAL_ACQUISITION =
  /from\s+['"]@\/knowledge_layer\/acquisition(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/acquisition(?:\/[^'"]*)?['"]/

async function run() {
  // ── Estrutura de extensão pública ─────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/ports/acquisition.port.ts',
    'knowledge_layer/services/acquisition.service.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — ports/services públicos Acquisition presentes')

  // ── Factory pública compõe Acquisition Runtime ────────────────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.recommendationRuntime, true)
  assert.equal(status.derivedRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(status.phase, 'PR-KL-08')
  assert.equal(status.status, 'foundation-runtime-complete')
  assert.equal(typeof kl.acquisition.createJob, 'function')
  assert.equal(typeof kl.acquisition.registerSource, 'function')
  assert.equal(typeof kl.acquisition.resolveJob, 'function')
  assert.equal(typeof kl.acquisition.validate, 'function')
  assert.equal(typeof kl.acquisition.normalize, 'function')
  assert.equal(typeof kl.acquisition.extract, 'function')
  assert.equal(typeof kl.acquisition.preparePublication, 'function')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.intelligence.interpret, 'function')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceExtension, 'PR-INT-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionExtension, 'PR-KA-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAcquisitionRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.intelligenceRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.acquisitionRuntime, true)
  console.log(
    'ok — createKnowledgeServices expõe kl.acquisition (createJob…preparePublication)',
  )

  // ── Wiring funcional thin (createJob / registerSource) ────────────────────
  const request: AcquisitionRequest = {
    intent: 'admit',
    channel: 'manual',
    scope: { workspace_id: 'ws-ka-ext', user_id: 'u-1', scope: 'personal' },
    source: {
      kind: 'personal',
      label: 'Apostila KA-07',
      external_ref: 'ref-ka-07',
    },
    format_hint: 'pdf',
  }

  const job: AcquisitionJobView = await kl.acquisition.createJob(request)
  assert.equal(job.state, 'pending')
  assert.equal(job.scope.workspace_id, 'ws-ka-ext')
  assert.equal(job.metadata.publication, false)
  assert.equal(job.metadata.publicationPreparation, true)
  assert.equal(typeof job.job_id, 'string')

  const resolved = await kl.acquisition.resolveJob(job.job_id)
  assert.equal(resolved.job_id, job.job_id)
  assert.equal(resolved.state, 'pending')

  const registered = await kl.acquisition.registerSource({
    source: {
      kind: 'official',
      label: 'Fonte oficial',
      external_ref: 'official-1',
    },
    channel: 'batch',
    scope: { workspace_id: 'ws-ka-ext', user_id: null, scope: null },
  })
  assert.equal(registered.kind, 'official')
  assert.equal(registered.channel, 'batch')
  assert.equal(registered.scope.workspace_id, 'ws-ka-ext')
  assert.equal(typeof registered.source_id, 'string')
  console.log('ok — createJob/registerSource wired via Knowledge Services')

  // ── Barrel público único; sem vazamento interno ───────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrelCode, /AcquisitionServicePort/)
  assert.match(barrelCode, /AcquisitionRequest/)
  assert.match(barrelCode, /AcquisitionJobView/)
  assert.match(barrelCode, /ValidationResult/)
  assert.match(barrelCode, /NormalizationResult/)
  assert.match(barrelCode, /ExtractionResult/)
  assert.match(barrelCode, /PublicationPreparationResult/)
  assert.match(barrelCode, /createAcquisitionService/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/acquisition/)
  assert.doesNotMatch(barrelCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(barrelCode, /KNOWLEDGE_ACQUISITION_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /ACQUISITION_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(barrelCode, /createSearchRuntime/)
  assert.doesNotMatch(barrelCode, /createIntelligenceRuntime/)
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  // Sem leaks de Aggregates / Document / Version / Chunk / Search / Knowledge
  assert.doesNotMatch(
    barrelCode,
    /\b(ExtractedDocument|ExtractedVersion|ExtractedChunk|DocumentAggregate|VersionAggregate|ChunkAggregate)\b/,
  )
  console.log('ok — barrel único; DTOs limpos; runtime Acquisition ausente')

  // ── KnowledgeServicePort contém sub-porta Acquisition ─────────────────────
  const knowledgePort = stripComments(
    read('knowledge_layer/ports/knowledge.port.ts'),
  )
  assert.match(knowledgePort, /\bacquisition\b/)
  assert.match(knowledgePort, /AcquisitionServicePort/)
  console.log('ok — KnowledgeServicePort += acquisition')

  // ── Ports públicos thin (só verbos de superfície) ─────────────────────────
  const acquisitionPort = stripComments(
    read('knowledge_layer/ports/acquisition.port.ts'),
  )
  assert.match(acquisitionPort, /\bcreateJob\(/)
  assert.match(acquisitionPort, /\bregisterSource\(/)
  assert.match(acquisitionPort, /\bresolveJob\(/)
  assert.match(acquisitionPort, /\bvalidate\(/)
  assert.match(acquisitionPort, /\bnormalize\(/)
  assert.match(acquisitionPort, /\bextract\(/)
  assert.match(acquisitionPort, /\bpreparePublication\(/)
  assert.doesNotMatch(
    acquisitionPort,
    /\b(accept|reject|markReadyForValidation|getJob|resolveSource|validateCanonicalChain|evaluateEligibility)\b/,
  )
  console.log(
    'ok — port público thin (createJob/registerSource/resolveJob/validate/normalize/extract/preparePublication)',
  )

  // ── Externos não importam acquisition/* ───────────────────────────────────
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
        FORBIDDEN_EXTERNAL_ACQUISITION,
        `Acquisition Runtime inacessível externamente: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search|intelligence|acquisition)/,
        `porta profunda proibida: ${file}`,
      )
    }
  }
  console.log('ok — Acquisition Runtime inacessível fora de knowledge_layer/**')

  // ── Dependência unidirecional: KS → Acquisition → (não LE / não core) ─────
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createAcquisitionRuntime/)
  assert.match(factorySrc, /createAcquisitionService/)
  assert.match(factorySrc, /createSearchRuntime/)
  assert.match(factorySrc, /createIntelligenceRuntime/)
  assert.doesNotMatch(factorySrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  const adapterSrc = stripComments(
    read('knowledge_layer/services/acquisition.service.ts'),
  )
  assert.match(adapterSrc, /from\s+['"]\.\.\/acquisition\//)
  assert.doesNotMatch(
    adapterSrc,
    /from\s+['"]\.\.\/(core|processing|repositories|search|intelligence)/,
  )
  assert.doesNotMatch(adapterSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(adapterSrc, FORBIDDEN_PUBLIC_LEAK)
  // Thin: só delegação
  assert.match(adapterSrc, /deps\.runtime\.acquisition\.createJob/)
  assert.match(adapterSrc, /deps\.runtime\.source\.registerSource/)
  assert.match(adapterSrc, /deps\.runtime\.validation\.validate/)
  assert.match(adapterSrc, /deps\.runtime\.normalization\.normalize/)
  assert.match(adapterSrc, /deps\.runtime\.extraction\.extract/)
  assert.match(
    adapterSrc,
    /deps\.runtime\.publicationPreparation\.preparePublication/,
  )

  const acquisitionFiles = listTsFiles('knowledge_layer/acquisition')
  for (const file of acquisitionFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Acquisition ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer(?:\/(?:services|ports|factories)(?:\/[^'"]*)?)?['"]/,
      `Acquisition ↛ porta pública KS: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/\.\.\/(services|ports|factories)(?:\/[^'"]*)?['"]/,
      `Acquisition ↛ Knowledge Services públicos: ${file}`,
    )
  }
  console.log('ok — dependências unidirecionais Consumers → KS → Acquisition')

  // ── Foundation + Search + Intelligence intocados ──────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(stripComments(foundationMeta), /acquisition-services/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(stripComments(searchMeta), /acquisition-services/)

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(stripComments(intelligenceMeta), /acquisition-services/)
  console.log('ok — Foundation + Search + Intelligence Runtime preservados')

  console.log(
    'ok — kl-acquisition-services-extension (AT-KA-06) — PR-KA-09',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
