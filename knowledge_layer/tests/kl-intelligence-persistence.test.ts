/**
 * PR-INT-02 — Intelligence Physical Persistence Foundation.
 * AT-INT-01 — Schema isolado · ownership · sem estruturas proibidas.
 *
 * Executar: npm run test:kl-intelligence-persistence
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KL_CANONICAL_DOMAIN_ENTITIES,
  KL_CORE_STRUCTURES,
  KL_DEFERRED_SCHEMAS,
  KL_DERIVED_STRUCTURES,
  KL_FOUNDATION_SCHEMAS,
  KL_INTELLIGENCE_DERIVED_STRUCTURES,
  KL_INTELLIGENCE_FORBIDDEN_STRUCTURES,
  KL_INTELLIGENCE_ORG_STRUCTURES,
  KL_INTELLIGENCE_SCHEMAS,
  KL_INTELLIGENCE_STRUCTURES,
  KL_SEARCH_SCHEMAS,
  KL_SEARCH_STRUCTURES,
} from '../constants/schemas'
import {
  KL_PHYSICAL_CATALOG,
  KL_PHYSICAL_OWNERSHIP,
  KL_STRUCTURAL_RELATIONS,
} from '../repositories/physical-catalog'
import { KL_INTELLIGENCE_REPOSITORY } from '../repositories/kl-intelligence.repository'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence/runtime-meta'
import { SEARCH_RUNTIME_META } from '../search/runtime-meta'

const root = join(process.cwd())
const INTEL_MIGRATION_PREFIX =
  '20260731240000_knowledge_layer_intelligence_persistence'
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
  // ── Migration Intelligence presente (sem alterar Foundation/Search) ───────
  const { path: intelMigrationPath, sql } = findMigration(INTEL_MIGRATION_PREFIX)
  console.log(`ok — migration Intelligence encontrada: ${intelMigrationPath}`)

  const foundation = findMigration(FOUNDATION_MIGRATION_PREFIX)
  const freeze = findMigration(FREEZE_MIGRATION_PREFIX)
  const search = findMigration(SEARCH_MIGRATION_PREFIX)

  assert.doesNotMatch(
    foundation.sql,
    /create\s+schema[^;]*\bkl_intelligence\b/i,
    'Foundation migration não deve criar kl_intelligence',
  )
  assert.doesNotMatch(
    freeze.sql,
    /create\s+schema[^;]*\bkl_intelligence\b/i,
    'Freeze migration não deve criar kl_intelligence',
  )
  assert.doesNotMatch(
    search.sql,
    /create\s+schema[^;]*\bkl_intelligence\b/i,
    'Search migration não deve criar kl_intelligence',
  )
  assert.doesNotMatch(
    foundation.sql,
    /create\s+table\s+kl_intelligence\./i,
    'Foundation não materializa tabelas kl_intelligence',
  )
  assert.doesNotMatch(
    search.sql,
    /create\s+table\s+kl_intelligence\./i,
    'Search não materializa tabelas kl_intelligence',
  )
  console.log('ok — Foundation + Search Runtime preservados (migrations intactas)')

  // ── Schema + tabelas organizacionais / derivadas ─────────────────────────
  for (const schema of KL_INTELLIGENCE_SCHEMAS) {
    assert.match(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `schema ${schema} deve ser criado`,
    )
  }
  for (const table of KL_INTELLIGENCE_STRUCTURES) {
    assertCreatesTable(sql, 'kl_intelligence', table)
  }
  console.log(
    'ok — schema kl_intelligence + subject/topic/concept/relation/summary/graph_view',
  )

  // ── AT-INT-01: estruturas só em kl_intelligence ──────────────────────────
  for (const structure of KL_INTELLIGENCE_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_core\\.${structure}\\b`, 'i'),
      `${structure} não pode viver em kl_core`,
    )
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_search\\.${structure}\\b`, 'i'),
      `${structure} não pode viver em kl_search`,
    )
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_processing\\.${structure}\\b`, 'i'),
      `${structure} não pode viver em kl_processing`,
    )
    assertCreatesTable(sql, 'kl_intelligence', structure)
  }
  for (const org of KL_INTELLIGENCE_ORG_STRUCTURES) {
    assertCreatesTable(sql, 'kl_intelligence', org)
  }
  for (const derived of KL_INTELLIGENCE_DERIVED_STRUCTURES) {
    assertCreatesTable(sql, 'kl_intelligence', derived)
    assert.ok(
      (KL_DERIVED_STRUCTURES as readonly string[]).includes(derived),
      `derivado ${derived} deve constar em KL_DERIVED_STRUCTURES`,
    )
  }
  console.log('ok — AT-INT-01: estruturas só em kl_intelligence (fora de kl_core/kl_search)')

  // ── Nenhuma tabela de conteúdo canônico / Search / proibida ──────────────
  for (const entity of KL_CANONICAL_DOMAIN_ENTITIES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_intelligence\\.${entity}\\b`, 'i'),
      `entidade de conteúdo ${entity} vazou para kl_intelligence`,
    )
  }
  for (const table of KL_CORE_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_intelligence\\.${table}\\b`, 'i'),
    )
  }
  for (const table of KL_SEARCH_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_intelligence\\.${table}\\b`, 'i'),
      `Search ${table} não pode viver em kl_intelligence`,
    )
  }
  for (const forbidden of KL_INTELLIGENCE_FORBIDDEN_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_intelligence\\.${forbidden}\\b`, 'i'),
      `estrutura proibida ${forbidden} em kl_intelligence`,
    )
  }
  assert.doesNotMatch(sql, /create\s+table\s+kl_intelligence\.ingestion_job\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_intelligence\.citation\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_intelligence\.publication_record\b/i)
  console.log('ok — ausência de conteúdo canônico / Search / Outcomes / Signals / Recommendation')

  // ── Schemas deferidos / Foundation / Search não recriados ────────────────
  for (const schema of KL_DEFERRED_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema[^;]*\\b${schema}\\b`, 'i'),
      `schema deferido não deve ser criado: ${schema}`,
    )
  }
  assert.doesNotMatch(sql, /create\s+schema[^;]*\bkl_cache\b/i)
  for (const schema of KL_FOUNDATION_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `PR-INT-02 não recria schema Foundation: ${schema}`,
    )
  }
  for (const schema of KL_SEARCH_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `PR-INT-02 não recria schema Search: ${schema}`,
    )
  }
  console.log('ok — schemas deferidos / Foundation / Search não recriados')

  // ── FKs: internas + unidirecionais → kl_core; nunca → kl_search ──────────
  assertFk(sql, 'workspace_id', 'kl_core', 'workspace', 'workspace_id')
  assertFk(sql, 'subject_id', 'kl_intelligence', 'subject', 'subject_id')

  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.subject[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.topic[\s\S]*subject_id\s+uuid\s+not\s+null\s+references\s+kl_intelligence\.subject/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.concept[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.relation[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.summary[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.graph_view[\s\S]*workspace_id\s+uuid\s+not\s+null\s+references\s+kl_core\.workspace/i,
  )

  assert.doesNotMatch(
    sql,
    /references\s+kl_search\./i,
    'nenhuma FK aponta para kl_search (INT-05)',
  )
  assert.doesNotMatch(
    sql,
    /references\s+kl_core\.asset\b/i,
    'Intelligence nunca FK para asset',
  )
  assert.doesNotMatch(
    sql,
    /alter\s+table\s+kl_core\./i,
    'PR-INT-02 não altera tabelas kl_core',
  )
  assert.doesNotMatch(
    sql,
    /alter\s+table\s+kl_search\./i,
    'PR-INT-02 não altera tabelas kl_search',
  )
  assert.doesNotMatch(
    sql,
    /alter\s+table\s+kl_processing\./i,
    'PR-INT-02 não altera tabelas kl_processing',
  )
  console.log('ok — FKs unidirecionais kl_intelligence → kl_core; sem FK a kl_search/asset')

  // ── Constraints / PKs / timestamps / índices estruturais ─────────────────
  assert.match(sql, /subject_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /topic_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /concept_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /relation_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /summary_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /graph_view_id\s+uuid\s+primary\s+key/i)
  assert.match(sql, /relation_type\s+text\s+not\s+null/i)
  assert.match(sql, /source_entity_type\s+text\s+not\s+null/i)
  assert.match(sql, /target_entity_type\s+text\s+not\s+null/i)
  assert.match(sql, /citation_anchor_ids\s+uuid\[\]/i)
  assert.match(sql, /created_at\s+timestamptz\s+not\s+null/i)
  assert.match(sql, /updated_at\s+timestamptz\s+not\s+null/i)
  assert.match(sql, /create\s+index\s+topic_subject_id_idx/i)
  assert.match(sql, /create\s+index\s+relation_source_entity_idx/i)
  assert.match(sql, /graph_view_active_projection_uq/i)
  // Org. soft-delete; derivados usam obsolete (sem deleted_at em summary/graph_view)
  assert.match(
    sql,
    /create\s+table\s+kl_intelligence\.subject[\s\S]*deleted_at\s+timestamptz/i,
  )
  assert.doesNotMatch(
    sql,
    /create\s+table\s+kl_intelligence\.summary[\s\S]*?deleted_at\s+timestamptz/i,
  )
  assert.doesNotMatch(
    sql,
    /create\s+table\s+kl_intelligence\.graph_view[\s\S]*?deleted_at\s+timestamptz/i,
  )
  console.log('ok — PKs, constraints, timestamps, índices estruturais')

  // ── Sem runtime / IA / Search engines (DDL; ignora comentários SQL) ──────
  const ddlOnly = sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
  assert.doesNotMatch(ddlOnly, /\bvector\b/i)
  assert.doesNotMatch(ddlOnly, /\bpgvector\b/i)
  assert.doesNotMatch(ddlOnly, /\btsvector\b/i)
  assert.doesNotMatch(ddlOnly, /using\s+(gin|gist)\b/i)
  assert.doesNotMatch(ddlOnly, /\b(llm|openai|embedding_vector|prompt)\b/i)
  assert.doesNotMatch(ddlOnly, /\b(bm25|cosine_similarity)\b/i)
  console.log('ok — sem vetores / engines / IA / ranking na DDL')

  // ── Grants ───────────────────────────────────────────────────────────────
  assert.match(sql, /revoke\s+all\s+on\s+schema\s+kl_intelligence\s+from\s+public/i)
  assert.match(
    sql,
    /grant\s+usage\s+on\s+schema\s+kl_intelligence\s+to\s+postgres\s*,\s*service_role/i,
  )
  console.log('ok — grants corretos (revoke public; service_role)')

  // ── Catálogo físico / ownership ──────────────────────────────────────────
  assert.deepEqual([...KL_PHYSICAL_OWNERSHIP.intelligenceSchemas], [
    'kl_intelligence',
  ])
  assert.deepEqual(
    [...KL_PHYSICAL_OWNERSHIP.intelligenceStructures].sort(),
    [...KL_INTELLIGENCE_STRUCTURES].sort(),
  )
  assert.deepEqual(
    [...KL_PHYSICAL_OWNERSHIP.intelligenceOrgStructures],
    [...KL_INTELLIGENCE_ORG_STRUCTURES],
  )
  assert.deepEqual(
    [...KL_PHYSICAL_OWNERSHIP.intelligenceDerivedStructures],
    [...KL_INTELLIGENCE_DERIVED_STRUCTURES],
  )
  assert.equal(KL_PHYSICAL_OWNERSHIP.intelligenceDependsOn, 'kl_core')
  assert.equal(KL_PHYSICAL_OWNERSHIP.coreDependsOnIntelligence, false)
  assert.equal(KL_PHYSICAL_OWNERSHIP.searchDependsOnIntelligence, false)
  assert.equal(KL_PHYSICAL_OWNERSHIP.intelligenceDependsOnSearch, false)

  const catalogIntel = KL_PHYSICAL_CATALOG.filter(
    (e) => e.schema === 'kl_intelligence',
  )
  assert.deepEqual(
    catalogIntel.map((e) => e.structure).sort(),
    [...KL_INTELLIGENCE_STRUCTURES].sort(),
  )
  for (const entry of catalogIntel) {
    if (
      (KL_INTELLIGENCE_ORG_STRUCTURES as readonly string[]).includes(
        entry.structure,
      )
    ) {
      assert.equal(entry.class, 'canonical', `${entry.structure} org. = canonical`)
    } else {
      assert.equal(entry.class, 'derived', `${entry.structure} = derived`)
    }
    assert.match(
      sql,
      new RegExp(`${entry.pk}\\s+uuid\\s+primary\\s+key`, 'i'),
      `PK ${entry.pk} ausente`,
    )
  }
  assert.ok(KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'subject'))
  assert.ok(KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'topic'))
  assert.ok(KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'graph_view'))

  assert.equal(KL_INTELLIGENCE_REPOSITORY.schema, 'kl_intelligence')
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-02' ||
      KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-03' ||
      KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-08' ||
      KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-09' ||
      KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-10' ||
      KL_INTELLIGENCE_REPOSITORY.phase === 'PR-INT-11',
  )
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.operations === 'structure-only' ||
      KL_INTELLIGENCE_REPOSITORY.operations === 'organizational-lifecycle' ||
      KL_INTELLIGENCE_REPOSITORY.operations ===
        'organizational-and-derived-lifecycle',
  )
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesCanonicalCore, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesSearch, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.readsSearch, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.persistsOutcomes, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.persistsSignals, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.persistsRecommendations, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.exposesPublicApi, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.exposesAsset, false)

  const repoSrc = read(
    'knowledge_layer/repositories/kl-intelligence.repository.ts',
  )
  assert.doesNotMatch(repoSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(repoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  console.log('ok — catálogo / repository ownership sem queries')

  // ── Runtime meta + superfície pública ────────────────────────────────────
  assert.ok(
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-02' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-03' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-04' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-05' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-06' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-07' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.persistence, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.schemaOwner, 'kl_intelligence')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )

  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME_META.persistence, true)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|kl_intelligence/)

  const publicBarrel = read('knowledge_layer/index.ts')
  const publicBarrelCode = publicBarrel
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
  assert.doesNotMatch(publicBarrelCode, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(
    publicBarrelCode,
    /KL_INTELLIGENCE_REPOSITORY|kl_intelligence/,
  )
  assert.doesNotMatch(
    publicBarrelCode,
    /from\s+['"]\.\/(repositories|constants|types)/,
  )

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-persistence"/)
  console.log('ok — meta persistence; Foundation/Search/API pública intactas')

  console.log(
    'ok — kl-intelligence-persistence (PR-INT-02) — AT-INT-01 / persistência física kl_intelligence',
  )
}

run()
