/**
 * Suite Product Publication ? AT-PUB-00?11 (PR-PUB-13).
 *
 * Executar: npm run test:kl-product-publication
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-PUB-00',
    file: 'knowledge_layer/tests/kl-product-publication-boundary.test.ts',
  },
  {
    id: 'AT-PUB-01',
    file: 'knowledge_layer/tests/kl-product-publication-library.test.ts',
  },
  {
    id: 'AT-PUB-02',
    file: 'knowledge_layer/tests/kl-product-publication-import.test.ts',
  },
  {
    id: 'AT-PUB-03',
    file: 'knowledge_layer/tests/kl-product-publication-monitoring.test.ts',
  },
  {
    id: 'AT-PUB-04',
    file: 'knowledge_layer/tests/kl-product-publication-publication.test.ts',
  },
  {
    id: 'AT-PUB-05',
    file: 'knowledge_layer/tests/kl-product-publication-history.test.ts',
  },
  {
    id: 'AT-PUB-06',
    file: 'knowledge_layer/tests/kl-product-publication-monitoring-surface.test.ts',
  },
  {
    id: 'AT-PUB-07',
    file: 'knowledge_layer/tests/kl-product-publication-services-extension.test.ts',
  },
  {
    id: 'AT-PUB-08',
    file: 'knowledge_layer/tests/kl-product-publication-connector.test.ts',
  },
  {
    id: 'AT-PUB-09',
    file: 'knowledge_layer/tests/kl-product-publication-channel-matrix.test.ts',
  },
  {
    id: 'AT-PUB-10',
    file: 'knowledge_layer/tests/kl-product-publication-architecture.test.ts',
  },
  {
    id: 'AT-PUB-11',
    file: 'knowledge_layer/tests/kl-product-publication-docs-sync.test.ts',
  },
] as const

let failed = 0

console.log(
  '== Product Publication Suite (PR-PUB-13 � product-publication-runtime-complete) ==',
)
for (const entry of SUITE) {
  console.log(`\n-- ${entry.id} � ${entry.file} --`)
  const result = spawnSync(`npx --yes tsx "${entry.file}"`, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: true,
  })
  if (result.status !== 0) {
    failed += 1
    console.error(`FAIL � ${entry.id}`)
  }
}

if (failed > 0) {
  console.error(`\nSuite Product Publication falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n== AT-PUB-00 � AT-PUB-01 � AT-PUB-02 � AT-PUB-03 � AT-PUB-04 � AT-PUB-05 � AT-PUB-06 � AT-PUB-07 � AT-PUB-08 � AT-PUB-09 � AT-PUB-10 � AT-PUB-11 OK ==',
)
console.log('ok � test:kl-product-publication (PR-PUB-13)')
