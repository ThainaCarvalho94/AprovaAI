/**
 * PR-KL-06 — Knowledge Services Scaffold.
 * AT-07 No Asset surface · AT-09 Single public door · G-04 thin KL-07.
 * Executar: npm run test:kl-services
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  createKnowledgeServices,
  KlServiceError,
  KNOWLEDGE_LAYER_RUNTIME,
  KL_PUBLIC_CONTRACTS,
  type KlDocumentView,
  type KlPublicationEligibilityInput,
} from '@/knowledge_layer'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function run() {
  // ── Identidade pública (thin door G-04; consolidada em PR-KL-08) ──────────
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
  console.log('ok — identidade PR-KL-08 / G-04 thin contract')

  // ── Estrutura scaffold ────────────────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/services/knowledge.service.ts',
    'knowledge_layer/services/document.service.ts',
    'knowledge_layer/services/version.service.ts',
    'knowledge_layer/services/ingestion.service.ts',
    'knowledge_layer/services/publication.service.ts',
    'knowledge_layer/services/citation.service.ts',
    'knowledge_layer/services/search.service.ts',
    'knowledge_layer/services/retrieval.service.ts',
    'knowledge_layer/services/context.service.ts',
    'knowledge_layer/ports/knowledge.port.ts',
    'knowledge_layer/ports/document.port.ts',
    'knowledge_layer/ports/version.port.ts',
    'knowledge_layer/ports/ingestion.port.ts',
    'knowledge_layer/ports/publication.port.ts',
    'knowledge_layer/ports/citation.port.ts',
    'knowledge_layer/ports/search.port.ts',
    'knowledge_layer/ports/retrieval.port.ts',
    'knowledge_layer/ports/context.port.ts',
    'knowledge_layer/factories/create-knowledge-services.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — estrutura services / ports / factories')

  // ── Factory compõe fachada ────────────────────────────────────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.module, 'knowledge_layer')
  assert.equal(status.publicSurface, '@/knowledge_layer')
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(typeof kl.documents.getById, 'function')
  assert.equal(typeof kl.versions.isReady, 'function')
  assert.equal(typeof kl.ingestion.start, 'function')
  assert.equal(typeof kl.publication.evaluateEligibility, 'function')
  assert.equal(typeof kl.citations.toVersionRef, 'function')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.retrieval.retrieve, 'function')
  assert.equal(typeof kl.context.assembleContext, 'function')
  console.log('ok — createKnowledgeServices compõe sub-portas')

  // ── Document.resolveCurrent (orquestração pura) ───────────────────────────
  const doc: KlDocumentView = {
    document_id: 'doc-1',
    workspace_id: 'ws-1',
    title: 'Edital',
    document_type: 'edital',
    scope: 'official',
    publication_state: 'ready',
    current_version_id: 'ver-1',
    deleted_at: null,
  }
  assert.deepEqual(kl.documents.resolveCurrent(doc), {
    version_id: 'ver-1',
    document_id: 'doc-1',
  })
  assert.equal(
    kl.documents.resolveCurrent({ ...doc, current_version_id: null }),
    null,
  )
  console.log('ok — DocumentService.resolveCurrent')

  // ── Version.isReady delega Domain ─────────────────────────────────────────
  assert.equal(kl.versions.isReady('ready'), true)
  assert.equal(kl.versions.isReady('draft'), false)
  assert.equal(kl.versions.isReady('processing'), false)
  console.log('ok — VersionService.isReady → Domain Freeze')

  // ── Ingestion.start orquestra Aggregate (sem SQL) ─────────────────────────
  const job = kl.ingestion.start({
    job_id: 'job-1',
    source_id: 'src-1',
    document_id: 'doc-1',
    version_id: 'ver-draft',
  })
  assert.equal(job.job_id, 'job-1')
  assert.equal(job.job_state, 'started')
  assert.equal(job.freeze_completed, false)
  const progress = kl.ingestion.getProgress(job)
  assert.equal(progress.terminal, false)
  console.log('ok — IngestionService.start orquestra Job Aggregate')

  // ── Publication.evaluateEligibility orquestra Domain (sem publicar) ───────
  const eligibleInput: KlPublicationEligibilityInput = {
    version: {
      version_id: 'ver-1',
      document_id: 'doc-1',
      publication_state: 'ready',
    },
    document: {
      document_id: 'doc-1',
      current_version_id: 'ver-1',
      publication_state: 'ready',
      deleted_at: null,
      scope: 'official',
    },
    job: {
      job_state: 'succeeded',
      freeze_completed: true,
      completed_stages: [
        'source_reception',
        'job_registration',
        'source_validation',
        'document_resolve',
        'version_create',
        'content_extraction',
        'chunk_persist',
        'integrity_validation',
        'freeze',
        'cutover',
        'derived_artifacts',
        'publication',
        'job_close',
      ],
      failure_reason: null,
      version_id: 'ver-1',
      document_id: 'doc-1',
    },
    integrity_validated: true,
  }
  const decision = kl.publication.evaluateEligibility(eligibleInput)
  assert.equal(decision.publicationEligible, true)
  assert.equal(decision.published, false)
  assert.equal(decision.publication_record_id, null)
  kl.publication.assertEligible(decision)

  const ineligible = kl.publication.evaluateEligibility({
    ...eligibleInput,
    version: { ...eligibleInput.version, publication_state: 'draft' },
  })
  assert.equal(ineligible.publicationEligible, false)
  assert.throws(
    () => kl.publication.assertEligible(ineligible),
    (err: unknown) =>
      err instanceof KlServiceError && err.code === 'NOT_ELIGIBLE',
  )
  console.log('ok — PublicationService orquestra Eligibility (não publica)')

  // ── Citation → Version; Asset proibido ────────────────────────────────────
  assert.deepEqual(
    kl.citations.toVersionRef({
      citation_id: 'cit-1',
      version_id: 'ver-1',
      document_id: 'doc-1',
      chunk_id: 'chk-1',
    }),
    { version_id: 'ver-1', document_id: 'doc-1' },
  )
  assert.throws(
    () => kl.citations.assertNeverAsset('test'),
    (err: unknown) =>
      err instanceof Error && /Asset é interno|ASSET/.test(String(err)),
  )
  console.log('ok — AT-07 Citation nunca Asset')

  // ── NOT_WIRED para lookups sem persistência ───────────────────────────────
  assert.rejects(
    () => kl.documents.getById('doc-1'),
    (err: unknown) => err instanceof KlServiceError && err.code === 'NOT_WIRED',
  )
  console.log('ok — lookups persistidos permanecem NOT_WIRED (scaffold)')

  // ── Barrel: única porta; sem Aggregates / Repositories ────────────────────
  const barrel = read('knowledge_layer/index.ts')
  assert.match(barrel, /createKnowledgeServices/)
  assert.match(barrel, /DocumentServicePort|PublicationServicePort/)
  assert.doesNotMatch(barrel, /from\s+['"]\.\/(core|processing|repositories)/)
  assert.doesNotMatch(
    barrel,
    /freezeVersion|createIngestionJob|evaluatePublicationEligibility|KL_CORE_REPOSITORY|KL_PHYSICAL_CATALOG/,
  )
  assert.doesNotMatch(
    barrel,
    /AggregateDocument|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository|ProcessingJobRepository/,
  )
  assert.match(barrel, /PR-KL-08|foundation-runtime-complete|G-04/)

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-services"/)

  // Services não importam SQL / supabase
  for (const rel of [
    'knowledge_layer/services/knowledge.service.ts',
    'knowledge_layer/services/document.service.ts',
    'knowledge_layer/services/version.service.ts',
    'knowledge_layer/services/ingestion.service.ts',
    'knowledge_layer/services/publication.service.ts',
    'knowledge_layer/services/citation.service.ts',
    'knowledge_layer/factories/create-knowledge-services.ts',
  ]) {
    const src = read(rel)
    assert.doesNotMatch(src, /from\s+['"]@\/lib\/supabase/)
    assert.doesNotMatch(src, /\b(select|insert|update|delete)\s+from\b/i)
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
  }
  console.log('ok — AT-09 barrel; Services sem SQL / sem LE')

  console.log('ok — kl-services (PR-KL-06) — Knowledge Services Scaffold')
}

run()
