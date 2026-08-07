# PR-USER-06 — Consumer Refresh Composition

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **PR** | PR-USER-06 |
| **Sprint** | Sprint 4 — Refresh Composition |
| **Tipo** | Composição estrutural (sem execução) |
| **Status** | Implementado |
| **Composition meta** | `consumer-refresh-composition` |
| **Depende de** | PR-USER-05 · AT-USER-03 |
| **Próximo** | PR-USER-07 — Architecture Tests (AT-USER) & Cleanup ✅ |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01) |
| **Testes** | AT-USER-00 · AT-USER-01 · AT-USER-02 · AT-USER-03 · AT-USER-04 |

---

## Objetivo

Materializar a **composição estrutural** do refresh dos Consumers exclusivamente através das APIs públicas do Learning Engine (`fulfill*`), validando a cadeia completa de atualização do produto sem executar nenhuma operação.

Os métodos constroem e resolvem views.  
Nenhum `fulfill*` é invocado.  
Consumers não conhecem Knowledge Services.

---

## Escopo

1. Cadeia `LearningRefreshRequested` → Learning Engine → `fulfillDashboard` → … → `fulfillMentor`
2. `ConsumerRefreshCompositionService` (`buildConsumerRefresh` · `resolveConsumers` · `resolveRefreshSequence` · `buildConsumerRefreshView` · `resolveDependencies`)
3. Ports: `ConsumerRefreshPort` · `ConsumerRefreshReadPort` · reuso `LearningRefreshPort`
4. DTOs: `ConsumerRefreshView` · `ConsumerRefreshTarget` · `ConsumerRefreshSequence` · `ConsumerRefreshSummary` · `ConsumerRefreshMetadata`
5. Factory `createProductFlow()` compõe `ConsumerRefreshCompositionService` (sem alterar contratos KS/LE)
6. Runtime metadata `consumer-refresh-composition` · `phase: PR-USER-06` · `projection: true` · `learningRefresh: true` · `consumerRefresh: true` · `execution: false`
7. AT-USER-04 + atualização AT-USER-00/01/02/03 · `test:kl-product-flow-consumer-refresh` · `test:kl`
8. Docs: este arquivo · Epic · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Event Bus · filas · workers · pub/sub · mensagens
- Upload · OCR · processamento · UI · migrations · persistência
- Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Learning Engine
- Contratos públicos KS/LE (somente composição)
- Novo runtime / novo bounded context
- Execução de `fulfill*` / refresh real

---

## Fluxo dos Consumers

```
LearningRefreshRequested
  ↓
Learning Engine
  ↓
fulfillDashboard()
  ↓
fulfillStudySession()
  ↓
fulfillCoach()
  ↓
fulfillReview()
  ↓
fulfillPractice()
  ↓
fulfillMentor()
```

Somente composição. Sem executar `fulfill*`.

---

## Sequência de Refresh

```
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

Ordem canônica fixa (`CONSUMER_REFRESH_SEQUENCE`).  
Cada consumer mapeia 1:1 a um `fulfill*` público do LE.  
`accesses_knowledge_services: false` · `via_learning_engine: true`.

---

## Services

### ConsumerRefreshCompositionService

| Método | Papel |
|--------|-------|
| `buildConsumerRefresh` | Sequência estrutural LearningRefreshRequested → fulfill* |
| `resolveConsumers` | 6 consumers tipados (via fulfill* LE) |
| `resolveRefreshSequence` | Ordem canônica dos consumers |
| `buildConsumerRefreshView` | View agregada (`ConsumerRefreshView`) |
| `resolveDependencies` | Dependências estruturais (LearningRefreshPort + LE; sem KS) |

Sem execução. Sem invocação de fulfill*. Sem Event Bus. Sem Knowledge Services.

Reusa `LearningRefreshPort.validateRefreshContract` e verifica presença de superfícies `fulfill*` via `typeof` (`hasLearningPublicSurfaces`).

---

## Ports

| Port | Papel |
|------|-------|
| `ConsumerRefreshPort` | Superfície completa de composição estrutural |
| `ConsumerRefreshReadPort` | Subconjunto read-only (resolve*) |
| `LearningRefreshPort` | Reuso PR-USER-02 (contrato LE) |

---

## DTOs

| DTO | Papel |
|-----|-------|
| `ConsumerRefreshView` | View tipada do Consumer Refresh |
| `ConsumerRefreshTarget` | Consumer estrutural + `fulfill_method` |
| `ConsumerRefreshSequence` | Cadeia LearningRefreshRequested → fulfill* |
| `ConsumerRefreshSummary` | Resumo (fulfill only; sem KS) |
| `ConsumerRefreshMetadata` | Metadata `consumer-refresh-composition` |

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
  learningRefreshOrchestration,
  consumerRefreshComposition, // PR-USER-06
}
```

Sem alterar contratos públicos KS/LE. Sem instanciar runtimes internos.

---

## Runtime Metadata

```ts
PRODUCT_FLOW_META = {
  status: 'consumer-refresh-composition',
  phase: 'PR-USER-06',
  projection: true,
  learningRefresh: true,
  consumerRefresh: true,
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
| AT-USER-00 | `test:kl-product-flow-boundary` | Boundary + metadata + factory + consumer refresh wired |
| AT-USER-01 | `test:kl-product-flow-projection` | Projeção preservada sob meta PR-USER-06 |
| AT-USER-02 | `test:kl-product-flow-events` | Eventos preservados sob meta PR-USER-06 |
| AT-USER-03 | `test:kl-product-flow-learning-refresh` | Learning refresh preservado sob meta PR-USER-06 |
| AT-USER-04 | `test:kl-product-flow-consumer-refresh` | Ordem · fulfill* only · sem KS · sem execução · deps |

Suite: `npm run test:kl` inclui AT-USER-00…04.

---

## Critérios

| Critério | Status |
|----------|--------|
| Consumers atualizados somente pelo Learning Engine | ✅ |
| Somente superfícies fulfill* (composição) | ✅ |
| Nenhum consumer conhece Knowledge Services | ✅ |
| Nenhuma execução | ✅ |
| Nenhum Event Bus | ✅ |
| Nenhum runtime novo | ✅ |
| Permanentes intocados | ✅ |

---

## Conformidade AV-USER-01

| Observação | Tratamento |
|------------|------------|
| P2-USER-REFRESH — refresh via API pública LE | ✅ PR-USER-05/06 · AT-USER-03/04 (estrutural; sem LE edit) |
| Refresh consumers só via LE (`fulfill*`) | ✅ E-USER-05 · `via_learning_engine: true` · fulfill_method |
| Consumers não acessam KS | ✅ AP-USER-12 · `knowledge_services: false` |
| Eventos = contratos; sem Event Bus | ✅ `eventBus: false` · E-USER-01 |
| Portas públicas exclusivas | ✅ composição KS + LE (serviço de consumer refresh só LE) |
| Permanentes congelados | ✅ AT-USER-00 |

---

## Readiness para PR-USER-07

Composição estrutural do Consumer Refresh + AT-USER-04 verdes autorizam **PR-USER-07 — Architecture Tests (AT-USER) & Cleanup**: consolidar suites de conformidade de composição, anti-bypass e limpeza — sem Event Bus, sem execução, sem alterar permanentes.

---

*Mentor Concursos — PRODUCT-03 · PR-USER-06*
