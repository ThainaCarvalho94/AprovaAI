/**
 * PR-KA-09 — Suite consolidada AT-KA-00…AT-KA-08.
 *
 * Executa Architecture Tests da Knowledge Acquisition em sequência.
 * Executar: npm run test:kl-acquisition
 * Suite completa: npm run test:kl
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-KA-00',
    file: 'knowledge_layer/tests/kl-acquisition-boundary.test.ts',
  },
  {
    id: 'AT-KA-01',
    file: 'knowledge_layer/tests/kl-acquisition-job-lifecycle.test.ts',
  },
  {
    id: 'AT-KA-02',
    file: 'knowledge_layer/tests/kl-acquisition-validation.test.ts',
  },
  {
    id: 'AT-KA-03',
    file: 'knowledge_layer/tests/kl-acquisition-normalization.test.ts',
  },
  {
    id: 'AT-KA-04',
    file: 'knowledge_layer/tests/kl-acquisition-extraction.test.ts',
  },
  {
    id: 'AT-KA-05',
    file: 'knowledge_layer/tests/kl-acquisition-publication-preparation.test.ts',
  },
  {
    id: 'AT-KA-06',
    file: 'knowledge_layer/tests/kl-acquisition-services-extension.test.ts',
  },
  {
    id: 'AT-KA-07',
    file: 'knowledge_layer/tests/kl-acquisition-architecture.test.ts',
  },
  {
    id: 'AT-KA-08',
    file: 'knowledge_layer/tests/kl-acquisition-docs-sync.test.ts',
  },
] as const

let failed = 0

console.log(
  '══ Knowledge Acquisition Architecture Suite (PR-KA-09 · AT-KA-00…08) ══',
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
  console.error(`\nSuite AT-KA falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n══ AT-KA-00 ✅ AT-KA-01 ✅ AT-KA-02 ✅ AT-KA-03 ✅ AT-KA-04 ✅ AT-KA-05 ✅ AT-KA-06 ✅ AT-KA-07 ✅ AT-KA-08 ✅ ══',
)
console.log(
  'ok — test:kl-acquisition (PR-KA-09) — suite Knowledge Acquisition completa',
)
