# Sprint DOC2 — Matriz de Conformidade PR-DOC2 ↔ DOC2-01 / AV-DOC2-01

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-02 / Real Document Processing |
| **Sprint** | Sprint 2 — Boundary + Text Parsers (PR-DOC2-02) |
| **Após** | PR-DOC2-02 |
| **Uso** | Evidência de conformidade arquitetural |
| **Status** | Boundary materializado — `document-processing-boundary` |
| **Processing meta** | Document Processing `document-processing-boundary` · permanentes complete |
| **Próximo** | PR-DOC2-03 |

Esta matriz mapeia as PRs do DOC-02 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não altera Foundation / Search / Intelligence / CI / LE / Acquisition / Product Publication / Product Flow / Document Ingestion.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-DOC2-01** | Gate de desenho | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01** | Document Processing Architecture | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §1** | Capability (não BC/runtime) | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §2** | Pipeline file_ref→Foundation | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §3** | Ownership | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §4** | Adapter Architecture | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §5** | DTOs públicos | ● | ● | ○ | ○ | ○ | ○ |
| **DOC2-01 §6** | Dependency Direction | ● | ● | ○ | ○ | ○ | ○ |
| **DOC-01** | Document Ingestion (intacto · emite `file_ref`) | ● | ● | ○ | ○ | ○ | ○ |
| **KA-01** | Acquisition (intacto) | ● | ● | ○ | ○ | ○ | ○ |
| **PUB-01** | Product Publication (intacto) | ● | ● | ○ | ○ | ○ | ○ |
| **USER-01** | Product Flow (intacto) | ● | ● | ○ | ○ | ○ | ○ |
| **KL-01 / Boundary** | Porta `@/knowledge_layer` | ● | ● | ○ | ○ | ○ | ○ |
| **AV-KL-01** | Foundation preservada | ● | ● | ○ | ○ | ○ | ○ |
| **AV-SR-02** | Search preservado | ● | ● | ○ | ○ | ○ | ○ |
| **AV-INT-02** | Intelligence preservado | ● | ● | ○ | ○ | ○ | ○ |
| **AV-CI-01** | CI preservado | ● | ● | ○ | ○ | ○ | ○ |
| **AV-KA-01** | Acquisition preservado | ● | ● | ○ | ○ | ○ | ○ |
| **AV-PUB-01** | Product Publication preservado | ● | ● | ○ | ○ | ○ | ○ |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR (ainda)  
Coluna **02** = PR-DOC2-02 Boundary & Resolver.

---

## Invariantes DOC2 × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Capability fora do Knowledge Layer | DOC2-01 · G-DOC2-01 | PR-DOC2-02 | AT-DOC2-00 |
| Entrada exclusiva `file_ref` | DOC2-01 · DOC2-01 | PR-DOC2-02 | AT-DOC2-00 |
| Contrato `DocumentParserAdapter` | DOC2-01 §4 · G-DOC2-03 | PR-DOC2-02 (skeleton) | AT-DOC2-00 |
| Um formato → um adapter | DOC2-03 | PR-DOC2-02 (registro) | AT-DOC2-00 |
| DTOs sem Aggregates Foundation | DOC2-05 | PR-DOC2-02 | AT-DOC2-00 |
| Sem Runtime / BC novo | DOC2-07 · AP-DOC2-02 | Contínuo | AT-DOC2-00 |
| Runtimes congelados intocados | DOC2-06 · AP-DOC2-03 | Contínuo | AT-DOC2-00 |
| Sem OCR / embeddings / LLM | DOC2-08 | Contínuo | AT-DOC2-00 |
| Dependency Direction sem bypass | DOC2-01 §6 · AP-DOC2-* | PR-DOC2-02 | AT-DOC2-00 |
| Portas públicas KS apenas | G-DOC2-04 | Contínuo | AT-DOC2-00 |
| Document Ingestion intocado | Epic §12 | Contínuo | AT-DOC2-00 |
| Meta `document-processing-boundary` | PR-DOC2-02 | PR-DOC2-02 | AT-DOC2-00 |

---

## Conformidade AV-DOC2-01 (pós PR-DOC2-02)

| Observação / Gate | Tratamento |
|-------------------|------------|
| Boundary capability vs KL (P2-DOC2-LOC) | ✅ AT-DOC2-00 · `application/document_processing` |
| Dependency Direction Upload→…→LE | ✅ AT-DOC2-00 · factory KS + registry |
| Entrada exclusiva `file_ref` | ✅ Resolver |
| Adapter Architecture (6 formatos) | ✅ registrados · NOT_WIRED |
| Zero parsers reais nesta PR | ✅ AT-DOC2-00 · package.json |
| Zero Runtime / BC novo | ✅ |
| Permanentes + Acquisition + PUB + Flow + Ingestion congelados | ✅ AT-DOC2-00 |
| README aponta épico DOC-02 | ✅ sync parcial nesta PR (fechamento DOC2-DOC-01 em PR-DOC2-06) |
| Roadmap PR-DOC2-03+ habilitado | ✅ |

---

## P2 rastreados (AV-DOC2-01)

| ID | Destino | Estado pós PR-DOC2-02 |
|----|---------|------------------------|
| P2-DOC2-LOC | Path `application/document_processing` | ✅ Resolvido |
| P2-DOC2-WIRE | Wiring ExtractionNeed / ExtractedChunk | ⏳ PR-DOC2-06 |
| P2-DOC2-PDF-TEXT | Limites PDF textual | ⏳ PR-DOC2-04 |
| P2-DOC2-CHUNK-SIZE | Política ChunkCandidate | ⏳ PR-DOC2-05 |
| P2-DOC2-HTML-SAFE | Sanitização HTML | ⏳ PR-DOC2-03 |
| P2-DOC2-META | Flags processing/parser no channel | ⏳ ARB |
| DOC2-DOC-01 | README sync completo | ⏳ PR-DOC2-06 (parcial nesta PR) |

---

*Mentor Concursos — Document Processing · Conformity Matrix · PR-DOC2-02 · 2026-08-07*
