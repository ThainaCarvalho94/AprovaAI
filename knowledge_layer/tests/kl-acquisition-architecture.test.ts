/**
 * PR-KA-08 — Architecture Tests & Cleanup (identidade sincronizada em PR-KA-09).
 * AT-KA-07 — Knowledge Acquisition Architecture.
 *
 * Consolida invariantes da Sprint de Knowledge Acquisition sem alterar comportamento:
 * - Boundary Acquisition preservada
 * - Dependency Direction canônica
 * - Acquisition → KS (thin) / ausência de bypass
 * - encapsulamento do Acquisition Runtime
 * - public surface `@/knowledge_layer`
 * - runtime metadata `acquisition-runtime-complete`
 * - documentação sincronizada
 * - registry AT-KA-00…07
 * - invariantes da Sprint (AV-KA-01)
 *
 * Executar: npm run test:kl-acquisition-architecture
 * Suite Acquisition: npm run test:kl-acquisition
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
import {
  ACQUISITION_RUNTIME,
  ACQUISITION_RUNTIME_META,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_FACTORIES,
  KL_ACQUISITION_INTERNAL,
  KL_ACQUISITION_SERVICES,
  KL_ACQUISITION_TYPES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
} from '../acquisition'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence'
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

const FORBIDDEN_EXTERNAL_ACQUISITION =
  /from\s+['"]@\/knowledge_layer\/acquisition(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/acquisition(?:\/[^'"]*)?['"]/

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createAcquisitionRuntime|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|ACQUISITION_RUNTIME_META|createInMemoryAcquisitionJobStore|createInMemoryAcquisitionSourceStore|createInMemoryCanonicalStore|createStructuralValidationPolicy|createStructuralNormalizationPolicy|createStructuralExtractionPolicy|createStructuralPublicationEligibility|createIntelligenceRuntime|createSearchRuntime|KlOrganizationalRepositoryPort|CanonicalReadPort|CanonicalWritePort|AcquisitionJobPort|ValidationPolicyPort|NormalizationPolicyPort|ExtractionPolicyPort|PublicationEligibilityPort)\b/

const FORBIDDEN_ACQUISITION_TO_LOWER =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence)(?:\/[^'"]*)?['"]/

const FORBIDDEN_ACQUISITION_TO_LE_CI =
  /from\s+['"]@\/(?:learning_engine|consumer_integration)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:learning_engine|consumer_integration)(?:\/[^'"]*)?['"]/

const AT_KA_REGISTRY = [
  {
    id: 'AT-KA-00',
    script: 'test:kl-acquisition-boundary',
    file: 'knowledge_layer/tests/kl-acquisition-boundary.test.ts',
  },
  {
    id: 'AT-KA-01',
    script: 'test:kl-acquisition-job',
    file: 'knowledge_layer/tests/kl-acquisition-job-lifecycle.test.ts',
  },
  {
    id: 'AT-KA-02',
    script: 'test:kl-acquisition-validation',
    file: 'knowledge_layer/tests/kl-acquisition-validation.test.ts',
  },
  {
    id: 'AT-KA-03',
    script: 'test:kl-acquisition-normalization',
    file: 'knowledge_layer/tests/kl-acquisition-normalization.test.ts',
  },
  {
    id: 'AT-KA-04',
    script: 'test:kl-acquisition-extraction',
    file: 'knowledge_layer/tests/kl-acquisition-extraction.test.ts',
  },
  {
    id: 'AT-KA-05',
    script: 'test:kl-acquisition-publication-preparation',
    file: 'knowledge_layer/tests/kl-acquisition-publication-preparation.test.ts',
  },
  {
    id: 'AT-KA-06',
    script: 'test:kl-acquisition-services',
    file: 'knowledge_layer/tests/kl-acquisition-services-extension.test.ts',
  },
  {
    id: 'AT-KA-07',
    script: 'test:kl-acquisition-architecture',
    file: 'knowledge_layer/tests/kl-acquisition-architecture.test.ts',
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
  // Runtime metadata (PR-KA-09)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(
    ACQUISITION_RUNTIME_META.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.phase, 'PR-KA-09')
  assert.equal(
    KNOWLEDGE_ACQUISITION_RUNTIME.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.knowledgeServices, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicApi, true)
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.acquisitionJob, true)
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.upload, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(ACQUISITION_RUNTIME_META.persistence, false)
  assert.equal(ACQUISITION_RUNTIME_META.learningEngine, false)
  assert.equal(ACQUISITION_RUNTIME_META.mentorAi, false)
  assert.equal(
    ACQUISITION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.search, 'search-runtime-complete')
  assert.equal(
    ACQUISITION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    ACQUISITION_RUNTIME_META.consumerIntegration,
    'consumer-integration-complete',
  )

  assert.equal(KL_ACQUISITION_SERVICES.phase, 'PR-KA-09')
  assert.equal(
    KL_ACQUISITION_SERVICES.status,
    'acquisition-runtime-complete',
  )
  assert.equal(KL_ACQUISITION_SERVICES.wired, true)
  assert.equal(KL_ACQUISITION_FACTORIES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_FACTORIES.composesOnly, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_TYPES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_INTERNAL.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesVectors, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesRepositories, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesUpload, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesOcr, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesIntelligence, false)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionExtension, 'PR-KA-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionRuntime, true)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(KL_PUBLIC_CONTRACTS.acquisitionRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAcquisitionRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log(
    'ok — AT-KA-07: identidade PR-KA-09 / acquisition-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Boundary + public surface
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)

  assert.match(barrel, /@\/knowledge_layer/)
  assert.match(barrelCode, /createKnowledgeServices/)
  assert.match(barrelCode, /AcquisitionServicePort/)
  assert.match(barrelCode, /AcquisitionRequest/)
  assert.match(barrelCode, /AcquisitionJobView/)
  assert.match(barrelCode, /ValidationResult/)
  assert.match(barrelCode, /NormalizationResult/)
  assert.match(barrelCode, /ExtractionResult/)
  assert.match(barrelCode, /PublicationPreparationResult/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils|domain|persistence|search|intelligence|acquisition)/,
  )
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrelCode, /createAcquisitionRuntime/)
  assert.doesNotMatch(barrelCode, /KNOWLEDGE_ACQUISITION_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /ACQUISITION_RUNTIME\b/)

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(typeof kl.acquisition.createJob, 'function')
  assert.equal(typeof kl.acquisition.registerSource, 'function')
  assert.equal(typeof kl.acquisition.validate, 'function')
  assert.equal(typeof kl.acquisition.normalize, 'function')
  assert.equal(typeof kl.acquisition.extract, 'function')
  assert.equal(typeof kl.acquisition.preparePublication, 'function')
  console.log('ok — AT-KA-07: public surface única; Acquisition thin via KS')

  // ═══════════════════════════════════════════════════════════════════════════
  // Encapsulamento — externos ↛ knowledge_layer/acquisition
  // ═══════════════════════════════════════════════════════════════════════════
  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_EXTERNAL_ACQUISITION,
      `AT-KA-07: ${file} não pode importar knowledge_layer/acquisition`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search|intelligence|acquisition)/,
      `AT-KA-07: porta profunda proibida: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /\bcreateAcquisitionRuntime\b/,
      `AT-KA-07: createAcquisitionRuntime vazou: ${file}`,
    )
  }
  console.log(
    `ok — AT-KA-07: encapsulamento (${externalFiles.length} arquivos externos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction + ausência de bypass
  // Acquisition Platform → KL → Search → Intelligence → LE
  // KS → Acquisition (thin); Acquisition ↛ LE/CI/core/search/intelligence
  // ═══════════════════════════════════════════════════════════════════════════
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createAcquisitionRuntime/)
  assert.match(factorySrc, /createAcquisitionService/)
  assert.doesNotMatch(factorySrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  const adapterSrc = stripComments(
    read('knowledge_layer/services/acquisition.service.ts'),
  )
  assert.match(adapterSrc, /from\s+['"]\.\.\/acquisition\//)
  assert.match(adapterSrc, /deps\.runtime\.acquisition\.createJob/)
  assert.match(adapterSrc, /deps\.runtime\.source\.registerSource/)
  assert.match(adapterSrc, /deps\.runtime\.validation\.validate/)
  assert.match(adapterSrc, /deps\.runtime\.normalization\.normalize/)
  assert.match(adapterSrc, /deps\.runtime\.extraction\.extract/)
  assert.match(
    adapterSrc,
    /deps\.runtime\.publicationPreparation\.preparePublication/,
  )
  assert.doesNotMatch(adapterSrc, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(adapterSrc, /from\s+['"]@\/learning_engine/)

  const acquisitionTs = listTsFiles('knowledge_layer/acquisition').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of acquisitionTs) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      FORBIDDEN_ACQUISITION_TO_LE_CI,
      `AT-KA-07: Acquisition ↛ LE/CI: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_ACQUISITION_TO_LOWER,
      `AT-KA-07: Acquisition ↛ core/search/intelligence: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /from\s+['"]@\/knowledge_layer(?:\/(?:services|ports|factories)(?:\/[^'"]*)?)?['"]/,
      `AT-KA-07: Acquisition ↛ porta pública KS: ${file}`,
    )
  }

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
    'ok — AT-KA-07: Dependency Direction + Acquisition → KS sem bypass',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Sprint invariants (AV-KA-01) — runtimes permanentes preservados
  // ═══════════════════════════════════════════════════════════════════════════
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(
    stripComments(foundationMeta),
    /acquisition-runtime-complete/,
  )

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(
    stripComments(searchMeta),
    /acquisition-runtime-complete/,
  )

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(
    stripComments(intelligenceMeta),
    /acquisition-runtime-complete/,
  )
  console.log(
    'ok — AT-KA-07: invariantes Sprint — Foundation/Search/Intelligence/CI preservados',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-KA-00…07 + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const kaSuite = read('knowledge_layer/tests/kl-acquisition-suite.ts')

  assert.match(packageJson, /"test:kl-acquisition-architecture"/)
  assert.match(packageJson, /"test:kl-acquisition"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-KA-07/)
  assert.match(suite, /kl-acquisition-architecture\.test\.ts/)
  assert.match(kaSuite, /AT-KA-07/)
  assert.match(kaSuite, /kl-acquisition-architecture\.test\.ts/)

  for (const at of AT_KA_REGISTRY) {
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
    assert.match(kaSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-KA-07: registry AT-KA-00…07 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Documentação sincronizada
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/knowledge_acquisition/PR_KA_08_ARCHITECTURE_TESTS_CLEANUP.md',
    'implementation/knowledge_acquisition/PR_KA_09_FINAL_CLEANUP.md',
    'implementation/knowledge_acquisition/SPRINT_KA_ACCEPTANCE.md',
    'implementation/knowledge_acquisition/SPRINT_KA_CONFORMITY_MATRIX.md',
    'implementation/knowledge_acquisition/AV_KA_02_PREPARATION.md',
    'implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md',
    'implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr08 = read(
    'implementation/knowledge_acquisition/PR_KA_08_ARCHITECTURE_TESTS_CLEANUP.md',
  )
  assert.match(pr08, /Status.*Implementado|Concluído/i)
  assert.match(pr08, /AT-KA-07/)
  assert.match(pr08, /PR-KA-09/)
  assert.match(pr08, /acquisition-runtime-complete/)

  const pr09 = read(
    'implementation/knowledge_acquisition/PR_KA_09_FINAL_CLEANUP.md',
  )
  assert.match(pr09, /Status.*Implementado|Concluído/i)
  assert.match(pr09, /acquisition-runtime-complete/)
  assert.match(pr09, /AT-KA-08/)
  assert.match(pr09, /AV-KA-02/)

  const acceptance = read(
    'implementation/knowledge_acquisition/SPRINT_KA_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-KA-09/)
  assert.match(acceptance, /AT-KA-08/)
  assert.match(acceptance, /acquisition-runtime-complete/)

  const matrix = read(
    'implementation/knowledge_acquisition/SPRINT_KA_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-KA-09/)
  assert.match(matrix, /acquisition-runtime-complete/)
  assert.match(matrix, /AV-KA-01/)

  const avPrep = read(
    'implementation/knowledge_acquisition/AV_KA_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-KA-09/)
  assert.match(avPrep, /AV-KA-02/)
  assert.match(avPrep, /acquisition-runtime-complete/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-KA-09/)
  assert.match(readme, /acquisition-runtime-complete/)

  const epic = read(
    'implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-KA-09/)
  assert.match(epic, /acquisition-runtime-complete/)
  assert.match(epic, /AT-KA-08/)

  console.log('ok — AT-KA-07: documentação sincronizada')

  console.log(
    'ok — kl-acquisition-architecture (AT-KA-07) — Knowledge Acquisition Architecture',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
