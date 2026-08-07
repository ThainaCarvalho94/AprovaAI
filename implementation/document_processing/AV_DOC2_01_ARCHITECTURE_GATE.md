# AV-DOC2-01 — Architecture Gate DOC2-01 (Document Processing Design)

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-02 / Real Document Processing |
| **Gate** | AV-DOC2-01 / Architecture Gate DOC2-01 |
| **Sprint** | Sprint 1 — Document Processing Architecture |
| **Tipo** | Architecture Review Board — validação do **desenho** |
| **Documento auditado** | [`DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md`](./DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md) (DOC2-01 / PR-DOC2-01) |
| **Epic Plan** | [`DOCUMENT_PROCESSING_EPIC_PLAN.md`](./DOCUMENT_PROCESSING_EPIC_PLAN.md) |
| **Pré-requisitos** | Document Ingestion Runtime (`document-ingestion-runtime-complete`) · Foundation · Search · Intelligence · CI · LE · Acquisition · Product Publication · Product Flow |
| **Antes de** | Sprint 2 — Document Processing Boundary + Resolver (PR-DOC2-02) |
| **Fecha** | Fase de desenho do Document Processing |
| **Não fecha** | Parsers · OCR · embeddings · LLM · UI · workers · filas · AV-DOC2-02…03 |
| **Autoriza (se PASS)** | Início da Sprint 2 / PR-DOC2-02 sob DOC-02 (sem implementação nesta gate) |
| **Data** | 2026-08-07 |
| **Veredito** | **PASS WITH OBSERVATIONS** (proposta ARB · 2026-08-07) |
| **Autorização** | **PR-DOC2-02 — Document Processing Boundary + Resolver** liberado em desenho (condicionado à ratificação) |

Este gate **não implementa código**, **não cria parsers**, **não cria OCR**, **não cria embeddings**, **não cria LLM**, **não cria vetores**, **não cria Search**, **não cria UI**, **não cria banco novo**, **não cria workers**, **não cria filas**, **não cria novos runtimes**, **não cria novos bounded contexts**, **não redesenha** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration, Acquisition Runtime, Product Publication Runtime, Product Flow nem Document Ingestion.

---

## 1. Mandato

Auditar se DOC2-01 / PR-DOC2-01 é **suficiente e seguro** para iniciar a construção da capability de processamento real de documentos:

1. Conformidade com KL-01…KL-04.4, KL-SR-01, KL-INT-01, CI-01, KA-01, PUB-01, USER-01, DOC-01, LE, GOV-01  
2. Preservação integral de **todos** os runtimes permanentes e de produto já completos  
3. Document Processing como **capability** (não BC / não runtime)  
4. Entrada exclusiva via `file_ref` do Document Ingestion  
5. Pipeline `file_ref` → Resolver → Parser → Structured → Section → Block → Chunk → Foundation  
6. Contrato canônico `DocumentParserAdapter` + 6 formatos da sprint  
7. Componentes com responsabilidade única  
8. DTOs públicos sem expor Aggregates Foundation  
9. Ownership Upload / Processing / Foundation / Search / INT / LE  
10. Dependency Direction obrigatória + proibições  
11. Non-goals (OCR/embeddings/LLM/vetores/Search/UI/DB/workers/filas)  
12. Capability Matrix + Epic Plan executável (PR-DOC2-01…06)  
13. Anti-padrões AP-DOC2-* e invariantes DOC2-*  
14. Nenhum runtime novo / nenhum Bounded Context novo  
15. Handoff Foundation só via portas públicas existentes  
16. Porta pública Knowledge exclusivamente `@/knowledge_layer`  

---

## 2. Escopo auditado

| Artefato | Papel |
|----------|-------|
| DOC2-01 Document Processing Architecture | Desenho completo |
| DOCUMENT_PROCESSING_EPIC_PLAN | Sequência de sprints + roadmap PR-DOC2-* |
| DOC-01 / Document Ingestion | Fonte de `file_ref` — preservada |
| KA-01 / Acquisition Runtime | Orquestração intake — preservada |
| KL-04.1 / KL-04.2 | Pipeline e Chunk — canônicos |
| Foundation / Search / INT / CI / LE / PUB / Flow | Permanentes — preservados |

### Fora do mandato deste Gate

- Código / adapters / parsers reais  
- OCR / embeddings / LLM / workers / filas  
- AV-DOC2-02…03 (gates de implementação)  
- Alteração de contratos públicos Acquisition/Foundation  

---

## 3. Checklist G1–G20

| # | Critério | Evidência DOC2-01 / Epic | Resultado |
|---|----------|--------------------------|-----------|
| G1 | Capability (não BC / não runtime) | §0 · §1.1 · G-DOC2-01 | ✅ |
| G2 | Entrada exclusiva `file_ref` | §1.4 · §2.3 · DOC2-01 | ✅ |
| G3 | Pipeline completo até Foundation | §2.1–2.3 | ✅ |
| G4 | Ownership sem redistribuir canônico | §3 | ✅ |
| G5 | Adapter Architecture + DocumentParserAdapter | §4.1–4.2 | ✅ |
| G6 | Seis formatos da sprint definidos | §2.4 · G-DOC2-07 | ✅ |
| G7 | Componentes SRP | §4.3 | ✅ |
| G8 | DTOs públicos Structured* / ChunkCandidate / Metadata / Structure | §5 | ✅ |
| G9 | DTOs não expõem Aggregates Foundation | §5 · DOC2-05 | ✅ |
| G10 | Mapeamento → portas públicas existentes | §5.7 | ✅ |
| G11 | Dependency Direction DOC-02 | §6.1 | ✅ |
| G12 | Direções proibidas / sem bypass | §6.3 · AP-DOC2-* | ✅ |
| G13 | Zero alteração de runtimes congelados no desenho | Header · DOC2-06 · AP-DOC2-03 | ✅ |
| G14 | Zero novo runtime / Bounded Context | Header · DOC2-07 · AP-DOC2-02 | ✅ |
| G15 | Porta pública exclusivamente `@/knowledge_layer` | Header · G-DOC2-04 | ✅ |
| G16 | Non-goals (OCR/embeddings/LLM/vetores/Search/UI/DB/workers/filas) | §9 | ✅ |
| G17 | Invariantes DOC2-* + anti-padrões AP-DOC2-* | §6.4 · §7 | ✅ |
| G18 | Capability Matrix + roadmap PR-DOC2-02…06 | §8 · §14 · Epic Plan | ✅ |
| G19 | Acceptance Criteria + Architecture Checklist | §11–12 | ✅ |
| G20 | Document Ingestion intocado (só consumo de `file_ref`) | Header · §0 · Epic §12 | ✅ |

**Score checklist:** 20 / 20.

---

## 3A. Resultado por seção (mandato ARB)

| # | Seção | Resultado | Evidência |
|---|-------|-----------|-----------|
| 1 | Boundary capability vs runtimes / BC | **PASS** | DOC2-01 §0–1 · §3.2 |
| 2 | Dependency Direction Upload→…→LE | **PASS** | DOC2-01 §2 · §6 · Epic §3 |
| 3 | `file_ref` como única entrada | **PASS** | §2.3 · DOC2-01 · DOC-01 |
| 4 | Adapter Architecture | **PASS** | §4 — contrato + 6 adapters |
| 5 | Componentes SRP | **PASS** | §4.3 |
| 6 | DTOs públicos + mapeamento Foundation | **PASS** | §5 · §5.7 |
| 7 | Runtime Preservation | **PASS** | Header · G13 · AP-DOC2-03 |
| 8 | Non-goals Sprint 1 | **PASS** | §9 · pasta só arquitetura |
| 9 | Roadmap PR-DOC2-02…06 | **PASS** | §14 · Epic Plan §6 |
| 10 | Checklist arquitetural completo | **PASS** | DOC2-01 C1–C15 · Gate G1–G20 = 20/20 |

**Conformidade:** ✅ integral.  
**Readiness:** ✅ pronto para PR-DOC2-02 (após ratificação).

---

## 4. Dimensões de avaliação

| Dimensão | Score | Nota |
|----------|------:|------|
| Boundary (capability vs BC/runtime) | 10 | Explicitamente capability; sem BC novo |
| Dependency Direction | 10 | Cadeia obrigatória + proibições explícitas |
| Pipeline Alignment | 9.5 | Alinhado a DOC-01 / KA / KL-04 sem redesign |
| Ownership | 9.5 | Canônico preservado; Processing bem delimitado |
| Runtime Preservation | 10 | Zero redesign de permanentes / Acquisition / PUB / Flow / Ingestion |
| Adapter Design | 10 | Contrato único + 6 formatos da sprint |
| DTO Surface | 9.5 | Públicos e mapeáveis; handoff via portas existentes |
| Public Ports | 10 | KS só `@/knowledge_layer`; sem Aggregates |
| Maintainability | 9.5 | Epic Plan 3 sprints · PR-DOC2-01…06 · AP/G-DOC2 |
| Architecture Compliance | 10 | KL / KA / PUB / USER / DOC / CI / LE / GOV preservados |
| Technical Debt | 9.0 | Zero P0/P1 de desenho; P2 rastreados |
| **Média** | **9.7** | Critério: ≥ 8 e zero P0 de desenho |

---

## 5. Achados

### P0 (bloqueantes)

Nenhum.

### P1

Nenhum.

### P2 (rastreio)

| ID | Item | Destino |
|----|------|---------|
| P2-DOC2-LOC | Path físico do módulo (`application/document_processing` vs composition package) | PR-DOC2-02 — fora dos runtimes congelados |
| P2-DOC2-WIRE | Forma exata do wiring composition → `ExtractionNeed` / `ExtractedChunk` sem mutar Acquisition Runtime | PR-DOC2-06 — só portas públicas |
| P2-DOC2-PDF-TEXT | Limites de PDF textual vs PDF escaneado (falha estrutural tipada; OCR fora) | PR-DOC2-04 |
| P2-DOC2-CHUNK-SIZE | Política de tamanho/overlap de `ChunkCandidate` | PR-DOC2-05 — sem embeddings |
| P2-DOC2-HTML-SAFE | Política de sanitização HTML (sem execução / sem fetch remoto) | PR-DOC2-03 |
| P2-DOC2-META | Se/quando flags `processing`/`parser` no meta/channel mudam | ARB + PR dedicada — sem I/O no KL |
| DOC2-DOC-01 | README apontar épico DOC-02 / `implementation/document_processing/` | PR-DOC2-06 |

---

## 6. Verificações de anti-padrões

| Anti-padrão | Presente no desenho? |
|-------------|----------------------|
| Parser dentro de Foundation Runtime | **Não** |
| Novo Bounded Context | **Não** |
| Alteração Foundation/Search/INT/CI/Acquisition/PUB/Flow/Ingestion | **Não** |
| Expor Aggregates Foundation na superfície DOC-02 | **Não** |
| Bytes / path local como contrato público KS | **Não** |
| Bypass Upload → Foundation | **Não** |
| ChunkCandidate com embedding / vector | **Não** |
| OCR / embeddings / LLM nesta sprint | **Não** |
| Workers / filas / banco novo nesta fase | **Não** |
| Adapter “god” (parse+chunk+persist) | **Não** (SRP explícito) |
| Segunda porta pública de conhecimento | **Não** |
| Reabrir Document Ingestion | **Não** |

---

## 7. Critérios de veredito

| Veredito | Condição | Aplicação |
|----------|----------|-----------|
| **PASS** | G1–G20; sem observações materiais | — |
| **PASS WITH OBSERVATIONS** | G1–G20; apenas P2 | **Proposto / ratificável** |
| **FAIL** | Qualquer P0/P1 de desenho ou G falho | Bloqueia Sprint 2 |

### Condições para autorizar Sprint 2 / PR-DOC2-02 — **satisfeitas**

1. ARB ratifica **PASS WITH OBSERVATIONS** ✅ (proposta 2026-08-07)  
2. Nenhum P0/P1 aberto ✅  
3. DOC2-01 e Epic Plan permanecem a referência canônica ✅  
4. Nenhuma alteração de contrato dos runtimes congelados introduzida no desenho ✅  
5. Porta pública Knowledge permanece `@/knowledge_layer` ✅  
6. Entrada exclusiva `file_ref` ✅  
7. Capability ≠ BC / ≠ runtime ✅  
8. Handoff Foundation só via portas públicas ✅  

---

## 8. Autorizações

| Autorizado | Não autorizado ainda |
|------------|----------------------|
| **PR-DOC2-02 — Document Processing Boundary + Resolver** (desenho → implementação sob DOC2-01) | Parsers reais nesta gate |
| Detalhamento de PRs da Sprint 2 | AV-DOC2-02…03 |
| Docs de implementação por PR | OCR / embeddings / LLM |
| Contrato `DocumentParserAdapter` em código (skeleton) | Workers / filas / banco novo |
| | Mudança de runtimes congelados |
| | Novo runtime / Bounded Context |
| | UI de processamento |

---

## 9. Conformidade com a Dependency Direction

### Cadeia obrigatória (DOC2-01 §6.1)

```
Upload Service → Knowledge Services → Document Processing
  → Foundation → Search → Intelligence → Learning Engine
```

### Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### Avaliação

| Pergunta | Resposta |
|----------|----------|
| Há bypass Upload → Foundation? | **Não** |
| Document Processing chama Search/INT/LE? | **Não** |
| Knowledge importa Storage? | **Não** (resolver fora do KL) |
| DTOs vazam Aggregates? | **Não** |
| Cadeia pós-estrutura reutiliza portas públicas? | **Sim** |
| Document Ingestion alterado? | **Não** |

---

## 10. Preservação de runtimes

| Runtime / composição | Alterado no desenho? |
|-----------------------|----------------------|
| Foundation Runtime | **Não** |
| Search Runtime | **Não** |
| Intelligence Runtime | **Não** |
| Consumer Integration | **Não** |
| Acquisition Runtime | **Não** |
| Product Publication Runtime | **Não** |
| Product Flow | **Não** |
| Document Ingestion | **Não** |
| Learning Engine | **Não** |
| Knowledge Services contratos públicos | **Não** (apenas consumo futuro via portas existentes) |

---

## 11. Veredito final

```
╔══════════════════════════════════════════════════════════╗
║  AV-DOC2-01 — PASS WITH OBSERVATIONS (proposta ARB)      ║
║  Score checklist: 20/20 · Média dimensional: 9.7         ║
║  P0: 0 · P1: 0 · P2: 7 (rastreio)                        ║
║  Autoriza: PR-DOC2-02 — Boundary + Resolver              ║
╚══════════════════════════════════════════════════════════╝
```

### Observações materiais (não bloqueantes)

1. Path físico do módulo e wiring composition ficam para PR-DOC2-02 / PR-DOC2-06 (sem mutar Acquisition Runtime).  
2. PDF escaneado falha de forma tipada; OCR permanece fora do épico.  
3. Política de tamanho de chunk e sanitização HTML são decisões de implementação.  
4. Sync README (DOC2-DOC-01) no cleanup do épico.

---

## 12. Próximo passo

Após ratificação ARB:

1. Iniciar **PR-DOC2-02 — Document Processing Boundary + Resolver**  
2. Manter DOC2-01 como referência canônica  
3. Não tocar runtimes congelados em `knowledge_layer/**`  
4. Preparar evidências para AV-DOC2-02 ao fechar boundary + parsers textuais  

---

## 13. Síntese

A arquitetura DOC2-01 estabelece Document Processing como capability de adapters que consome `file_ref` do Document Ingestion e produz estrutura compatível com Foundation via portas públicas existentes — sem reabrir Foundation, Search, Intelligence, Consumer Integration, Acquisition, Product Publication, Product Flow ou Document Ingestion, e sem criar Bounded Context novo.

Observações P2 (local do módulo, wiring, limites PDF, chunk size, HTML safe, flags meta, README) não bloqueiam a Sprint 2 e devem ser tratadas nos desenhos de implementação subsequentes.

**AV-DOC2-01 — PASS WITH OBSERVATIONS.** Sprint 2 — Document Processing Boundary está **autorizada em desenho**. Runtimes permanentes permanecem fechados. Sem implementação, sem parsers, sem OCR nesta gate.

---

*Mentor Concursos — Document Processing · AV-DOC2-01 Architecture Gate · PASS WITH OBSERVATIONS · 2026-08-07*
