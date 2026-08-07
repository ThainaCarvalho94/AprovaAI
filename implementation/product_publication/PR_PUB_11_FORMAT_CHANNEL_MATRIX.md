# PR-PUB-11 — Format & OCR Channel Matrix

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-11 |
| **Status** | `format-channel-runtime` |
| **Pré-requisito** | PR-PUB-10 (`connector-framework-runtime`) |
| **Próximo** | PR-PUB-12 — Architecture Tests & Cleanup |
| **Não altera** | Foundation · Search · Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime · Connector Framework (preservado) |

---

## Objetivo

Materializar a matriz estrutural de formatos suportados e capacidades dos canais de importação.

OCR permanece apenas capability declarativa.

- Nenhum OCR engine
- Nenhum parser
- Nenhum upload
- Nenhum processamento
- Nenhuma UI
- Nenhuma migration
- Nenhuma execução

---

## Fluxo

```
resolveChannel()
        ↓
resolveCapabilities()
        ↓
resolveSupportedFormats()
        ↓
buildChannelMatrix()
        ↓
ChannelMatrixView
```

---

## Escopo / Fora de escopo

### Em escopo

- `ChannelMatrixService` (resolve / capabilities / formats / matrix / list)
- Ports: `ChannelMatrixRepositoryPort` · `ChannelMatrixReadPort` · `ChannelCapabilityProviderPort`
- DTOs estruturais
- Catálogo builtin de canais × formatos × capabilities
- Wiring em `createProductPublicationRuntime` + thin `kl.productPublication.channelMatrix`
- AT-PUB-09 + docs

### Fora de escopo

- OCR engine · parsers · upload real · processamento · Search · Intelligence · UI
- Migrations · Storage · SQL
- Alterações em Foundation / Search / Intelligence / CI / LE / Acquisition / Connector Framework behavior

---

## Services

### ChannelMatrixService

| Método | Papel |
|--------|-------|
| `resolveChannel` | Resolve canal estrutural → `ChannelMatrixView` |
| `resolveCapabilities` | Capabilities declarativas do canal |
| `resolveSupportedFormats` | Formatos suportados pelo canal |
| `buildChannelMatrix` | Constrói `ChannelMatrixView` |
| `listSupportedFormats` | Catálogo global de formatos |

Knowledge Services: thin / somente leitura declarativa — sem Search, Intelligence, Acquisition Runtime, OCR ou upload.

---

## Ports

| Port | Nota |
|------|------|
| `ChannelMatrixServicePort` | API da matriz |
| `ChannelMatrixReadPort` | Leitura estrutural |
| `ChannelMatrixRepositoryPort` | Read (in-memory seedado) |
| `ChannelCapabilityProviderPort` | Catálogo estrutural builtin |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `ChannelMatrixView` | View pública da matriz canal × formatos |
| `ChannelCapabilityView` | Capabilities declarativas do canal |
| `SupportedFormatView` | Formato estrutural + canais / caps |
| `FormatCapability` | Union de capabilities previstas |
| `ChannelSummary` | Sumário da matriz |
| `ChannelMatrixMetadata` | Flags de fase (`format-channel-runtime`) |

---

## Formatos registrados

Todos estruturais:

| Format | Label |
|--------|-------|
| `pdf` | PDF |
| `docx` | Word (DOCX) |
| `pptx` | PowerPoint (PPTX) |
| `xlsx` | Excel (XLSX) |
| `txt` | Plain Text |
| `md` | Markdown |
| `html` | HTML |
| `image` | Image |
| `video` | Video |
| `audio` | Audio |

---

## Canais registrados

| Id | Formatos (resumo) |
|----|-------------------|
| `manual` | todos |
| `drag_drop` | todos |
| `batch` | todos |
| `connector` | todos |
| `url` | html · txt · md |
| `youtube` | video |

---

## Capabilities

Todos declarativos. Todos `false` quando não suportados. Nenhuma execução.

| Capability | Nota |
|------------|------|
| `upload` | Intenção de intake (sem upload real) |
| `ocr` | Declarativo apenas — Product não dono do engine |
| `metadata` | Declaração estrutural |
| `preview` | Declaração estrutural |
| `versioning` | Declaração estrutural |
| `connector` | Canal connector |
| `processing` | Sempre `false` nesta fase |

Runtime meta: `upload: false` · `ocr: false` · `processing: false`.

---

## Runtime Metadata

```
status: format-channel-runtime
phase: PR-PUB-11
connectorFramework: true
channelMatrix: true
upload: false
ocr: false
processing: false
```

`KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension = 'PR-PUB-11'`

---

## Testes

| ID | Script | Arquivo |
|----|--------|---------|
| AT-PUB-09 | `test:kl-product-publication-channel-matrix` | `kl-product-publication-channel-matrix.test.ts` |

Suite: `npm run test:kl-product-publication` · `npm run test:kl`

Valida: matriz consistente · formatos registrados · capabilities corretas · OCR apenas declarativo · ausência de parser / processamento / upload / Search / Intelligence.

AT-PUB-00…08 atualizados para meta `format-channel-runtime` / `PR-PUB-11`.

---

## Critérios

- Matriz apenas declarativa
- Nenhum parser
- Nenhum OCR engine
- Nenhum upload
- Nenhum processamento
- Sem Storage
- Sem UI

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| Format Matrix (PUB-01 §8 / §10) | ✅ estrutural |
| OCR como preparação — Product só canal (P2-PUB-OCR) | ✅ declarativo; `ocr: false` runtime |
| Canal ↛ Index/Embedding (AP-PUB-08) | ✅ sem Search/INT |
| G-PUB-04 — canal via KS / Acquisition Boundary | ✅ sem bypass; sem I/O |
| Porta única `@/knowledge_layer` | ✅ `kl.productPublication.channelMatrix` |
| Permanentes + Acquisition + Connector Framework intocados | ✅ |
| Sem upload / Storage / OCR engine / processing / UI | ✅ |

---

## Readiness para PR-PUB-12

Format & OCR Channel Matrix + AT-PUB-00…09 verdes autorizam **PR-PUB-12 — Architecture Tests & Cleanup** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring / Publication / History / Monitoring Surface / KS extension / Connector Framework / Channel Matrix; upload real e OCR engine permanecem fora.

**Estado:** PR-PUB-12 implementado (`product-publication-architecture-tests-cleanup` · AT-PUB-10).
