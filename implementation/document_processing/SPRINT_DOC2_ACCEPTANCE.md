# Sprint DOC2 — Acceptance Criteria (DOC-02)

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint DOC2 — Real Document Processing Acceptance Criteria |
| **Epic** | DOC-02 / Real Document Processing |
| **Tipo** | Critérios formais de aceite |
| **Status** | Em progresso — pós PR-DOC2-02 (`document-processing-boundary`) |
| **Arquiteturas de referência** | DOC2-01 · AV-DOC2-01 · DOC-01 · KA-01 · PUB-01 · USER-01 |
| **Plano técnico** | [`DOCUMENT_PROCESSING_EPIC_PLAN.md`](./DOCUMENT_PROCESSING_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_DOC2_CONFORMITY_MATRIX.md`](./SPRINT_DOC2_CONFORMITY_MATRIX.md) |
| **Gates** | AV-DOC2-01 (PASS WITH OBSERVATIONS) |
| **Processing meta** | `document-processing-boundary` · PR-DOC2-02 |

---

## Checklist PR-DOC2-01…06

| PR | Nome | Status |
|----|------|--------|
| **PR-DOC2-01** | Document Processing Architecture | ✅ |
| **PR-DOC2-02** | Document Processing Boundary & Resolver | ✅ |
| **PR-DOC2-03** | Parser Adapters (TXT / Markdown / HTML) | ⏳ |
| **PR-DOC2-04** | Parser Adapters (PDF / DOCX / PPTX) | ⏳ |
| **PR-DOC2-05** | Section / Block / Chunk Pipeline | ⏳ |
| **PR-DOC2-06** | Foundation Handoff + Architecture Tests + Cleanup | ⏳ |

---

## Acceptance Criteria DOC-02 (AC-DOC2-01…10)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC2-01** | Capability fora do Knowledge Layer | DOC2-01 · AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-02** | Entrada exclusiva `file_ref` | DOC2-01 · AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-03** | Contrato `DocumentParserAdapter` | DOC2-01 §4 · AT-DOC2-00 | Crítica | ✅ (skeleton) |
| **AC-DOC2-04** | Dependency Direction sem bypass | DOC2-01 §6 · AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-05** | DTOs públicos sem Aggregates | DOC2-01 §5 · AT-DOC2-00 | Crítica | ✅ (skeleton) |
| **AC-DOC2-06** | Sem Runtime / BC novo | AV-DOC2-01 · AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-07** | Runtimes congelados intocados | AT-DOC2-00 · diff | Crítica | ✅ |
| **AC-DOC2-08** | Non-goals OCR/LLM/embeddings | DOC2-01 §9 · AT-DOC2-00 | Alta | ✅ |
| **AC-DOC2-09** | Seis formatos da sprint cobertos (adapters) | G-DOC2-07 · AT-DOC2-00 | Alta | ✅ (registrados) |
| **AC-DOC2-10** | Handoff Foundation via portas públicas | DOC2-01 §5.7 | Crítica | ⏳ PR-DOC2-06 |

---

## Critérios de Aceitação — Sprint 2 Boundary (PR-DOC2-02)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC2-S2-01** | Boundary `application/document_processing/**` isolada | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-02** | Metadata `document-processing-boundary` | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-03** | Services Resolver / Registry / Processing | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-04** | Ports + DTOs estruturais | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-05** | Factory `createDocumentProcessing(KS, Registry)` | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-06** | Seis adapters registrados `NOT_WIRED` | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-07** | Imports proibidos (internals KL / CI / LE / Upload) | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-08** | Somente porta pública `@/knowledge_layer` | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-09** | Nenhum parser / lib PDF/DOCX/OCR | AT-DOC2-00 | Crítica | ✅ |
| **AC-DOC2-S2-10** | Docs PR-DOC2-02 + Epic + Matrix + README | este doc | Alta | ✅ |

---

## Non-goals (esta fase)

OCR · Embeddings · LLM · Vetores · Search · UI · Banco novo · Workers · Filas · Parsers reais · Alteração de runtimes congelados · Novo BC.

---

*Mentor Concursos — Document Processing · Sprint DOC2 Acceptance · 2026-08-07*
