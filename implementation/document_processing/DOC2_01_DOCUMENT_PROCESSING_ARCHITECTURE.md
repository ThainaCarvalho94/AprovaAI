# DOC2-01 — Document Processing Architecture

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-02 / Real Document Processing |
| **PR** | PR-DOC2-01 |
| **Sprint** | Sprint 1 — Document Processing Architecture |
| **Tipo** | Arquitetura de desenho (sem implementação de parsers) |
| **Status** | Canônico · AV-DOC2-01 PASS WITH OBSERVATIONS · PR-DOC2-02 boundary materializado |
| **Epic Plan** | [`DOCUMENT_PROCESSING_EPIC_PLAN.md`](./DOCUMENT_PROCESSING_EPIC_PLAN.md) |
| **Gate** | [`AV_DOC2_01_ARCHITECTURE_GATE.md`](./AV_DOC2_01_ARCHITECTURE_GATE.md) |
| **Pré-requisitos** | Document Ingestion Runtime (`document-ingestion-runtime-complete`) · Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime · Product Flow |
| **Porta pública Knowledge** | Exclusivamente `@/knowledge_layer` |
| **Não altera** | Foundation Runtime · Search Runtime · Intelligence Runtime · Consumer Integration · Acquisition Runtime · Product Publication Runtime · Product Flow · Document Ingestion · Learning Engine |
| **Não cria** | Runtime novo · Bounded Context novo · segunda porta pública |
| **Data** | 2026-08-07 |

**Não implementa** parsers, **não cria** OCR, **não cria** embeddings, **não cria** LLM, **não cria** vetores, **não cria** Search, **não cria** UI, **não cria** banco novo, **não cria** workers, **não cria** filas, **não redesenha** nenhum runtime congelado.

A capability Document Processing **consome** apenas `file_ref` proveniente do Document Ingestion e **produz** estruturas compatíveis com Foundation através das **portas públicas existentes** — sem expor Aggregates internos nem abrir I/O de Storage dentro do Knowledge Layer.

---

## 0. Mandato

Projetar a arquitetura da capability de **processamento real de documentos**: transformar arquivos referenciados por `file_ref` em conteúdo estruturado que possa alimentar o Foundation Runtime.

### Resultado esperado

1. Pipeline conceitual completo: `file_ref` → Structured Document → Chunks candidatos → Foundation.
2. Contrato canônico `DocumentParserAdapter` com um adapter por formato da sprint.
3. Componentes com responsabilidade única (Resolver, Parser, Normalizer, Section/Block Extractors, Chunk Builder, Metadata Builder).
4. DTOs públicos de processamento sem vazar entidades Foundation.
5. Ownership e Dependency Direction sem bypass e sem Bounded Context novo.
6. Integração exclusiva via portas públicas existentes (`@/knowledge_layer`).

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Implementação de PdfParser / DocxParser | PR-DOC2-02+ |
| Redesign de Acquisition Extract Runtime | Runtime congelado; DOC-02 preenche I/O real via adapters |
| Novo Bounded Context de “Document Domain” | Mandato: capability, não BC |
| OCR / embeddings / LLM | Non-goals |
| Alteração de Document Ingestion | DOC-01 fechado; só consome `file_ref` |

---

## 1. Posicionamento

### 1.1 Document Processing = capability (não runtime / não BC)

```
Document Ingestion  →  emite file_ref (opaco)
Document Processing →  resolve bytes via Storage (fora do KL) + estrutura conteúdo
Foundation          →  persiste Document / Version / Chunk via portas existentes
Search / INT / LE   →  consomem pós-persistência (intocados)
```

Document Processing **não** é:

- um Bounded Context novo;
- um runtime paralelo a Acquisition / Foundation;
- um substituto de Import / Acquisition Job / Publication.

É uma **capability de adapters** que materializa o parse/estrutura real a partir de `file_ref`, produzindo DTOs que alimentam Foundation **somente** pelas portas públicas já expostas por Knowledge Services / Acquisition (ex.: superfície de extraction estrutural → `ExtractedChunk` / canonical write interno já existente).

### 1.2 Relação com Acquisition (congelada)

| Camada | Papel | DOC-02 |
|--------|-------|--------|
| Acquisition Job / Validate / Normalize / Extract / Prep | Orquestração e contratos públicos | **Intocada** |
| Document Processing adapters | I/O real de parse + estrutura | **Nova capability** |
| Foundation aggregates | Persistência canônica | **Intocada** (só consumo de portas) |

Acquisition continua dona do **job** e da **cadeia de estados**. Document Processing preenche o que hoje é placeholder estrutural (`content_text` / chunks sem parser real) **sem alterar** assinaturas públicas de Acquisition Runtime nesta fase de desenho.

### 1.3 Runtimes / composições herdados (permanentes / fechados)

| Runtime / composição | Status | DOC-02 |
|----------------------|--------|--------|
| Foundation | `foundation-runtime-complete` | Intocado |
| Search | `search-runtime-complete` | Intocado |
| Intelligence | `intelligence-runtime-complete` | Intocado |
| Consumer Integration | `consumer-integration-complete` | Intocado |
| Acquisition | `acquisition-runtime-complete` | Intocado |
| Product Publication | `product-publication-runtime-complete` | Intocado |
| Product Flow | `product-flow-complete` | Intocado |
| Document Ingestion | `document-ingestion-runtime-complete` | Intocado (só consome `file_ref`) |
| Learning Engine | Permanente | Intocado |

### 1.4 Princípios

```
Consome apenas file_ref (nunca bytes na superfície Knowledge).
Produz estrutura compatível com Foundation via portas públicas.
Um adapter por formato (DocumentParserAdapter).
Responsabilidade única por componente.
Sem Bounded Context novo.
Sem runtime novo.
Sem bypass da Dependency Direction.
Sem OCR / embeddings / LLM / vetores / Search / UI nesta fase.
```

---

## 2. Pipeline completo

### 2.1 Cadeia obrigatória (intake + processamento)

```
Upload Service
        ↓
Storage
        ↓
file_ref (opaco)          ← Document Ingestion (DOC-01)
        ↓
Knowledge Services
        ↓
Document Processing       ← esta capability
        ↓
Foundation
        ↓
Search
        ↓
Intelligence
        ↓
Learning Engine
```

Acquisition Job permanece o orquestrador de estados de intake (Validate → Normalize → Extract → Prep). Document Processing opera como **capability de estrutura** no plano Knowledge Services → Foundation, sem abrir bypass Upload → Foundation.

### 2.2 Pipeline conceitual (capability)

```
file_ref
        ↓
Document Resolver
        ↓
Parser Adapter          ← DocumentParserAdapter (por formato)
        ↓
Structured Document
        ↓
Section Extraction
        ↓
Block Extraction
        ↓
Chunk Builder
        ↓
Foundation Runtime      ← via portas públicas existentes
```

### 2.3 Pipeline detalhado (etapas)

```
[Entrada]
file_ref + format_hint + checksum/size (metadados de handoff DOC-01)

[Resolve]
Document Resolver
  · valida forma canônica do file_ref
  · resolve descriptor de leitura (sem expor path ao KL)
  · determina formato efetivo (hint + sniff estrutural leve)

[Parse]
Parser Adapter (Pdf | Docx | Pptx | Txt | Markdown | Html)
  · transforma bytes → árvore/texto intermediário canônico do adapter
  · emite ParserMetadata

[Normalize]
Normalizer
  · unifica encoding, whitespace, headings, listas
  · produz DocumentStructure estável entre formatos

[Extract]
Section Extractor → StructuredSection[]
Block Extractor  → StructuredBlock[]
  · seções = unidades lógicas (capítulo, slide, heading-group)
  · blocos = parágrafos, listas, células textuais, notas

[Chunk]
Chunk Builder → ChunkCandidate[]
  · candidatos a Chunk Foundation (ordinal, text, content_ref lógico)
  · sem embeddings; sem ranking; sem interpretação semântica

[Metadata]
Metadata Builder → ParserMetadata + DocumentStructure consolidado

[Handoff Foundation]
Mapeamento para portas públicas existentes
  · ExtractionNeed.content_text / content_ref (ou equivalente público)
  · ExtractedChunk { ordinal, text, content_ref }
  · Document / Version criados/resolvidos pelo fluxo Acquisition/Foundation já existente
```

### 2.4 Formatos da Sprint (DOC-02)

| Formato | Adapter | Em escopo Sprint DOC-02 |
|---------|---------|-------------------------|
| PDF | `PdfParserAdapter` | Sim |
| DOCX | `DocxParserAdapter` | Sim |
| PPTX | `PptxParserAdapter` | Sim |
| TXT | `TxtParserAdapter` | Sim |
| Markdown | `MarkdownParserAdapter` | Sim |
| HTML | `HtmlParserAdapter` | Sim |
| Imagem | — | **Fora** (OCR futuro) |
| Áudio / Vídeo | — | **Fora** |
| XLSX | — | Fora desta fase (catálogo PUB permanece) |

---

## 3. Ownership

Ownership = contexto dono da consistência. Este documento **não redistribui** ownership canônico (KL-02A.3 / KA-01 / PUB-01 / DOC-01).

| Concern | Owner oficial | Não-owner (proibido absorver) |
|---------|---------------|-------------------------------|
| Bytes / checksum / cancel / emissão `file_ref` | **Upload Service** (Document Ingestion) | Document Processing não re-emite `file_ref` |
| Buckets / ACL / signed URLs | **Storage** | Knowledge Layer |
| Import intention | **Product Publication** | Document Processing |
| Acquisition Job / Validate / Prep / Publish readiness | **Acquisition** | Document Processing não redesenha job |
| Resolve + parse + estrutura (esta capability) | **Document Processing** | Foundation internals · Search · INT · LE |
| Document / Version / Chunk / Freeze | **Foundation** | Document Processing não persiste direto em aggregates |
| Index / retrieve | **Search** | Document Processing |
| Interpret / recommend | **Intelligence** | Document Processing |
| Pedagogy / refresh | **Learning Engine** | Document Processing |
| Study views | **Consumers** (via LE) | Document Processing |

### 3.1 Cadeia de ownership (resumo executivo)

```
Upload Service        → entrega file_ref
Document Processing   → resolve documento e estrutura
Foundation            → persiste conhecimento
Search                → indexa
Intelligence          → interpreta
Learning Engine       → utiliza
```

### 3.2 Boundary da capability

**Document Processing pode:**

1. Consumir `file_ref` opaco + metadados mínimos de handoff.
2. Resolver leitura de bytes **fora** de `knowledge_layer/**` (mesmo plano Upload/Storage).
3. Executar adapters de parse por formato.
4. Emitir DTOs públicos de estrutura (`StructuredDocument`, `ChunkCandidate`, …).
5. Entregar resultado ao handoff Foundation via portas públicas `@/knowledge_layer`.

**Document Processing não pode:**

1. Alterar contratos públicos de Foundation / Acquisition / Search / INT / CI / PUB / Flow / Ingestion.
2. Criar Bounded Context ou segunda porta pública.
3. Persistir Chunks bypassando Acquisition/Foundation.
4. Chamar Search / Intelligence / Learning Engine.
5. Executar OCR, embeddings, LLM ou filas/workers nesta fase.
6. Expor Aggregates / Rows / Keys internas do Foundation.

---

## 4. Adapter Architecture

### 4.1 Contrato canônico

```
DocumentParserAdapter
  · detect / supports(format)
  · parse(resolved_document) → ParsedDocumentIntermediate
  · metadata() → ParserMetadata
```

Cada formato implementa o contrato. Orquestração acima dos adapters permanece format-agnostic.

### 4.2 Adapters da sprint

| Adapter | Formato | Responsabilidade |
|---------|---------|------------------|
| `PdfParserAdapter` | PDF | Extrair texto/layout textual nativo (sem OCR) |
| `DocxParserAdapter` | DOCX | Extrair parágrafos, headings, tabelas textuais |
| `PptxParserAdapter` | PPTX | Extrair slides → seções; shapes textuais → blocos |
| `TxtParserAdapter` | TXT | Extrair linhas/parágrafos |
| `MarkdownParserAdapter` | Markdown | Extrair ATST / headings / blocos |
| `HtmlParserAdapter` | HTML | Extrair DOM textual seguro (sem execução) |

### 4.3 Componentes (responsabilidade única)

| Componente | Input | Output | Responsabilidade única |
|------------|-------|--------|------------------------|
| **Document Resolver** | `file_ref` (+ hint) | ResolvedDocument descriptor | Validar ref + localizar bytes + formato |
| **Parser** (`DocumentParserAdapter`) | ResolvedDocument | Intermediate parse tree/text | Transformar formato → representação parseável |
| **Normalizer** | Intermediate | `DocumentStructure` | Unificar forma entre formatos |
| **Section Extractor** | `DocumentStructure` | `StructuredSection[]` | Identificar seções lógicas |
| **Block Extractor** | Sections + structure | `StructuredBlock[]` | Identificar blocos textuais |
| **Chunk Builder** | Sections + Blocks | `ChunkCandidate[]` | Produzir candidatos a Chunk Foundation |
| **Metadata Builder** | Todo o pipeline | `ParserMetadata` | Consolidar metadados de parse (não semântica) |

Nenhum componente concentra parse + chunk + persistência.

### 4.4 Diagrama de adapters

```
                    ┌─────────────────────────┐
                    │   Document Resolver     │
                    └───────────┬─────────────┘
                                │
                    ┌───────────▼─────────────┐
                    │ DocumentParserAdapter   │
                    │  (contrato canônico)    │
                    └───┬───┬───┬───┬───┬─────┘
           ┌────────────┘   │   │   │   └────────────┐
           ▼                ▼   ▼   ▼                ▼
      PdfParser     DocxParser Pptx  Txt/Md/Html
           │                │   │   │                │
           └────────────────┴───┴───┴────────────────┘
                                │
                    ┌───────────▼─────────────┐
                    │       Normalizer        │
                    └───────────┬─────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
     Section Extractor   Block Extractor   Metadata Builder
              │                 │                 │
              └────────┬────────┘                 │
                       ▼                          │
                 Chunk Builder ◄──────────────────┘
                       │
                       ▼
                 Foundation (portas públicas)
```

---

## 5. DTOs públicos

DTOs da capability Document Processing. **Não** são Aggregates Foundation. **Não** substituem `KlDocumentView` / `ExtractedChunk`. Servem de contrato estável do pipeline de estrutura e mapeiam **para** as portas públicas existentes no handoff.

### 5.1 `StructuredDocument`

```
StructuredDocument
  document_key: string          # correlaciona processamento (não document_id Foundation)
  file_ref: string              # opaco (DOC-01)
  format: 'pdf'|'docx'|'pptx'|'txt'|'md'|'html'
  title: string | null
  language_hint: string | null
  sections: StructuredSection[]
  structure: DocumentStructure
  metadata: ParserMetadata
```

### 5.2 `StructuredSection`

```
StructuredSection
  section_id: string
  ordinal: number
  title: string | null
  kind: 'chapter'|'heading'|'slide'|'region'|'document'
  blocks: StructuredBlock[]
```

### 5.3 `StructuredBlock`

```
StructuredBlock
  block_id: string
  section_id: string
  ordinal: number
  kind: 'paragraph'|'list'|'table_text'|'code'|'quote'|'note'|'other'
  text: string
```

### 5.4 `ChunkCandidate`

```
ChunkCandidate
  candidate_id: string
  ordinal: number
  text: string
  content_ref: string | null    # ref lógica de conteúdo; nunca path local
  section_id: string | null
  block_ids: string[]
```

### 5.5 `ParserMetadata`

```
ParserMetadata
  adapter: string               # ex.: 'PdfParserAdapter'
  format: string
  page_count: number | null
  slide_count: number | null
  char_count: number
  warnings: string[]            # estruturais, não semânticos
  parsed_at: string             # ISO-8601
```

### 5.6 `DocumentStructure`

```
DocumentStructure
  outline: { level: number; title: string; section_id: string }[]
  section_count: number
  block_count: number
  chunk_candidate_count: number
  normalization: {
    encoding: string
    whitespace: 'normalized'
    heading_strategy: string
  }
```

### 5.7 Mapeamento → Foundation (portas públicas existentes)

| DTO DOC-02 | Destino público / compatível | Nota |
|------------|------------------------------|------|
| `StructuredDocument.title` / format | `ExtractionNeed.title` · `document_type` / `filename` | Sem criar Document direto |
| `ChunkCandidate.text` / `ordinal` / `content_ref` | `ExtractedChunk.text` / `ordinal` / `content_ref` | Handoff canônico |
| `file_ref` | permanece opaco em Source / Validation | Nunca bytes no KL |
| Aggregates Document/Version/Chunk | **Não expostos** | Ownership Foundation |

Document Processing **não** publica `Kl*` novos nesta PR de arquitetura. Reutiliza a superfície pública já existente para persistência.

---

## 6. Dependency Direction

### 6.1 Cadeia obrigatória (DOC-02)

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

Sem bypass. Document Ingestion permanece a montante (Upload → Storage → `file_ref`). Acquisition Job permanece orquestração de intake; não é contornado nem reescrito.

### 6.2 Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### 6.3 Direções proibidas

| Direção | Motivo |
|---------|--------|
| Upload Service → Document Processing internals | Upload só entrega `file_ref` |
| Document Processing → Search / Intelligence / LE | Processar ≠ indexar/interpretar/ensinar |
| Document Processing → Aggregates Foundation diretos | Bypass portas públicas |
| Knowledge Layer → `supabase.storage` | Knowledge não conhece Storage |
| Frontend → parsers / Foundation internals | Bypass KS |
| Document Processing → novo BC / runtime | Congelado |
| Qualquer → alterar runtimes listados no header | Freeze |

### 6.4 Invariantes DOC2-*

| ID | Invariante |
|----|------------|
| DOC2-01 | Entrada exclusiva: `file_ref` opaco do Document Ingestion |
| DOC2-02 | Saída estrutural compatível com Foundation via portas públicas |
| DOC2-03 | Um formato → um `DocumentParserAdapter` |
| DOC2-04 | Componentes com responsabilidade única |
| DOC2-05 | DTOs públicos não expõem Aggregates Foundation |
| DOC2-06 | Nenhum runtime congelado é alterado por DOC-02 |
| DOC2-07 | Nenhum Bounded Context / Runtime novo é criado |
| DOC2-08 | Sem OCR / embeddings / LLM / vetores nesta fase |
| DOC2-09 | Sem workers / filas / banco novo nesta fase |
| DOC2-10 | Acquire ≠ Publish permanece |

---

## 7. Anti-padrões AP-DOC2-*

| ID | Anti-padrão | Severidade |
|----|-------------|------------|
| AP-DOC2-01 | Parser dentro de Foundation Runtime | P0 |
| AP-DOC2-02 | Novo Bounded Context “Document Processing Domain” | P0 |
| AP-DOC2-03 | Alterar Acquisition / Foundation / Search / INT / CI / PUB / Flow / Ingestion | P0 |
| AP-DOC2-04 | Expor Aggregate Document/Version/Chunk na superfície DOC-02 | P0 |
| AP-DOC2-05 | Bytes / path local como contrato público KS | P0 |
| AP-DOC2-06 | Bypass Upload → Foundation sem KS / handoff | P0 |
| AP-DOC2-07 | ChunkCandidate com embedding / vector | P0 |
| AP-DOC2-08 | OCR / LLM nesta sprint de arquitetura | P1 (escopo) |
| AP-DOC2-09 | Workers / filas / banco novo nesta fase | P1 (escopo) |
| AP-DOC2-10 | Adapter “god” (parse+chunk+persist) | P1 |
| AP-DOC2-11 | UI de processamento nesta PR | P2 (escopo) |

---

## 8. Capability Matrix

| Capability | DOC2-01 (desenho) | PR-DOC2-02+ (alvo) | Owner |
|------------|-------------------|--------------------|-------|
| Document Resolver | Arquitetura | Implementação | Document Processing |
| Parser adapters (6 formatos) | Contratos | Implementação por PR | Document Processing |
| Normalizer / Section / Block | Arquitetura | Runtime capability | Document Processing |
| Chunk Builder | Arquitetura | Candidatos reais | Document Processing |
| Handoff Foundation (portas públicas) | Mapeamento | Wiring composition | KS composition (sem alterar runtimes) |
| Persistência Document/Version/Chunk | Já existe | Intocado | Foundation |
| OCR | Non-goal | Épico futuro | Fora DOC-02 |
| Embeddings / Search I/O | Non-goal | Search futuro | Search |
| LLM / interpretação | Non-goal | Intelligence | Intelligence |

---

## 9. Non-goals (PR-DOC2-01 / fase DOC-02)

| Non-goal | Motivo |
|----------|--------|
| OCR | Fase futura (imagem/PDF escaneado) |
| Embeddings | Search Runtime I/O |
| LLM | Intelligence / fora do parse estrutural |
| Vetores | Search |
| Search | Runtime congelado |
| UI | Fora do mandato de processamento |
| Banco novo | Persistência canônica já existe |
| Workers | Sem orquestração assíncrona dedicada nesta fase |
| Filas | Sem message bus dedicado nesta fase |
| Alteração de runtimes congelados | Freeze oficial |
| Novo Bounded Context | Mandato DOC-02 |
| Formatos imagem/áudio/vídeo | Fora da sprint de formatos |

---

## 10. Governança G-DOC2-*

| ID | Decisão |
|----|---------|
| G-DOC2-01 | Document Processing é capability de adapters, não BC/runtime |
| G-DOC2-02 | Consome exclusivamente `file_ref` do Document Ingestion |
| G-DOC2-03 | Contrato canônico: `DocumentParserAdapter` |
| G-DOC2-04 | Handoff Foundation só via portas públicas `@/knowledge_layer` |
| G-DOC2-05 | Docs em `implementation/document_processing/` não movem ownership canônico |
| G-DOC2-06 | AV-DOC2-01 fecha desenho; implementação começa em PR-DOC2-02 |
| G-DOC2-07 | Formatos da fase: pdf, docx, pptx, txt, md, html |

---

## 11. Acceptance Criteria (desenho)

| # | Critério |
|---|----------|
| AC-DOC2-01 | Pipeline `file_ref` → … → Foundation documentado |
| AC-DOC2-02 | Ownership Upload / Processing / Foundation / Search / INT / LE explícito |
| AC-DOC2-03 | Adapter Architecture + `DocumentParserAdapter` definidos |
| AC-DOC2-04 | Componentes com responsabilidade única definidos |
| AC-DOC2-05 | DTOs públicos Structured* / ChunkCandidate / ParserMetadata / DocumentStructure |
| AC-DOC2-06 | Dependency Direction obrigatória e proibições |
| AC-DOC2-07 | Non-goals explícitos (OCR/embeddings/LLM/vetores/Search/UI/DB/workers/filas) |
| AC-DOC2-08 | Zero alteração de runtimes congelados no desenho |
| AC-DOC2-09 | Zero Bounded Context novo |
| AC-DOC2-10 | Mapeamento DTOs → portas públicas Foundation/Acquisition existente |
| AC-DOC2-11 | Epic Plan + Gate AV-DOC2-01 presentes |
| AC-DOC2-12 | Pronto para autorizar PR-DOC2-02 em desenho |

---

## 12. Architecture Checklist

| # | Item | Status |
|---|------|--------|
| C1 | Capability (não BC/runtime) | ✅ |
| C2 | Entrada só `file_ref` | ✅ |
| C3 | Pipeline completo | ✅ |
| C4 | Adapter Architecture | ✅ |
| C5 | 6 formatos da sprint | ✅ |
| C6 | Componentes SRP | ✅ |
| C7 | DTOs públicos | ✅ |
| C8 | Ownership matrix | ✅ |
| C9 | DD sem bypass | ✅ |
| C10 | AP-DOC2 / DOC2 invariantes | ✅ |
| C11 | Non-goals | ✅ |
| C12 | Zero alteração runtimes | ✅ |
| C13 | Zero novo runtime/BC | ✅ |
| C14 | Compatibilidade Foundation via portas públicas | ✅ |
| C15 | Roadmap PR-DOC2-* no Epic Plan | ✅ |

---

## 13. Relação com documentos canônicos

| Documento | Relação |
|-----------|---------|
| DOC-01 / Document Ingestion | Fornece `file_ref`; intocado |
| KA-01 / Acquisition | Orquestração intake preservada; DOC-02 preenche parse real |
| KL-04.1 / KL-04.2 | Pipeline e Chunk canônicos; DOC-02 produz candidatos compatíveis |
| PUB-01 / USER-01 | Import / Product Flow intocados |
| Channel Matrix | Formatos alinhados a `SUPPORTED_FORMATS` (subconjunto textual) |
| GOV-01 | Evolução só via gates/ARB |

---

## 14. Roadmap (visão)

Ver Epic Plan completo. Sequência resumida:

```
PR-DOC2-01 Document Processing Architecture   ← este documento
  → AV-DOC2-01 Architecture Gate
  → PR-DOC2-02 Document Processing Boundary + Resolver
  → PR-DOC2-03 Parser Adapters (TXT/MD/HTML)
  → PR-DOC2-04 Parser Adapters (PDF/DOCX/PPTX)
  → PR-DOC2-05 Section/Block/Chunk Pipeline
  → PR-DOC2-06 Foundation Handoff + Architecture Tests + Cleanup
```

---

*Mentor Concursos — Document Processing · DOC2-01 Architecture · 2026-08-07*
