/**
 * PR-KL-01 / PR-KL-07 — Boundary Freeze & Module Skeleton.
 * AT-01 Boundary freeze · AT-02 KL ↛ LE · AT-03 Namespace isolation.
 * AT-09 (parcial): barrel + ESLint — consolidação completa em kl-architecture.
 * Executar: npm run test:kl-boundary
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function listTsFiles(dirRel: string): string[] {
  const abs = join(root, dirRel)
  if (!existsSync(abs)) return []
  const out: string[] = []

  function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name) && !name.endsWith('.md')) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const RUNTIME_DIRS = [
  'knowledge_layer/internal',
  'knowledge_layer/core',
  'knowledge_layer/processing',
  'knowledge_layer/repositories',
  'knowledge_layer/services',
  'knowledge_layer/ports',
  'knowledge_layer/factories',
  'knowledge_layer/types',
  'knowledge_layer/constants',
  'knowledge_layer/utils',
  'knowledge_layer/tests',
] as const

const CONTEST_KNOWLEDGE_IMPORT =
  /from\s+['"]@\/services\/knowledge\.service['"]|from\s+['"]@\/repositories\/knowledge\.repository['"]|from\s+['"]@\/learning_engine\/internal\/knowledge\.port['"]|from\s+['"]\.\/internal\/knowledge\.port['"]/

const LE_IMPORT =
  /from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"]\.\.\/learning_engine(?:\/[^'"]*)?['"]/

function run() {
  // ── Estrutura do módulo ───────────────────────────────────────────────────
  assert.equal(existsSync(join(root, 'knowledge_layer/index.ts')), true)
  for (const dir of RUNTIME_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório runtime ausente: ${dir}`,
    )
  }
  assert.equal(
    existsSync(join(root, 'knowledge_layer/tests/kl-boundary.test.ts')),
    true,
  )
  console.log('ok — estrutura runtime knowledge_layer/**')

  // ── Barrel público único ──────────────────────────────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  assert.match(barrel, /KNOWLEDGE_LAYER_RUNTIME/)
  assert.match(barrel, /@\/knowledge_layer/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  // Internos de domínio/persistência nunca no barrel; services/ports/factories
  // são a porta pública reexportada (PR-KL-06 / AT-09).
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils)/,
  )
  assert.match(barrel, /from\s+['"]\.\/(services|ports|factories)/)
  assert.doesNotMatch(barrel, CONTEST_KNOWLEDGE_IMPORT)
  // Contest identifiers only as exports/bindings — comments may mention paths.
  assert.doesNotMatch(
    barrel,
    /export\s+(?:type\s+)?\{[^}]*\b(knowledgeService|knowledgeRepository|knowledgePort)\b/,
  )
  assert.doesNotMatch(
    barrel,
    /(?:^|\n)\s*export\s+(?:const|function|class|let|var)\s+(knowledgeService|knowledgeRepository|knowledgePort)\b/,
  )
  assert.doesNotMatch(barrel, LE_IMPORT)
  console.log('ok — AT-01/AT-09: barrel público único = Knowledge Services')

  // ── ESLint Boundary Freeze (+ AT-09 Public Surface) ───────────────────────
  const eslint = read('eslint.config.mjs')
  assert.match(eslint, /PR-KL-01|PR-KL-07|kl01Paths|klInternalSegments/)
  assert.match(eslint, /klInternalSegments/)
  assert.match(eslint, /@\/knowledge_layer\/\$\{segment\}/)
  for (const segment of [
    'internal',
    'repositories',
    'core',
    'processing',
    'ports',
    'factories',
    'domain',
    'persistence',
    'aggregates',
    'entities',
    'storage',
  ]) {
    assert.match(
      eslint,
      new RegExp(`['"]${segment}['"]`),
      `ESLint klInternalSegments deve incluir '${segment}'`,
    )
  }
  assert.match(
    eslint,
    /importe apenas de @\/knowledge_layer|Importe apenas de @\/knowledge_layer/,
  )
  assert.match(eslint, /knowledge_layer\/\*\*\/\*\.\{js,jsx,ts,tsx\}/)
  assert.match(eslint, /KL ↛ LE|não importa @\/learning_engine|não conhece Learning Engine/)
  console.log('ok — AT-01: ESLint impede imports proibidos de internos KL')

  // ── KL ↛ LE (código runtime) ──────────────────────────────────────────────
  // Inclui knowledge_layer/search/**/*.ts e intelligence/**/*.ts (PR-INT-01).
  // Exclui docs/arquitetura, product_flow e AT-USER-* (PR-USER-02: composição
  // pode usar barrels públicos @/knowledge_layer + @/learning_engine).
  const runtimeCode = listTsFiles('knowledge_layer').filter(
    (f) =>
      !f.includes('/domain/') &&
      !f.includes('/architecture/') &&
      !f.includes('/persistence/') &&
      !f.includes('/integration/') &&
      !f.includes('/reviews/') &&
      !f.includes('/product_flow/') &&
      !f.includes('kl-product-flow') &&
      (f.endsWith('.ts') || f.endsWith('.tsx')),
  )

  for (const file of runtimeCode) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      LE_IMPORT,
      `${file} não pode importar Learning Engine (KL ↛ LE)`,
    )
  }
  console.log('ok — AT-02: knowledge_layer runtime não importa @/learning_engine')

  // ── Namespace isolation vs Contest knowledge* ─────────────────────────────
  for (const file of runtimeCode) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      CONTEST_KNOWLEDGE_IMPORT,
      `${file} não pode importar Contest knowledge*`,
    )
    assert.doesNotMatch(
      src,
      /export\s+\{[^}]*\b(knowledgeService|knowledgeRepository|knowledgePort)\b/,
      `${file} não pode reexportar Contest knowledge*`,
    )
  }

  // Contest knowledge continua existindo e separado
  assert.equal(existsSync(join(root, 'services/knowledge.service.ts')), true)
  assert.equal(
    existsSync(join(root, 'repositories/knowledge.repository.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'learning_engine/internal/knowledge.port.ts')),
    true,
  )

  const contestService = read('services/knowledge.service.ts')
  const contestRepo = read('repositories/knowledge.repository.ts')
  const contestPort = read('learning_engine/internal/knowledge.port.ts')
  assert.doesNotMatch(contestService, /from\s+['"]@\/knowledge_layer/)
  assert.doesNotMatch(contestRepo, /from\s+['"]@\/knowledge_layer/)
  assert.doesNotMatch(contestPort, /from\s+['"]@\/knowledge_layer/)
  console.log(
    'ok — AT-03: namespace isolado (KL ≠ Contest knowledge.service/repository/port)',
  )

  // ── Thin public door (PR-KL-06 / PR-SR-07) — Search só via Knowledge Services ─
  // Valida exports/código (ignora bloco de comentário de cabeçalho).
  const barrelCode = barrel.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  assert.match(barrelCode, /\bSearchServicePort\b/)
  assert.match(barrelCode, /\bRetrievalServicePort\b/)
  assert.match(barrelCode, /\bContextServicePort\b/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(barrelCode, /\b(createSearchRuntime|SEARCH_RUNTIME|EmbeddingServicePort|IndexServicePort)\b/)
  assert.doesNotMatch(
    barrelCode,
    /\b(embedding|ocr|createEmbedding|rankResults)\b/i,
  )
  assert.match(barrel, /createKnowledgeServices|KnowledgeServicePort/)
  assert.doesNotMatch(
    barrelCode,
    /AggregateDocument|SourceRepository|DocumentRepository|ChunkRepository|AssetRepository|ProcessingJobRepository/,
  )
  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-boundary"/)
  console.log('ok — AT-09 thin door; Search via KS; script test:kl-boundary')

  console.log('ok — kl-boundary (PR-KL-01/06) — G-01 / G-02 / G-03 / G-04 na cerca')
}

run()
