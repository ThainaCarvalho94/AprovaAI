/**
 * PR-INT-03 — Organizational Knowledge Runtime.
 * AT-INT-02 — Lifecycle organizacional · ownership · resolveCurrent · isolamento.
 *
 * Valida:
 * - lifecycle Subject / Topic / Concept / Relation
 * - ownership correto (Topic → Subject; merge no mesmo eixo)
 * - append-only de Relation (type/confidence → invalidate + recreate)
 * - resolveCurrent / resolve*
 * - isolamento do runtime (sem Search / Foundation write / IA / Recommendation)
 *
 * Executar: npm run test:kl-intelligence-org
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { KL_INTELLIGENCE_REPOSITORY } from '../repositories/kl-intelligence.repository'
import {
  createInMemoryOrganizationalRepository,
  createIntelligenceRuntime,
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
} from '../intelligence'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.ok(
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-03' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-04' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-05' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-06' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-07' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.organizational, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.persistence, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.organizationalRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.intelligenceRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.organizationalWrite, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.organizationalRead, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.derivedLifecycle, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.organizational, true)
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.operations === 'organizational-lifecycle' ||
      KL_INTELLIGENCE_REPOSITORY.operations ===
        'organizational-and-derived-lifecycle',
  )
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesCanonicalCore, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesSearch, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.readsSearch, false)
  assert.ok(KL_INTELLIGENCE_REPOSITORY.contracts.subject.includes('archiveSubject'))
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.contracts.relation.includes('invalidateRelation'),
  )
  console.log('ok — meta Organizational Knowledge Runtime (PR-INT-03)')

  let seq = 0
  const repository = createInMemoryOrganizationalRepository()
  const runtime = createIntelligenceRuntime({
    organizationalRepository: repository,
    createId: () => `id-${++seq}`,
  })
  const org = runtime.organizational
  const workspace = 'ws-1'

  // ── Subject lifecycle: create → update → resolve → archive ────────────────
  const subject = await org.createSubject({
    workspace_id: workspace,
    name: 'Direito Administrativo',
    scope: 'catálogo',
  })
  assert.equal(subject.status, 'active')
  assert.equal(subject.name, 'Direito Administrativo')
  assert.equal(subject.workspace_id, workspace)

  const subjectUpdated = await org.updateSubject({
    subject_id: subject.subject_id,
    name: 'Direito Administrativo II',
  })
  assert.equal(subjectUpdated.name, 'Direito Administrativo II')
  assert.equal(subjectUpdated.status, 'active')

  assert.deepEqual(await org.resolveSubject(subject.subject_id), {
    subject_id: subject.subject_id,
    workspace_id: workspace,
    name: 'Direito Administrativo II',
    status: 'active',
    scope: 'catálogo',
  })
  assert.deepEqual(
    await org.resolveCurrent({ kind: 'subject', id: subject.subject_id }),
    {
      kind: 'subject',
      view: {
        subject_id: subject.subject_id,
        workspace_id: workspace,
        name: 'Direito Administrativo II',
        status: 'active',
        scope: 'catálogo',
      },
    },
  )
  console.log('ok — Subject create/update/resolveCurrent')

  // ── Topic lifecycle + ownership (Subject pai) ─────────────────────────────
  const topic = await org.createTopic({
    subject_id: subject.subject_id,
    name: 'Licitações',
  })
  assert.equal(topic.status, 'active')
  assert.equal(topic.subject_id, subject.subject_id)

  await assert.rejects(
    () =>
      org.createTopic({
        subject_id: 'missing-subject',
        name: 'X',
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'NOT_FOUND',
    'Topic exige Subject existente',
  )

  const topicB = await org.createTopic({
    subject_id: subject.subject_id,
    name: 'Contratos',
  })
  const merged = await org.obsoleteTopic({
    topic_id: topic.topic_id,
    into_topic_id: topicB.topic_id,
  })
  assert.equal(merged.status, 'merged')
  assert.equal(await org.resolveTopic(topic.topic_id), null)
  assert.ok(await org.resolveTopic(topicB.topic_id))

  const archivedTopic = await org.archiveTopic(topicB.topic_id)
  assert.equal(archivedTopic.status, 'archived')
  assert.equal(await org.resolveTopic(topicB.topic_id), null)
  console.log('ok — Topic ownership + obsolete(merge) + archive')

  // ── Concept lifecycle ─────────────────────────────────────────────────────
  const concept = await org.createConcept({
    workspace_id: workspace,
    name: 'Princípio da legalidade',
  })
  const conceptKeep = await org.createConcept({
    workspace_id: workspace,
    name: 'Autotutela',
  })
  const conceptMerged = await org.obsoleteConcept({
    concept_id: concept.concept_id,
    into_concept_id: conceptKeep.concept_id,
  })
  assert.equal(conceptMerged.status, 'merged')
  assert.equal(await org.resolveConcept(concept.concept_id), null)
  assert.ok(await org.resolveCurrent({ kind: 'concept', id: conceptKeep.concept_id }))

  await assert.rejects(
    () =>
      org.createConcept({
        workspace_id: workspace,
        name: 'X',
        metadata: { mastery: 0.9 },
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'MASTERY_FORBIDDEN',
    'Concept não carrega mastery',
  )
  console.log('ok — Concept obsolete/merge + mastery forbidden')

  // ── Relation: create, soft update, append-only structural, obsolete ───────
  const relation = await org.createRelation({
    workspace_id: workspace,
    relation_type: 'trata_de',
    source_entity_type: 'topic',
    source_entity_id: topicB.topic_id,
    target_entity_type: 'concept',
    target_entity_id: conceptKeep.concept_id,
    confidence: 0.8,
  })
  assert.equal(relation.status, 'active')
  assert.equal(relation.relation_type, 'trata_de')

  const soft = await org.updateRelation({
    relation_id: relation.relation_id,
    scope: 'curadoria',
  })
  assert.equal(soft.relation_id, relation.relation_id)
  assert.equal(soft.scope, 'curadoria')
  assert.equal(soft.status, 'active')

  const replaced = await org.updateRelation({
    relation_id: relation.relation_id,
    relation_type: 'pré-requisito',
    confidence: 0.95,
  })
  assert.notEqual(replaced.relation_id, relation.relation_id)
  assert.equal(replaced.relation_type, 'pré-requisito')
  assert.equal(replaced.confidence, 0.95)
  assert.equal(replaced.status, 'active')

  const previous = repository.findRelationById(relation.relation_id)
  assert.equal(previous?.status, 'invalidated')
  assert.equal(await org.resolveRelation(relation.relation_id), null)
  assert.ok(await org.resolveRelation(replaced.relation_id))

  const history = repository.listRelationsByWorkspace(workspace)
  assert.ok(history.length >= 2, 'histórico append-only de Relations')
  assert.ok(history.some((r) => r.status === 'invalidated'))
  assert.ok(history.some((r) => r.status === 'active'))

  const obsoleted = await org.obsoleteRelation(replaced.relation_id)
  assert.equal(obsoleted.status, 'invalidated')
  assert.equal(await org.resolveRelation(replaced.relation_id), null)
  console.log('ok — Relation soft update + invalidate/recreate append-only + obsolete')

  // ── Relation nunca aponta a Asset ─────────────────────────────────────────
  await assert.rejects(
    () =>
      org.createRelation({
        workspace_id: workspace,
        relation_type: 'path',
        source_entity_type: 'asset' as never,
        source_entity_id: 'a1',
        target_entity_type: 'concept',
        target_entity_id: conceptKeep.concept_id,
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError &&
      err.code === 'ASSET_ENDPOINT_FORBIDDEN',
  )
  console.log('ok — Relation sem Asset (INT / Entity Catalog)')

  // ── Subject obsolete ≡ archive; resolveCurrent null após archive ──────────
  const archivedSubject = await org.obsoleteSubject(subject.subject_id)
  assert.equal(archivedSubject.status, 'archived')
  assert.equal(await org.resolveSubject(subject.subject_id), null)
  assert.equal(
    await org.resolveCurrent({ kind: 'subject', id: subject.subject_id }),
    null,
  )
  console.log('ok — Subject obsolete/archive + resolveCurrent null')

  // ── Interpretation + Signals + Recommendation wired; bundle exige signal_bundle ─
  const need = { intent: 'x', scope: { workspace_id: workspace, scope: null } }
  const interpreted = await runtime.intelligence.interpret(need)
  assert.equal(interpreted.empty, true)
  assert.equal(Array.isArray(interpreted.concepts), true)
  assert.equal('signals' in interpreted, false)
  const signalBundle = runtime.signals.buildSignalBundle(interpreted)
  assert.equal(signalBundle.empty, true)
  assert.equal(signalBundle.metadata.recommendation, false)
  await assert.rejects(
    () => runtime.recommendation.recommend(need as never),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
  )
  const emptyRec = await runtime.recommendation.recommend({
    ...need,
    signal_bundle: signalBundle,
  })
  assert.equal(emptyRec.empty, true)
  console.log(
    'ok — Interpretation + Signals + Recommendation wired (signal_bundle only)',
  )

  // ── Isolamento estático do runtime ────────────────────────────────────────
  const orgServiceSrc = stripComments(
    read(
      'knowledge_layer/intelligence/services/organizational-knowledge.service.ts',
    ),
  )
  assert.doesNotMatch(
    orgServiceSrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
    'OrganizationalKnowledgeService não importa core/processing/repositories/search',
  )
  assert.doesNotMatch(
    orgServiceSrc,
    /\b(rankBy|cosine|bm25|openai|llm|embed\()\b/i,
    'OrganizationalKnowledgeService sem algoritmo/IA',
  )
  assert.doesNotMatch(
    orgServiceSrc,
    /\.interpret\s*\(|\.recommend\s*\(/,
    'OrganizationalKnowledgeService não chama interpret/recommend',
  )
  assert.match(
    orgServiceSrc,
    /masteryForbidden|FORBIDDEN_MASTERY/,
    'OrganizationalKnowledgeService rejeita mastery (invariante)',
  )
  assert.doesNotMatch(
    orgServiceSrc,
    /\bmastery\s*[:=]\s*|computeMastery|calculateMastery\b/i,
    'OrganizationalKnowledgeService não calcula mastery',
  )

  const intFiles = [
    'knowledge_layer/intelligence/services/organizational-knowledge.service.ts',
    'knowledge_layer/intelligence/internal/organizational-repository.port.ts',
    'knowledge_layer/intelligence/factories/create-intelligence-runtime.ts',
  ]
  for (const file of intFiles) {
    const src = stripComments(read(file))
    assert.doesNotMatch(src, /kl_core|kl_search|createClient|\.from\(/i)
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
  }

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|organizational/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime|organizational/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(OrganizationalKnowledgeServicePort|createOrganizationalKnowledgeService)\b/,
  )

  // Foundation / Search migrations intocadas por esta PR
  const migrations = readdirSync(join(root, 'supabase/migrations'))
  assert.ok(
    migrations.some((n) => /knowledge_layer_intelligence_persistence/i.test(n)),
  )
  assert.ok(
    !migrations.some((n) => /pr.?int.?03|org.?lifecycle/i.test(n)),
    'PR-INT-03 não adiciona migration DDL',
  )
  console.log('ok — isolamento runtime; Foundation/Search/API pública intactas')

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-org"/)
  console.log(
    'ok — kl-intelligence-org-lifecycle (PR-INT-03) — AT-INT-02 / Organizational Knowledge Runtime',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
