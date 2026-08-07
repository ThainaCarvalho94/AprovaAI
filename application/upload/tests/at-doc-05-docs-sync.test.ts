/**
 * PR-DOC-06 — Final Cleanup & Runtime Completion.
 * AT-DOC-05 — Document Ingestion Docs Sync.
 *
 * Confirma o encerramento oficial do Document Ingestion Runtime sem alterar comportamento:
 * - UPLOAD_SERVICE_META.status = document-ingestion-runtime-complete
 * - Foundation / Search / Intelligence / CI / Acquisition / PUB / Flow preservados
 * - AC-DOC-* rastreáveis / fechados
 * - Checklist PR-DOC-01…06
 * - docs Sprint DOC + README + Epic Plan sincronizados
 * - Upload Service NÃO vaza no barrel KS
 *
 * Executar: npm run test:doc-docs
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  UPLOAD_CONTRACTS,
  UPLOAD_FACTORIES,
  UPLOAD_INTERNAL,
  UPLOAD_SERVICE,
  UPLOAD_SERVICE_META,
  UPLOAD_SERVICES,
  UPLOAD_TYPES,
  createSupabaseStorageAdapter,
  createUploadService,
} from '../index'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-DOC-06 / document-ingestion-runtime-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(UPLOAD_SERVICE_META.phase, 'PR-DOC-06')
  assert.equal(
    UPLOAD_SERVICE_META.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE.pr, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE.status, 'document-ingestion-runtime-complete')
  assert.equal(UPLOAD_SERVICE.sprint, 3)
  assert.equal(UPLOAD_SERVICE_META.wired, true)
  assert.equal(UPLOAD_SERVICE_META.storage, true)
  assert.equal(UPLOAD_SERVICE_META.upload, true)
  assert.equal(UPLOAD_SERVICE_META.fileReference, true)
  assert.equal(UPLOAD_SERVICE_META.knowledgeServices, true)
  assert.equal(UPLOAD_SERVICE_META.handoff, true)
  assert.equal(UPLOAD_SERVICE_META.correlation, true)
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)
  assert.equal(UPLOAD_SERVICE_META.ocr, false)
  assert.equal(UPLOAD_SERVICE_META.ui, false)

  assert.equal(
    UPLOAD_SERVICE_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.search, 'search-runtime-complete')
  assert.equal(
    UPLOAD_SERVICE_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.acquisition,
    'acquisition-runtime-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.productPublication,
    'product-publication-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.productFlow, 'product-flow-complete')

  assert.equal(UPLOAD_SERVICES.phase, 'PR-DOC-06')
  assert.equal(
    UPLOAD_SERVICES.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_FACTORIES.phase, 'PR-DOC-06')
  assert.equal(
    UPLOAD_FACTORIES.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_TYPES.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_INTERNAL.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_CONTRACTS.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_FACTORIES.composesOnly, true)

  console.log(
    'ok — AT-DOC-05: identidade PR-DOC-06 / document-ingestion-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (Upload NÃO no barrel KS)
  // ═══════════════════════════════════════════════════════════════════════════
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"][^'"]*application\/upload/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createUploadService|UPLOAD_SERVICE|UPLOAD_SERVICE_META)\b/,
  )

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.productPublicationRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.ok(kl.productPublication)
  assert.ok(kl.acquisition)
  assert.equal(
    'upload' in kl,
    false,
    'kl.upload não deve existir na porta pública',
  )

  const composition = createUploadService({
    storageAdapter: createSupabaseStorageAdapter(),
    knowledgeServices: kl,
  })
  assert.equal(
    composition.upload.getStatus().status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(composition.upload.getStatus().phase, 'PR-DOC-06')
  assert.equal(typeof composition.upload.handoffToKnowledge, 'function')
  console.log(
    'ok — AT-DOC-05: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint DOC sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md',
    'implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md',
    'implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md',
    'implementation/document_ingestion/AV_DOC_02_PREPARATION.md',
    'implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md',
    'implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md',
    'knowledge_layer/README.md',
    'application/upload/runtime-meta.ts',
    'implementation/document_ingestion/DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr06 = read(
    'implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md',
  )
  assert.match(pr06, /Status.*Implementado|Concluído/i)
  assert.match(pr06, /document-ingestion-runtime-complete/)
  assert.match(pr06, /AT-DOC-05/)
  assert.match(pr06, /AV-DOC-02/)
  assert.match(pr06, /AC-DOC-01/)

  const acceptance = read(
    'implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-DOC-06/)
  assert.match(acceptance, /document-ingestion-runtime-complete/)
  assert.match(acceptance, /AT-DOC-05/)
  assert.match(acceptance, /AC-DOC-01/)
  assert.match(acceptance, /AC-DOC-08/)
  assert.match(acceptance, /\*\*AC-DOC-01\*\*.*✅|AC-DOC-01.*✅/)
  assert.match(acceptance, /\*\*AC-DOC-08\*\*.*✅|AC-DOC-08.*✅/)
  assert.match(acceptance, /PR-DOC-06.*✅|✅.*PR-DOC-06/)
  for (let i = 1; i <= 8; i += 1) {
    const id = `AC-DOC-0${i}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
    assert.match(
      acceptance,
      new RegExp(`${id}.*✅|\\*\\*${id}\\*\\*.*✅`),
      `${id} não fechado`,
    )
  }
  for (let i = 1; i <= 6; i += 1) {
    const id = `PR-DOC-0${i}`
    assert.match(
      acceptance,
      new RegExp(`${id}.*✅|✅.*${id}`),
      `checklist ausente/aberto: ${id}`,
    )
  }

  const matrix = read(
    'implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-DOC-06/)
  assert.match(matrix, /document-ingestion-runtime-complete/)
  assert.match(matrix, /AT-DOC-05/)
  assert.match(matrix, /AV-DOC-01/)
  assert.match(matrix, /AV-DOC-02/)

  const avPrep = read(
    'implementation/document_ingestion/AV_DOC_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-DOC-06/)
  assert.match(avPrep, /document-ingestion-runtime-complete/)
  assert.match(avPrep, /AT-DOC-05/)
  assert.match(avPrep, /AV-DOC-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução|apta/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-DOC-06/)
  assert.match(readme, /document-ingestion-runtime-complete/)
  assert.match(readme, /AT-DOC-05/)

  const epic = read(
    'implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-DOC-06/)
  assert.match(epic, /document-ingestion-runtime-complete/)
  assert.match(epic, /SPRINT_DOC_ACCEPTANCE/)
  assert.match(epic, /AT-DOC-05/)
  assert.match(
    epic,
    /Implementad[oa].*document-ingestion-runtime-complete|✅.*PR-DOC-06|✅ `document-ingestion-runtime-complete`/,
  )

  const runtimeMetaSrc = read('application/upload/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /document-ingestion-runtime-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.match(runtimeMetaSrc, /consumer-integration-complete/)
  assert.match(runtimeMetaSrc, /acquisition-runtime-complete/)
  assert.match(runtimeMetaSrc, /product-publication-runtime-complete/)
  assert.match(runtimeMetaSrc, /product-flow-complete/)
  assert.doesNotMatch(runtimeMetaSrc, /status:\s*'knowledge-handoff-runtime'/)
  assert.doesNotMatch(runtimeMetaSrc, /phase:\s*'PR-DOC-05'/)

  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/services/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/search/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /acquisition-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-publication-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/product_flow/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/product_flow/runtime-meta.ts'),
    /document-ingestion-runtime-complete/,
  )

  const doc01 = read(
    'implementation/document_ingestion/DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md',
  )
  assert.match(doc01, /PR-DOC-06/)
  console.log('ok — AT-DOC-05: docs Sprint DOC sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-DOC-05 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const docSuite = read('application/upload/tests/doc-suite.ts')
  const allSuite = read('application/upload/tests/test-all-suite.ts')
  assert.match(packageJson, /"test:doc-docs"/)
  assert.match(packageJson, /"test:doc-architecture"/)
  assert.match(packageJson, /"test:doc"/)
  assert.match(packageJson, /"test:all"/)
  assert.match(docSuite, /AT-DOC-05/)
  assert.match(docSuite, /at-doc-05-docs-sync\.test\.ts/)
  assert.match(allSuite, /doc-suite\.ts/)
  console.log('ok — AT-DOC-05: registry e suite registrados')

  console.log(
    'ok — at-doc-05-docs-sync (PR-DOC-06) — AT-DOC-05 Document Ingestion Docs Sync',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
