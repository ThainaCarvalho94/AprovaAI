# PR-USER-04 — Architectural Event Contracts

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **PR** | PR-USER-04 |
| **Sprint** | Sprint 3 — Projection + Events |
| **Tipo** | Contratos tipados (sem bus) |
| **Status** | Implementado |
| **Composition meta** | `pipeline-event-contracts` |
| **Depende de** | PR-USER-03 · AT-USER-01 |
| **Próximo** | PR-USER-05 — Learning Refresh Orchestration ✅ |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01 §6) |
| **Testes** | AT-USER-00 · AT-USER-01 · AT-USER-02 |

---

## Objetivo

Materializar os **contratos arquiteturais** dos eventos do Product Flow sem implementar Event Bus, filas, workers ou processamento assíncrono.

Os eventos são contratos tipados.  
Nenhum evento executa lógica.  
Nenhum evento conhece infraestrutura.

---

## Escopo

1. Catálogo canônico USER-01 §6 (shortlist Sprint 3) — 12 eventos
2. `PipelineEventContractService` (`listEvents` · `resolveEvent` · `resolvePublisher` · `resolveConsumers` · `buildEventContract`)
3. Ports: `PipelineEventPort` · `PipelineEventRegistryPort`
4. DTOs: `PipelineEventView` · `PipelineEventContract` · `PipelinePublisherView` · `PipelineConsumerView` · `PipelineEventMetadata`
5. Factory `createProductFlow()` compõe `PipelineEventContractService` (sem alterar contratos KS/LE)
6. Runtime metadata `pipeline-event-contracts` · `phase: PR-USER-04` · `events: true` · `eventBus: false`
7. AT-USER-02 + atualização AT-USER-00/01 · `test:kl-product-flow-events` · `test:kl`
8. Docs: este arquivo · Epic · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Event Bus · filas · workers · pub/sub · mensagens
- Upload · OCR · processamento · UI · migrations · persistência
- Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Learning Engine
- Contratos públicos KS/LE (somente composição)
- Novo runtime / novo bounded context
- Emitting / publishing em runtime

---

## Eventos registrados

```
PublicationCompleted
  ↓
KnowledgeIndexed
  ↓
InterpretationCompleted
  ↓
RecommendationsReady
  ↓
LearningRefreshRequested
  ↓
DashboardRefreshRequested
StudySessionRefreshRequested
CoachRefreshRequested
ReviewRefreshRequested
PracticeRefreshRequested
MentorRefreshRequested
  ↓
PipelineFailed
```

Ordem canônica fixa (`PIPELINE_EVENT_ORDER`).  
Invariantes: E-USER-01…06 (contratos; sem bus; precedência Publication→Indexed e Recommendations→LearningRefresh; refresh via LE).

---

## Publishers (conceituais)

| Evento | Publisher |
|--------|-----------|
| `PublicationCompleted` | Product Publication |
| `KnowledgeIndexed` | Search |
| `InterpretationCompleted` | Intelligence |
| `RecommendationsReady` | Recommendation (Intelligence) |
| `LearningRefreshRequested` | Product Flow (composição) |
| `*RefreshRequested` (consumers) | Learning Engine |
| `PipelineFailed` | Product Flow (composição) |

`executable: false` · `emits: false` — sem infraestrutura.

---

## Consumers (conceituais)

| Evento | Consumer |
|--------|----------|
| `PublicationCompleted` | Search |
| `KnowledgeIndexed` | Intelligence |
| `InterpretationCompleted` | Recommendation |
| `RecommendationsReady` | Learning Engine |
| `LearningRefreshRequested` | Learning Engine |
| `DashboardRefreshRequested` | Dashboard (via LE) |
| `StudySessionRefreshRequested` | Study Session (via LE) |
| `CoachRefreshRequested` | Coach (via LE) |
| `ReviewRefreshRequested` | Review (via LE) |
| `PracticeRefreshRequested` | Practice (via LE) |
| `MentorRefreshRequested` | Mentor (via LE) |
| `PipelineFailed` | Product Monitoring / History |

`subscribes: false` — sem Event Bus.

---

## Services

### PipelineEventContractService

| Método | Papel |
|--------|-------|
| `listEvents` | Lista os 12 eventos canônicos |
| `resolveEvent` | View tipada de um evento |
| `resolvePublisher` | Publisher conceitual |
| `resolveConsumers` | Consumers conceituais |
| `buildEventContract` | Contrato tipado completo |

Sem execução. Sem emit/publish/subscribe.

---

## Ports

| Port | Papel |
|------|-------|
| `PipelineEventRegistryPort` | Registro/leitura (list/resolve publisher/consumers) |
| `PipelineEventPort` | Superfície completa (+ `buildEventContract`) |

---

## DTOs

| DTO | Papel |
|-----|-------|
| `PipelineEventView` | View tipada do evento |
| `PipelineEventContract` | Contrato agregado |
| `PipelinePublisherView` | Publisher conceitual |
| `PipelineConsumerView` | Consumer conceitual |
| `PipelineEventMetadata` | Metadata `pipeline-event-contracts` |

---

## Factory

`createProductFlow({ knowledgeServices, learningEngine })` passa a retornar:

```ts
{
  productFlow,
  coordinator,
  knowledgePipeline,
  learningRefresh,
  pipelineProjection,
  pipelineEventContracts, // PR-USER-04
}
```

Sem alterar contratos públicos KS/LE. Sem instanciar runtimes internos.

---

## Runtime Metadata

```ts
PRODUCT_FLOW_META = {
  status: 'pipeline-event-contracts',
  phase: 'PR-USER-04',
  projection: true,
  events: true,
  execution: false,
  eventBus: false,
  workers: false,
  queues: false,
  ui: false,
  wired: true,
  pipeline: true,
  knowledgeServices: true,
  learningEngine: true,
  persistence: false,
  // composition: 'product-flow' — NÃO é runtime/BC
}
```

---

## Testes

| ID | Script | Foco |
|----|--------|------|
| AT-USER-00 | `test:kl-product-flow-boundary` | Boundary + metadata + factory + events wired |
| AT-USER-01 | `test:kl-product-flow-projection` | Projeção preservada sob meta PR-USER-04 |
| AT-USER-02 | `test:kl-product-flow-events` | Eventos · publishers · consumers · ordem · sem bus/execução |

Suite: `npm run test:kl` inclui AT-USER-00, AT-USER-01 e AT-USER-02.

---

## Critérios

| Critério | Status |
|----------|--------|
| Eventos são contratos tipados | ✅ |
| Nenhum processamento | ✅ |
| Nenhuma infraestrutura (bus/filas/workers) | ✅ |
| Nenhum runtime novo | ✅ |
| Nenhum bypass | ✅ |
| Permanentes intocados | ✅ |

---

## Conformidade AV-USER-01

| Observação | Tratamento |
|------------|------------|
| P2-USER-EVT — tipagem dos event contracts | ✅ PR-USER-04 · AT-USER-02 |
| Eventos = contratos; sem Event Bus | ✅ `eventBus: false` · E-USER-01 |
| Portas públicas exclusivas | ✅ composição KS + LE |
| Permanentes congelados | ✅ AT-USER-00 |

---

## Readiness para PR-USER-05

Contratos de eventos + AT-USER-02 verdes autorizaram **PR-USER-05 — Learning Refresh Orchestration** (entregue: `learning-refresh-orchestration` · AT-USER-03).

---

*Mentor Concursos — PRODUCT-03 · PR-USER-04*
