/**
 * PR-INT-11 — Suite consolidada AT-INT-00…AT-INT-10.
 *
 * Executa Architecture Tests do Knowledge Intelligence em sequência.
 * Executar: npm run test:kl-intelligence
 * Suite completa (Foundation + Search + Intelligence): npm run test:kl
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-INT-00',
    file: 'knowledge_layer/tests/kl-intelligence-boundary.test.ts',
  },
  {
    id: 'AT-INT-01',
    file: 'knowledge_layer/tests/kl-intelligence-persistence.test.ts',
  },
  {
    id: 'AT-INT-02',
    file: 'knowledge_layer/tests/kl-intelligence-org-lifecycle.test.ts',
  },
  {
    id: 'AT-INT-03',
    file: 'knowledge_layer/tests/kl-intelligence-interpretation.test.ts',
  },
  {
    id: 'AT-INT-04',
    file: 'knowledge_layer/tests/kl-intelligence-signals.test.ts',
  },
  {
    id: 'AT-INT-05',
    file: 'knowledge_layer/tests/kl-intelligence-signals-b.test.ts',
  },
  {
    id: 'AT-INT-06',
    file: 'knowledge_layer/tests/kl-intelligence-recommendation.test.ts',
  },
  {
    id: 'AT-INT-07',
    file: 'knowledge_layer/tests/kl-intelligence-derived.test.ts',
  },
  {
    id: 'AT-INT-08',
    file: 'knowledge_layer/tests/kl-intelligence-services-extension.test.ts',
  },
  {
    id: 'AT-INT-09',
    file: 'knowledge_layer/tests/kl-intelligence-architecture.test.ts',
  },
  {
    id: 'AT-INT-10',
    file: 'knowledge_layer/tests/kl-intelligence-docs-sync.test.ts',
  },
] as const

let failed = 0

console.log(
  '══ Knowledge Intelligence Architecture Suite (PR-INT-11 · AT-INT-00…10) ══',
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
  console.error(`\nSuite AT-INT falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n══ AT-INT-00 ✅ AT-INT-01 ✅ AT-INT-02 ✅ AT-INT-03 ✅ AT-INT-04 ✅ AT-INT-05 ✅ AT-INT-06 ✅ AT-INT-07 ✅ AT-INT-08 ✅ AT-INT-09 ✅ AT-INT-10 ✅ ══',
)
console.log(
  'ok — test:kl-intelligence (PR-INT-11) — suite arquitetural Intelligence completa',
)
