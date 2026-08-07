/**
 * PR-KA-06 — Publication Preparation Runtime (AT-KA-05).
 *
 * Valida:
 * - cadeia canônica íntegra
 * - elegibilidade aprovada
 * - elegibilidade reprovada
 * - ausência de Publication
 * - ausência de Search
 * - ausência de Intelligence
 * - terminal ready_for_publication
 *
 * Executar: npm run test:kl-acquisition-publication-preparation
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  ACQUISITION_JOB_TRANSITIONS,
  ACQUISITION_RUNTIME_META,
  canTransitionAcquisitionJob,
  createAcquisitionRuntime,
  isAcquisitionJobTerminal,
  KlAcquisitionError,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_SERVICES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
  type ExtractionNeed,
  type NormalizationNeed,
  type PublicationEligibilityPort,
  type PublicationPreparationNeed,
  type ValidationNeed,
} from '../acquisition'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

const BASE_REQUEST = {
  intent: 'admit',
  channel: 'manual' as const,
  scope: { workspace_id: 'ws-1', user_id: 'u-1', scope: 'personal' },
  source: {
    kind: 'personal' as const,
    label: 'Apostila',
    external_ref: 'ref-1',
  },
  format_hint: 'pdf',
}

function validValidationNeed(jobId: string): ValidationNeed {
  return {
    job_id: jobId,
    file_ref: 'asset-ref-1',
    checksum: 'sha256:abc',
    size_bytes: 1024,
  }
}

function validNormalizationNeed(jobId: string): NormalizationNeed {
  return {
    job_id: jobId,
    filename: 'Minha Apostila Final.PDF',
    mime_hint: null,
    encoding_hint: null,
    language_hint: null,
  }
}

function validExtractionNeed(jobId: string): ExtractionNeed {
  return {
    job_id: jobId,
    title: 'Minha Apostila Final',
    document_type: 'pdf',
    content_ref: 'content-ref-1',
    content_text: 'Bloco A estrutural.\n\nBloco B estrutural.',
    filename: 'Minha_Apostila_Final.pdf',
    format: 'pdf',
  }
}

function validPreparationNeed(jobId: string): PublicationPreparationNeed {
  return {
    job_id: jobId,
    document_id: null,
    version_id: null,
  }
}

async function readyForPublicationPreparation(
  runtime: ReturnType<typeof createAcquisitionRuntime>,
) {
  const pending = await runtime.acquisition.createJob(BASE_REQUEST)
  await runtime.acquisition.accept(pending.job_id)
  await runtime.acquisition.markReadyForValidation(pending.job_id)
  await runtime.validation.validate(validValidationNeed(pending.job_id))
  await runtime.normalization.normalize(
    validNormalizationNeed(pending.job_id),
  )
  await runtime.extraction.extract(validExtractionNeed(pending.job_id))
  const job = await runtime.acquisition.getJob(pending.job_id)
  assert.equal(job.state, 'ready_for_publication_preparation')
  return job
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(
    ACQUISITION_RUNTIME_META.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.search, 'search-runtime-complete')
  assert.equal(
    ACQUISITION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.publicationPreparation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.publicationPreparation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.publicationEligibility, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.canonicalRead, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesIntelligence, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesPublication, false)
  console.log('ok — meta Acquisition Services Extension (PR-KA-09)')

  let seq = 0
  const runtime = createAcquisitionRuntime({
    createId: () => `id-${++seq}`,
    now: () => `2026-08-03T21:00:${String(seq).padStart(2, '0')}.000Z`,
  })

  // ── Cadeia íntegra + elegibilidade aprovada → ready_for_publication ───────
  const ready = await readyForPublicationPreparation(runtime)
  assert.equal(isAcquisitionJobTerminal(ready.state), false)

  const result = await runtime.publicationPreparation.preparePublication(
    validPreparationNeed(ready.job_id),
  )
  assert.equal(result.prepared, true)
  assert.equal(result.eligible, true)
  assert.equal(result.next_state, 'ready_for_publication')
  assert.equal(result.source_id, ready.source_id)
  assert.ok(result.document_id)
  assert.ok(result.version_id)
  assert.ok(result.chunk_ids.length >= 1)
  assert.equal(result.eligibility.eligible, true)
  assert.equal(result.eligibility.source_confirmed, true)
  assert.equal(result.eligibility.document_confirmed, true)
  assert.equal(result.eligibility.version_confirmed, true)
  assert.equal(result.eligibility.chunks_confirmed, true)
  assert.equal(result.eligibility.chain_intact, true)
  assert.equal(result.summary.eligible, true)
  assert.equal(result.summary.chain_intact, true)
  assert.ok(result.summary.chunk_count >= 1)
  assert.equal(result.issues.length, 0)
  assert.equal(result.metadata.wired, true)
  assert.equal(result.metadata.phase, 'PR-KA-06')
  assert.equal(result.metadata.status, 'publication-preparation-runtime')
  assert.equal(result.metadata.publication, false)
  assert.equal(result.metadata.publicationPreparation, true)
  assert.equal(result.metadata.search, false)
  assert.equal(result.metadata.intelligence, false)
  assert.equal(result.metadata.interpreted, false)
  assert.equal(result.metadata.embeddings, false)
  assert.equal(result.metadata.indexed, false)

  const after = await runtime.acquisition.getJob(ready.job_id)
  assert.equal(after.state, 'ready_for_publication')
  assert.equal(isAcquisitionJobTerminal(after.state), true)
  assert.deepEqual(
    after.history.map((h) => h.state),
    [
      'created',
      'pending',
      'accepted',
      'ready_for_validation',
      'validation_passed',
      'ready_for_normalization',
      'normalized',
      'ready_for_extraction',
      'extracted',
      'ready_for_publication_preparation',
      'publication_prepared',
      'ready_for_publication',
    ],
  )
  console.log(
    'ok — cadeia íntegra + elegibilidade aprovada → ready_for_publication',
  )

  // ── validateCanonicalChain / evaluateEligibility sem avançar Job ──────────
  const ready2 = await readyForPublicationPreparation(runtime)
  const chain = await runtime.publicationPreparation.validateCanonicalChain(
    validPreparationNeed(ready2.job_id),
  )
  assert.equal(chain.chain_intact, true)
  assert.equal(chain.source_confirmed, true)
  assert.ok(chain.document)
  assert.ok(chain.version)
  assert.ok(chain.chunks.length >= 1)
  const eligibility =
    runtime.publicationPreparation.evaluateEligibility(chain)
  assert.equal(eligibility.eligible, true)
  const untouched = await runtime.acquisition.getJob(ready2.job_id)
  assert.equal(untouched.state, 'ready_for_publication_preparation')

  const built = runtime.publicationPreparation.buildPreparationResult(
    validPreparationNeed(ready2.job_id),
    chain,
    eligibility,
  )
  assert.equal(built.prepared, true)
  assert.equal(built.eligible, true)
  assert.equal(built.next_state, 'ready_for_publication')
  const still = await runtime.acquisition.getJob(ready2.job_id)
  assert.equal(still.state, 'ready_for_publication_preparation')
  console.log('ok — validate/evaluate/build sem avançar Job')

  // ── Elegibilidade reprovada (document ausente) ────────────────────────────
  const ready3 = await readyForPublicationPreparation(runtime)
  const ineligible =
    await runtime.publicationPreparation.preparePublication({
      job_id: ready3.job_id,
      document_id: 'doc-inexistente',
      version_id: null,
    })
  assert.equal(ineligible.prepared, true)
  assert.equal(ineligible.eligible, false)
  assert.equal(ineligible.eligibility.eligible, false)
  assert.equal(ineligible.eligibility.document_confirmed, false)
  assert.ok(ineligible.issues.length >= 1)
  assert.ok(
    ineligible.issues.some((i) => i.code === 'DOCUMENT_MISSING') ||
      ineligible.eligibility.reasons.length > 0,
  )
  assert.equal(ineligible.next_state, 'ready_for_publication')
  assert.equal(ineligible.metadata.publication, false)
  const afterIneligible = await runtime.acquisition.getJob(ready3.job_id)
  assert.equal(afterIneligible.state, 'ready_for_publication')
  console.log('ok — elegibilidade reprovada (sem Publication)')

  // ── Política de elegibilidade injetada (reprovada) ────────────────────────
  const denyAll: PublicationEligibilityPort = {
    evaluate() {
      return {
        eligible: false,
        source_confirmed: true,
        document_confirmed: true,
        version_confirmed: true,
        chunks_confirmed: true,
        chain_intact: true,
        reasons: ['política estrutural nega elegibilidade'],
      }
    },
  }
  let seqB = 0
  const deniedRuntime = createAcquisitionRuntime({
    publicationEligibility: denyAll,
    createId: () => `deny-${++seqB}`,
    now: () => `2026-08-03T21:10:${String(seqB).padStart(2, '0')}.000Z`,
  })
  const ready4 = await readyForPublicationPreparation(deniedRuntime)
  const denied = await deniedRuntime.publicationPreparation.preparePublication(
    validPreparationNeed(ready4.job_id),
  )
  assert.equal(denied.eligible, false)
  assert.deepEqual(denied.eligibility.reasons, [
    'política estrutural nega elegibilidade',
  ])
  assert.equal(denied.metadata.publication, false)
  console.log('ok — elegibilidade reprovada via política estrutural')

  // ── INVALID_STATE se não ready_for_publication_preparation ────────────────
  await assert.rejects(
    () =>
      runtime.publicationPreparation.preparePublication(
        validPreparationNeed(ready.job_id),
      ),
    (err: unknown) => {
      assert.ok(err instanceof KlAcquisitionError)
      assert.equal(err.code, 'INVALID_STATE')
      return true
    },
  )
  console.log('ok — INVALID_STATE fora de ready_for_publication_preparation')

  // ── Transições Publication Preparation ────────────────────────────────────
  assert.deepEqual(
    ACQUISITION_JOB_TRANSITIONS.ready_for_publication_preparation,
    ['publication_prepared'],
  )
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.publication_prepared, [
    'ready_for_publication',
  ])
  assert.deepEqual(ACQUISITION_JOB_TRANSITIONS.ready_for_publication, [])
  assert.equal(
    canTransitionAcquisitionJob(
      'ready_for_publication_preparation',
      'publication_prepared',
    ),
    true,
  )
  assert.equal(
    canTransitionAcquisitionJob(
      'publication_prepared',
      'ready_for_publication',
    ),
    true,
  )
  assert.equal(isAcquisitionJobTerminal('ready_for_publication'), true)
  assert.equal(
    isAcquisitionJobTerminal('ready_for_publication_preparation'),
    false,
  )
  assert.equal(isAcquisitionJobTerminal('publication_prepared'), false)
  console.log('ok — transições Publication Preparation determinísticas')

  // ── Ausência de Publication / Search / Intelligence ───────────────────────
  const pubPrepSrc = read(
    'knowledge_layer/acquisition/services/publication-preparation.service.ts',
  )
  assert.doesNotMatch(
    pubPrepSrc,
    /\b(publish|embed|recommend|interpret|search|authorize|index)\s*\(/i,
  )
  assert.doesNotMatch(
    pubPrepSrc,
    /\b(KlDocumentSnapshot|KlVersionSnapshot|DocumentRepository|VersionRepository|ChunkRepository|createSearchRuntime|createIntelligenceRuntime|publicationEligible|PublicationService)\b/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/ports/public-types.ts'),
    /\b(KlSearchResultView|KlInterpretationView|KlRecommendationView|KlDocumentView|KlVersionView)\b/,
  )
  assert.doesNotMatch(
    read(
      'knowledge_layer/acquisition/internal/structural-publication-eligibility.ts',
    ),
    /\b(openai|embed|tokenize|publish|search)\s*\(/i,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/services/publication-preparation.service.ts'),
    /from\s+['"].*\/(search|intelligence|processing|repositories)/,
  )
  console.log(
    'ok — zero Publication / Search / Intelligence / embeddings / indexação',
  )

  // ── Runtimes inferiores intactos ──────────────────────────────────────────
  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.match(
    read('consumer_integration/runtime-meta.ts'),
    /consumer-integration-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/index.ts'),
    /from\s+['"]\.\/acquisition/,
  )
  console.log(
    'ok — Foundation / Search / Intelligence / CI intactos; KS sem export Acquisition',
  )

  console.log(
    'ok — kl-acquisition-publication-preparation (AT-KA-05) — Publication Preparation Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
