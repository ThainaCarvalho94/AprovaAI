# DOC-02 — Epic Plan (Real Document Processing)

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-02 / Real Document Processing |
| **Nome** | Real Document Processing — Structured content from `file_ref` |
| **Status** | Sprint 2 · PR-DOC2-02 implementado (`document-processing-boundary`) · próximo PR-DOC2-03 |
| **Pré-requisitos** | Document Ingestion Runtime (`document-ingestion-runtime-complete`) · Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime · Product Publication Runtime · Product Flow |
| **Arquitetura** | [`DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md`](./DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md) (DOC2-01 / PR-DOC2-01) |
| **Gate de desenho** | [`AV_DOC2_01_ARCHITECTURE_GATE.md`](./AV_DOC2_01_ARCHITECTURE_GATE.md) |
| **Porta pública Knowledge** | Exclusivamente `@/knowledge_layer` |
| **Não altera** | Foundation Runtime · Search Runtime · Intelligence Runtime · Consumer Integration · Acquisition Runtime · Product Publication Runtime · Product Flow · Document Ingestion · Learning Engine |
| **Não cria** | Runtime novo · Bounded Context novo · segunda porta pública |

---

## 1. Objetivo

Transformar documentos físicos referenciados por `file_ref` em **representação estruturada** compatível com Foundation — sem violar o freeze dos runtimes permanentes e sem criar Bounded Context novo.

A primeira fatia (PR-DOC2-01) entrega apenas a **arquitetura**. Implementação de adapters e pipeline ocorre em PR-DOC2-02+.

### Princípios

```
Consome apenas file_ref do Document Ingestion.
Produz estrutura compatível com Foundation via portas públicas.
DocumentParserAdapter é o contrato canônico.
Responsabilidade única por componente.
Nenhum bypass.
Nenhum runtime novo.
Nenhum Bounded Context novo.
Sem OCR / embeddings / LLM / vetores / Search / UI / workers / filas / banco novo nesta fase.
```

### Cadeia obrigatória

```
Upload Service
        ↓
Knowledge Services
        ↓
Document Processing
        ↓
Foundation
        ↓
Search
        ↓
Intelligence
        ↓
Learning Engine
```

### Em escopo (épico DOC-02)

- Arquitetura de Document Processing (Sprint 1 / PR-DOC2-01)
- Boundary da capability + Document Resolver
- Adapters: PDF, DOCX, PPTX, TXT, Markdown, HTML
- Normalizer · Section Extractor · Block Extractor · Chunk Builder · Metadata Builder
- DTOs públicos Structured* / ChunkCandidate / ParserMetadata / DocumentStructure
- Handoff para Foundation via portas públicas existentes
- Architecture Tests da capability + cleanup documental

### Fora de escopo (épico DOC-02)

- Redesign de qualquer runtime congelado
- Alteração de Document Ingestion
- OCR / embeddings / vetores / LLM
- Search / Intelligence / LE como alvo de mudança
- UI de processamento
- Banco novo / workers / filas
- Formatos imagem / áudio / vídeo
- Novo runtime ou Bounded Context

---

## 2. Premissas herdadas

1. Knowledge Layer Architecture Freeze permanece válido.
2. Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / LE / Document Ingestion estão **completos** e intocados.
3. Document Ingestion já emite `file_ref` canônico (`storage://user-uploads/...`).
4. Acquisition já orquestra Validate → Normalize → Extract → Prep com placeholders estruturais.
5. Foundation já persiste Document / Version / Chunk via cadeia canônica.
6. `SUPPORTED_FORMATS` / Channel Matrix são o catálogo; DOC-02 cobre o subconjunto textual da sprint.
7. Porta pública Knowledge permanece exclusivamente `@/knowledge_layer`.
8. Ownership KL-02A.3 / KA-01 / PUB-01 / DOC-01 não é redistribuído.
9. Dependency Direction de intake e consumo permanece canônica (sem bypass).
10. Document Processing é **capability de adapters**, não BC.

---

## 3. Dependency Direction (obrigatória)

### Processamento (DOC-02)

```
Upload Service
        ↓
Knowledge Services
        ↓
Document Processing
        ↓
Foundation
        ↓
Search
        ↓
Intelligence
        ↓
Learning Engine
```

### Intake físico (DOC-01 — preservado a montante)

```
Frontend → Upload Service → Storage → file_ref
  → Knowledge Services → …
```

### Consumo (CI-01 — inalterado)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

---

## 4. Sprints

| Sprint | Nome | Entrega principal | Gate |
|-------:|------|-------------------|------|
| 1 | Document Processing Architecture | DOC2-01 + AV-DOC2-01 | AV-DOC2-01 |
| 2 | Boundary + Text Parsers | Resolver + TXT/MD/HTML + pipeline parcial | AV-DOC2-02 (futuro) |
| 3 | Office/PDF + Foundation Handoff | PDF/DOCX/PPTX + Chunk handoff + AT-DOC2 + cleanup | AV-DOC2-03 (futuro) |

```
PR-DOC2-01 Architecture
  → AV-DOC2-01 Architecture Gate
  → PR-DOC2-02 Document Processing Boundary + Resolver
  → PR-DOC2-03 Parser Adapters (TXT / Markdown / HTML)
  → PR-DOC2-04 Parser Adapters (PDF / DOCX / PPTX)
  → PR-DOC2-05 Section / Block / Chunk Pipeline
  → PR-DOC2-06 Foundation Handoff + Architecture Tests + Cleanup
```

---

## 5. Sprint 1 — Document Processing Architecture

| Item | Status |
|------|--------|
| Posicionamento capability (não BC/runtime) | Definido em DOC2-01 §1 |
| Pipeline completo file_ref→Foundation | Definido em DOC2-01 §2 |
| Ownership matrix | Definido em DOC2-01 §3 |
| Adapter Architecture + DocumentParserAdapter | Definido em DOC2-01 §4 |
| Componentes SRP | Definido em DOC2-01 §4.3 |
| DTOs públicos | Definido em DOC2-01 §5 |
| Dependency Direction + proibições | Definido em DOC2-01 §6 |
| Anti-padrões / invariantes / governança | DOC2-01 §6–7 · §10 |
| Non-goals | DOC2-01 §9 |
| Acceptance + Architecture Checklist | DOC2-01 §11–12 |
| Código / parsers / OCR / workers | **Proibido** nesta sprint |

**Done:** AV-DOC2-01 **PASS WITH OBSERVATIONS** · Sprint 2 / PR-DOC2-02 autorizados.

### 5A. Sprint 2 — Boundary + Text Parsers (atual)

| Item | Status |
|------|--------|
| PR-DOC2-02 Boundary + Resolver | ✅ `application/document_processing` · `document-processing-boundary` |
| AT-DOC2-00 | ✅ `test:doc2-boundary` · incluso em `test:doc` / `test:all` |
| Acceptance / Conformity | ✅ `SPRINT_DOC2_ACCEPTANCE` · `SPRINT_DOC2_CONFORMITY_MATRIX` |
| PR-DOC2-03 TXT/MD/HTML parsers | ⏳ Próximo |

---

## 6. Roadmap PR-DOC2-*

### PR-DOC2-01 — Document Processing Architecture

| Campo | Valor |
|-------|-------|
| **Tipo** | Desenho |
| **Entrega** | DOC2-01 + Epic Plan + AV-DOC2-01 |
| **Altera KL?** | Não |
| **Status** | ✅ Concluída · AV-DOC2-01 PASS WITH OBSERVATIONS |

### PR-DOC2-02 — Document Processing Boundary + Resolver

| Campo | Valor |
|-------|-------|
| **Tipo** | Boundary / skeleton (fora dos runtimes congelados) |
| **Objetivo** | Materializar fronteira da capability: ports, Document Resolver, proibições DOC2-* |
| **Em escopo** | Module boundary · `DocumentParserAdapter` contract · Resolver · Registry · DTOs skeleton · guards · metadata `document-processing-boundary` |
| **Fora** | Parsers reais · OCR · alteração KL runtimes · UI |
| **Critérios** | Zero import de internals Foundation/Acquisition; entrada só `file_ref`; sem BC novo |
| **Status** | ✅ Implementado · `application/document_processing` · AT-DOC2-00 |
| **PR doc** | [`PR_DOC2_02_BOUNDARY_AND_RESOLVER.md`](./PR_DOC2_02_BOUNDARY_AND_RESOLVER.md) |

### PR-DOC2-03 — Parser Adapters (TXT / Markdown / HTML)

| Campo | Valor |
|-------|-------|
| **Tipo** | Adapters textuais |
| **Objetivo** | Implementar `TxtParserAdapter`, `MarkdownParserAdapter`, `HtmlParserAdapter` |
| **Em escopo** | Parse real dos 3 formatos · ParserMetadata · testes por adapter |
| **Fora** | PDF/DOCX/PPTX · OCR · embeddings · handoff Foundation completo |
| **Critérios** | Contrato `DocumentParserAdapter` satisfeito; sem I/O Storage dentro do KL |

### PR-DOC2-04 — Parser Adapters (PDF / DOCX / PPTX)

| Campo | Valor |
|-------|-------|
| **Tipo** | Adapters Office/PDF |
| **Objetivo** | Implementar `PdfParserAdapter`, `DocxParserAdapter`, `PptxParserAdapter` |
| **Em escopo** | Extração textual nativa (sem OCR) · metadata page/slide · testes |
| **Fora** | OCR de PDF escaneado · embeddings · UI |
| **Critérios** | Mesmo contrato canônico; warnings estruturais tipados |

### PR-DOC2-05 — Section / Block / Chunk Pipeline

| Campo | Valor |
|-------|-------|
| **Tipo** | Pipeline estrutural |
| **Objetivo** | Normalizer + Section Extractor + Block Extractor + Chunk Builder + Metadata Builder |
| **Em escopo** | `StructuredDocument` completo · `ChunkCandidate[]` · testes de pipeline |
| **Fora** | Persistência direta em aggregates · Search · LLM |
| **Critérios** | SRP por componente; candidatos mapeáveis a `ExtractedChunk` |

### PR-DOC2-06 — Foundation Handoff + Architecture Tests + Cleanup

| Campo | Valor |
|-------|-------|
| **Tipo** | Composition / hardening |
| **Objetivo** | Handoff via portas públicas existentes + AT-DOC2-* + docs finais |
| **Em escopo** | Wiring composition · mapeamento ChunkCandidate→portas públicas · AT boundary · acceptance / conformity · meta complete |
| **Fora** | Alterar Acquisition/Foundation runtimes · OCR · embeddings |
| **Critérios** | Suites verdes; DOC2-01 checklist fechado; readiness para AV-DOC2-02/03 |

---

## 7. Sprint 2 — Boundary + Text Parsers (alvo)

### Objetivo

Entregar boundary da capability + Document Resolver + adapters textuais (TXT/MD/HTML), sem alterar runtimes congelados.

### PRs

- PR-DOC2-02 · PR-DOC2-03

### Critérios de aceite (arquiteturais)

1. Capability fora dos runtimes congelados (ou composition sem mutar contratos).
2. Entrada exclusiva `file_ref`.
3. `DocumentParserAdapter` implementado pelos 3 formatos textuais.
4. Zero BC novo; zero segunda porta pública.
5. Zero OCR / embeddings / LLM.

---

## 8. Sprint 3 — Office/PDF + Handoff (alvo)

### Objetivo

Completar adapters PDF/DOCX/PPTX, pipeline Section/Block/Chunk e handoff Foundation via portas públicas; fechar hardening.

### PRs

- PR-DOC2-04 · PR-DOC2-05 · PR-DOC2-06

### Critérios de aceite (arquiteturais)

1. Seis formatos da sprint cobertos.
2. `ChunkCandidate` mapeado a superfície pública existente.
3. Foundation / Acquisition / Search / INT / CI / PUB / Flow / Ingestion intactos.
4. AT-DOC2-* verdes; docs de acceptance/conformity fechados.
5. Pronto para gate de runtime final do épico.

---

## 9. Ownership (épico)

| Concern | Owner |
|---------|-------|
| Upload / `file_ref` | Upload Service (Document Ingestion) |
| Resolve + parse + estrutura | Document Processing |
| Persistência conhecimento | Foundation |
| Indexação | Search |
| Interpretação | Intelligence |
| Uso pedagógico | Learning Engine |

---

## 10. Non-goals (épico)

OCR · Embeddings · LLM · Vetores · Search · UI · Banco novo · Workers · Filas · Novo BC · Alteração de runtimes congelados · Formatos imagem/áudio/vídeo.

---

## 11. Readiness PR-DOC2-02 / PR-DOC2-03

| Item | Estado |
|------|--------|
| DOC2-01 canônico | ✅ |
| AV-DOC2-01 PASS WITH OBSERVATIONS | ✅ |
| PR-DOC2-02 Boundary + Resolver | ✅ |
| AT-DOC2-00 verde | ✅ |
| Runtimes congelados preservados | ✅ |
| Escopo PR-DOC2-03 delimitado | TXT / Markdown / HTML parsers reais |

---

## 12. Relação com DOC-01

| DOC-01 | DOC-02 |
|--------|--------|
| Entrega `file_ref` | Consome `file_ref` |
| Upload / Storage | Processamento estrutural |
| Non-goal: parsing | Objetivo: parsing real (adapters) |
| Runtime complete | Capability a construir |

DOC-02 **não reabre** DOC-01.

---

*Mentor Concursos — Document Processing · Epic Plan DOC-02 · 2026-08-07*
