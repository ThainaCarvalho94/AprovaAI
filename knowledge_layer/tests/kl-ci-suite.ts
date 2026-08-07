/**
 * PR-CI-11 — Suite consolidada AT-CI-00…AT-CI-10.
 *
 * Executa Architecture Tests da Consumer Integration em sequência.
 * Executar: npm run test:kl-ci
 * Suite completa (Foundation + Search + Intelligence + CI): npm run test:kl
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-CI-00',
    file: 'knowledge_layer/tests/kl-ci-boundary.test.ts',
  },
  {
    id: 'AT-CI-01',
    file: 'knowledge_layer/tests/kl-ci-knowledge-services.test.ts',
  },
  {
    id: 'AT-CI-02',
    file: 'knowledge_layer/tests/kl-ci-learning-engine.test.ts',
  },
  {
    id: 'AT-CI-03',
    file: 'knowledge_layer/tests/kl-ci-dashboard.test.ts',
  },
  {
    id: 'AT-CI-04',
    file: 'knowledge_layer/tests/kl-ci-session.test.ts',
  },
  {
    id: 'AT-CI-05',
    file: 'knowledge_layer/tests/kl-ci-coach.test.ts',
  },
  {
    id: 'AT-CI-06',
    file: 'knowledge_layer/tests/kl-ci-review.test.ts',
  },
  {
    id: 'AT-CI-07',
    file: 'knowledge_layer/tests/kl-ci-practice.test.ts',
  },
  {
    id: 'AT-CI-08',
    file: 'knowledge_layer/tests/kl-ci-mentor.test.ts',
  },
  {
    id: 'AT-CI-09',
    file: 'knowledge_layer/tests/kl-ci-architecture.test.ts',
  },
  {
    id: 'AT-CI-10',
    file: 'knowledge_layer/tests/kl-ci-docs-sync.test.ts',
  },
] as const

let failed = 0

console.log(
  '══ Consumer Integration Architecture Suite (PR-CI-11 · AT-CI-00…10) ══',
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
  console.error(`\nSuite AT-CI falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n══ AT-CI-00 ✅ AT-CI-01 ✅ AT-CI-02 ✅ AT-CI-03 ✅ AT-CI-04 ✅ AT-CI-05 ✅ AT-CI-06 ✅ AT-CI-07 ✅ AT-CI-08 ✅ AT-CI-09 ✅ AT-CI-10 ✅ ══',
)
console.log(
  'ok — test:kl-ci (PR-CI-11) — suite Consumer Integration completa',
)
