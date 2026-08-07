/**
 * PR-KL-08 — Final Cleanup & Docs Sync.
 * AT-10 — Foundation cleanup (sem shims / TODO de sprint / superfície morta).
 *
 * Executar: npm run test:kl-cleanup
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KNOWLEDGE_LAYER_RUNTIME,
  KL_PUBLIC_CONTRACTS,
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

function run() {
  // ── Identidade PR-KL-08 / Sprint 1 completa ───────────────────────────────
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.phase, 'PR-KL-08')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.thinContract, 'G-04')
  assert.deepEqual(
    [...KNOWLEDGE_LAYER_RUNTIME.foundation],
    [
      'PR-KL-01',
      'PR-KL-02',
      'PR-KL-03',
      'PR-KL-04',
      'PR-KL-05',
      'PR-KL-06',
      'PR-KL-07',
      'PR-KL-08',
    ],
  )
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesRepositories, false)
  console.log('ok — identidade PR-KL-08 / foundation-runtime-complete')

  // ── AT-10: sem TODO/FIXME de sprint na fundação runtime ───────────────────
  const foundationDirs = [
    'knowledge_layer/index.ts',
    'knowledge_layer/core',
    'knowledge_layer/processing',
    'knowledge_layer/repositories',
    'knowledge_layer/services',
    'knowledge_layer/ports',
    'knowledge_layer/factories',
    'knowledge_layer/types',
    'knowledge_layer/constants',
    'knowledge_layer/internal',
    'knowledge_layer/utils',
  ]

  const sprintTodo =
    /TODO.*(?:PR-KL|KL-IMPLEMENTATION|Sprint\s*1)|FIXME.*(?:PR-KL|KL-IMPLEMENTATION|Sprint\s*1)|(?:PR-KL|KL-IMPLEMENTATION).*TODO|(?:PR-KL|KL-IMPLEMENTATION).*FIXME/i

  for (const target of foundationDirs) {
    const abs = join(root, target)
    if (!existsSync(abs)) continue
    const st = statSync(abs)
    const files = st.isDirectory()
      ? listTsFiles(target)
      : [target.replace(/\\/g, '/')]
    for (const file of files) {
      const src = read(file)
      assert.doesNotMatch(
        src,
        sprintTodo,
        `AT-10: ${file} contém TODO/FIXME de sprint pendente`,
      )
    }
  }
  console.log('ok — AT-10: sem TODO/FIXME KL-IMPLEMENTATION-01 na fundação')

  // ── Sem shims / superfície morta no barrel ────────────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /PR-KL-08/)
  assert.match(barrel, /createKnowledgeServices/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrelCode,
    /\b(shim|legacy|temporary|workaround|hack)\b/i,
  )
  assert.doesNotMatch(
    barrelCode,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils)/,
  )
  assert.doesNotMatch(
    barrelCode,
    /export\s+(?:type\s+)?\{[^}]*\b(Embedding|Asset|createSearchRuntime|SEARCH_RUNTIME)\b/,
  )
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  console.log('ok — barrel sem shims / sem exports internos / Search só via KS')

  // ── Placeholders internos são reserved (não "skeleton incompleto") ────────
  const internal = read('knowledge_layer/internal/index.ts')
  const utils = read('knowledge_layer/utils/index.ts')
  assert.match(internal, /reserved|Boundary Freeze/i)
  assert.match(utils, /reserved|Boundary Freeze/i)
  assert.doesNotMatch(stripComments(internal), /TODO|FIXME/)
  assert.doesNotMatch(stripComments(utils), /TODO|FIXME/)
  console.log('ok — internal/utils reservados; sem débito de sprint')

  // ── Foundation + extensão Search (PR-SR-07/08) sem LE / IA ────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(status.phase, 'PR-KL-08')
  assert.equal(status.status, 'foundation-runtime-complete')

  const runtimeFiles = [
    ...listTsFiles('knowledge_layer/services'),
    ...listTsFiles('knowledge_layer/ports'),
    ...listTsFiles('knowledge_layer/factories'),
    ...listTsFiles('knowledge_layer/core'),
    ...listTsFiles('knowledge_layer/processing'),
  ]
  for (const file of runtimeFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      /from\s+['"]@\/learning_engine/,
      `KL ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(runOcr|searchDocuments|rankResults|recommendKnowledge)\b/,
      `non-goal IA/OCR/LE em ${file}`,
    )
  }
  console.log('ok — Foundation + Search extension; sem OCR/LE/IA')

  // ── Docs Sprint 1 sincronizados ───────────────────────────────────────────
  const pr08 = read('implementation/kl_sprint_1/PR_KL_08_FINAL_CLEANUP.md')
  assert.match(pr08, /Status.*Implementado|Concluído/i)
  assert.match(pr08, /AT-10/)

  const epic = read(
    'implementation/kl_sprint_1/KL_IMPLEMENTATION_01_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-KL-08/)
  assert.match(epic, /Foundation.*completa|Sprint 1.*encerrada|tecnicamente encerrada/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-KL-08/)
  assert.match(readme, /foundation-runtime-complete|Foundation Runtime|Sprint 1/)
  assert.match(readme, /AV-KL-01/)

  const acceptance = read(
    'implementation/kl_sprint_1/SPRINT_1_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-KL-08|AT-10/)

  for (const pr of [
    'PR_KL_01_BOUNDARY_FREEZE.md',
    'PR_KL_02_PHYSICAL_PERSISTENCE_CORE.md',
    'PR_KL_03_AGGREGATES_FREEZE_RULES.md',
    'PR_KL_04_INGESTION_JOB_SKELETON.md',
    'PR_KL_05_PUBLICATION_ELIGIBILITY_STUB.md',
    'PR_KL_06_KNOWLEDGE_SERVICES_SCAFFOLD.md',
    'PR_KL_07_ARCHITECTURAL_TESTS.md',
    'PR_KL_08_FINAL_CLEANUP.md',
  ]) {
    const doc = read(`implementation/kl_sprint_1/${pr}`)
    assert.match(
      doc,
      /\|\s*\*\*Status\*\*\s*\|\s*(Implementado|Concluído)/i,
      `${pr} deve estar marcado como concluído`,
    )
  }
  console.log('ok — docs PR-KL-01…08 sincronizados como concluídos')

  // ── Registry scripts ──────────────────────────────────────────────────────
  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-cleanup"/)
  assert.match(packageJson, /"test:kl"/)
  assert.equal(
    existsSync(join(root, 'knowledge_layer/tests/kl-cleanup.test.ts')),
    true,
  )
  console.log('ok — AT-10 registrado em package.json / suite')

  console.log('ok — kl-cleanup (PR-KL-08) — AT-10 Foundation cleanup')
}

run()
