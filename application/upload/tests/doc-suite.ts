/**
 * DOC-01 + DOC-02 — Suite AT-DOC / AT-DOC2 (PR-DOC-06 · PR-DOC2-02).
 *
 * Executar: npm run test:doc
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  {
    id: 'AT-DOC-00',
    file: 'application/upload/tests/at-doc-00-upload-boundary.test.ts',
  },
  {
    id: 'AT-DOC-01',
    file: 'application/upload/tests/at-doc-01-storage-provisioning.test.ts',
  },
  {
    id: 'AT-DOC-02',
    file: 'application/upload/tests/at-doc-02-upload-lifecycle.test.ts',
  },
  {
    id: 'AT-DOC-03',
    file: 'application/upload/tests/at-doc-03-knowledge-handoff.test.ts',
  },
  {
    id: 'AT-DOC-04',
    file: 'application/upload/tests/at-doc-04-document-ingestion-architecture.test.ts',
  },
  {
    id: 'AT-DOC-05',
    file: 'application/upload/tests/at-doc-05-docs-sync.test.ts',
  },
  {
    id: 'AT-DOC2-00',
    file: 'application/document_processing/tests/at-doc2-00-document-processing-boundary.test.ts',
  },
] as const

let failed = 0

console.log(
  '══ Document Suites (DOC-01 AT-DOC-00…05 · DOC-02 AT-DOC2-00) ══',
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
  console.error(`\nSuite AT-DOC / AT-DOC2 falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n══ AT-DOC-00…05 ✅ · AT-DOC2-00 ✅ ══',
)
console.log('ok — test:doc (DOC-01 + PR-DOC2-02)')
