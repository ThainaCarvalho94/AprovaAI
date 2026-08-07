# Knowledge Layer — Runtime

Plataforma central de conhecimento do Mentor Concursos.

Documento canônico de arquitetura: [`KNOWLEDGE_LAYER_ARCHITECTURE.md`](./KNOWLEDGE_LAYER_ARCHITECTURE.md).  
Roadmap Sprint 1: [`../implementation/kl_sprint_1/KL_IMPLEMENTATION_01_EPIC_PLAN.md`](../implementation/kl_sprint_1/KL_IMPLEMENTATION_01_EPIC_PLAN.md).  
Aceite Sprint 1: [`../implementation/kl_sprint_1/SPRINT_1_ACCEPTANCE.md`](../implementation/kl_sprint_1/SPRINT_1_ACCEPTANCE.md).  
Gate final Sprint 1: [`../implementation/kl_sprint_1/AV_KL_01_ARCHITECTURE_VALIDATION.md`](../implementation/kl_sprint_1/AV_KL_01_ARCHITECTURE_VALIDATION.md).  
Aceite Sprint 2: [`../implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md`](../implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md).  
Matriz Sprint 2: [`../implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md`](../implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md).  
Aceite Sprint 3: [`../implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md`](../implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md).  
Matriz Sprint 3: [`../implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md`](../implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md).  
Aceite Sprint 4: [`../implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md`](../implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md).  
Matriz Sprint 4: [`../implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md`](../implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md).  
Planta física: [`persistence/PHYSICAL_PERSISTENCE_MODEL.md`](./persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3).  
Pipeline: [`processing/INGESTION_PIPELINE_ARCHITECTURE.md`](./processing/INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1).  
Publication: [`processing/PUBLICATION_ARCHITECTURE.md`](./processing/PUBLICATION_ARCHITECTURE.md) (KL-04.4).

---

## Status (PR-KL-08 + PR-SR-09 + PR-INT-11 + PR-CI-11 + PR-KA-09 + PR-PUB-13 + PR-USER-08 + PR-DOC-06)

**Foundation Runtime completa** — Sprint 1 encerrada (AV-KL-01 · `foundation-runtime-complete`).  
**Search Runtime completo** — Sprint 2 encerrada no runtime (PR-SR-09 · `search-runtime-complete`).  
**Intelligence Runtime completo** — Sprint 3 (`intelligence-runtime-complete` · AT-INT-00…10 · PR-INT-11).  
**Consumer Integration + LE** — Sprint 4 (`consumer-integration-complete` · AT-CI-00…10 · PR-CI-11).  
**Acquisition Runtime completo** — PRODUCT-IMPLEMENTATION-01 (`acquisition-runtime-complete` · AT-KA-00…08 · PR-KA-09).  
**Product Publication Runtime completo** — PRODUCT-02 (`product-publication-runtime-complete` · AT-PUB-00…11 · PR-PUB-13).  
**Product Flow (composição)** — PRODUCT-03 Sprint 5 (`product-flow-complete` · AT-USER-00…06 · PR-USER-08) — **não é runtime**.  
**Upload Service (aplicação)** — DOC-01 Sprint 3 (`document-ingestion-runtime-complete` · AT-DOC-00…05 · PR-DOC-06) — **fora** de `knowledge_layer/**`.

| PR | Entrega | Status |
|----|---------|--------|
| PR-KL-01…08 | Foundation Runtime | Concluída |
| PR-SR-01…PR-SR-09 | Search Runtime | Concluída |
| AV-INT-01 | Architecture Gate Intelligence | PASS WITH OBSERVATIONS |
| PR-INT-01…10 | Boundary → Architecture Tests | Concluída |
| PR-INT-11 | Final Cleanup & Docs Sync | Concluída |
| AV-CI-01 | Architecture Gate Consumer Integration | PASS WITH OBSERVATIONS |
| PR-CI-01…11 | Consumer Integration | Concluída |
| AV-KA-01 | Architecture Gate Knowledge Acquisition | PASS WITH OBSERVATIONS |
| PR-KA-01 | Acquisition Boundary | Concluída |
| PR-KA-02 | Acquisition Job Runtime | Concluída |
| PR-KA-03 | Validation Runtime | Concluída |
| PR-KA-04 | Normalization Runtime | Concluída |
| PR-KA-05 | Extraction Runtime | Concluída |
| PR-KA-06 | Publication Preparation Runtime | Concluída |
| PR-KA-07 | Knowledge Services Extension | Concluída |
| PR-KA-08 | Architecture Tests & Cleanup | Concluída |
| PR-KA-09 | Final Cleanup & Docs Sync | Concluída |
| AV-PUB-01 | Architecture Gate Product Publication | PASS WITH OBSERVATIONS |
| PR-PUB-01 | Product Publication Runtime Architecture | Concluída |
| PR-PUB-02 | Product Publication Boundary & Module Skeleton | Concluída |
| PR-PUB-03 | Library Conceptual Runtime | Concluída |
| PR-PUB-04 | Upload & Import Orchestration | Concluída |
| PR-PUB-05 | Job Queue & Visual Pipeline | Concluída |
| PR-PUB-06 | Publication Product Runtime | Concluída |
| PR-PUB-07 | History & Versioning Surface | Concluída |
| PR-PUB-08 | Monitoring Surface Runtime | Concluída |
| PR-PUB-09 | Knowledge Services Product Extension | Concluída |
| PR-PUB-10 | Connector Framework | Concluída |
| PR-PUB-11 | Format & OCR Channel Matrix | Concluída |
| PR-PUB-12 | Architecture Tests & Cleanup | Concluída |
| PR-PUB-13 | Final Cleanup & Docs Sync | Concluída |
| AV-USER-01 | Architecture Gate Real User Pipeline | PASS WITH OBSERVATIONS |
| PR-USER-01 | Real User Pipeline Architecture | Concluída |
| PR-USER-02 | Product Flow Boundary & Contracts | Concluída |
| PR-USER-03 | End-to-End Pipeline Projection | Concluída |
| PR-USER-04 | Architectural Event Contracts | Concluída |
| PR-USER-05 | Learning Refresh Orchestration | Concluída |
| PR-USER-06 | Consumer Refresh Composition | Concluída |
| PR-USER-07 | Architecture Tests & Cleanup | Concluída |
| PR-USER-08 | Final Cleanup & Docs Sync | Concluída |
| AV-DOC-01 | Architecture Gate Physical Upload | PASS WITH OBSERVATIONS |
| PR-DOC-01 | Physical Upload Architecture | Concluída |
| PR-DOC-02 | Upload Service Boundary (`application/upload`) | Concluída |
| PR-DOC-03 | Supabase Storage Provisioning (`user-uploads`) | Concluída |
| PR-DOC-04 | Upload Lifecycle + file_ref Emission | Concluída |
| PR-DOC-05 | KS Handoff Correlation | Concluída |
| PR-DOC-06 | Architecture Tests & Final Cleanup | Concluída |
| AV-DOC2-01 | Architecture Gate Document Processing | PASS WITH OBSERVATIONS |
| PR-DOC2-01 | Document Processing Architecture | Concluída |
| PR-DOC2-02 | Document Processing Boundary & Resolver (`application/document_processing`) | Concluída |

- Única porta pública de conhecimento: `@/knowledge_layer` (Knowledge Services · thin KL-07 + Search/Intelligence/Acquisition/Product Publication thin+)
- Upload físico: `application/upload` (fora do KL) · metadata `document-ingestion-runtime-complete` · `file_ref` canônico `storage://user-uploads/…` · handoff via `createImport` / `registerSource` / `createJob` · sem bytes / OCR / IA
- Document Processing: `application/document_processing` (fora do KL) · metadata `document-processing-boundary` · Resolver + Parser Registry · 6 adapters registrados `NOT_WIRED` · sem parse real / OCR / libs PDF/DOCX
- Search / Retrieval / Context / interpret / recommend / summary / graph / acquisition / productPublication só via Knowledge Services
- Embedding / Index / `createSearchRuntime` / `createIntelligenceRuntime` / `createAcquisitionRuntime` / `createProductPublicationRuntime` permanecem internos
- Schema `kl_intelligence` materializado; org. + Derived Lifecycle wired
- Interpretation + Signal Families A/B + Recommendation wired (efêmeros; sem IA / LE)
- Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais (`consumersWired.*.true`)
- Learning Engine orquestra via `fulfillDashboard` / `fulfillStudySession` / `fulfillCoach` / `fulfillReview` / `fulfillPractice` / `fulfillMentor` → Consumer Runtime → KS
- Guided Study = capability da Session (G-CI-06)
- Acquisition Runtime wired até Publication Preparation; exposto via `kl.acquisition` (sem upload/OCR/Publish de produto/persistence)
- Connector Framework estrutural (`kl.productPublication.connectors`) — todos disabled; sem auth/upload/I/O
- Channel Matrix estrutural (`kl.productPublication.channelMatrix`) — formatos/capabilities declarativos; OCR só declaração
- Asset permanece fora da superfície
- Suite Intelligence: `npm run test:kl-intelligence` = **AT-INT-00…AT-INT-10**
- Suite Consumer Integration: `npm run test:kl-ci` = **AT-CI-00…AT-CI-10**
- Suite Knowledge Acquisition: `npm run test:kl-acquisition` = **AT-KA-00…AT-KA-08**
- Suite Product Publication: `npm run test:kl-product-publication` = **AT-PUB-00…AT-PUB-11**
- Suite Product Flow: `npm run test:kl-product-flow` = **AT-USER-00…AT-USER-06**
- Product Flow boundary: `npm run test:kl-product-flow-boundary` = **AT-USER-00**
- Product Flow projection: `npm run test:kl-product-flow-projection` = **AT-USER-01**
- Product Flow events: `npm run test:kl-product-flow-events` = **AT-USER-02**
- Product Flow learning refresh: `npm run test:kl-product-flow-learning-refresh` = **AT-USER-03**
- Product Flow consumer refresh: `npm run test:kl-product-flow-consumer-refresh` = **AT-USER-04**
- Product Flow architecture: `npm run test:kl-product-flow-architecture` = **AT-USER-05**
- Product Flow docs sync: `npm run test:kl-product-flow-docs` = **AT-USER-06**
- Suite completa: `npm run test:kl` = AT-01…AT-10 + AT-SR-00…AT-SR-07 + **AT-SR-10** + AT-INT-00…AT-INT-10 + AT-CI-00…AT-CI-10 + **AT-KA-00…08** + **AT-PUB-00…11** + **AT-USER-00…06**
- Suite Document Ingestion + Processing: `npm run test:doc` = **AT-DOC-00…05** + **AT-DOC2-00**
- Upload boundary: `npm run test:doc-upload-boundary` = **AT-DOC-00**
- Storage provisioning: `npm run test:doc-storage-provisioning` = **AT-DOC-01**
- Upload lifecycle: `npm run test:doc-upload-lifecycle` = **AT-DOC-02**
- KS handoff: `npm run test:doc-knowledge-handoff` = **AT-DOC-03**
- Document Ingestion architecture: `npm run test:doc-architecture` = **AT-DOC-04**
- Document Ingestion docs sync: `npm run test:doc-docs` = **AT-DOC-05**
- Document Processing boundary: `npm run test:doc2-boundary` = **AT-DOC2-00**
- Agregado: `npm run test:all` = `test:kl` + `test:doc`

```
Product Consumers → Learning Engine → Consumer Integration → Knowledge Services
        ↓
Knowledge Intelligence → Search Runtime → Foundation Runtime

Acquisition Platform → Knowledge Services → Acquisition Runtime (encapsulado)

Product Publication → Knowledge Services → Product Publication Runtime
        ↓
Knowledge Services → Acquisition → Foundation
```

Runtimes permanentes (Foundation · Search · Intelligence · Consumer Integration · LE) encerrados como infraestrutura.  
Acquisition Runtime completo e intocado. Product Publication Runtime completo (`product-publication-runtime-complete` · `kl.productPublication.*` · PR-PUB-13).

Épico KA (infraestrutura de entrada): **PRODUCT-IMPLEMENTATION-01** (PR-KA-09 · `acquisition-runtime-complete`).  
Arquitetura KA: [`acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](./acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01).  
Gate KA: [`../implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md`](../implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md).  
Epic Plan KA: [`../implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md`](../implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md).

Épico PUB (encerrado no runtime): **PRODUCT-IMPLEMENTATION-02 — Product Publication Platform** (PR-PUB-13 · `product-publication-runtime-complete`).  
Arquitetura PUB: [`product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](./product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01).  
Gate: [`../implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md`](../implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md) (AV-PUB-01 · PASS WITH OBSERVATIONS).  
Aceite PUB: [`../implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md`](../implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md).  
Matriz PUB: [`../implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md`](../implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md).  
Epic Plan PUB: [`../implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md`](../implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md).

Épico USER (composição encerrada): **PRODUCT-IMPLEMENTATION-03 — Real User Knowledge Pipeline** (PR-USER-08 · `product-flow-complete` · AV-USER-02 preparado).  
Arquitetura USER: [`product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](./product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01).  
Gate: [`../implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md`](../implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md) (AV-USER-01 · PASS WITH OBSERVATIONS).  
Prep AV-USER-02: [`../implementation/product_flow/AV_USER_02_PREPARATION.md`](../implementation/product_flow/AV_USER_02_PREPARATION.md).  
PR-USER-02: [`../implementation/product_flow/PR_USER_02_PRODUCT_FLOW_BOUNDARY.md`](../implementation/product_flow/PR_USER_02_PRODUCT_FLOW_BOUNDARY.md).  
PR-USER-03: [`../implementation/product_flow/PR_USER_03_PIPELINE_PROJECTION.md`](../implementation/product_flow/PR_USER_03_PIPELINE_PROJECTION.md).  
PR-USER-04: [`../implementation/product_flow/PR_USER_04_EVENT_CONTRACTS.md`](../implementation/product_flow/PR_USER_04_EVENT_CONTRACTS.md).  
PR-USER-05: [`../implementation/product_flow/PR_USER_05_LEARNING_REFRESH_ORCHESTRATION.md`](../implementation/product_flow/PR_USER_05_LEARNING_REFRESH_ORCHESTRATION.md).  
PR-USER-06: [`../implementation/product_flow/PR_USER_06_CONSUMER_REFRESH_COMPOSITION.md`](../implementation/product_flow/PR_USER_06_CONSUMER_REFRESH_COMPOSITION.md).  
PR-USER-07: [`../implementation/product_flow/PR_USER_07_ARCHITECTURE_TESTS_CLEANUP.md`](../implementation/product_flow/PR_USER_07_ARCHITECTURE_TESTS_CLEANUP.md).  
PR-USER-08: [`../implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md`](../implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md).  
Aceite USER: [`../implementation/product_flow/SPRINT_USER_ACCEPTANCE.md`](../implementation/product_flow/SPRINT_USER_ACCEPTANCE.md).  
Matriz USER: [`../implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md`](../implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md).  
Epic Plan USER: [`../implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md`](../implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md).

Épico DOC-01 — Real Document Ingestion: **runtime complete** (PR-DOC-06 · `document-ingestion-runtime-complete` · fora do KL · AV-DOC-02 preparado).  
Arquitetura DOC: [`../implementation/document_ingestion/DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](../implementation/document_ingestion/DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01).  
Gate: [`../implementation/document_ingestion/AV_DOC_01_ARCHITECTURE_GATE.md`](../implementation/document_ingestion/AV_DOC_01_ARCHITECTURE_GATE.md) (AV-DOC-01 · PASS WITH OBSERVATIONS).  
Prep AV-DOC-02: [`../implementation/document_ingestion/AV_DOC_02_PREPARATION.md`](../implementation/document_ingestion/AV_DOC_02_PREPARATION.md).  
PR-DOC-02: [`../implementation/document_ingestion/PR_DOC_02_UPLOAD_SERVICE_BOUNDARY.md`](../implementation/document_ingestion/PR_DOC_02_UPLOAD_SERVICE_BOUNDARY.md).  
PR-DOC-03: [`../implementation/document_ingestion/PR_DOC_03_STORAGE_PROVISIONING.md`](../implementation/document_ingestion/PR_DOC_03_STORAGE_PROVISIONING.md).  
PR-DOC-04: [`../implementation/document_ingestion/PR_DOC_04_UPLOAD_LIFECYCLE.md`](../implementation/document_ingestion/PR_DOC_04_UPLOAD_LIFECYCLE.md).  
PR-DOC-05: [`../implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md`](../implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md).  
PR-DOC-06: [`../implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md`](../implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md).  
Aceite DOC: [`../implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md`](../implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md).  
Matriz DOC: [`../implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md`](../implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md).  
Epic Plan DOC: [`../implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md`](../implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md).  
Módulo Upload: `application/upload/**` (não faz parte de `knowledge_layer/**`).

Épico DOC-02 — Real Document Processing: **boundary** (PR-DOC2-02 · `document-processing-boundary` · fora do KL · parsers reais em PR-DOC2-03+).  
Arquitetura DOC2: [`../implementation/document_processing/DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md`](../implementation/document_processing/DOC2_01_DOCUMENT_PROCESSING_ARCHITECTURE.md) (DOC2-01).  
Gate: [`../implementation/document_processing/AV_DOC2_01_ARCHITECTURE_GATE.md`](../implementation/document_processing/AV_DOC2_01_ARCHITECTURE_GATE.md) (AV-DOC2-01 · PASS WITH OBSERVATIONS).  
PR-DOC2-02: [`../implementation/document_processing/PR_DOC2_02_BOUNDARY_AND_RESOLVER.md`](../implementation/document_processing/PR_DOC2_02_BOUNDARY_AND_RESOLVER.md).  
Aceite DOC2: [`../implementation/document_processing/SPRINT_DOC2_ACCEPTANCE.md`](../implementation/document_processing/SPRINT_DOC2_ACCEPTANCE.md).  
Matriz DOC2: [`../implementation/document_processing/SPRINT_DOC2_CONFORMITY_MATRIX.md`](../implementation/document_processing/SPRINT_DOC2_CONFORMITY_MATRIX.md).  
Epic Plan DOC2: [`../implementation/document_processing/DOCUMENT_PROCESSING_EPIC_PLAN.md`](../implementation/document_processing/DOCUMENT_PROCESSING_EPIC_PLAN.md).  
Módulo Document Processing: `application/document_processing/**` (não faz parte de `knowledge_layer/**`).

Arquitetura CI (permanente): [`integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](./integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md).  
Epic Plan Sprint 4: [`../implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md`](../implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md).  
PR-CI-11: [`../implementation/consumer_integration/PR_CI_11_FINAL_CLEANUP.md`](../implementation/consumer_integration/PR_CI_11_FINAL_CLEANUP.md).

---

## Namespace oficial

| Camada | Caminho | Papel |
|--------|---------|--------|
| **Knowledge Layer Runtime** | `knowledge_layer/**` · `@/knowledge_layer` | Conhecimento operacional versionado |
| **Upload Service (aplicação)** | `application/upload/**` | Orquestração de upload físico (fora do KL · PR-DOC-06 · `document-ingestion-runtime-complete`) |
| **Document Processing (aplicação)** | `application/document_processing/**` | Capability de adapters (fora do KL · PR-DOC2-02 · `document-processing-boundary`) |
| Contest knowledge (intocado) | `services/knowledge.service` · `repositories/knowledge.repository` | Taxonomia pedagógica de concurso |
| LE Contest port (intocado) | `learning_engine/internal/knowledge.port` | Adapter interno do LE → Contest knowledge |

**G-01:** sem reexport, alias ou compartilhamento de namespace entre KL Runtime e Contest `knowledge*`.

---

## Estrutura do módulo

```
knowledge_layer/
├── index.ts              ← única superfície pública (@/knowledge_layer)
├── ports/                ← contratos públicos estáveis (PR-KL-06 + Search thin)
├── services/             ← Knowledge Services (PR-KL-06 + PR-SR-07)
├── factories/            ← composição de Services
├── internal/             ← adapters internos (reservado Foundation)
├── core/                 ← Aggregates & Freeze Rules (PR-KL-03)
├── processing/           ← Ingestion Job + Publication Eligibility
├── repositories/         ← catálogo físico + contratos Aggregate / Job / Eligibility
├── search/               ← Search Runtime (interno; PR-SR-01…09 · complete)
├── intelligence/         ← Intelligence Runtime (interno; PR-INT-01…11 · complete)
├── types/                ← tipos internos (persistência estrutural)
├── constants/            ← constantes (schemas / estruturas)
├── utils/                ← utilitários internos (reservado)
├── tests/                ← test:kl-* (AT-01…AT-10 + AT-SR-* + AT-INT-00…10)
├── domain/               ← docs KL-02A (não runtime)
├── persistence/          ← docs KL-03 (não runtime)
├── architecture/         ← docs de revisão (não runtime)
├── integration/          ← docs CI-01 (consumo — permanente)
├── acquisition/          ← Acquisition Runtime (interno; complete · PR-KA-09) + docs KA-01
├── product_publication/  ← Product Publication Runtime (interno; PR-PUB-13 product-publication-runtime-complete) + docs PUB-01
└── product_flow/         ← Product Flow composition (NÃO runtime; PR-USER-08 product-flow-complete) + docs USER-01
```

---

## API pública (`@/knowledge_layer`)

| Export | Papel |
|--------|--------|
| `KNOWLEDGE_LAYER_RUNTIME` | Identidade / fase do runtime |
| `createKnowledgeServices()` | Factory → fachada KnowledgeService |
| `create*Service()` | Constructors dos services nomeados |
| `*ServicePort` / DTOs públicos | Contratos estáveis (ports) |
| `kl.search.search` / `kl.retrieval.retrieve` / `kl.context.assembleContext` | Search thin+ (PR-SR-07) |
| `kl.intelligence.interpret` / `kl.recommendation.recommend` / `kl.derived.summary|graph` | Intelligence thin+ (PR-INT-09) |
| `KlServiceError` | Erros de superfície (NOT_WIRED, NOT_ELIGIBLE, …) |

**Não exportado:** Aggregates, Repositories, Rows físicas, Asset, Embedding/Index, `createSearchRuntime`, `createIntelligenceRuntime`, `intelligence/**`, entidades internas.

---

## Boundary Freeze

### Fluxo permitido

```
Applications / Learning Engine (futuro)
        │  import exclusivo de @/knowledge_layer
        ▼
┌───────────────────────────────────────┐
│  API PÚBLICA  (@/knowledge_layer)     │
│  · Knowledge Services                 │
│  · Ports / DTOs públicos              │
└───────────────────────────────────────┘
```

### Fluxo proibido

- `app/**` / `modules/**` / `components/**` → `knowledge_layer/internal|core|processing|repositories|services|ports|factories|search|intelligence|…`
- `learning_engine/**` → internos da KL
- `knowledge_layer/**` → `@/learning_engine` (KL ↛ LE), **exceto** `knowledge_layer/product_flow/**` (PR-USER-02: composição pode usar barrels `@/knowledge_layer` + `@/learning_engine`)
- Reexportar Contest `knowledgeService` / `knowledgeRepository` / `knowledgePort` como KL

Enforcement: ESLint `no-restricted-imports` + `npm run test:kl` (AT-01…AT-10 + AT-SR-* + AT-INT-00…10 + AT-USER-00).

---

## Responsabilidades

| Área | Responsabilidade | Sprint |
|------|------------------|--------|
| `ports/` | Contratos públicos estáveis | PR-KL-06 / PR-SR-07 / PR-INT-09 |
| `services/` | Porta pública Knowledge Services | PR-KL-06 / PR-SR-07 / PR-INT-09 |
| `factories/` | Composição de dependências | PR-KL-06 / PR-SR-07 / PR-INT-09 |
| `core/` | Aggregates, Freeze, ownership canônico | PR-KL-03 |
| `processing/` | Ingestion Job + Publication Eligibility | PR-KL-04/05 |
| `repositories/` | Acesso a `kl_*` schemas + contratos | PR-KL-02+ |
| `search/` | Search Runtime (interno) | PR-SR-01…09 |
| `intelligence/` | Intelligence Runtime (interno · complete) | PR-INT-01…11 |
| `internal/` | Ports/adapters internos Foundation | pós-Sprint 1 |

Learning Engine **consome** a Knowledge Layer (futuro); **nunca** a implementa.  
Knowledge Layer **não conhece** Learning Engine.

### Runtime Metadata

| Runtime | Constante | Status |
|---------|-----------|--------|
| Foundation | `KNOWLEDGE_LAYER_RUNTIME` | `foundation-runtime-complete` |
| Search | `SEARCH_RUNTIME` | `search-runtime-complete` |
| Intelligence | `KNOWLEDGE_INTELLIGENCE_RUNTIME` | `intelligence-runtime-complete` · `wired: true` · `kl_intelligence` |
| Acquisition | `KNOWLEDGE_ACQUISITION_RUNTIME` | `acquisition-runtime-complete` · `wired: true` · PR-KA-09 |
| Product Publication | `PRODUCT_PUBLICATION_RUNTIME` | `product-publication-runtime-complete` · `library/import/monitoring/publication/history/monitoringSurface/connectorFramework/channelMatrix: true` · `knowledgeServices/publicApi: true` · PR-PUB-13 |
| Product Flow (composição) | `PRODUCT_FLOW` | `product-flow-complete` · `projection/events/learningRefresh/consumerRefresh: true` · `execution/eventBus/ui: false` · PR-USER-08 · **não é runtime** |

---

## Decisões Pré-PR / Sprint

| ID | Decisão |
|----|----------|
| **G-01** | Runtime sob `knowledge_layer/**`, distinto de Contest `knowledge*` |
| **G-02** | Sprint 1 = Foundation only |
| **G-03** | Política conservadora: nenhum consumidor real até Freeze + Publication eligibility |
| **G-04** | Thin KL-07 scaffold = Knowledge Services em `@/knowledge_layer` |
| **G-SR-01** | Search Runtime isolado; só via Knowledge Services |
| **G-INT-01** | Intelligence Runtime sob `knowledge_layer/intelligence/**` |
| **G-INT-02** | Sprint 3 sem LE/Mentor wiring |
| **G-PUB-01** | Product Publication sob `knowledge_layer/product_publication/**`; só via KS |

---

*Mentor Concursos — Knowledge Layer · PR-KL-08 · PR-SR-09 · PR-INT-11 · PR-CI-11 · PR-KA-09 · PR-PUB-13 · PR-USER-08 · product-flow-complete*
