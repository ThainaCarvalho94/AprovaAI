/**
 * PR-SR-02 — Search Persistence Foundation.
 * AT-SR-01 — Derivados só em kl_search · dependência unidirecional.
 *
 * Executar: npm run test:kl-search-persistence
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KL_CANONICAL_DOMAIN_ENTITIES,
  KL_CORE_STRUCTURES,
  KL_DERIVED_STRUCTURES,
  KL_DEFERRED_SCHEMAS,
  KL_FOUNDATION_SCHEMAS,
  KL_SEARCH_SCHEMAS,
  KL_SEARCH_STRUCTURES,
} from '../constants/schemas'
import {
  KL_PHYSICAL_CATALOG,
  KL_PHYSICAL_OWNERSHIP,
  KL_STRUCTURAL_RELATIONS,
} from '../repositories/physical-catalog'
import { KL_SEARCH_REPOSITORY } from '../repositories/kl-search.repository'
import { SEARCH_RUNTIME_META } from '../search/runtime-meta'

const root = join(process.cwd())
const SEARCH_MIGRATION_PREFIX = '20260731230000_knowledge_layer_search_persistence'
const FOUNDATION_MIGRATION_PREFIX = '20260731000000_knowledge_layer_persistence_core'
const FREEZE_MIGRATION_PREFIX = '20260731120000_knowledge_layer_freeze_rules'

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function findMigration(prefix: string): { path: string; sql: string } {
  const dir = join(root, 'supabase/migrations')
  assert.equal(existsSync(dir), true, 'supabase/migrations ausente')
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql'))
  const match = files.find((f) => f.startsWith(prefix))
  assert.ok(match, `migration ${prefix}*.sql ausente`)
  const rel = `supabase/migrations/${match}`
  return { path: rel, sql: read(rel) }
}

function assertCreatesTable(sql: string, schema: string, table: string) {
  const re = new RegExp(
    `create\\s+table\\s+${schema}\\.${table}\\s*\\(`,
    'i',
  )
  assert.match(sql, re, `DDL deve criar ${schema}.${table}`)
}

function assertFk(
  sql: string,
  column: string,
  refSchema: string,
  refTable: string,
  refColumn: string,
) {
  const pattern = new RegExp(
    `${column}[\\s\\S]{0,120}references\\s+${refSchema}\\.${refTable}\\s*\\(\\s*${refColumn}\\s*\\)`,
    'i',
  )
  assert.match(
    sql,
    pattern,
    `FK esperada: ${column} → ${refSchema}.${refTable}(${refColumn})`,
  )
}

function run() {
  // ── Migration Search presente (sem alterar Foundation) ───────────────────
  const { path: searchMigrationPath, sql } = findMigration(SEARCH_MIGRATION_PREFIX)
  console.log(`ok — migration Search encontrada: ${searchMigrationPath}`)

  const foundation = findMigration(FOUNDATION_MIGRATION_PREFIX)
  const freeze = findMigration(FREEZE_MIGRATION_PREFIX)
  assert.doesNotMatch(
    foundation.sql,
    /create\s+schema[^;]*\bkl_search\b/i,
    'Foundation migration não deve criar kl_search',
  )
  assert.doesNotMatch(
    freeze.sql,
    /create\s+schema[^;]*\bkl_search\b/i,
    'Freeze migration não deve criar kl_search',
  )
  assert.doesNotMatch(
    foundation.sql,
    /create\s+table\s+kl_search\./i,
    'Foundation não materializa tabelas kl_search',
  )
  console.log('ok — Foundation Runtime preservada (migrations PR-KL-02/03 intactas)')

  // ── Schema + tabelas derivadas ───────────────────────────────────────────
  for (const schema of KL_SEARCH_SCHEMAS) {
    assert.match(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `schema ${schema} deve ser criado`,
    )
  }
  for (const table of KL_SEARCH_STRUCTURES) {
    assertCreatesTable(sql, 'kl_search', table)
  }
  console.log('ok — schema kl_search + tabelas embedding / search_index')

  // ── AT-SR-01: derivados só em kl_search ──────────────────────────────────
  for (const derived of KL_SEARCH_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_core\\.${derived}\\b`, 'i'),
      `derivado ${derived} não pode viver em kl_core`,
    )
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_processing\\.${derived}\\b`, 'i'),
      `derivado ${derived} não pode viver em kl_processing`,
    )
    assertCreatesTable(sql, 'kl_search', derived)
  }
  for (const derived of KL_DERIVED_STRUCTURES) {
    if ((KL_SEARCH_STRUCTURES as readonly string[]).includes(derived)) continue
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_search\\.${derived}\\b`, 'i'),
      `derivado Intelligence ${derived} fora de escopo PR-SR-02`,
    )
  }
  console.log('ok — AT-SR-01: derivados de recuperação só em kl_search')

  // ── Nenhuma tabela canônica criada em kl_search ──────────────────────────
  for (const entity of KL_CANONICAL_DOMAIN_ENTITIES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_search\\.${entity}\\b`, 'i'),
      `entidade canônica ${entity} vazou para kl_search`,
    )
  }
  for (const table of KL_CORE_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_search\\.${table}\\b`, 'i'),
    )
  }
  assert.doesNotMatch(sql, /create\s+table\s+kl_search\.ingestion_job\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_search\.publication_record\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_search\.summary\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_search\.graph_view\b/i)
  console.log('ok — nenhuma entidade de domínio canônica em kl_search')

  // ── Schemas deferidos / Intelligence ausentes nesta migration ────────────
  for (const schema of KL_DEFERRED_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema[^;]*\\b${schema}\\b`, 'i'),
      `schema deferido não deve ser criado: ${schema}`,
    )
  }
  assert.doesNotMatch(
    sql,
    /create\s+schema[^;]*\bkl_intelligence\b/i,
    'PR-SR-02 não cria kl_intelligence (PR-INT-02)',
  )
  assert.doesNotMatch(sql, /create\s+schema[^;]*\bkl_cache\b/i)
  for (const schema of KL_FOUNDATION_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `PR-SR-02 não recria schema Foundation: ${schema}`,
    )
  }
  console.log('ok — schemas deferidos / Foundation não recriados')

  // ── FKs unidirecionais: kl_search → kl_core ──────────────────────────────
  assertFk(sql, 'chunk_id', 'kl_core', 'chunk', 'chunk_id')
  assertFk(sql, 'workspace_id', 'kl_core', 'workspace', 'workspace_id')
  assertFk(sql, 'version_id', 'kl_core', 'version', 'version_id')
  assertFk(sql, 'document_id', 'kl_core', 'document', 'document_id')

  assert.match(
    sql,
    /create\s+table\s+kl_search\.embedding[\s\S]*chunk_id\s+uuid\s+not\s+null\s+references\s+kl_core\.chunk/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_search\.search_index[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_search\.search_index[\s\S]*version_id\s+uuid\s+not\s+null\s+references\s+kl_core\.version/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_search\.search_index[\s\S]*document_id\s+uuid\s+not\s+null\s+references\s+kl_core\.document/i,
  )

  // kl_core / kl_processing nunca referenciam kl_search nesta migration
  assert.doesNotMatch(
    sql,
    /references\s+kl_search\./i,
    'nenhuma FK aponta para kl_search (dependência unidirecional)',
  )
  assert.doesNotMatch(
    sql,
    /alter\s+table\s+kl_core\./i,
    'PR-SR-02 não altera tabelas kl_core',
  )
  assert.doesNotMatch(
    sql,
    /alter\s+table\s+kl_processing\./i,
    'PR-SR-02 não altera tabelas kl_processing',
  )
  assert.doesNotMatch(
    sql,
    /references\s+kl_core\.asset\b/i,
    'Embedding/Index nunca FK para asset',
  )
  console.log('ok — FKs unidirecionais kl_search → kl_core; sem FK a asset')

  // ── Constraints / estados / timestamps / índices ─────────────────────────
  assert.match(sql, /embedding_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /search_index_id\s+uuid\s+primary\s+key/i)
  assert.match(
    sql,
    /status\s+text\s+not\s+null\s+default\s+'pending'[\s\S]{0,80}check\s*\(\s*status\s+in\s*\(\s*'pending'\s*,\s*'active'\s*,\s*'obsolete'\s*\)\s*\)/i,
  )
  assert.match(
    sql,
    /view_type\s+text\s+not\s+null\s+default\s+'structural'[\s\S]{0,120}check\s*\(\s*view_type\s+in\s*\(\s*'lexical'\s*,\s*'filtered'\s*,\s*'structural'\s*\)\s*\)/i,
  )
  assert.match(sql, /created_at\s+timestamptz\s+not\s+null/i)
  assert.match(sql, /updated_at\s+timestamptz\s+not\s+null/i)
  // Derivados usam obsolete/descarte — não coluna soft-delete canônica
  assert.doesNotMatch(sql, /\bdeleted_at\s+timestamptz\b/i)
  assert.match(sql, /create\s+index\s+embedding_chunk_id_idx/i)
  assert.match(sql, /create\s+index\s+search_index_version_id_idx/i)
  assert.match(sql, /embedding_active_chunk_space_uq/i)
  assert.match(sql, /search_index_active_projection_uq/i)
  console.log('ok — constraints, timestamps, índices; obsolete (sem deleted_at)')

  // ── Sem comportamento / vetores / engines ────────────────────────────────
  assert.doesNotMatch(sql, /\bvector\b/i)
  assert.doesNotMatch(sql, /\bpgvector\b/i)
  assert.doesNotMatch(sql, /\btsvector\b/i)
  assert.doesNotMatch(sql, /using\s+(gin|gist)\b/i)
  assert.doesNotMatch(sql, /\bembedding_vector\b/i)
  assert.doesNotMatch(sql, /\b(bm25|cosine_similarity)\b/i)
  console.log('ok — sem vetores / engines / ranking na DDL')

  // ── Isolamento de API ────────────────────────────────────────────────────
  assert.match(sql, /revoke\s+all\s+on\s+schema\s+kl_search\s+from\s+public/i)
  assert.match(
    sql,
    /grant\s+usage\s+on\s+schema\s+kl_search\s+to\s+postgres\s*,\s*service_role/i,
  )
  console.log('ok — isolamento de API (revoke public)')

  // ── Catálogo físico / ownership ──────────────────────────────────────────
  assert.deepEqual([...KL_PHYSICAL_OWNERSHIP.searchSchemas], ['kl_search'])
  assert.deepEqual(
    [...KL_PHYSICAL_OWNERSHIP.searchStructures],
    ['embedding', 'search_index'],
  )
  assert.equal(KL_PHYSICAL_OWNERSHIP.searchDependsOn, 'kl_core')
  assert.equal(KL_PHYSICAL_OWNERSHIP.coreDependsOnSearch, false)

  const catalogSearch = KL_PHYSICAL_CATALOG.filter((e) => e.schema === 'kl_search')
  assert.deepEqual(
    catalogSearch.map((e) => e.structure).sort(),
    [...KL_SEARCH_STRUCTURES].sort(),
  )
  for (const entry of catalogSearch) {
    assert.equal(entry.class, 'derived')
    assert.match(
      sql,
      new RegExp(`${entry.pk}\\s+uuid\\s+primary\\s+key`, 'i'),
      `PK ${entry.pk} ausente`,
    )
  }
  assert.ok(KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'embedding'))
  assert.ok(KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'search_index'))

  assert.equal(KL_SEARCH_REPOSITORY.schema, 'kl_search')
  assert.equal(KL_SEARCH_REPOSITORY.class, 'derived')
  assert.equal(
    KL_SEARCH_REPOSITORY.operations,
    'embedding-and-index-lifecycle',
  )
  assert.equal(KL_SEARCH_REPOSITORY.phase, 'PR-SR-04')
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.exposesVectors, false)
  assert.equal(KL_SEARCH_REPOSITORY.exposesPublicApi, false)
  assert.equal(KL_SEARCH_REPOSITORY.discardDoesNotDeleteCanonical, true)
  assert.equal(KL_SEARCH_REPOSITORY.uniqueActivePerChunkSpace, true)
  assert.equal(KL_SEARCH_REPOSITORY.uniqueActivePerProjection, true)

  const repoSrc = read('knowledge_layer/repositories/kl-search.repository.ts')
  assert.doesNotMatch(repoSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(repoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  assert.match(repoSrc, /KlEmbeddingRepositoryContract/)
  assert.match(repoSrc, /KlSearchIndexRepositoryContract/)
  assert.match(repoSrc, /activateExclusive/)
  console.log('ok — catálogo / repository ownership + contratos lifecycle sem queries')

  // ── Runtime meta + superfície pública ────────────────────────────────────
  assert.ok(
    SEARCH_RUNTIME_META.phase === 'PR-SR-09' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-08' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-07' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-06' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-05' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-04',
  )
  assert.equal(SEARCH_RUNTIME_META.persistence, true)
  assert.equal(SEARCH_RUNTIME_META.wired, true)
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.schemaOwner, 'kl_search')

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /search-runtime|kl_search/)

  const publicBarrel = read('knowledge_layer/index.ts')
  const publicBarrelCode = publicBarrel
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
  assert.doesNotMatch(publicBarrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(publicBarrelCode, /KL_SEARCH_REPOSITORY|kl_search/)
  assert.doesNotMatch(
    publicBarrelCode,
    /from\s+['"]\.\/(repositories|constants|types)/,
  )

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-search-persistence"/)
  console.log('ok — meta persistence preservada; Foundation/API pública intactas')

  console.log(
    'ok — kl-search-persistence (PR-SR-02) — AT-SR-01 / persistência física kl_search',
  )
}

run()
