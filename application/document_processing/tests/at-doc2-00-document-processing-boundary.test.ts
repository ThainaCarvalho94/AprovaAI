/**
 * PR-DOC2-02 — Document Processing Boundary & Resolver (AT-DOC2-00).
 *
 * Valida: boundary fora do KL · parser registry · adapters registrados ·
 * resolver · metadata · dependency direction · ausência de parsing.
 *
 * Executar: npm run test:doc2-boundary
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  DOCUMENT_FORMATS,
  DOCUMENT_PROCESSING,
  DOCUMENT_PROCESSING_CONTRACTS,
  DOCUMENT_PROCESSING_FACTORIES,
  DOCUMENT_PROCESSING_INTERNAL,
  DOCUMENT_PROCESSING_META,
  DOCUMENT_PROCESSING_SERVICES,
  DOCUMENT_PROCESSING_TYPES,
  DocumentProcessingError,
  PARSER_ADAPTER_NAMES,
  createAllParserAdapters,
  createDocumentProcessing,
  createParserRegistryService,
  isCanonicalFileRef,
} from '../index'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function listTsFiles(dirRel: string): string[] {
  const abs = join(root, dirRel)
  if (!existsSync(abs)) return []
  const out: string[] = []

  function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      if (
        name === 'node_modules' ||
        name === '.next' ||
        name === 'dist' ||
        name === 'coverage' ||
        name === 'tests'
      ) {
        continue
      }
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (/\.(ts|tsx)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const DOC2_DIRS = [
  'application/document_processing/ports',
  'application/document_processing/services',
  'application/document_processing/factories',
  'application/document_processing/internal',
  'application/document_processing/types',
] as const

const FORBIDDEN_DOC2_IMPORT =
  /from\s+['"](?:@\/)?knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|product_flow|services|ports|factories|internal|integration)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine|application\/upload)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|createProductFlow|createUploadService|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_FLOW)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const STORAGE_REAL =
  /\b(supabase\.storage|createBucket|storage\.from\(|getPublicUrl|createSignedUrl)\b/i

const PARSER_LIBS =
  /from\s+['"](?:[^'"]*node_modules\/)?(?:pdf-parse|pdfjs-dist|pdfjs|mammoth|tesseract\.js|tesseract|cheerio|marked|turndown)(?:\/[^'"]*)?['"]|\b(pdf-parse|pdfjs-dist|mammoth|tesseract|FormData|createReadStream|fs\.readFile)\b/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const FILE_REF =
  'storage://user-uploads/owner1/2026/08/upl_boundary_01'

async function run() {
  // -- Estrutura -------------------------------------------------------------
  assert.equal(
    existsSync(join(root, 'application/document_processing/index.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'application/document_processing/runtime-meta.ts')),
    true,
  )
  for (const dir of DOC2_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Document Processing ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — boundary application/document_processing/** presente')

  // -- Fora do Knowledge Layer ----------------------------------------------
  assert.equal(
    existsSync(join(root, 'knowledge_layer/document_processing')),
    false,
    'não deve existir knowledge_layer/document_processing',
  )
  const klIndex = read('knowledge_layer/index.ts')
  assert.equal(
    /application\/document_processing|createDocumentProcessing|DOCUMENT_PROCESSING/.test(
      klIndex,
    ),
    false,
    'barrel @/knowledge_layer não deve exportar Document Processing',
  )
  console.log('ok — Document Processing fora do Knowledge Layer')

  // -- Metadata --------------------------------------------------------------
  assert.equal(
    DOCUMENT_PROCESSING_META.status,
    'document-processing-boundary',
  )
  assert.equal(DOCUMENT_PROCESSING_META.phase, 'PR-DOC2-02')
  assert.equal(
    DOCUMENT_PROCESSING_META.module,
    'application/document_processing',
  )
  assert.equal(DOCUMENT_PROCESSING_META.layer, 'application')
  assert.equal(DOCUMENT_PROCESSING_META.resolver, true)
  assert.equal(DOCUMENT_PROCESSING_META.registry, true)
  assert.equal(DOCUMENT_PROCESSING_META.parsers, false)
  assert.equal(DOCUMENT_PROCESSING_META.processing, false)
  assert.equal(DOCUMENT_PROCESSING_META.foundation, false)
  assert.equal(DOCUMENT_PROCESSING_META.knowledgeServices, true)
  assert.equal(DOCUMENT_PROCESSING_META.wired, false)
  assert.equal(DOCUMENT_PROCESSING_META.ocr, false)
  assert.equal(DOCUMENT_PROCESSING_META.embeddings, false)
  assert.equal(DOCUMENT_PROCESSING_META.llm, false)
  assert.equal(DOCUMENT_PROCESSING_META.ui, false)
  assert.equal(
    DOCUMENT_PROCESSING_META.foundationRuntime,
    'foundation-runtime-complete',
  )
  assert.equal(DOCUMENT_PROCESSING_META.search, 'search-runtime-complete')
  assert.equal(
    DOCUMENT_PROCESSING_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    DOCUMENT_PROCESSING_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    DOCUMENT_PROCESSING_META.acquisition,
    'acquisition-runtime-complete',
  )
  assert.equal(
    DOCUMENT_PROCESSING_META.productPublication,
    'product-publication-runtime-complete',
  )
  assert.equal(DOCUMENT_PROCESSING_META.productFlow, 'product-flow-complete')
  assert.equal(
    DOCUMENT_PROCESSING_META.documentIngestion,
    'document-ingestion-runtime-complete',
  )
  assert.equal(DOCUMENT_PROCESSING.status, 'document-processing-boundary')
  assert.equal(DOCUMENT_PROCESSING.pr, 'PR-DOC2-02')
  assert.equal(DOCUMENT_PROCESSING.sprint, 2)
  assert.equal(DOCUMENT_PROCESSING_SERVICES.resolver, true)
  assert.equal(DOCUMENT_PROCESSING_SERVICES.registry, true)
  assert.equal(DOCUMENT_PROCESSING_SERVICES.parsers, false)
  assert.equal(DOCUMENT_PROCESSING_SERVICES.wired, false)
  assert.equal(DOCUMENT_PROCESSING_FACTORIES.composesOnly, true)
  assert.equal(DOCUMENT_PROCESSING_FACTORIES.wired, false)
  assert.equal(DOCUMENT_PROCESSING_FACTORIES.noKlInternals, true)
  assert.equal(DOCUMENT_PROCESSING_CONTRACTS.publicPortsOnly, true)
  assert.equal(DOCUMENT_PROCESSING_CONTRACTS.exposesBytes, false)
  assert.equal(DOCUMENT_PROCESSING_CONTRACTS.entryFileRefOnly, true)
  assert.equal(DOCUMENT_PROCESSING_TYPES.contractsOnly, true)
  assert.equal(DOCUMENT_PROCESSING_TYPES.exposesAggregates, false)
  assert.equal(DOCUMENT_PROCESSING_INTERNAL.pdfParserAdapter, true)
  assert.equal(DOCUMENT_PROCESSING_INTERNAL.parsersWired, false)
  assert.equal(DOCUMENT_PROCESSING_INTERNAL.ocr, false)
  console.log('ok — metadata document-processing-boundary (PR-DOC2-02)')

  // -- Factory + resolver + registry ----------------------------------------
  const knowledgeServices = createKnowledgeServices()
  const adapters = createAllParserAdapters()
  const parserRegistry = createParserRegistryService(adapters)
  const composition = createDocumentProcessing({
    knowledgeServices,
    parserRegistry,
  })

  assert.equal(typeof composition.processing.getMetadata, 'function')
  assert.equal(typeof composition.processing.getStatus, 'function')
  assert.equal(typeof composition.processing.resolve, 'function')
  assert.equal(typeof composition.processing.process, 'function')
  assert.equal(typeof composition.resolver.resolve, 'function')
  assert.equal(typeof composition.registry.register, 'function')
  assert.equal(typeof composition.registry.resolve, 'function')
  assert.equal(typeof composition.knowledgeDocument.handoff, 'function')

  const meta = composition.processing.getMetadata()
  assert.equal(meta.status, 'document-processing-boundary')
  assert.equal(meta.resolver, true)
  assert.equal(meta.registry, true)
  assert.equal(meta.parsers, false)
  assert.equal(meta.processing, false)
  assert.equal(meta.foundation, false)

  const status = composition.processing.getStatus()
  assert.equal(status.wired, false)
  assert.equal(status.parsers, false)
  assert.equal(status.registered_adapters.length, 6)
  assert.deepEqual(
    [...status.registered_adapters].sort(),
    [...PARSER_ADAPTER_NAMES].sort(),
  )

  // Registry: todos os formatos da sprint
  assert.equal(composition.registry.list().length, 6)
  for (const format of DOCUMENT_FORMATS) {
    assert.equal(
      composition.registry.has(format),
      true,
      `adapter ausente para ${format}`,
    )
    const adapter = composition.registry.resolve(format)
    assert.ok(adapter, `resolve(${format})`)
    assert.equal(adapter.supports(format), true)
    assert.equal(adapter.metadata().format, format)
  }
  console.log('ok — parser registry · 6 adapters registrados')

  // Resolver: file_ref → DocumentReference
  assert.equal(isCanonicalFileRef(FILE_REF), true)
  assert.equal(composition.resolver.isResolvable(FILE_REF), true)
  const reference = await composition.processing.resolve({
    file_ref: FILE_REF,
    format_hint: 'pdf',
    checksum: null,
    size_bytes: 1024,
  })
  assert.equal(reference.file_ref, FILE_REF)
  assert.equal(reference.format_hint, 'pdf')
  assert.equal(reference.size_bytes, 1024)
  assert.ok(reference.resolve_key.startsWith('resolve://'))
  assert.equal(reference.resolve_key.includes('http'), false)

  await assert.rejects(
    () =>
      composition.processing.resolve({
        file_ref: 'https://evil.example/file.pdf',
        format_hint: 'pdf',
        checksum: null,
        size_bytes: null,
      }),
    (err: unknown) =>
      err instanceof DocumentProcessingError && err.code === 'INVALID_INPUT',
  )
  console.log('ok — resolver (file_ref → DocumentReference)')

  // Process → adapter.parse NOT_WIRED
  await assert.rejects(
    () =>
      composition.processing.process({
        file_ref: FILE_REF,
        format_hint: 'pdf',
        checksum: null,
        size_bytes: 1024,
      }),
    (err: unknown) =>
      err instanceof DocumentProcessingError && err.code === 'NOT_WIRED',
  )

  await assert.rejects(
    () =>
      composition.knowledgeDocument.handoff({
        structured: {
          document_key: 'k',
          file_ref: FILE_REF,
          format: 'pdf',
          title: null,
          language_hint: null,
          sections: [],
          structure: {
            outline: [],
            section_count: 0,
            block_count: 0,
            chunk_candidate_count: 0,
            normalization: {
              encoding: 'utf-8',
              whitespace: 'normalized',
              heading_strategy: 'none',
            },
          },
          metadata: {
            adapter: 'PdfParserAdapter',
            format: 'pdf',
            page_count: null,
            slide_count: null,
            char_count: 0,
            warnings: [],
            parsed_at: new Date(0).toISOString(),
          },
        },
        correlation_ref: null,
      }),
    (err: unknown) =>
      err instanceof DocumentProcessingError && err.code === 'NOT_WIRED',
  )
  console.log('ok — parsing / processing / foundation handoff NOT_WIRED')

  // -- Dependency direction / imports proibidos ------------------------------
  const files = listTsFiles('application/document_processing')
  assert.ok(files.length > 0, 'arquivos TS do Document Processing ausentes')

  for (const file of files) {
    const src = stripComments(read(file))
    assert.equal(
      FORBIDDEN_DOC2_IMPORT.test(src),
      false,
      `import proibido em ${file}`,
    )
    assert.equal(
      FORBIDDEN_RUNTIME_SYMBOLS.test(src),
      false,
      `símbolo de runtime proibido em ${file}`,
    )
    assert.equal(SQL_OR_DB.test(src), false, `SQL/DB em ${file}`)
    assert.equal(STORAGE_REAL.test(src), false, `cliente Storage em ${file}`)
    assert.equal(PARSER_LIBS.test(src), false, `lib de parsing em ${file}`)
    assert.equal(
      AGGREGATE_OR_REPO.test(src),
      false,
      `aggregate/repo KL em ${file}`,
    )
  }

  const factorySrc = stripComments(
    read(
      'application/document_processing/factories/create-document-processing.ts',
    ),
  )
  assert.ok(
    /from\s+['"]@\/knowledge_layer['"]/.test(factorySrc),
    'factory deve depender de @/knowledge_layer (porta pública)',
  )
  assert.equal(
    /export\s+\*\s+from/.test(read('application/document_processing/index.ts')),
    false,
    'barrel não deve usar export *',
  )
  console.log('ok — dependency direction · portas públicas apenas')

  // -- package.json sem libs de parsing --------------------------------------
  const pkg = JSON.parse(read('package.json')) as {
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }
  const allDeps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  }
  const forbiddenPkg =
    /^(pdf-parse|pdfjs|pdfjs-dist|mammoth|docx|pptxgenjs|tesseract|tesseract\.js|cheerio|marked)$/i
  for (const name of Object.keys(allDeps)) {
    assert.equal(
      forbiddenPkg.test(name),
      false,
      `pacote de parsing proibido em package.json: ${name}`,
    )
  }
  console.log('ok — ausência de bibliotecas PDF/DOCX/OCR')

  // -- Docs ------------------------------------------------------------------
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_processing/PR_DOC2_02_BOUNDARY_AND_RESOLVER.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_processing/DOCUMENT_PROCESSING_EPIC_PLAN.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_processing/SPRINT_DOC2_ACCEPTANCE.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_processing/SPRINT_DOC2_CONFORMITY_MATRIX.md',
      ),
    ),
    true,
  )

  const epic = read(
    'implementation/document_processing/DOCUMENT_PROCESSING_EPIC_PLAN.md',
  )
  assert.ok(
    /PR-DOC2-02/.test(epic) && /document-processing-boundary/.test(epic),
    'Epic Plan deve refletir PR-DOC2-02 / document-processing-boundary',
  )
  console.log('ok — docs PR-DOC2-02 / Acceptance / Conformity presentes')

  // -- Preservação: capability não vive no KL --------------------------------
  const frozenMetas = [
    'knowledge_layer/runtime-meta.ts',
    'knowledge_layer/search/runtime-meta.ts',
    'knowledge_layer/intelligence/runtime-meta.ts',
    'knowledge_layer/acquisition/runtime-meta.ts',
    'knowledge_layer/product_publication/runtime-meta.ts',
    'knowledge_layer/product_flow/runtime-meta.ts',
    'application/upload/runtime-meta.ts',
  ]
  for (const rel of frozenMetas) {
    if (!existsSync(join(root, rel))) continue
    const src = read(rel)
    assert.equal(
      /document-processing-boundary|application\/document_processing|createDocumentProcessing/.test(
        src,
      ),
      false,
      `runtime/módulo congelado não deve referenciar Document Processing: ${rel}`,
    )
  }
  console.log(
    'ok — runtimes congelados + Document Ingestion sem acoplamento DOC-02',
  )

  console.log(
    'ok — at-doc2-00-document-processing-boundary (AT-DOC2-00) — PR-DOC2-02',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
