/**
 * PR-USER-08 — Suite consolidada AT-USER-00…AT-USER-06.
 *
 * Executa Architecture Tests do Product Flow em sequência.
 * Executar: npm run test:kl-product-flow
 * Suite completa: npm run test:kl
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-USER-00',
    file: 'knowledge_layer/tests/kl-product-flow-boundary.test.ts',
  },
  {
    id: 'AT-USER-01',
    file: 'knowledge_layer/tests/kl-product-flow-pipeline-projection.test.ts',
  },
  {
    id: 'AT-USER-02',
    file: 'knowledge_layer/tests/kl-product-flow-event-contracts.test.ts',
  },
  {
    id: 'AT-USER-03',
    file: 'knowledge_layer/tests/kl-product-flow-learning-refresh.test.ts',
  },
  {
    id: 'AT-USER-04',
    file: 'knowledge_layer/tests/kl-product-flow-consumer-refresh.test.ts',
  },
  {
    id: 'AT-USER-05',
    file: 'knowledge_layer/tests/kl-product-flow-architecture.test.ts',
  },
  {
    id: 'AT-USER-06',
    file: 'knowledge_layer/tests/kl-product-flow-docs-sync.test.ts',
  },
] as const

let failed = 0

console.log(
  '══ Product Flow Architecture Suite (PR-USER-08 · AT-USER-00…06) ══',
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
  console.error(`\nSuite AT-USER falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n══ AT-USER-00 ✅ AT-USER-01 ✅ AT-USER-02 ✅ AT-USER-03 ✅ AT-USER-04 ✅ AT-USER-05 ✅ AT-USER-06 ✅ ══',
)
console.log(
  'ok — test:kl-product-flow (PR-USER-08) — suite Product Flow completa',
)
