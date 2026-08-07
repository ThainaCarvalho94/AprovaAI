/**
 * test:all — agrega suite Knowledge Layer + Document (DOC-01 + DOC-02).
 *
 * Executar: npm run test:all
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'test:kl',
    file: 'knowledge_layer/tests/kl-suite.ts',
  },
  {
    id: 'test:doc',
    file: 'application/upload/tests/doc-suite.ts',
  },
] as const

let failed = 0

console.log(
  '══ test:all — KL + Document Ingestion + Document Processing ══',
)
for (const entry of SUITE) {
  console.log(`\n── ${entry.id} · ${entry.file} ──`)
  const result = spawnSync(`npx --yes tsx "${entry.file}"`, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: true,
  })
  if (result.status !== 0) {
    failed += 1
    console.error(`FAIL — ${entry.id}`)
  }
}

if (failed > 0) {
  console.error(`\ntest:all falhou: ${failed} suite(s).`)
  process.exit(1)
}

console.log('\n══ test:kl ✅ · test:doc ✅ (inclui AT-DOC2-00) ══')
console.log('ok — test:all')
