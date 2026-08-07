# PR-PUB-05 — Job Queue & Visual Pipeline Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-05 |
| **Sprint** | Sprint 4 — Job Queue & Visual Pipeline |
| **Tipo** | Runtime de projeção visual (sem execução) |
| **Status** | Implementado |
| **Runtime** | `monitoring-runtime` |
| **Depende de** | PR-PUB-04 |
| **Próximo** | PR-PUB-06 — Publication Product Runtime |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · AT-PUB-03 |

---

## Objetivo

Criar a camada responsável por acompanhar o progresso dos Imports.

Ela apenas representa visualmente o pipeline.  
Nunca executa Validation.  
Nunca executa Normalization.  
Nunca executa Extraction.  
Nunca executa Publication Preparation.  
Nunca executa Publication.  
Nunca executa upload físico / Storage / OCR / processing.

---

## Escopo

1. Pipeline visual: `Queued → Waiting Validation → … → Completed | Failed`
2. `MonitoringService` wired (`createProjection` · `updateProjection` · `resolveProjection` · `listProjections` · `resolvePipeline` · `getProgress`)
3. Ports: `MonitoringRepositoryPort` · `MonitoringReadPort` · `MonitoringWritePort` · `AcquisitionMonitoringPort`
4. DTOs: `PipelineProjection` · `PipelineStage` · `PipelineProgress` · `MonitoringView` · `JobProjection`
5. Histórico append-only de projeções
6. Integração exclusiva via `knowledgeServices.acquisition.resolveJob`
7. Runtime metadata `monitoring-runtime`
8. AT-PUB-03 + atualização AT-PUB-00/01/02 · suites `test:kl-product-publication` / `test:kl`
9. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload físico / Storage / Supabase Storage / migrations
- OCR / processamento de arquivos / parsing
- Publication de produto / UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Knowledge Acquisition Runtime (permanece `acquisition-runtime-complete`, intocado)
- Acesso direto a `createAcquisitionRuntime` / `acquisition/**`
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime
- PublicationService / HistoryService / ProductPublicationService (permanecem `NOT_WIRED`)

---

## Pipeline Visual

```
Queued
  ↓
Waiting Validation
  ↓
Waiting Normalization
  ↓
Waiting Extraction
  ↓
Waiting Publication Preparation
  ↓
Ready For Publication
  ↓
Completed
  ↓
Failed
```

Os estados são projeções do Acquisition Runtime (via KS). Failed não marca intermediários como reached.

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle / mapping | `monitoring.service.ts` · `monitoring-lifecycle.ts` |
| Ports | `monitoring-read` · `monitoring-write` · `monitoring-repository` · `monitoring.port` · `acquisition-monitoring.port` |
| Store | `internal/in-memory-monitoring-store.ts` |
| Adapter KS | `internal/acquisition-monitoring.adapter.ts` |
| KS thin read | `AcquisitionServicePort.resolveJob` (leitura exclusiva) |
| DTOs | `PipelineProjection` · `PipelineStage` · `PipelineProgress` · `MonitoringView` · `JobProjection` · `MonitoringNeed` |
| Runtime meta | `status: monitoring-runtime` · `monitoring: true` · `library: true` · `import: true` |
| Factory | Wire Monitoring store + KS acquisition monitoring adapter (KS compartilhado) |
| Testes | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · AT-PUB-03 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Services

### MonitoringService

| Método | Papel |
|--------|-------|
| `createProjection` | Cria projeção consultando KS.resolveJob |
| `updateProjection` | Atualiza estágio a partir do Job Acquisition |
| `resolveProjection` | Resolve projeção atual (local) |
| `listProjections` | Lista do escopo |
| `resolvePipeline` | Pipeline visual (mesmo estágio projetado) |
| `getProgress` | Progresso (% / flags de estágio) |
| `getMonitoring` | Visão agregada (sem verdade de Job) |
| `resolveJobProjection` | Projeção compacta do Job |

---

## Integração com Knowledge Services

```
Product Publication MonitoringService
  → AcquisitionMonitoringPort (Pick resolveJob)
  → createAcquisitionMonitoringAdapter
  → createKnowledgeServices().acquisition.resolveJob
  → Acquisition Runtime getJob (encapsulado; leitura)
```

- Consumo exclusivo: `resolveJob`
- Sem `validate` · `normalize` · `extract` · `preparePublication` · `createJob`
- Sem import de `knowledge_layer/acquisition/**`
- Sem `createAcquisitionRuntime`
- KS público ganhou `resolveJob` (thin read) — Acquisition Runtime permanece intocado

---

## Ports

| Port | Papel |
|------|-------|
| `MonitoringRepositoryPort` | Read + Write in-memory |
| `MonitoringReadPort` | Leitura estrutural |
| `MonitoringWritePort` | Escrita + append history |
| `AcquisitionMonitoringPort` | Adapter KS.acquisition (superfície mínima de observação) |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `PipelineProjection` | View observável do pipeline |
| `PipelineStage` | Estágios visuais (queued…completed\|failed) |
| `PipelineProgress` | Progresso + flags de estágio |
| `MonitoringView` | Agregado operacional de projeções |
| `JobProjection` | Projeção compacta Job × estágio |
| `MonitoringNeed` | Pedido estrutural de projeção |

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'monitoring-runtime',
  phase: 'PR-PUB-05',
  library: true,
  import: true,
  monitoring: true,
  publication: false,
  history: false,
  upload: false,
  processing: false,
  wired: true,
  // Foundation / Search / Intelligence / CI / Acquisition: *-complete
}
```

---

## Critérios de aceite

- [x] Monitoring apenas projeta estados
- [x] Nunca altera Acquisition
- [x] Nunca publica
- [x] Nunca processa
- [x] Sem Storage · sem Upload · sem UI
- [x] Failed não vaza intermediários
- [x] Leitura exclusiva via Knowledge Services
- [x] AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 verdes
- [x] Suites `test:kl-product-publication` e `test:kl` incluem AT-PUB-03

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |
| AT-PUB-02 | Import Orchestration Runtime | `test:kl-product-publication-import` |
| AT-PUB-03 | Job Queue & Visual Pipeline | `test:kl-product-publication-monitoring` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03
```

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| G13 Pipeline visual como projeção (não execução) | ✅ |
| Product → KS → Acquisition → Foundation | ✅ |
| Sem bypass Acquisition | ✅ |
| Monitoring não é dono de verdade de Job | ✅ (`owns_job_truth: false`) |
| Permanentes + Acquisition intocados | ✅ |
| Roadmap PR-PUB-06 liberado | ✅ |

---

## Readiness para PR-PUB-06

Job Queue & Visual Pipeline Runtime + AT-PUB-00/01/02/03 verdes autorizam **PR-PUB-06 — Publication Product Runtime** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring projection; upload real permanece fora.
