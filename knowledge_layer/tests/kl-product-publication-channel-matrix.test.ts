/**
 * PR-PUB-13 — Format & OCR Channel Matrix (AT-PUB-09).
 *
 * Valida:
 * - matriz consistente (resolveChannel → capabilities → formats → buildChannelMatrix)
 * - formatos registrados (pdf…audio)
 * - capabilities corretas (false quando não suportadas)
 * - OCR apenas declarativo (ocr_declarative_only; meta.ocr false)
 * - ausência de parser / processamento / upload / Search / Intelligence
 * - Knowledge Services thin (kl.productPublication.channelMatrix)
 *
 * Executar: npm run test:kl-product-publication-channel-matrix
 * Suite: npm run test:kl-product-publication · npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  CHANNEL_IDS,
  FORMAT_CAPABILITIES,
  KNOWLEDGE_LAYER_RUNTIME,
  SUPPORTED_FORMATS,
  type ChannelId,
  type SupportedFormat,
} from '@/knowledge_layer'

import {
  CHANNEL_MATRIX_META,
  FORMAT_CHANNEL_STATUS,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_FACTORIES,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  createProductPublicationRuntime,
  KlProductPublicationError,
} from '../product_publication'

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
        name === 'coverage'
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

const EXPECTED_CHANNELS: readonly ChannelId[] = [
  'manual',
  'drag_drop',
  'batch',
  'connector',
  'url',
  'youtube',
]

const EXPECTED_FORMATS: readonly SupportedFormat[] = [
  'pdf',
  'docx',
  'pptx',
  'xlsx',
  'txt',
  'md',
  'html',
  'image',
  'video',
  'audio',
]

const PARSER_OR_OCR_ENGINE =
  /\b(tesseract|pdfjs|pdf-parse|mammoth|sharp\(|ffmpeg|createParser|parsePdf|runOcr|ocrEngine)\b/i

const UPLOAD_OR_PROCESS =
  /\b(multer|formidable|createReadStream|fs\.readFile|uploadFile|processDocument|createAcquisitionRuntime)\b/i

const SEARCH_OR_INT =
  /\b(createSearchRuntime|createIntelligenceRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|\.search\s*\(|\.interpret\s*\()\b/

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.channelMatrix, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.connectorFramework, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.status, FORMAT_CHANNEL_STATUS)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.declaresChannelMatrixOnly, true)
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.channelMatrix, true)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesParser, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesOcr, false)
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.exposesUpload, false)
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.channelMatrixStore, true)
  assert.equal(
    KL_PRODUCT_PUBLICATION_INTERNAL.structuralChannelCapabilityProvider,
    true,
  )
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.parser, false)
  assert.deepEqual([...CHANNEL_IDS], [...EXPECTED_CHANNELS])
  assert.deepEqual([...SUPPORTED_FORMATS], [...EXPECTED_FORMATS])
  assert.deepEqual(
    [...FORMAT_CAPABILITIES],
    [
      'upload',
      'ocr',
      'metadata',
      'preview',
      'versioning',
      'connector',
      'processing',
    ],
  )
  assert.equal(CHANNEL_MATRIX_META.ocr, false)
  assert.equal(CHANNEL_MATRIX_META.upload, false)
  assert.equal(CHANNEL_MATRIX_META.processing, false)
  assert.equal(CHANNEL_MATRIX_META.parser, false)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension, 'PR-PUB-13')
  console.log('ok — meta product-publication-runtime-complete (PR-PUB-13)')

  // ── Artefatos estruturais ─────────────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/product_publication/ports/channel-matrix.port.ts',
    'knowledge_layer/product_publication/ports/channel-matrix-read.port.ts',
    'knowledge_layer/product_publication/ports/channel-matrix-repository.port.ts',
    'knowledge_layer/product_publication/ports/channel-capability-provider.port.ts',
    'knowledge_layer/product_publication/ports/channel-matrix-records.ts',
    'knowledge_layer/product_publication/services/channel-matrix.service.ts',
    'knowledge_layer/product_publication/services/channel-matrix-lifecycle.ts',
    'knowledge_layer/product_publication/internal/in-memory-channel-matrix-store.ts',
    'knowledge_layer/product_publication/internal/structural-channel-capability-provider.ts',
    'implementation/product_publication/PR_PUB_11_FORMAT_CHANNEL_MATRIX.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos Channel Matrix presentes')

  // ── Fluxo: resolveChannel → capabilities → formats → buildMatrix ──────────
  const runtime = createProductPublicationRuntime()
  assert.ok(runtime.channelMatrix, 'channelMatrix service composto')

  const matrix = await runtime.channelMatrix.resolveChannel('manual')
  assert.equal(matrix.channel_id, 'manual')
  assert.equal(matrix.metadata.status, 'product-publication-runtime-complete')
  assert.equal(matrix.metadata.phase, 'PR-PUB-13')
  assert.equal(matrix.metadata.channelMatrix, true)
  assert.equal(matrix.metadata.ocr, false)
  assert.equal(matrix.metadata.upload, false)
  assert.equal(matrix.metadata.processing, false)
  assert.equal(matrix.metadata.parser, false)
  assert.ok(matrix.summary)
  assert.equal(matrix.summary?.total_channels, EXPECTED_CHANNELS.length)
  assert.equal(matrix.summary?.total_formats, EXPECTED_FORMATS.length)
  console.log('ok — resolveChannel(manual)')

  const caps = await runtime.channelMatrix.resolveCapabilities('manual')
  assert.equal(caps.channel_id, 'manual')
  assert.equal(caps.ocr_declarative_only, true)
  assert.equal(caps.capabilities.upload, true)
  assert.equal(caps.capabilities.ocr, true)
  assert.equal(caps.capabilities.metadata, true)
  assert.equal(caps.capabilities.preview, true)
  assert.equal(caps.capabilities.versioning, true)
  assert.equal(caps.capabilities.connector, false)
  assert.equal(caps.capabilities.processing, false)
  assert.equal(caps.metadata.ocr, false)
  console.log('ok — resolveCapabilities · OCR declarativo · processing false')

  const formats = await runtime.channelMatrix.resolveSupportedFormats('manual')
  assert.equal(formats.length, EXPECTED_FORMATS.length)
  assert.ok(formats.every((f) => f.capabilities.processing === false))
  assert.ok(formats.some((f) => f.format === 'pdf'))
  assert.ok(formats.some((f) => f.format === 'image'))
  console.log('ok — resolveSupportedFormats(manual)')

  const built = await runtime.channelMatrix.buildChannelMatrix('connector')
  assert.equal(built.channel_id, 'connector')
  assert.equal(built.capabilities.capabilities.connector, true)
  assert.equal(built.capabilities.capabilities.processing, false)
  assert.equal(built.capabilities.ocr_declarative_only, true)
  console.log('ok — buildChannelMatrix(connector)')

  const youtube = await runtime.channelMatrix.resolveChannel('youtube')
  assert.deepEqual(
    youtube.supported_formats.map((f) => f.format),
    ['video'],
  )
  assert.equal(youtube.capabilities.capabilities.upload, false)
  assert.equal(youtube.capabilities.capabilities.ocr, false)
  assert.equal(youtube.capabilities.capabilities.processing, false)
  console.log('ok — youtube · video only · capabilities corretas')

  const allFormats = await runtime.channelMatrix.listSupportedFormats()
  assert.equal(allFormats.length, EXPECTED_FORMATS.length)
  assert.deepEqual(
    allFormats.map((f) => f.format),
    [...EXPECTED_FORMATS],
  )
  const image = allFormats.find((f) => f.format === 'image')
  assert.ok(image)
  assert.equal(image?.capabilities.ocr, true)
  assert.equal(image?.capabilities.processing, false)
  assert.ok(image?.channel_ids.includes('manual'))
  console.log('ok — listSupportedFormats · formatos registrados')

  // Consistência: todo canal da matriz tem chaves de capability completas
  for (const channelId of EXPECTED_CHANNELS) {
    const view = await runtime.channelMatrix.resolveChannel(channelId)
    for (const key of FORMAT_CAPABILITIES) {
      assert.equal(
        typeof view.capabilities.capabilities[key],
        'boolean',
        `${channelId}.${key}`,
      )
    }
    assert.equal(view.capabilities.capabilities.processing, false)
    assert.equal(view.capabilities.ocr_declarative_only, true)
  }
  console.log('ok — matriz consistente · capabilities completas')

  await assert.rejects(
    () => runtime.channelMatrix.resolveChannel('not_a_channel' as ChannelId),
    (err: unknown) =>
      err instanceof KlProductPublicationError && err.code === 'INVALID_INPUT',
    'resolveChannel rejeita id inválido',
  )
  console.log('ok — validação de channel_id')

  // ── Knowledge Services thin ───────────────────────────────────────────────
  const kl = createKnowledgeServices()
  assert.equal(
    typeof kl.productPublication.channelMatrix.resolveChannel,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.resolveCapabilities,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.resolveSupportedFormats,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.buildChannelMatrix,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.listSupportedFormats,
    'function',
  )

  const viaKs = await kl.productPublication.channelMatrix.listSupportedFormats()
  assert.equal(viaKs.length, EXPECTED_FORMATS.length)
  const viaCaps =
    await kl.productPublication.channelMatrix.resolveCapabilities('drag_drop')
  assert.equal(viaCaps.ocr_declarative_only, true)
  assert.equal(viaCaps.metadata.ocr, false)
  console.log('ok — kl.productPublication.channelMatrix (thin KS)')

  // ── Sem parser / OCR engine / upload / Search / Intelligence ──────────────
  const matrixFiles = [
    ...listTsFiles('knowledge_layer/product_publication/services').filter((f) =>
      f.includes('channel-matrix'),
    ),
    ...listTsFiles('knowledge_layer/product_publication/internal').filter(
      (f) => f.includes('channel-matrix') || f.includes('channel-capability'),
    ),
    ...listTsFiles('knowledge_layer/product_publication/ports').filter(
      (f) => f.includes('channel-matrix') || f.includes('channel-capability'),
    ),
  ]
  assert.ok(matrixFiles.length >= 7, 'artefatos channel-matrix insuficientes')
  for (const file of matrixFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      PARSER_OR_OCR_ENGINE,
      `Channel Matrix sem parser/OCR engine: ${file}`,
    )
    assert.doesNotMatch(
      code,
      UPLOAD_OR_PROCESS,
      `Channel Matrix sem upload/processing: ${file}`,
    )
    assert.doesNotMatch(
      code,
      SEARCH_OR_INT,
      `Channel Matrix sem Search/Intelligence: ${file}`,
    )
  }
  console.log(
    `ok — sem parser / OCR / upload / processing / Search / Intelligence (${matrixFiles.length} arquivos)`,
  )

  console.log(
    'ok — kl-product-publication-channel-matrix (AT-PUB-09) — Format & OCR Channel Matrix + PR-PUB-13',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
