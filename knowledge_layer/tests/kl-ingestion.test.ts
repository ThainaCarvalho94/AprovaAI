/**
 * PR-KL-04 — Ingestion Job Skeleton.
 * AT-06 Pipeline order · job transitions · failure path · freeze-before-publication.
 * Executar: npm run test:kl-ingestion
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KL_FAILURE_SEMANTICS,
  KL_FREEZE_STAGE,
  KL_INGESTION_JOB_AGGREGATE,
  KL_INGESTION_JOB_STATE_TRANSITIONS,
  KL_INGESTION_ORCHESTRATOR,
  KL_PIPELINE,
  KL_PIPELINE_STAGES,
  KL_PROCESSING,
  KL_PUBLICATION_STAGE,
  KlIngestionError,
  advanceStage,
  assertJobTransition,
  canTransitionJob,
  createIngestionJob,
  hasFreezeBeforePublication,
  markJobFailed,
  markJobProcessing,
  markJobSucceeded,
  runStructuralPipeline,
  runUntilThenFail,
  stageIndex,
} from '../processing'
import {
  KL_PROCESSING_REPOSITORY,
  KL_PROCESSING_REPOSITORY_CONTRACTS,
} from '../repositories/kl-processing.repository'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function expectIngestionError(code: string, fn: () => unknown) {
  try {
    fn()
    assert.fail(`esperava KlIngestionError ${code}`)
  } catch (err) {
    assert.ok(err instanceof KlIngestionError, 'deve ser KlIngestionError')
    assert.equal(err.code, code)
  }
}

const baseInput = {
  ingestion_job_id: 'job-1',
  version_id: 'v-1',
  document_id: 'd-1',
  source_id: 's-1',
  asset_id: 'a-1',
  version_publication_state: 'draft' as const,
}

function run() {
  // ── Identidade processing ─────────────────────────────────────────────────
  assert.equal(KL_PROCESSING.phase, 'PR-KL-04')
  assert.equal(KL_PROCESSING.status, 'ingestion-job-skeleton')
  assert.equal(KL_PROCESSING.realProcessing, false)
  assert.equal(KL_PROCESSING.exposesPublicApi, false)
  assert.equal(KL_INGESTION_JOB_AGGREGATE.canonical, false)
  assert.equal(KL_INGESTION_ORCHESTRATOR.realProcessing, false)
  assert.equal(KL_PIPELINE.structuralOnly, true)
  assert.equal(KL_FAILURE_SEMANTICS.interruptOnFailure, true)
  console.log('ok — Ingestion Job Skeleton (estrutural; sem processamento real)')

  // ── Máquina de estados: started → processing → succeeded | failed ────────
  assert.equal(canTransitionJob('started', 'processing'), true)
  assert.equal(canTransitionJob('started', 'failed'), true)
  assert.equal(canTransitionJob('processing', 'succeeded'), true)
  assert.equal(canTransitionJob('processing', 'failed'), true)
  assert.equal(canTransitionJob('failed', 'succeeded'), false)
  assert.equal(canTransitionJob('succeeded', 'processing'), false)
  assert.equal(canTransitionJob('started', 'succeeded'), false)
  assert.deepEqual([...KL_INGESTION_JOB_STATE_TRANSITIONS.succeeded], [])
  assert.deepEqual([...KL_INGESTION_JOB_STATE_TRANSITIONS.failed], [])

  let job = createIngestionJob(baseInput)
  assert.equal(job.job_state, 'started')
  assert.equal(job.publication_eligible, false)
  assert.equal(job.freeze_completed, false)

  job = markJobProcessing(job)
  assert.equal(job.job_state, 'processing')

  expectIngestionError('JOB_TRANSITION_FORBIDDEN', () =>
    assertJobTransition('failed', 'succeeded'),
  )
  expectIngestionError('JOB_TRANSITION_FORBIDDEN', () =>
    assertJobTransition('started', 'succeeded'),
  )
  console.log('ok — transições válidas / inválidas do Job')

  // ── Ordem obrigatória das etapas (AT-06) ──────────────────────────────────
  assert.equal(KL_PIPELINE_STAGES[0], 'source_reception')
  assert.equal(KL_PIPELINE_STAGES.includes('freeze'), true)
  assert.equal(KL_PIPELINE_STAGES.includes('publication'), true)
  assert.ok(stageIndex(KL_FREEZE_STAGE) < stageIndex(KL_PUBLICATION_STAGE))
  assert.ok(stageIndex('cutover') > stageIndex(KL_FREEZE_STAGE))
  assert.ok(stageIndex('derived_artifacts') > stageIndex(KL_FREEZE_STAGE))
  assert.equal(KL_PIPELINE_STAGES[KL_PIPELINE_STAGES.length - 1], 'job_close')

  job = createIngestionJob({ ...baseInput, ingestion_job_id: 'job-order' })
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(job, 'freeze'),
  )
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(job, 'publication'),
  )
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(job, 'document_resolve'),
  )

  // Avanço sequencial válido até freeze
  for (const stage of KL_PIPELINE_STAGES) {
    if (stageIndex(stage) > stageIndex(KL_FREEZE_STAGE)) break
    const result = advanceStage(job, stage)
    job = result.job
    assert.equal(result.placeholder.realWork, false)
    assert.equal(result.placeholder.status, 'noop')
  }
  assert.equal(job.freeze_completed, true)
  assert.equal(job.version_publication_state, 'ready')
  assert.equal(job.publication_eligible, false)
  console.log('ok — ordem obrigatória das etapas; placeholders sem trabalho real')

  // ── Impossibilidade de publication antes do Freeze ────────────────────────
  const early = createIngestionJob({ ...baseInput, ingestion_job_id: 'job-pub' })
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(early, 'publication'),
  )

  // Job sem freeze_completed nunca é publication_eligible
  let preFreeze = createIngestionJob({
    ...baseInput,
    ingestion_job_id: 'job-pre-freeze',
  })
  for (const stage of KL_PIPELINE_STAGES) {
    if (stage === KL_FREEZE_STAGE) break
    preFreeze = advanceStage(preFreeze, stage).job
  }
  assert.equal(preFreeze.freeze_completed, false)
  assert.equal(preFreeze.publication_eligible, false)
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(preFreeze, 'publication'),
  )
  // Próxima etapa legítima após integrity é freeze — cutover/publication bloqueados
  expectIngestionError('STAGE_SKIP_FORBIDDEN', () =>
    advanceStage(preFreeze, 'cutover'),
  )
  console.log('ok — publication / cutover impossíveis antes do Freeze')

  // ── Pipeline estrutural completo ──────────────────────────────────────────
  const succeeded = runStructuralPipeline({
    ...baseInput,
    ingestion_job_id: 'job-ok',
  })
  assert.equal(succeeded.job_state, 'succeeded')
  assert.equal(succeeded.freeze_completed, true)
  assert.equal(succeeded.publication_eligible, true)
  assert.equal(succeeded.completed_stages.length, KL_PIPELINE_STAGES.length)
  assert.equal(hasFreezeBeforePublication(succeeded), true)
  assert.deepEqual([...succeeded.completed_stages], [...KL_PIPELINE_STAGES])

  expectIngestionError('JOB_TERMINAL', () =>
    advanceStage(succeeded, 'source_reception'),
  )
  expectIngestionError('JOB_TRANSITION_FORBIDDEN', () =>
    markJobProcessing(succeeded),
  )
  console.log('ok — pipeline estrutural completo → succeeded')

  // ── Interrupção por falha ─────────────────────────────────────────────────
  const failedBeforeFreeze = runUntilThenFail(
    { ...baseInput, ingestion_job_id: 'job-fail-extract' },
    'content_extraction',
    'stub extraction failure',
  )
  assert.equal(failedBeforeFreeze.pipeline_interrupted, true)
  assert.equal(failedBeforeFreeze.job.job_state, 'failed')
  assert.equal(failedBeforeFreeze.publication_eligible, false)
  assert.equal(failedBeforeFreeze.publication_occurred, false)
  assert.equal(failedBeforeFreeze.version_ready, false)
  assert.equal(
    failedBeforeFreeze.job.version_publication_state === 'ready',
    false,
  )
  assert.equal(
    failedBeforeFreeze.job.completed_stages.includes('freeze'),
    false,
  )
  assert.equal(
    failedBeforeFreeze.job.completed_stages.includes('publication'),
    false,
  )

  expectIngestionError('JOB_TRANSITION_FORBIDDEN', () =>
    markJobSucceeded(failedBeforeFreeze.job),
  )
  expectIngestionError('JOB_TRANSITION_FORBIDDEN', () =>
    markJobFailed(failedBeforeFreeze.job, 'again'),
  )
  console.log('ok — falha interrompe pipeline; Version não ready; sem publication')

  // Falha após Freeze: Version pode estar ready, publication continua impossível
  const failedAfterFreeze = runUntilThenFail(
    { ...baseInput, ingestion_job_id: 'job-fail-cutover' },
    'cutover',
    'stub cutover failure',
  )
  assert.equal(failedAfterFreeze.job.job_state, 'failed')
  assert.equal(failedAfterFreeze.job.freeze_completed, true)
  assert.equal(failedAfterFreeze.job.publication_eligible, false)
  assert.equal(failedAfterFreeze.publication_occurred, false)
  console.log('ok — falha pós-Freeze não concede publication')

  // ── succeeded exige Freeze + job_close ────────────────────────────────────
  let incomplete = createIngestionJob({
    ...baseInput,
    ingestion_job_id: 'job-incomplete',
  })
  incomplete = markJobProcessing(incomplete)
  expectIngestionError('PUBLICATION_BEFORE_FREEZE', () =>
    markJobSucceeded(incomplete),
  )
  console.log('ok — succeeded sem Freeze é proibido')

  // ── Contratos de repository (mínimos) ─────────────────────────────────────
  assert.equal(KL_PROCESSING_REPOSITORY.phase, 'PR-KL-04')
  assert.equal(KL_PROCESSING_REPOSITORY.operations, 'contracts')
  assert.equal(KL_PROCESSING_REPOSITORY.exposesPublicApi, false)
  assert.equal(KL_PROCESSING_REPOSITORY.exposesAnalytics, false)
  assert.deepEqual(
    [...KL_PROCESSING_REPOSITORY_CONTRACTS.ingestion_job],
    ['save', 'getById', 'update', 'listByVersion'],
  )

  const procRepoSrc = read(
    'knowledge_layer/repositories/kl-processing.repository.ts',
  )
  assert.doesNotMatch(procRepoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  assert.doesNotMatch(
    procRepoSrc,
    /from\s+['"][^'"]*(ocr|embedding|search)[^'"]*['"]/i,
  )

  const orchSrc = read('knowledge_layer/processing/orchestrator.ts')
  assert.doesNotMatch(
    orchSrc,
    /from\s+['"][^'"]*(ocr|embedding|tesseract|openai|pinecone)[^'"]*['"]/i,
  )
  assert.match(orchSrc, /realProcessing:\s*false/)
  console.log('ok — contratos Ingestion Job sem queries / sem OCR / sem Search')

  // ── Barrel público sem expor processing ───────────────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(barrel, /from\s+['"]\.\/processing/)
  assert.doesNotMatch(barrel, /createIngestionJob|advanceStage|KL_PIPELINE/)
  assert.match(barrel, /PR-KL-0[45]|pipeline-skeleton|publication-eligibility/)

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-ingestion"/)

  const processingBarrel = read('knowledge_layer/processing/index.ts')
  assert.match(processingBarrel, /PR-KL-04/)
  assert.match(processingBarrel, /KL_INGESTION_ORCHESTRATOR|advanceStage/)

  console.log('ok — kl-ingestion (PR-KL-04) — AT-06 / Ingestion Job Skeleton')
}

run()
