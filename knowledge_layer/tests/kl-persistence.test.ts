/**
 * PR-KL-02 — Physical Persistence Core.
 * AT-04 Schema separation · conformidade KL-03.3.
 * Executar: npm run test:kl-persistence
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KL_CORE_STRUCTURES,
  KL_DERIVED_STRUCTURES,
  KL_FORBIDDEN_SCHEMAS,
  KL_FOUNDATION_SCHEMAS,
  KL_PROCESSING_STRUCTURES,
} from '../constants/schemas'
import {
  KL_CANONICAL_CHAIN,
  KL_PHYSICAL_CATALOG,
  KL_PHYSICAL_OWNERSHIP,
  KL_STRUCTURAL_RELATIONS,
} from '../repositories/physical-catalog'
import { KL_CORE_REPOSITORY } from '../repositories/kl-core.repository'
import { KL_PROCESSING_REPOSITORY } from '../repositories/kl-processing.repository'

const root = join(process.cwd())
const MIGRATION_GLOB_PREFIX = '20260731000000_knowledge_layer_persistence_core'

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function findPersistenceMigration(): { path: string; sql: string } {
  const dir = join(root, 'supabase/migrations')
  assert.equal(existsSync(dir), true, 'supabase/migrations ausente')
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql'))
  const match = files.find((f) => f.startsWith(MIGRATION_GLOB_PREFIX))
  assert.ok(match, `migration ${MIGRATION_GLOB_PREFIX}*.sql ausente`)
  const rel = `supabase/migrations/${match}`
  return { path: rel, sql: read(rel) }
}

function assertCreatesTable(sql: string, schema: string, table: string) {
  const re = new RegExp(
    `create\\s+table\\s+${schema}\\.${table}\\s*\\(`,
    'i',
  )
  assert.match(
    sql,
    re,
    `DDL deve criar ${schema}.${table}`,
  )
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
  // ── Migration presente ────────────────────────────────────────────────────
  const { path: migrationPath, sql } = findPersistenceMigration()
  console.log(`ok — migration encontrada: ${migrationPath}`)

  // ── Schemas corretos (existência) ─────────────────────────────────────────
  for (const schema of KL_FOUNDATION_SCHEMAS) {
    assert.match(
      sql,
      new RegExp(`create\\s+schema\\s+if\\s+not\\s+exists\\s+${schema}`, 'i'),
      `schema ${schema} deve ser criado`,
    )
  }
  console.log('ok — schemas kl_core + kl_processing criados')

  // ── Ausência de schemas fora do escopo ────────────────────────────────────
  for (const schema of KL_FORBIDDEN_SCHEMAS) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+schema[^;]*\\b${schema}\\b`, 'i'),
      `schema fora de escopo não deve ser criado: ${schema}`,
    )
  }
  assert.doesNotMatch(sql, /create\s+schema[^;]*\bkl_cache\b/i)
  console.log('ok — ausência de kl_search / kl_intelligence / kl_publication / kl_admin / kl_cache')

  // ── Entidades canônicas em kl_core ────────────────────────────────────────
  for (const table of KL_CORE_STRUCTURES) {
    assertCreatesTable(sql, 'kl_core', table)
  }
  console.log('ok — entidades kl_core: workspace, source, document, version, asset, chunk')

  // ── Entidade operacional em kl_processing ─────────────────────────────────
  for (const table of KL_PROCESSING_STRUCTURES) {
    assertCreatesTable(sql, 'kl_processing', table)
  }
  console.log('ok — entidade kl_processing: ingestion_job')

  // ── AT-04: derivados nunca em kl_core ─────────────────────────────────────
  for (const derived of KL_DERIVED_STRUCTURES) {
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_core\\.${derived}\\b`, 'i'),
      `derivado ${derived} não pode viver em kl_core`,
    )
    assert.doesNotMatch(
      sql,
      new RegExp(`create\\s+table\\s+kl_processing\\.${derived}\\b`, 'i'),
      `derivado ${derived} não pode viver em kl_processing nesta PR`,
    )
  }
  assert.doesNotMatch(sql, /create\s+table\s+kl_core\.publication_record\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_core\.citation\b/i)
  assert.doesNotMatch(sql, /create\s+table\s+kl_core\.embedding\b/i)
  console.log('ok — AT-04: nenhum artefato derivado em kl_core')

  // ── Separação canônico × operacional ──────────────────────────────────────
  assert.equal(KL_CORE_REPOSITORY.schema, 'kl_core')
  assert.equal(KL_CORE_REPOSITORY.class, 'canonical')
  assert.ok(
    KL_CORE_REPOSITORY.operations === 'none' ||
      KL_CORE_REPOSITORY.operations === 'contracts',
  )
  assert.equal(KL_PROCESSING_REPOSITORY.schema, 'kl_processing')
  assert.equal(KL_PROCESSING_REPOSITORY.class, 'operational')
  assert.ok(
    KL_PROCESSING_REPOSITORY.operations === 'none' ||
      KL_PROCESSING_REPOSITORY.operations === 'contracts',
  )

  for (const entry of KL_PHYSICAL_CATALOG) {
    if (entry.schema === 'kl_core') {
      assert.equal(entry.class, 'canonical', `${entry.structure} deve ser canônico`)
    }
    if (entry.schema === 'kl_processing') {
      assert.equal(
        entry.class,
        'operational',
        `${entry.structure} deve ser operacional`,
      )
    }
    if (entry.schema === 'kl_search') {
      assert.equal(
        entry.class,
        'derived',
        `${entry.structure} deve ser derivado (PR-SR-02; fora desta migration)`,
      )
    }
    if (entry.schema === 'kl_intelligence') {
      assert.ok(
        entry.class === 'canonical' || entry.class === 'derived',
        `${entry.structure} Intelligence deve ser canonical org. ou derived`,
      )
    }
  }

  assert.ok(
    !KL_PHYSICAL_OWNERSHIP.coreStructures.includes(
      'ingestion_job' as never,
    ),
  )
  assert.deepEqual(
    [...KL_PHYSICAL_OWNERSHIP.processingStructures],
    ['ingestion_job'],
  )
  console.log('ok — separação canônico (kl_core) × operacional (kl_processing)')

  // ── Integridade básica das relações estruturais ───────────────────────────
  assertFk(sql, 'workspace_id', 'kl_core', 'workspace', 'workspace_id')
  assertFk(sql, 'source_id', 'kl_core', 'source', 'source_id')
  assertFk(sql, 'document_id', 'kl_core', 'document', 'document_id')
  assertFk(sql, 'version_id', 'kl_core', 'version', 'version_id')
  assert.match(
    sql,
    /document_current_version_id_fkey[\s\S]*references\s+kl_core\.version\s*\(\s*version_id\s*\)/i,
  )
  assert.match(
    sql,
    /constraint\s+version_document_number_uq\s+unique\s*\(\s*document_id\s*,\s*version_number\s*\)/i,
  )
  assert.match(
    sql,
    /constraint\s+chunk_version_position_uq\s+unique\s*\(\s*version_id\s*,\s*position\s*\)/i,
  )

  // ingestion_job aponta ao canônico (N:1 Version) — operacional → canônico OK
  assert.match(
    sql,
    /create\s+table\s+kl_processing\.ingestion_job[\s\S]*version_id\s+uuid\s+not\s+null\s+references\s+kl_core\.version/i,
  )
  // canônico não aponta a ingestion_job
  assert.doesNotMatch(
    sql,
    /create\s+table\s+kl_core\.(workspace|source|document|version|chunk|asset)[\s\S]{0,800}ingestion_job/i,
  )

  assert.equal(KL_STRUCTURAL_RELATIONS.length >= 7, true)
  // Relações derivadas (PR-SR-02) não aparecem no DDL da Foundation
  assert.ok(
    KL_STRUCTURAL_RELATIONS.some((r) => r.to === 'embedding'),
    'catálogo declara relação chunk → embedding (materializada em PR-SR-02)',
  )
  assert.deepEqual([...KL_CANONICAL_CHAIN], [
    'source',
    'document',
    'version',
    'chunk',
  ])
  console.log('ok — integridade estrutural (FKs, unicidades, cadeia canônica)')

  // ── Conformidade com KL-03.3 (catálogo Foundation ↔ DDL PR-KL-02) ─────────
  const catalogCore = KL_PHYSICAL_CATALOG.filter((e) => e.schema === 'kl_core').map(
    (e) => e.structure,
  )
  const catalogProc = KL_PHYSICAL_CATALOG.filter(
    (e) => e.schema === 'kl_processing',
  ).map((e) => e.structure)
  assert.deepEqual(catalogCore.sort(), [...KL_CORE_STRUCTURES].sort())
  assert.deepEqual(catalogProc, [...KL_PROCESSING_STRUCTURES])

  const foundationCatalog = KL_PHYSICAL_CATALOG.filter(
    (e) => e.schema === 'kl_core' || e.schema === 'kl_processing',
  )
  for (const entry of foundationCatalog) {
    assert.match(
      sql,
      new RegExp(`${entry.pk}\\s+uuid\\s+primary\\s+key`, 'i'),
      `PK ${entry.pk} ausente para ${entry.schema}.${entry.structure}`,
    )
  }

  // Asset modelado como interno
  assert.match(sql, /comment on table kl_core\.asset is[\s\S]*interno/i)
  assert.match(sql, /storage_ref/)

  // Publication Record / Search / Intelligence ausentes (fora de escopo)
  assert.doesNotMatch(sql, /publication_record/i)
  assert.doesNotMatch(sql, /search_index/i)
  assert.doesNotMatch(sql, /\bembedding\b/i)
  assert.doesNotMatch(sql, /\bocr\b/i)

  // Isolamento de API
  assert.match(sql, /revoke\s+all\s+on\s+schema\s+kl_core\s+from\s+public/i)
  assert.match(
    sql,
    /revoke\s+all\s+on\s+schema\s+kl_processing\s+from\s+public/i,
  )
  console.log('ok — conformidade KL-03.3 (catálogo, PKs, Asset interno, sem derivados)')

  // ── Repository layer skeleton (sem lógica) ────────────────────────────────
  assert.equal(
    existsSync(join(root, 'knowledge_layer/repositories/kl-core.repository.ts')),
    true,
  )
  assert.equal(
    existsSync(
      join(root, 'knowledge_layer/repositories/kl-processing.repository.ts'),
    ),
    true,
  )
  assert.equal(
    existsSync(join(root, 'knowledge_layer/repositories/physical-catalog.ts')),
    true,
  )
  const coreRepoSrc = read('knowledge_layer/repositories/kl-core.repository.ts')
  const procRepoSrc = read(
    'knowledge_layer/repositories/kl-processing.repository.ts',
  )
  assert.doesNotMatch(coreRepoSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(procRepoSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(coreRepoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  assert.doesNotMatch(procRepoSrc, /\.from\(|select\s+|insert\s+|supabase/i)

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-persistence"/)

  // Barrel público permanece sem expor persistência
  const barrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(repositories|constants|types)/,
  )
  assert.doesNotMatch(barrel, /KL_CORE_REPOSITORY|KL_PHYSICAL_CATALOG/)
  console.log('ok — repositories sem queries; barrel sem superfície de persistência')

  console.log('ok — kl-persistence (PR-KL-02) — AT-04 / fundação física KL-03.3')
}

run()
