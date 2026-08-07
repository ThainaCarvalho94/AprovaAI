/**
 * PR-KL-05 — Publication Eligibility Stub.
 * AT-07 No Asset surface (parcial) · AT-08 Publication orthogonality.
 * Executar: npm run test:kl-publication
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KlInvariantError,
  createDocument,
  createVersionDraft,
  freezeVersion,
  setCurrentVersion,
  transitionVersionToProcessing,
  type KlDocumentSnapshot,
  type KlVersionSnapshot,
} from '../core'
import {
  KL_PUBLICATION_ELIGIBILITY,
  KL_PUBLICATION_RECORD_EXTENSION,
  KL_PIPELINE_STAGES,
  advanceStage,
  assertAssetNotPublicationEligible,
  buildPublicationEligibilityContext,
  buildStructuralEligibilityContext,
  createIngestionJob,
  evaluatePublicationEligibility,
  isAssetPublicationEligible,
  isPublicationEligible,
  markPublicationEligibility,
  runStructuralPipeline,
  runUntilThenFail,
} from '../processing'
import {
  KL_PUBLICATION_REPOSITORY,
  KL_PUBLICATION_REPOSITORY_CONTRACTS,
} from '../repositories/kl-publication.repository'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

const baseJobInput = {
  ingestion_job_id: 'job-pub-1',
  version_id: 'v-pub-1',
  document_id: 'd-pub-1',
  source_id: 's-pub-1',
  asset_id: 'a-pub-1',
  version_publication_state: 'draft' as const,
}

function readyPair(): {
  version: KlVersionSnapshot
  document: KlDocumentSnapshot
} {
  let document = createDocument({
    document_id: 'd-pub-1',
    workspace_id: 'ws-1',
    source_id: 's-pub-1',
    title: 'Doc elegibilidade',
    document_type: 'edital',
    scope: 'workspace:ws-1',
  })
  let version = createVersionDraft({
    version_id: 'v-pub-1',
    document_id: document.document_id,
    version_number: 1,
  })
  version = transitionVersionToProcessing(version)
  version = freezeVersion(version)
  document = setCurrentVersion(document, version)
  return { version, document }
}

function runToStage(jobId: string, lastInclusive: string) {
  let job = createIngestionJob({
    ...baseJobInput,
    ingestion_job_id: jobId,
  })
  for (const stage of KL_PIPELINE_STAGES) {
    job = advanceStage(job, stage).job
    if (stage === lastInclusive) break
  }
  return job
}

function run() {
  // ── Identidade PR-KL-05 ───────────────────────────────────────────────────
  assert.equal(KL_PUBLICATION_ELIGIBILITY.phase, 'PR-KL-05')
  assert.equal(KL_PUBLICATION_ELIGIBILITY.publishes, false)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.mutatesVersion, false)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.mutatesCurrentVersion, false)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.createsPublicationRecord, false)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.exposesAsset, false)
  assert.deepEqual(
    [...KL_PUBLICATION_ELIGIBILITY.chain],
    [
      'freeze',
      'cutover',
      'publication-eligibility',
      'publication',
      'consumers',
    ],
  )
  assert.equal(KL_PUBLICATION_RECORD_EXTENSION.implemented, false)
  assert.equal(KL_PUBLICATION_RECORD_EXTENSION.constitutesPublication, false)
  console.log('ok — Publication Eligibility Stub (sem Publication Runtime)')

  // ── Version elegível após todos os requisitos ─────────────────────────────
  const { version, document } = readyPair()
  const readyJob = runToStage('job-eligible', 'derived_artifacts')
  assert.equal(readyJob.freeze_completed, true)
  assert.equal(readyJob.publication_eligible, false)

  const eligibleDecision = evaluatePublicationEligibility(
    buildPublicationEligibilityContext({
      job: readyJob,
      version,
      document,
    }),
  )
  assert.equal(eligibleDecision.publicationEligible, true)
  assert.equal(eligibleDecision.published, false)
  assert.equal(eligibleDecision.publication_record_id, null)
  assert.deepEqual([...eligibleDecision.reasons], [])
  assert.equal(isPublicationEligible(eligibleDecision), true)

  const succeeded = runStructuralPipeline({
    ...baseJobInput,
    ingestion_job_id: 'job-full-ok',
  })
  assert.equal(succeeded.publication_eligible, true)
  assert.equal(succeeded.job_state, 'succeeded')
  const structural = evaluatePublicationEligibility(
    buildStructuralEligibilityContext(succeeded),
  )
  assert.equal(structural.publicationEligible, true)
  console.log('ok — Version elegível após Freeze + pipeline + integridade + current')

  // ── Falha torna Version inelegível ────────────────────────────────────────
  const failed = runUntilThenFail(
    { ...baseJobInput, ingestion_job_id: 'job-fail-pub' },
    'cutover',
    'falha bloqueante',
  )
  assert.equal(failed.job.publication_eligible, false)
  const failedDecision = evaluatePublicationEligibility(
    buildStructuralEligibilityContext(failed.job),
  )
  assert.equal(failedDecision.publicationEligible, false)
  assert.ok(failedDecision.reasons.includes('PENDING_FAILURE'))
  assert.equal(isPublicationEligible(failedDecision), false)
  console.log('ok — falha torna Version inelegível')

  // ── Freeze sozinho não publica / não concede elegibilidade ────────────────
  const afterFreeze = runToStage('job-freeze-only', 'freeze')
  assert.equal(afterFreeze.freeze_completed, true)
  assert.equal(afterFreeze.version_publication_state, 'ready')
  assert.equal(afterFreeze.publication_eligible, false)

  const freezeOnlyDoc = {
    ...document,
    current_version_id: null as string | null,
  }
  const freezeOnly = evaluatePublicationEligibility(
    buildPublicationEligibilityContext({
      job: afterFreeze,
      version,
      document: freezeOnlyDoc,
    }),
  )
  assert.equal(freezeOnly.publicationEligible, false)
  assert.ok(freezeOnly.reasons.includes('VERSION_NOT_FROZEN') === false)
  assert.ok(
    freezeOnly.reasons.includes('CURRENT_VERSION_INCONSISTENT') ||
      freezeOnly.reasons.includes('PIPELINE_NOT_SUCCEEDED'),
  )
  assert.equal(freezeOnly.published, false)
  console.log('ok — Freeze sozinho não publica nem concede elegibilidade (AT-08)')

  // Ready sem Publication permanece inelegível à superfície
  assert.equal(version.publication_state, 'ready')
  assert.equal(afterFreeze.publication_eligible, false)
  console.log('ok — Version ready sem Publication Eligibility permanece inelegível')

  // ── Publication Eligibility não altera Version ─────────────────────────────
  const versionBefore = { ...version }
  const marked = markPublicationEligibility(readyJob, eligibleDecision)
  assert.equal(marked.publication_eligible, true)
  assert.equal(version.publication_state, versionBefore.publication_state)
  assert.equal(version.version_id, versionBefore.version_id)
  assert.equal(version.content_hash, versionBefore.content_hash)
  assert.deepEqual(version.metadata, versionBefore.metadata)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.mutatesVersion, false)
  console.log('ok — Publication Eligibility não altera Version')

  // ── Publication Eligibility não altera Current Version ─────────────────────
  const currentBefore = document.current_version_id
  assert.equal(marked.publication_eligible, true)
  assert.equal(document.current_version_id, currentBefore)
  assert.equal(document.current_version_id, version.version_id)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.mutatesCurrentVersion, false)
  console.log('ok — Publication Eligibility não altera Current Version')

  // ── Não cria Publication Record ───────────────────────────────────────────
  assert.equal(eligibleDecision.publication_record_id, null)
  assert.equal(KL_PUBLICATION_RECORD_EXTENSION.implemented, false)
  assert.equal(KL_PUBLICATION_REPOSITORY.createsPublicationRecord, false)
  assert.deepEqual(
    [...KL_PUBLICATION_REPOSITORY_CONTRACTS.publication_record],
    [],
  )
  const pubSrc = read(
    'knowledge_layer/processing/publication-eligibility.ts',
  )
  assert.doesNotMatch(pubSrc, /createPublicationRecord|insertPublicationRecord/)
  const pubRepoSrc = read(
    'knowledge_layer/repositories/kl-publication.repository.ts',
  )
  assert.match(pubRepoSrc, /optional-deferred|KL-09/)
  assert.doesNotMatch(pubRepoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  console.log('ok — Publication Eligibility não cria Publication Record')

  // ── Não expõe Asset (AT-07 parcial) ───────────────────────────────────────
  assert.equal(isAssetPublicationEligible(), false)
  assert.equal(KL_PUBLICATION_ELIGIBILITY.exposesAsset, false)
  assert.equal(KL_PUBLICATION_REPOSITORY.exposesAsset, false)
  try {
    assertAssetNotPublicationEligible('test-surface')
    assert.fail('esperava ASSET_INTERNAL_ONLY')
  } catch (err) {
    assert.ok(err instanceof KlInvariantError)
    assert.equal(err.code, 'ASSET_INTERNAL_ONLY')
  }
  console.log('ok — Publication Eligibility não expõe Asset (AT-07 parcial)')

  // ── Ortogonalidade Freeze ≠ Cutover ≠ Eligibility ≠ Publication (AT-08) ───
  assert.ok(
    KL_PUBLICATION_ELIGIBILITY.orthogonalTo.includes('freeze') &&
      KL_PUBLICATION_ELIGIBILITY.orthogonalTo.includes('cutover'),
  )
  assert.equal(eligibleDecision.published, false)
  assert.notEqual(
    afterFreeze.publication_eligible,
    afterFreeze.freeze_completed,
  )
  console.log('ok — AT-08 Publication orthogonality')

  // ── Contratos mínimos de repository ───────────────────────────────────────
  assert.equal(KL_PUBLICATION_REPOSITORY.phase, 'PR-KL-05')
  assert.equal(KL_PUBLICATION_REPOSITORY.exposesPublicApi, false)
  assert.equal(KL_PUBLICATION_REPOSITORY.publishes, false)
  assert.deepEqual(
    [...KL_PUBLICATION_REPOSITORY_CONTRACTS.eligibility],
    [
      'evaluatePublicationEligibility',
      'isPublicationEligible',
      'markPublicationEligibility',
    ],
  )
  console.log('ok — contratos Publication Eligibility sem queries / sem API pública')

  // ── Barrel público sem expor eligibility / processing ─────────────────────
  const barrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(barrel, /from\s+['"]\.\/processing/)
  assert.doesNotMatch(
    barrel,
    /evaluatePublicationEligibility|markPublicationEligibility/,
  )
  assert.match(barrel, /PR-KL-05|publication-eligibility/)

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-publication"/)

  const processingBarrel = read('knowledge_layer/processing/index.ts')
  assert.match(processingBarrel, /KL_PUBLICATION_ELIGIBILITY|evaluatePublicationEligibility/)

  console.log('ok — kl-publication (PR-KL-05) — AT-07 / AT-08 / Eligibility Stub')
}

run()
