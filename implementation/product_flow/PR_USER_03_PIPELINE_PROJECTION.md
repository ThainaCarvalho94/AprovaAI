# PR-USER-03 — End-to-End Pipeline Projection

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **PR** | PR-USER-03 |
| **Sprint** | Sprint 3 — Projection + Events |
| **Tipo** | Projeção canônica E2E (sem execução) |
| **Status** | Implementado |
| **Composition meta** | `pipeline-projection-runtime` |
| **Depende de** | PR-USER-02 · AT-USER-00 · AV-USER-01 |
| **Próximo** | PR-USER-04 — Architectural Event Contracts ✅ |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01 §5) |
| **Testes** | AT-USER-00 · AT-USER-01 |

---

## Objetivo

Construir a **projeção canônica** do fluxo completo do usuário utilizando exclusivamente os contratos públicos já existentes.

Representar visualmente e estruturalmente o pipeline completo do produto.  
Toda informação deriva das APIs públicas (`@/knowledge_layer` · `@/learning_engine`).  
Nenhum estado novo. Nenhuma etapa executa lógica.

---

## Escopo

1. Fluxo projetado `requested`…`consumed` (USER-01 §5)
2. `PipelineProjectionService` (`buildPipeline` · `resolvePipeline` · `resolveCurrentStage` · `resolveCompletedStages` · `resolvePendingStages` · `buildPipelineView`)
3. Ports: `PipelineProjectionPort` · `PipelineProjectionReadPort` · reuso `KnowledgePipelinePort` · `LearningRefreshPort`
4. DTOs: `PipelineProjectionView` · `PipelineStageView` · `PipelineProgressView` · `PipelineStatusView` · `PipelineSummary`
5. Factory `createProductFlow()` compõe `PipelineProjectionService`
6. Runtime metadata `pipeline-projection-runtime` · `phase: PR-USER-03` · `projection: true`
7. AT-USER-01 + atualização AT-USER-00 · `test:kl-product-flow-projection` · `test:kl`
8. Docs: este arquivo · Epic · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Upload · processamento · OCR · Search · Intelligence · Learning (execução)
- Event Bus · Aggregate · Repository · Runtime novo
- Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Learning Engine
- Contratos públicos KS/LE (somente composição)
- UI · filas · workers · migrations · persistência de projeção

---

## Fluxo projetado

```
requested
  ↓
created
  ↓
accepted
  ↓
validated
  ↓
normalized
  ↓
extracted
  ↓
prepared
  ↓
published
  ↓
indexed
  ↓
interpreted
  ↓
recommended
  ↓
available_for_learning
  ↓
consumed
```

Ordem canônica fixa (`PIPELINE_STAGE_ORDER`). Sem skip. Sem execução — nenhum estágio é `completed` nesta fase; todos permanecem `pending` a partir de `requested`.

---

## Services

### PipelineProjectionService

| Método | Papel |
|--------|-------|
| `buildPipeline` | Constrói projeção canônica completa |
| `resolvePipeline` | Resolve projeção atual (estrutural) |
| `resolveCurrentStage` | Estágio corrente (`requested` sem avanço) |
| `resolveCompletedStages` | Estágios concluídos (vazio sem execução) |
| `resolvePendingStages` | Estágios pendentes (13 canônicos) |
| `buildPipelineView` | View agregada `PipelineProjectionView` |

Reutiliza `KnowledgePipelinePort.validateKnowledgeContracts` e `LearningRefreshPort.validateRefreshContract` — somente presença de contratos. Sem `fulfill*` · sem `createJob` · sem `search`/`interpret`/`recommend`.

---

## Ports

| Port | Papel |
|------|-------|
| `PipelineProjectionPort` | Superfície completa de projeção |
| `PipelineProjectionReadPort` | Subconjunto read-only |
| `KnowledgePipelinePort` | Reuso PR-USER-02 (contratos KS) |
| `LearningRefreshPort` | Reuso PR-USER-02 (contrato LE) |

---

## DTOs

| DTO | Papel |
|-----|-------|
| `PipelineProjectionView` | View canônica E2E |
| `PipelineStageView` | Estágio projetado USER-01 |
| `PipelineProgressView` | Progresso estrutural |
| `PipelineStatusView` | Status `pipeline-projection-runtime` |
| `PipelineSummary` | Resumo (ordem, mandatory, flags) |

**Não** confundir com `PipelineProjection` / `PipelineStage` de Product Publication (estágios visuais de Acquisition Job).

---

## Factory

`createProductFlow({ knowledgeServices, learningEngine })` passa a retornar:

```ts
{
  productFlow,
  coordinator,
  knowledgePipeline,
  learningRefresh,
  pipelineProjection, // PR-USER-03
}
```

Sem alterar contratos públicos KS/LE. Sem instanciar runtimes internos.

---

## Runtime Metadata

```ts
PRODUCT_FLOW_META = {
  status: 'pipeline-projection-runtime',
  phase: 'PR-USER-03',
  projection: true,
  execution: false,
  events: false,
  ui: false,
  wired: true,
  pipeline: true,
  knowledgeServices: true,
  learningEngine: true,
  persistence: false,
  eventBus: false,
  // composition: 'product-flow' — NÃO é runtime/BC
}
```

---

## Testes

| ID | Script | Foco |
|----|--------|------|
| AT-USER-00 | `test:kl-product-flow-boundary` | Boundary + metadata + factory + projeção wired |
| AT-USER-01 | `test:kl-product-flow-projection` | Pipeline completo · ordem · mandatory · sem execução/persistência · portas públicas |

Suite: `npm run test:kl` inclui AT-USER-00 e AT-USER-01.

---

## Critérios

| Critério | Status |
|----------|--------|
| Pipeline exclusivamente projetado | ✅ |
| Nenhum estado mutável | ✅ |
| Nenhuma chamada funcional | ✅ |
| Nenhuma fila / Event Bus | ✅ |
| Nenhum runtime interno | ✅ |
| Somente composição | ✅ |
| Permanentes intocados | ✅ |

---

## Readiness para PR-USER-04

Projeção E2E + AT-USER-01 verdes autorizam **PR-USER-04 — Architectural Event Contracts**: tipar eventos §6 (USER-01) sem implementar Event Bus, filas ou workers.

---

*Mentor Concursos — PRODUCT-03 · PR-USER-03*
