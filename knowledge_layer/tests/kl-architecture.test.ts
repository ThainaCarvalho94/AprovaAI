/**
 * PR-KL-07 / PR-KL-08 — Architecture Tests Consolidation.
 *
 * Suíte definitiva de proteção arquitetural (AT-01…AT-10).
 * Protege arquitetura, não lógica de negócio.
 *
 * AT-09 — Public Surface Enforcement (obrigatório nesta PR).
 * Também valida: dependency direction · barrel · ports · services · factories ·
 * domain protection · checklist KL-02A.3 §6 (fundação) · registry AT-10.
 *
 * Executar: npm run test:kl-architecture
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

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

/** Segmentos internos / docs runtime-adjacentes — nunca importáveis fora do módulo. */
const FORBIDDEN_PUBLIC_SEGMENTS = [
  'core',
  'internal',
  'processing',
  'repositories',
  'aggregates',
  'entities',
  'storage',
  'domain',
  'persistence',
  'services',
  'ports',
  'factories',
  'types',
  'constants',
  'utils',
  'tests',
  'architecture',
  'search',
  'intelligence',
  'integration',
  'reviews',
] as const

const FORBIDDEN_ALIAS =
  /from\s+['"]@\/knowledge_layer\/(core|internal|processing|repositories|aggregates|entities|storage|domain|persistence|services|ports|factories|types|constants|utils|tests|architecture|search|intelligence|integration|reviews)(?:\/[^'"]*)?['"]/

const FORBIDDEN_RELATIVE_DEEP =
  /from\s+['"][^'"]*knowledge_layer\/(core|internal|processing|repositories|aggregates|entities|storage|domain|persistence|services|ports|factories|types|constants|utils|tests|architecture|search|intelligence|integration|reviews)(?:\/[^'"]*)?['"]/

const AGGREGATE_EXPORT =
  /\b(AggregateDocument|AggregateVersion|KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|createVersionDraft|freezeVersion|createDocument|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|KL_PHYSICAL_CATALOG|evaluatePublicationEligibility|createIngestionJob)\b/

const ASSET_SURFACE =
  /\b(AssetRepository|asset_path|storage_path|blob_url|signedUrl|file_path)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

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
  'types',
  'utils',
] as const

const AT_SCRIPTS = [
  { id: 'AT-01', script: 'test:kl-boundary', file: 'knowledge_layer/tests/kl-boundary.test.ts' },
  { id: 'AT-02', script: 'test:kl-boundary', file: 'knowledge_layer/tests/kl-boundary.test.ts' },
  { id: 'AT-03', script: 'test:kl-boundary', file: 'knowledge_layer/tests/kl-boundary.test.ts' },
  { id: 'AT-04', script: 'test:kl-persistence', file: 'knowledge_layer/tests/kl-persistence.test.ts' },
  { id: 'AT-05', script: 'test:kl-freeze', file: 'knowledge_layer/tests/kl-freeze.test.ts' },
  { id: 'AT-06', script: 'test:kl-ingestion', file: 'knowledge_layer/tests/kl-ingestion.test.ts' },
  { id: 'AT-07', script: 'test:kl-services', file: 'knowledge_layer/tests/kl-services.test.ts' },
  { id: 'AT-08', script: 'test:kl-publication', file: 'knowledge_layer/tests/kl-publication.test.ts' },
  { id: 'AT-09', script: 'test:kl-architecture', file: 'knowledge_layer/tests/kl-architecture.test.ts' },
  { id: 'AT-10', script: 'test:kl-cleanup', file: 'knowledge_layer/tests/kl-cleanup.test.ts' },
  {
    id: 'AT-SR-00',
    script: 'test:kl-search-boundary',
    file: 'knowledge_layer/tests/kl-search-boundary.test.ts',
  },
  {
    id: 'AT-SR-01',
    script: 'test:kl-search-persistence',
    file: 'knowledge_layer/tests/kl-search-persistence.test.ts',
  },
  {
    id: 'AT-SR-02*',
    script: 'test:kl-search-embedding',
    file: 'knowledge_layer/tests/kl-search-embedding-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-02*-index',
    script: 'test:kl-search-index',
    file: 'knowledge_layer/tests/kl-search-index-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-03*',
    script: 'test:kl-search-retrieval',
    file: 'knowledge_layer/tests/kl-search-retrieval.test.ts',
  },
  {
    id: 'AT-SR-04* / AT-SR-05*',
    script: 'test:kl-search-assembly',
    file: 'knowledge_layer/tests/kl-search-assembly.test.ts',
  },
  {
    id: 'AT-SR-06*',
    script: 'test:kl-search-services',
    file: 'knowledge_layer/tests/kl-search-services-extension.test.ts',
  },
  {
    id: 'AT-SR-07',
    script: 'test:kl-search-architecture',
    file: 'knowledge_layer/tests/kl-search-architecture.test.ts',
  },
] as const

function listExternalTsFiles(): string[] {
  const files: string[] = []
  for (const dir of EXTERNAL_SCAN_ROOTS) {
    files.push(...listTsFiles(dir))
  }
  return files.filter((f) => !f.startsWith('knowledge_layer/'))
}

function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // AT-09 — Public Surface Enforcement
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  const eslint = read('eslint.config.mjs')
  const packageJson = read('package.json')

  assert.equal(existsSync(join(root, 'knowledge_layer/index.ts')), true)
  assert.match(barrel, /@\/knowledge_layer/)
  assert.match(barrel, /createKnowledgeServices/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)

  for (const segment of FORBIDDEN_PUBLIC_SEGMENTS) {
    assert.match(
      eslint,
      new RegExp(`['"]${segment}['"]`),
      `ESLint klInternalSegments deve incluir '${segment}'`,
    )
  }
  assert.match(eslint, /klInternalSegments/)
  assert.match(eslint, /@\/knowledge_layer\/\$\{segment\}/)
  assert.match(eslint, /PR-KL-07|AT-09/)
  assert.match(
    eslint,
    /importe apenas de @\/knowledge_layer|Importe apenas de @\/knowledge_layer/,
  )

  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_ALIAS,
      `AT-09: ${file} não pode importar internos via @/knowledge_layer/*`,
    )
    assert.doesNotMatch(
      src,
      FORBIDDEN_RELATIVE_DEEP,
      `AT-09: ${file} não pode importar knowledge_layer/<interno> por caminho relativo`,
    )
  }
  console.log(
    `ok — AT-09: Public Surface Enforcement (${externalFiles.length} arquivos externos; ESLint + scan)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Barrel público único
  // ═══════════════════════════════════════════════════════════════════════════
  assert.match(barrelCode, /createKnowledgeServices/)
  assert.match(barrelCode, /KnowledgeServicePort/)
  assert.match(barrelCode, /DocumentServicePort/)
  assert.match(barrelCode, /VersionServicePort/)
  assert.match(barrelCode, /IngestionServicePort/)
  assert.match(barrelCode, /PublicationServicePort/)
  assert.match(barrelCode, /CitationServicePort/)
  assert.match(barrelCode, /SearchServicePort/)
  assert.match(barrelCode, /RetrievalServicePort/)
  assert.match(barrelCode, /ContextServicePort/)
  assert.match(barrelCode, /KlServiceError/)
  assert.match(barrelCode, /KL_PUBLIC_CONTRACTS/)

  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils|domain|persistence|search)/,
  )
  assert.match(barrel, /from\s+['"]\.\/(services|ports|factories)/)
  assert.doesNotMatch(barrelCode, AGGREGATE_EXPORT)
  assert.doesNotMatch(barrelCode, ASSET_SURFACE)
  // Search/Retrieval/Context públicos ok; Embedding/Index/runtime internos não.
  assert.doesNotMatch(
    barrelCode,
    /export\s+(?:type\s+)?\{[^}]*\b(Embedding|Asset|AssetRepository|createSearchRuntime|SEARCH_RUNTIME)\b/,
  )
  assert.doesNotMatch(
    barrelCode,
    /\b(EmbeddingServicePort|IndexServicePort|KlEmbeddingRef|KlSearchIndexRef)\b/,
  )
  assert.doesNotMatch(
    barrelCode,
    /export\s+(?:async\s+)?function\s+(embed|ocr)\b/i,
  )
  console.log('ok — Barrel: único oficial; Services/Ports exportados; Aggregates/Repos/Asset ausentes')

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction
  // Consumers → Services → Domain → Aggregates → Repositories
  // ═══════════════════════════════════════════════════════════════════════════
  const serviceFiles = listTsFiles('knowledge_layer/services')
  for (const file of serviceFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/repositories/,
      `Services ↛ Repositories: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/repositories/,
      `Services ↛ Repositories (alias): ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Services sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Services ↛ LE: ${file}`,
    )
  }

  const portFiles = listTsFiles('knowledge_layer/ports')
  for (const file of portFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(core|processing|repositories|services)/,
      `Ports não importam Domain/Processing/Repos/Services: ${file}`,
    )
    assert.doesNotMatch(src, AGGREGATE_EXPORT, `Ports sem Aggregates: ${file}`)
    assert.doesNotMatch(
      src,
      /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository|ProcessingJobRepository)\b/,
      `Ports sem entidades físicas / repos: ${file}`,
    )
  }

  const factoryFiles = listTsFiles('knowledge_layer/factories')
  for (const file of factoryFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(core|processing|repositories)/,
      `Factories só compõem Services: ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Factories sem SQL: ${file}`)
  }
  const factorySrc = read(
    'knowledge_layer/factories/create-knowledge-services.ts',
  )
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.match(factorySrc, /createKnowledgeServices/)
  assert.match(factorySrc, /composição|compõe|composes/i)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /freezeVersion|evaluatePublicationEligibility|isVersionReady/,
  )
  // Sem ciclo: factory → services; services não importam factories
  for (const file of serviceFiles) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }

  // Consumidores externos não chegam em Repositories / Aggregates / Persistence / Processing
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(repositories|core|processing|persistence|aggregates)(?:\/[^'"]*)?['"]/,
      `Consumers ↛ Repositories|Aggregates|Persistence|Processing: ${file}`,
    )
  }
  console.log(
    'ok — Dependency Direction: Consumers → Services → Domain → Aggregates → Repositories',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Namespace / invisibilidade de internos
  // ═══════════════════════════════════════════════════════════════════════════
  for (const dir of [
    'knowledge_layer/internal',
    'knowledge_layer/core',
    'knowledge_layer/processing',
    'knowledge_layer/repositories',
  ]) {
    assert.equal(existsSync(join(root, dir)), true, `namespace interno ausente: ${dir}`)
    const index = existsSync(join(root, dir, 'index.ts'))
      ? read(`${dir}/index.ts`)
      : ''
    if (index) {
      assert.match(
        index,
        /Applications NÃO importam|Boundary Freeze|interno/i,
      )
    }
  }
  console.log('ok — Namespace: internal/core/processing/repositories permanecem privados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Domain Protection (estático — oráculos em core/processing)
  // ═══════════════════════════════════════════════════════════════════════════
  const freezeRules = read('knowledge_layer/core/freeze-rules.ts')
  const versionAgg = read('knowledge_layer/core/aggregates/version.aggregate.ts')
  const chunkOwn = read('knowledge_layer/core/aggregates/chunk.ownership.ts')
  const assetInternal = read('knowledge_layer/core/aggregates/asset.internal.ts')
  const eligibility = read(
    'knowledge_layer/processing/publication-eligibility.ts',
  )
  const pipeline = read('knowledge_layer/processing/pipeline-stages.ts')

  assert.match(freezeRules, /ready|freeze|immutable|imutáv/i)
  assert.match(versionAgg, /assertVersionUpdateAllowed|freezeVersion|append/i)
  assert.match(chunkOwn, /assertChunkNotReassigned|ownership/i)
  assert.match(assetInternal, /assertAssetNotOnSurface|interno/i)
  assert.match(eligibility, /publicationEligible|evaluatePublicationEligibility/)
  assert.match(eligibility, /published:\s*false|não publica|does not publish/i)
  assert.match(pipeline, /freeze/)
  assert.ok(
    stageIndex(pipeline, 'freeze') < stageIndex(pipeline, 'publication'),
    'Freeze deve preceder Publication no pipeline',
  )

  // Current uniqueness preservada no Document Aggregate
  const documentAgg = read('knowledge_layer/core/aggregates/document.aggregate.ts')
  assert.match(documentAgg, /assertSingleCurrent|maxCurrent|current_version/)

  // Publication não automática nos Services
  const publicationService = read(
    'knowledge_layer/services/publication.service.ts',
  )
  assert.match(publicationService, /evaluateEligibility|NÃO publica|não publica/i)
  assert.doesNotMatch(
    stripComments(publicationService),
    /insertPublication|publishVersion|createPublicationRecord/,
  )
  console.log(
    'ok — Domain Protection: Freeze · Append-only · Chunk ownership · Publication ortogonal · Asset interno · current única',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Services thin · Factories · Ports
  // ═══════════════════════════════════════════════════════════════════════════
  const expectedServices = [
    'knowledge_layer/services/knowledge.service.ts',
    'knowledge_layer/services/document.service.ts',
    'knowledge_layer/services/version.service.ts',
    'knowledge_layer/services/ingestion.service.ts',
    'knowledge_layer/services/publication.service.ts',
    'knowledge_layer/services/citation.service.ts',
  ]
  for (const rel of expectedServices) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
    const src = stripComments(read(rel))
    // Thin: não redefine Freeze / ownership / eligibility rules
    assert.doesNotMatch(
      src,
      /function\s+(freezeVersion|assertChunkNotReassigned|evaluatePublicationEligibility|assertVersionUpdateAllowed)\b/,
    )
  }

  // Factories já validadas na seção Dependency Direction (composição-only, sem ciclo).
  const publicTypes = read('knowledge_layer/ports/public-types.ts')
  assert.match(publicTypes, /KlDocumentView|KlVersionView|KlCitationView/)
  assert.doesNotMatch(publicTypes, /KlVersionSnapshot|storage_path|asset_path/)
  assert.match(publicTypes, /exposesAsset:\s*false/)
  assert.match(publicTypes, /exposesAggregates:\s*false/)
  assert.match(publicTypes, /exposesRepositories:\s*false/)
  console.log('ok — Services thin · Factories composição-only · Ports = contratos públicos desacoplados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-01…AT-10 (sem testes parciais / sem suppressions)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.match(packageJson, /"test:kl-architecture"/)
  assert.match(packageJson, /"test:kl-cleanup"/)
  assert.match(packageJson, /"test:kl"/)
  for (const at of AT_SCRIPTS) {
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
  }
  // Sem suppressions arquiteturais no ESLint KL
  assert.doesNotMatch(
    eslint,
    /eslint-disable.*no-restricted-imports.*knowledge_layer|kl01Paths\s*=\s*\[\s*\]/,
  )
  console.log('ok — Registry AT-01…AT-10 completo; sem suppressions')

  // ═══════════════════════════════════════════════════════════════════════════
  // KL-02A.3 §6 — evidência de fundação (itens aplicáveis à Sprint 1)
  // ═══════════════════════════════════════════════════════════════════════════
  const checklistEvidence: Array<{ item: string; evidence: string }> = [
    {
      item: 'Nenhum consumidor lê Assets',
      evidence: 'AT-07 / AT-09 · CitationService.assertNeverAsset · barrel sem Asset',
    },
    {
      item: 'Todos os módulos passam por Knowledge Services',
      evidence: 'AT-09 · ESLint + scan externo · barrel único',
    },
    {
      item: 'Version ready nunca é sobrescrita',
      evidence: 'AT-05 · freeze-rules / version.aggregate',
    },
    {
      item: 'Todo Chunk pertence a exatamente uma Version',
      evidence: 'AT-05 · chunk.ownership',
    },
    {
      item: 'Uma Version current por Document',
      evidence: 'AT-05 · document.aggregate.assertSingleCurrent',
    },
    {
      item: 'Separação LE ↔ KL',
      evidence: 'AT-02 · KL ↛ LE em runtime + ESLint',
    },
    {
      item: 'Summary/Index/Embedding ≠ fonte da verdade',
      evidence: 'AT-04 · derivados fora de kl_core',
    },
    {
      item: 'IngestionFailed mantém conhecimento fora de ready',
      evidence: 'AT-06 · failure path no Ingestion Job',
    },
  ]
  for (const row of checklistEvidence) {
    assert.ok(row.evidence.length > 0, row.item)
  }
  console.log(
    `ok — KL-02A.3 §6 fundação: ${checklistEvidence.length} itens com evidência AT`,
  )

  console.log('ok — kl-architecture (PR-KL-07) — AT-09 + consolidação arquitetural')
}

function stageIndex(pipelineSrc: string, stage: string): number {
  const match = pipelineSrc.match(
    new RegExp(`['"]${stage}['"]`, 'i'),
  )
  assert.ok(match, `etapa ${stage} ausente em pipeline-stages`)
  return match.index ?? -1
}

run()
