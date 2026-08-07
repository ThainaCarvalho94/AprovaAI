# Sprint USER — Acceptance Criteria (PRODUCT-03)

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint USER — Real User Knowledge Pipeline Acceptance Criteria |
| **Epic** | PRODUCT-IMPLEMENTATION-03 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Fechado — pós PR-USER-08 (`product-flow-complete`) |
| **Arquiteturas de referência** | USER-01 · AV-USER-01 · PUB-01 · KA-01 · CI-01 · LE |
| **Plano técnico** | [`PRODUCT_03_IMPLEMENTATION_PLAN.md`](./PRODUCT_03_IMPLEMENTATION_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_USER_CONFORMITY_MATRIX.md`](./SPRINT_USER_CONFORMITY_MATRIX.md) |
| **Gates** | AV-USER-01 (PASS WITH OBSERVATIONS) · AV-USER-02 (preparado) |
| **Composition meta** | `product-flow-complete` · PR-USER-08 · permanentes complete |

---

## Checklist PR-USER-01…08

| PR | Nome | Status |
|----|------|--------|
| **PR-USER-01** | Real User Pipeline Architecture | ✅ |
| **PR-USER-02** | Product Flow Boundary & Contracts | ✅ |
| **PR-USER-03** | End-to-End Pipeline Projection | ✅ |
| **PR-USER-04** | Architectural Event Contracts | ✅ |
| **PR-USER-05** | Learning Refresh Orchestration | ✅ |
| **PR-USER-06** | Consumer Refresh Composition | ✅ |
| **PR-USER-07** | Architecture Tests (AT-USER) & Cleanup | ✅ |
| **PR-USER-08** | Final Cleanup & Docs Sync | ✅ |

---

## Acceptance Criteria USER-01 (AC-USER-01…08)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-01** | Fluxo ponta a ponta documentado sem bypass | USER-01 · AT-USER-00/05/06 | Crítica | ✅ |
| **AC-USER-02** | Pipeline detalhado Upload→Study Session mapeado a runtimes | USER-01 · AT-USER-01 | Crítica | ✅ |
| **AC-USER-03** | Separações Acquire…UI explícitas | USER-01 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-04** | Ownership por etapa sem redistribuir canônico | USER-01 · AT-USER-00/05 | Crítica | ✅ |
| **AC-USER-05** | Dependency Direction intake + consumo documentadas | USER-01 · AT-USER-00/05 | Crítica | ✅ |
| **AC-USER-06** | Estados `requested`…`consumed` definidos com regras | USER-01 · AT-USER-01 | Crítica | ✅ |
| **AC-USER-07** | Eventos arquiteturais como contratos (sem bus) | USER-01 · AT-USER-02 | Crítica | ✅ |
| **AC-USER-08** | DTOs somente públicos `@/knowledge_layer` / `@/learning_engine` | USER-01 · AT-USER-00/05 | Crítica | ✅ |

---

## Objetivo da Sprint 2 (Boundary — PR-USER-02)

Materializar a **fronteira de composição** do Real User Knowledge Pipeline sem implementar upload, OCR, processamento, UI, Event Bus ou novo runtime/BC — e sem alterar runtimes permanentes / Acquisition / Product Publication / LE.

**Estado:** AC-USER-S2-01…10 ✅ (PR-USER-02).

---

## Critérios de Aceitação — Sprint 2 (Boundary)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S2-01** | Boundary Product Flow (composição) isolada | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-02** | Metadata `product-flow-skeleton` → evoluída em PR-USER-03/04/05 | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-03** | Services orquestram / validam apenas | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-04** | Ports + DTOs estruturais | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-05** | Factory `createProductFlow(KS, LE)` composição-only | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-06** | Imports proibidos (runtimes internos / CI direto) | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-07** | Somente portas públicas `@/knowledge_layer` + `@/learning_engine` | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-08** | Nenhuma execução de etapa / Event Bus / UI / migrations | AT-USER-00 + diff | Crítica | ✅ |
| **AC-USER-S2-09** | Barrel público sem leak de Product Flow | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S2-10** | Docs PR-USER-02 + Epic Plan + Matrix | PR_USER_02 · este doc | Alta | ✅ |

---

## Objetivo da Sprint 3 (Projection — PR-USER-03)

Projetar o pipeline completo `requested`…`consumed` sobre portas públicas existentes — sem execução, persistência, Aggregate, Event Bus ou alteração de runtimes permanentes.

**Estado:** AC-USER-S3-01…08 ✅ (PR-USER-03).

---

## Critérios de Aceitação — Sprint 3 (Projection · PR-USER-03)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S3-01** | Pipeline completo `requested`…`consumed` (13 estágios) | AT-USER-01 | Crítica | ✅ |
| **AC-USER-S3-02** | Ordem canônica USER-01 §5 | AT-USER-01 | Crítica | ✅ |
| **AC-USER-S3-03** | Estágios obrigatórios presentes | AT-USER-01 | Crítica | ✅ |
| **AC-USER-S3-04** | Ausência de execução | AT-USER-01 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S3-05** | Ausência de persistência / store | AT-USER-01 | Crítica | ✅ |
| **AC-USER-S3-06** | Somente portas públicas + reuso KnowledgePipeline/LearningRefresh | AT-USER-01 | Crítica | ✅ |
| **AC-USER-S3-07** | Metadata `pipeline-projection-runtime` · `projection: true` | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S3-08** | Docs PR-USER-03 + Epic + Matrix + README | PR_USER_03 · este doc | Alta | ✅ |

---

## Objetivo da Sprint 3 (Events — PR-USER-04)

Materializar contratos tipados dos eventos USER-01 §6 sem Event Bus, filas, workers ou processamento.

**Estado:** AC-USER-S3E-01…08 ✅ (PR-USER-04).

---

## Critérios de Aceitação — Sprint 3 (Events · PR-USER-04)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S3E-01** | 12 eventos registrados (shortlist §6) | AT-USER-02 | Crítica | ✅ |
| **AC-USER-S3E-02** | Ordem canônica + precedência E-USER-03/04 | AT-USER-02 | Crítica | ✅ |
| **AC-USER-S3E-03** | Publishers conceituais tipados | AT-USER-02 | Crítica | ✅ |
| **AC-USER-S3E-04** | Consumers conceituais tipados (refresh via LE) | AT-USER-02 | Crítica | ✅ |
| **AC-USER-S3E-05** | Ausência de Event Bus / workers / filas | AT-USER-02 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S3E-06** | Ausência de execução / emit / publish / subscribe | AT-USER-02 | Crítica | ✅ |
| **AC-USER-S3E-07** | Metadata `pipeline-event-contracts` · `events: true` · `eventBus: false` | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S3E-08** | Docs PR-USER-04 + Epic + Matrix + README | PR_USER_04 · este doc | Alta | ✅ |

---

## Objetivo da Sprint 4 (Learning Refresh — PR-USER-05)

Materializar a orquestração estrutural do Learning Refresh a partir dos eventos PR-USER-04 — sem Event Bus, sem execução de refresh, sem alterar LE.

**Estado:** AC-USER-S4R-01…08 ✅ (PR-USER-05).

---

## Critérios de Aceitação — Sprint 4 (Learning Refresh · PR-USER-05)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S4R-01** | Fluxo RecommendationsReady → LearningRefreshRequested → LE → consumers | AT-USER-03 | Crítica | ✅ |
| **AC-USER-S4R-02** | Ordem canônica LE → Dashboard → Session → Coach → Review → Practice → Mentor | AT-USER-03 | Crítica | ✅ |
| **AC-USER-S4R-03** | Targets corretos (7) · LE orquestrador único | AT-USER-03 | Crítica | ✅ |
| **AC-USER-S4R-04** | Consumers não acessam Knowledge Services | AT-USER-03 | Crítica | ✅ |
| **AC-USER-S4R-05** | Ausência de execução / fulfill* / Event Bus | AT-USER-03 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S4R-06** | Reuso LearningRefreshPort + PipelineEventPort | AT-USER-03 | Crítica | ✅ |
| **AC-USER-S4R-07** | Metadata `learning-refresh-orchestration` · `learningRefresh: true` · `execution: false` | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S4R-08** | Docs PR-USER-05 + Epic + Matrix + README | PR_USER_05 · este doc | Alta | ✅ |

---

## Objetivo da Sprint 4 (Consumer Refresh — PR-USER-06)

Materializar a composição estrutural do refresh dos Consumers exclusivamente via APIs públicas `fulfill*` do Learning Engine — sem Event Bus, sem execução, sem KS nos consumers.

**Estado:** AC-USER-S4C-01…08 ✅ (PR-USER-06).

---

## Critérios de Aceitação — Sprint 4 (Consumer Refresh · PR-USER-06)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S4C-01** | Fluxo LearningRefreshRequested → LE → fulfill* (Dashboard…Mentor) | AT-USER-04 | Crítica | ✅ |
| **AC-USER-S4C-02** | Ordem canônica Dashboard → Session → Coach → Review → Practice → Mentor | AT-USER-04 | Crítica | ✅ |
| **AC-USER-S4C-03** | Somente superfícies fulfill* (composição) | AT-USER-04 | Crítica | ✅ |
| **AC-USER-S4C-04** | Ausência de Knowledge Services nos consumers | AT-USER-04 | Crítica | ✅ |
| **AC-USER-S4C-05** | Ausência de execução / Event Bus | AT-USER-04 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S4C-06** | Dependências corretas (LearningRefreshPort + LE; sem KS) | AT-USER-04 | Crítica | ✅ |
| **AC-USER-S4C-07** | Metadata `consumer-refresh-composition` · `consumerRefresh: true` · `execution: false` | AT-USER-00 | Crítica | ✅ |
| **AC-USER-S4C-08** | Docs PR-USER-06 + Epic + Matrix + README | PR_USER_06 · este doc | Alta | ✅ |

---

## Objetivo da Sprint 5 (Architecture Tests — PR-USER-07)

Consolidar a suíte AT-USER e sincronizar metadata/docs/registry sem capability nova e sem alteração de comportamento — Product Flow permanece exclusivamente composição.

**Estado:** AC-USER-S5A-01…08 ✅ (PR-USER-07).

---

## Critérios de Aceitação — Sprint 5 (Architecture Tests · PR-USER-07)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S5A-01** | Suite AT-USER-00…05 consolidada | AT-USER-05 · `test:kl-product-flow` | Crítica | ✅ |
| **AC-USER-S5A-02** | Boundary + Dependency Direction travados | AT-USER-05 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S5A-03** | Projection · Events · Learning/Consumer Refresh cobertos | AT-USER-05 · AT-USER-01…04 | Crítica | ✅ |
| **AC-USER-S5A-04** | Public Surface sem leak de Product Flow | AT-USER-05 | Crítica | ✅ |
| **AC-USER-S5A-05** | Registry + scripts sincronizados | AT-USER-05 | Crítica | ✅ |
| **AC-USER-S5A-06** | Documentation Sync (parcial) | AT-USER-05 · PR_USER_07 | Alta | ✅ |
| **AC-USER-S5A-07** | Metadata `product-flow-architecture-tests-cleanup` · flags idênticas | AT-USER-00 · AT-USER-05 | Crítica | ✅ |
| **AC-USER-S5A-08** | Zero mudança funcional / zero capability nova | AT-USER-05 + diff | Crítica | ✅ |

---

## Objetivo da Sprint 5 (Final Cleanup — PR-USER-08)

Encerrar oficialmente o Product Flow: promover meta a `product-flow-complete`, fechar AC-USER-01…08, sincronizar docs/registries/suites e preparar AV-USER-02 — sem mudança funcional.

**Estado:** AC-USER-S5F-01…08 ✅ (PR-USER-08).

---

## Critérios de Aceitação — Sprint 5 (Final Cleanup · PR-USER-08)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-USER-S5F-01** | Meta `product-flow-complete` · `phase: PR-USER-08` | AT-USER-06 · AT-USER-00 | Crítica | ✅ |
| **AC-USER-S5F-02** | AC-USER-01…08 fechados | Este doc · AT-USER-06 | Crítica | ✅ |
| **AC-USER-S5F-03** | Checklist PR-USER-01…08 fechado | Este doc · AT-USER-06 | Crítica | ✅ |
| **AC-USER-S5F-04** | Docs Acceptance · Matrix · Epic · README · AV-USER-02 sync | AT-USER-06 | Crítica | ✅ |
| **AC-USER-S5F-05** | Suite AT-USER-00…06 + `test:kl` | AT-USER-06 · `test:kl-product-flow` | Crítica | ✅ |
| **AC-USER-S5F-06** | Permanentes complete preservados | AT-USER-06 | Crítica | ✅ |
| **AC-USER-S5F-07** | Zero mudança funcional / zero capability nova | AT-USER-06 + diff | Crítica | ✅ |
| **AC-USER-S5F-08** | Readiness AV-USER-02 | `AV_USER_02_PREPARATION.md` | Alta | ✅ |

---

## Roadmap PR (fechado)

| Sprint | PR | Foco | Status |
|-------:|----|------|--------|
| 3 | PR-USER-03 | End-to-End Pipeline Projection | ✅ |
| 3 | PR-USER-04 | Architectural Event Contracts | ✅ |
| 4 | PR-USER-05 | Learning Refresh Orchestration | ✅ |
| 4 | PR-USER-06 | Consumer Refresh Composition | ✅ |
| 5 | PR-USER-07 | Architecture Tests (AT-USER) & Cleanup | ✅ |
| 5 | PR-USER-08 | Docs Sync & Readiness Gate | ✅ |

---

## Evidência

```
npm run test:kl-product-flow-boundary
→ AT-USER-00

npm run test:kl-product-flow-projection
→ AT-USER-01

npm run test:kl-product-flow-events
→ AT-USER-02

npm run test:kl-product-flow-learning-refresh
→ AT-USER-03

npm run test:kl-product-flow-consumer-refresh
→ AT-USER-04

npm run test:kl-product-flow-architecture
→ AT-USER-05

npm run test:kl-product-flow-docs
→ AT-USER-06

npm run test:kl-product-flow
→ AT-USER-00…06

npm run test:kl
→ … + AT-USER-00…06
```

---

*Mentor Concursos — PRODUCT-03 · Sprint USER Acceptance · PR-USER-08*
