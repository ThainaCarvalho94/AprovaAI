# PR-DOC2-02 — Document Processing Boundary & Resolver

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-02 / Real Document Processing |
| **PR** | PR-DOC2-02 |
| **Sprint** | Sprint 2 — Boundary + Text Parsers |
| **Tipo** | Boundary / skeleton (fora de `knowledge_layer/**`) |
| **Status** | Implementado |
| **Depende de** | AV-DOC2-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-DOC2-03 — Parser Adapters (TXT / Markdown / HTML) |
| **Arquitetura** | [`DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md`](./DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md) (DOC2-01 / PR-DOC2-01) |
| **Gate** | [`AV_DOC2_01_ARCHITECTURE_GATE.md`](./AV_DOC2_01_ARCHITECTURE_GATE.md) |

---

## Objetivo

Materializar a capability **Document Processing** como camada de aplicação baseada em adapters — contratos, ports, DTOs, Resolver, Parser Registry, factory e metadata — sem parsers reais, sem OCR e sem alterar runtimes congelados.

Esta PR **não** implementa parse PDF/DOCX/PPTX/TXT/MD/HTML, **não** cria OCR, **não** altera Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Document Ingestion.

---

## Escopo

1. Pacote `application/document_processing/**` (fora do Knowledge Layer)
2. Runtime metadata `document-processing-boundary` (`DOCUMENT_PROCESSING_META`)
3. Ports públicos (Processing · Resolver · ParserAdapter · Registry · KnowledgeDocument)
4. Services estruturais (`DocumentProcessing` · `DocumentResolver` · `ParserRegistry`)
5. Adapters registrados (6 formatos) — todos `NOT_WIRED`
6. Factory `createDocumentProcessing({ knowledgeServices, parserRegistry })`
7. DTOs estruturais (`DocumentReference` · `StructuredDocument` · …)
8. AT-DOC2-00 + scripts `test:doc2-boundary` · `test:doc` · `test:all`
9. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhum parser real / biblioteca PDF / DOCX / OCR
- Nenhuma UI
- Nenhum redesign Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Document Ingestion / Learning Engine
- Nenhum Runtime novo no Knowledge Layer
- Nenhum Bounded Context novo
- Barrel `@/knowledge_layer` **não** exporta Document Processing

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Módulo | `application/document_processing/` |
| Runtime meta | `runtime-meta.ts` · `DOCUMENT_PROCESSING` |
| Ports | DocumentProcessing · DocumentResolver · DocumentParserAdapter · ParserRegistry · KnowledgeDocument |
| Services | DocumentProcessing · DocumentResolver · ParserRegistry (estruturais) |
| Factory | `createDocumentProcessing()` |
| DTOs | `DocumentReference` · `StructuredDocument` · `StructuredSection` · `StructuredBlock` · `ParserMetadata` · `DocumentStructure` |
| Internal | Pdf/Docx/Pptx/Txt/Markdown/Html adapters (`NOT_WIRED`) + KnowledgeDocument placeholder |
| Teste | `npm run test:doc2-boundary` (AT-DOC2-00) |
| Suite | `test:doc` · `test:all` (inclui AT-DOC2-00) |
| Docs | Este arquivo · Epic Plan · README · Acceptance · Conformity Matrix |

---

## Runtime Metadata

```ts
DOCUMENT_PROCESSING_META = {
  status: 'document-processing-boundary',
  phase: 'PR-DOC2-02',
  resolver: true,
  registry: true,
  parsers: false,
  processing: false,
  foundation: false,
  wired: false,
  // foundationRuntime / search / intelligence / CI / acquisition / PUB / productFlow / documentIngestion preserved
}
```

---

## Fluxo (boundary)

```
file_ref
        ↓
Document Resolver          ← valida file_ref opaco → DocumentReference
        ↓
Parser Registry            ← resolve adapter por formato
        ↓
Adapter (registrado)       ← Pdf|Docx|Pptx|Txt|Md|Html
        ↓
StructuredDocument         ← NOT_WIRED (parse não executado)
```

---

## Dependency Direction

```
Upload Service
        ↓
Knowledge Services         ← @/knowledge_layer (porta pública)
        ↓
Document Processing        ← este módulo (boundary)
        ↓
Foundation                 ← handoff futuro (NOT_WIRED nesta PR)
        ↓
Search → Intelligence → Learning Engine
```

Document Processing **não** importa: `knowledge_layer/acquisition/**`, `product_publication/**`, `core/`, `processing/`, `search/`, `intelligence/`, `consumer_integration`, `learning_engine`, `application/upload` internals, mentor, `create*Runtime` internos.

Nunca:

- Upload Service → Document Processing internals
- Document Processing → Search / Intelligence / LE
- Document Processing → Aggregates Foundation
- Knowledge Layer → Storage / parsers
- Novo BC / Runtime

---

## Critérios de aceite

- [x] Capability fora do Knowledge Layer (`application/document_processing`)
- [x] Runtime metadata `document-processing-boundary`
- [x] Services estruturais (Resolver / Registry / Processing)
- [x] Ports públicos + DTOs skeleton
- [x] Factory recebe KnowledgeServices + ParserRegistry
- [x] Seis adapters registrados, todos `NOT_WIRED`
- [x] Nenhum parser executado
- [x] Nenhuma biblioteca PDF/DOCX/OCR adicionada
- [x] Entrada exclusiva `file_ref`
- [x] Runtimes congelados + Document Ingestion preservados
- [x] Suíte `test:doc` / `test:all` inclui AT-DOC2-00

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-DOC2-00 | Document Processing Boundary & Resolver | `test:doc2-boundary` |

Valida: boundary · parser registry · adapters registrados · resolver · metadata · dependency direction · ausência de parsing.

---

## Conformidade AV-DOC2-01

| Observação / regra | Status |
|--------------------|--------|
| Capability fora do Knowledge Layer (P2-DOC2-LOC) | ✅ `application/document_processing` |
| Entrada exclusiva `file_ref` | ✅ Resolver |
| Dependency Direction Upload→KS→Processing→Foundation→… | ✅ |
| Adapters registrados sem parse real | ✅ |
| Sem Runtime / BC novo | ✅ |
| Runtimes permanentes + Acquisition + PUB + Flow + Ingestion intocados | ✅ |
| Porta pública Knowledge permanece `@/knowledge_layer` | ✅ |
| Zero bibliotecas PDF/DOCX/OCR | ✅ |
| Roadmap PR-DOC2-03+ habilitado | ✅ |

---

## Readiness para PR-DOC2-03

Boundary + Resolver + Registry + AT-DOC2-00 verdes autorizam **PR-DOC2-03 — Parser Adapters (TXT / Markdown / HTML)** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / PUB / Product Flow / Ingestion / LE; sem OCR; sem PDF/DOCX/PPTX nesta etapa.

---

*Mentor Concursos — Document Processing · PR-DOC2-02 · Sprint 2*
