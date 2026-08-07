# PR-USER-05 — Learning Refresh Orchestration

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **PR** | PR-USER-05 |
| **Sprint** | Sprint 4 — Refresh Composition |
| **Tipo** | Orquestração estrutural (sem execução) |
| **Status** | Implementado |
| **Composition meta** | `learning-refresh-orchestration` |
| **Depende de** | PR-USER-04 · AT-USER-02 |
| **Próximo** | PR-USER-06 — Consumer Refresh Composition ✅ |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01) |
| **Testes** | AT-USER-00 · AT-USER-01 · AT-USER-02 · AT-USER-03 |

---

## Objetivo

Materializar a **orquestração estrutural** do refresh do Learning Engine a partir dos contratos de eventos definidos no PR-USER-04, sem Event Bus, processamento assíncrono ou lógica pedagógica.

Os métodos constroem e resolvem views.  
Nenhum refresh é executado.  
Learning Engine permanece o único orquestrador pedagógico.

---

## Escopo

1. Cadeia `RecommendationsReady` → `LearningRefreshRequested` → Learning Engine → Refresh Consumers
2. `LearningRefreshOrchestrationService` (`buildRefreshFlow` · `resolveRefresh` · `resolveTargets` · `resolveRefreshOrder` · `buildRefreshView`)
3. Ports: `LearningRefreshOrchestrationPort` · `LearningRefreshReadPort` · reuso `LearningRefreshPort` · `PipelineEventPort`
4. DTOs: `LearningRefreshView` · `RefreshTargetView` · `RefreshFlowView` · `RefreshSummary` · `RefreshMetadata`
5. Factory `createProductFlow()` compõe `LearningRefreshOrchestrationService` (sem alterar contratos KS/LE)
6. Runtime metadata `learning-refresh-orchestration` · `phase: PR-USER-05` · `learningRefresh: true` · `execution: false`
7. AT-USER-03 + atualização AT-USER-00/01/02 · `test:kl-product-flow-learning-refresh` · `test:kl`
8. Docs: este arquivo · Epic · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Event Bus · filas · workers · pub/sub · mensagens
- Upload · OCR · processamento · UI · migrations · persistência
- Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Learning Engine
- Contratos públicos KS/LE (somente composição)
- Novo runtime / novo bounded context
- Execução de `fulfill*` / refresh real de consumers (PR-USER-06)

---

## Fluxo de Refresh

```
RecommendationsReady
  ↓
LearningRefreshRequested
  ↓
Learning Engine
  ↓
Refresh Consumers
```

Somente contratos e composição. Sem execução.

---

## Ordem de Refresh

```
Learning Engine
  ↓
Dashboard
  ↓
Study Session
  ↓
Coach
  ↓
Review
  ↓
Practice
  ↓
Mentor
```

Ordem canônica fixa (`REFRESH_TARGET_ORDER`).  
Learning Engine = orquestrador. Consumers = via LE; `accesses_knowledge_services: false`.

---

## Services

### LearningRefreshOrchestrationService

| Método | Papel |
|--------|-------|
| `buildRefreshFlow` | Cadeia estrutural RecommendationsReady → … → consumers |
| `resolveRefresh` | View tipada completa de Learning Refresh |
| `resolveTargets` | Targets LE + 6 consumers |
| `resolveRefreshOrder` | Ordem canônica de targets |
| `buildRefreshView` | View agregada (`LearningRefreshView`) |

Sem execução. Sem fulfill*. Sem Event Bus.

Reusa `LearningRefreshPort.validateRefreshContract` e `PipelineEventPort` (precedência E-USER-04).

---

## Ports

| Port | Papel |
|------|-------|
| `LearningRefreshOrchestrationPort` | Superfície completa de orquestração estrutural |
| `LearningRefreshReadPort` | Subconjunto read-only (resolve*) |
| `LearningRefreshPort` | Reuso PR-USER-02 (contrato LE) |
| `PipelineEventPort` | Reuso PR-USER-04 (eventos da cadeia) |

---

## DTOs

| DTO | Papel |
|-----|-------|
| `LearningRefreshView` | View tipada do Learning Refresh |
| `RefreshTargetView` | Target estrutural (LE ou consumer) |
| `RefreshFlowView` | Cadeia RecommendationsReady → consumers |
| `RefreshSummary` | Resumo (orquestrador único; consumers sem KS) |
| `RefreshMetadata` | Metadata `learning-refresh-orchestration` |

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
  pipelineEventContracts,
  learningRefreshOrchestration, // PR-USER-05
}
```

Sem alterar contratos públicos KS/LE. Sem instanciar runtimes internos.

---

## Runtime Metadata

```ts
PRODUCT_FLOW_META = {
  status: 'learning-refresh-orchestration',
  phase: 'PR-USER-05',
  projection: true,
  events: true,
  learningRefresh: true,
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
| AT-USER-00 | `test:kl-product-flow-boundary` | Boundary + metadata + factory + refresh wired |
| AT-USER-01 | `test:kl-product-flow-projection` | Projeção preservada sob meta PR-USER-05 |
| AT-USER-02 | `test:kl-product-flow-events` | Eventos preservados sob meta PR-USER-05 |
| AT-USER-03 | `test:kl-product-flow-learning-refresh` | Ordem · targets · LE único · consumers sem KS · sem execução |

Suite: `npm run test:kl` inclui AT-USER-00…03.

---

## Critérios

| Critério | Status |
|----------|--------|
| Refresh apenas estrutural | ✅ |
| Learning Engine único orquestrador | ✅ |
| Nenhum consumer acessa Knowledge Services | ✅ |
| Nenhum refresh executado | ✅ |
| Nenhum Event Bus | ✅ |
| Permanentes intocados | ✅ |

---

## Conformidade AV-USER-01

| Observação | Tratamento |
|------------|------------|
| P2-USER-REFRESH — semântica de Learning Refresh via API pública LE | ✅ PR-USER-05 · AT-USER-03 (composição estrutural; sem LE edit) |
| Eventos = contratos; sem Event Bus | ✅ `eventBus: false` · E-USER-01 |
| Portas públicas exclusivas | ✅ composição KS + LE |
| Refresh consumers só via LE | ✅ E-USER-05 · `via_learning_engine: true` |
| Permanentes congelados | ✅ AT-USER-00 |

---

## Readiness para PR-USER-06

Orquestração estrutural do Learning Refresh + AT-USER-03 verdes autorizam **PR-USER-06 — Consumer Refresh Composition**: encadear refresh Dashboard / Study Session / Coach / Review / Practice / Mentor exclusivamente via `fulfill*` público do LE — sem Event Bus, sem acesso direto a KS, sem alterar permanentes.

---

*Mentor Concursos — PRODUCT-03 · PR-USER-05*
