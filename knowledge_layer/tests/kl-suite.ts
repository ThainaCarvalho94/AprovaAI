/**
 * PR-KL-07 / PR-KL-08 ? Suite oficial AT-01?AT-10.
 * PR-SR-01 ? Search Boundary skeleton (AT-SR-00 estrutural).
 * PR-SR-02 ? Search Persistence Foundation (AT-SR-01).
 * PR-SR-03 ? Embedding Pipeline lifecycle (AT-SR-02 parcial).
 * PR-SR-04 ? Search Index Pipeline lifecycle.
 * PR-SR-05 ? Retrieval Engine (Locate ? Select ? RetrievalSet).
 * PR-SR-06 ? Context Assembly (Organize ? Assembled Context).
 * PR-SR-07 ? Knowledge Services Extension (Search/Retrieval/Context p?blicos).
 * PR-SR-08 ? Architecture Tests & Cleanup (AT-SR-07).
 * PR-SR-09 ? Final Cleanup & Docs Sync (AT-SR-10).
 * PR-INT-01 ? Intelligence Boundary skeleton (AT-INT-00 estrutural).
 * PR-INT-02 ? Intelligence Physical Persistence (AT-INT-01).
 * PR-INT-03 ? Organizational Knowledge Runtime (AT-INT-02).
 * PR-INT-04 ? Assembled Context Port & Interpretation Core (AT-INT-03).
 * PR-INT-05 ? Signal Families A (AT-INT-04).
 * PR-INT-06 ? Signal Families B (AT-INT-05).
 * PR-INT-07 ? Recommendation Runtime (AT-INT-06).
 * PR-INT-08 ? Derived Intelligence Lifecycle (AT-INT-07).
 * PR-INT-09 ? Knowledge Services Extension (AT-INT-08).
 * PR-INT-10 ? Architecture Tests & Consolidation (AT-INT-09).
 * PR-INT-11 ? Final Cleanup & Docs Sync (AT-INT-10).
 * PR-CI-01 ? Consumer Boundary skeleton (AT-CI-00 estrutural).
 * PR-CI-02 ? Knowledge Services Integration (AT-CI-01).
 * PR-CI-03 ? Learning Engine Wiring (AT-CI-02).
 * PR-CI-04 ? Dashboard Consumer Integration (AT-CI-03).
 * PR-CI-05 ? Study Session & Guided Study Integration (AT-CI-04).
 * PR-CI-06 ? Coach Integration (AT-CI-05).
 * PR-CI-07 ? Review Integration (AT-CI-06).
 * PR-CI-08 ? Practice Integration (AT-CI-07).
 * PR-CI-09 ? Mentor AI Integration (AT-CI-08).
 * PR-CI-10 ? Architecture Tests & Consolidation (AT-CI-09).
 * PR-CI-11 ? Final Cleanup & Docs Sync (AT-CI-10).
 * PR-KA-01 ? Acquisition Boundary skeleton (AT-KA-00 estrutural).
 * PR-KA-02 ? Acquisition Job Runtime & Intake Channels (AT-KA-01).
 * PR-KA-03 ? Validation Runtime (AT-KA-02).
 * PR-KA-04 ? Normalization Runtime (AT-KA-03).
 * PR-KA-05 ? Extraction Runtime (AT-KA-04).
 * PR-KA-06 ? Publication Preparation Runtime (AT-KA-05).
 * PR-KA-07 ? Knowledge Services Extension (AT-KA-06).
 * PR-KA-08 ? Architecture Tests & Cleanup (AT-KA-07).
 * PR-KA-09 ? Final Cleanup & Docs Sync (AT-KA-08).
 * PR-PUB-02 ? Product Publication Boundary skeleton (AT-PUB-00 estrutural).
 * PR-PUB-03 ? Library Conceptual Runtime (AT-PUB-01).
 * PR-PUB-04 ? Import Orchestration Runtime (AT-PUB-02).
 * PR-PUB-05 ? Job Queue & Visual Pipeline Runtime (AT-PUB-03).
 * PR-PUB-06 ? Product Publication Runtime (AT-PUB-04).
 * PR-PUB-07 ? History & Versioning Surface (AT-PUB-05).
 * PR-PUB-08 ? Monitoring Surface Runtime (AT-PUB-06).
 * PR-PUB-09 ? Knowledge Services Product Extension (AT-PUB-07).
 * PR-PUB-10 ? Connector Framework (AT-PUB-08).
 * PR-PUB-11 ? Format & OCR Channel Matrix (AT-PUB-09).
 * PR-PUB-12 ? Architecture Tests & Cleanup (AT-PUB-10).
 * PR-PUB-13 ? Final Cleanup & Docs Sync (AT-PUB-11).
 * PR-USER-02 ? Product Flow Composition Boundary (AT-USER-00 estrutural).
 * PR-USER-03 ? End-to-End Pipeline Projection (AT-USER-01).
 * PR-USER-04 ? Architectural Event Contracts (AT-USER-02).
 * PR-USER-05 ? Learning Refresh Orchestration (AT-USER-03).
 * PR-USER-06 ? Consumer Refresh Composition (AT-USER-04).
 * PR-USER-07 ? Architecture Tests & Cleanup (AT-USER-05).
 * PR-USER-08 ? Final Cleanup & Docs Sync (AT-USER-06).
 * Executa todos os Architecture Tests em sequ?ncia.
 * Suite Intelligence isolada: npm run test:kl-intelligence
 * Suite Consumer Integration: npm run test:kl-ci
 * Suite Knowledge Acquisition: npm run test:kl-acquisition
 * Suite Product Publication: npm run test:kl-product-publication
 * Executar: npm run test:kl
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(process.cwd())

const SUITE = [
  { id: 'AT-01/02/03', file: 'knowledge_layer/tests/kl-boundary.test.ts' },
  { id: 'AT-04', file: 'knowledge_layer/tests/kl-persistence.test.ts' },
  { id: 'AT-05', file: 'knowledge_layer/tests/kl-freeze.test.ts' },
  { id: 'AT-06', file: 'knowledge_layer/tests/kl-ingestion.test.ts' },
  { id: 'AT-07/08', file: 'knowledge_layer/tests/kl-publication.test.ts' },
  { id: 'AT-07/09', file: 'knowledge_layer/tests/kl-services.test.ts' },
  { id: 'AT-09+', file: 'knowledge_layer/tests/kl-architecture.test.ts' },
  { id: 'AT-10', file: 'knowledge_layer/tests/kl-cleanup.test.ts' },
  {
    id: 'AT-SR-00',
    file: 'knowledge_layer/tests/kl-search-boundary.test.ts',
  },
  {
    id: 'AT-SR-01',
    file: 'knowledge_layer/tests/kl-search-persistence.test.ts',
  },
  {
    id: 'AT-SR-02*',
    file: 'knowledge_layer/tests/kl-search-embedding-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-02*-index',
    file: 'knowledge_layer/tests/kl-search-index-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-03*',
    file: 'knowledge_layer/tests/kl-search-retrieval.test.ts',
  },
  {
    id: 'AT-SR-04* / AT-SR-05*',
    file: 'knowledge_layer/tests/kl-search-assembly.test.ts',
  },
  {
    id: 'AT-SR-06*',
    file: 'knowledge_layer/tests/kl-search-services-extension.test.ts',
  },
  {
    id: 'AT-SR-07',
    file: 'knowledge_layer/tests/kl-search-architecture.test.ts',
  },
  {
    id: 'AT-SR-10',
    file: 'knowledge_layer/tests/kl-search-docs-sync.test.ts',
  },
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
  '?? Knowledge Layer Architecture Suite (PR-KL-08 + PR-SR-09 + PR-INT-11 + PR-CI-11 + PR-KA-09 + PR-PUB-13 + PR-USER-08) ??',
)
for (const entry of SUITE) {
  console.log(`\n-- ${entry.id} ? ${entry.file} --`)
  const result = spawnSync(
    `npx --yes tsx "${entry.file}"`,
    {
      cwd: root,
      stdio: 'inherit',
      env: process.env,
      shell: true,
    },
  )
  if (result.status !== 0) {
    failed += 1
    console.error(`FAIL ? ${entry.id}`)
  }
}

if (failed > 0) {
  console.error(`\nSuite AT falhou: ${failed} arquivo(s).`)
  process.exit(1)
}

console.log(
  '\n?? AT-01?AT-10 ? AT-SR-* ? AT-INT-* ? AT-CI-* ? AT-KA-00?08 ? AT-PUB-00?11 ? AT-USER-00/01/02/03/04/05/06 OK ??',
)
console.log(
  'ok ? test:kl (PR-KL-08 + PR-SR-09 + PR-INT-11 + PR-CI-11 + PR-KA-09 + PR-PUB-13 + PR-USER-08) ? suite arquitetural completa',
)