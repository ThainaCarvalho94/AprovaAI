# PRODUCT-03 — Epic Plan (Real User Knowledge Pipeline)

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **Nome** | Real User Knowledge Pipeline |
| **Status** | Sprint 5 · PR-USER-08 **implementado** (`product-flow-complete` · AT-USER-00…06) · AV-USER-01 PASS WITH OBSERVATIONS · AV-USER-02 preparado |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01 / PR-USER-01) |
| **Gate de desenho** | [`AV_USER_01_ARCHITECTURE_GATE.md`](./AV_USER_01_ARCHITECTURE_GATE.md) |
| **PR atual** | [`PR_USER_08_FINAL_CLEANUP.md`](./PR_USER_08_FINAL_CLEANUP.md) |
| **Gate final (prep)** | [`AV_USER_02_PREPARATION.md`](./AV_USER_02_PREPARATION.md) |
| **Acceptance** | [`SPRINT_USER_ACCEPTANCE.md`](./SPRINT_USER_ACCEPTANCE.md) |
| **Conformity Matrix** | [`SPRINT_USER_CONFORMITY_MATRIX.md`](./SPRINT_USER_CONFORMITY_MATRIX.md) |
| **Portas públicas** | `@/knowledge_layer` · `@/learning_engine` |
| **Não altera** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Learning Engine · Consumer Integration · Acquisition Runtime · Product Publication Runtime · Dependency Direction · schemas canônicos |

---

## 1. Objetivo

Validar e compor o **primeiro fluxo funcional completo** do Mentor Concursos: do envio de conteúdo pelo usuário até o conhecimento disponível nas superfícies de estudo — **sem criar novos runtimes**, **sem novos bounded contexts** e **sem bypass** das portas públicas.

### Pergunta canônica

> Como um usuário envia um conteúdo e esse conteúdo passa a fazer parte do conhecimento disponível para estudo?

### Princípios

```
Toda aquisição gera Knowledge.
Nunca arquivos isolados na superfície.
Nunca bypass de @/knowledge_layer.
Nunca bypass de @/learning_engine para pedagogia.
Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ Learning Engine ≠ Consumers ≠ UI.
Nenhum runtime assume responsabilidade de outro.
```

### Cadeia obrigatória

```
Product
   ↓
Knowledge Services
   ↓
Acquisition
   ↓
Foundation
   ↓
Search
   ↓
Intelligence
   ↓
Learning Engine
   ↓
Consumer Integration
   ↓
Consumers
```

### Em escopo (épico completo)

- Arquitetura de composição Real User Pipeline (Sprint 1)
- Boundary & contracts de composição
- Projeção ponta a ponta de estados do pipeline
- Contratos de eventos arquiteturais (sem Event Bus)
- Composição de Learning Refresh pós-recommendations
- Composição de refresh dos Consumers (Dashboard / Coach / Session / Review / Practice / Mentor)
- Architecture Tests AT-USER-* + Cleanup
- Docs sync e readiness gate

### Fora de escopo (épico)

- Redesign dos runtimes permanentes
- Alteração de Acquisition / Product Publication
- Segunda porta pública
- Upload físico / OCR / storage / migrations
- Embeddings reais / vetores / LLM
- Autenticação / conectores ativos / filas / workers
- UI de produto
- Event Bus implementado
- Novo bounded context / novo runtime

---

## 2. Premissas herdadas

1. Foundation / Search / Intelligence / Consumer Integration / LE são **infraestrutura permanente**.
2. Acquisition Runtime está **completo** e permanece intacto.
3. Product Publication Runtime está **completo** e permanece intacto.
4. KA-01 permanece contrato de entrada.
5. PUB-01 permanece contrato de experiência de publicação.
6. KL-04.1 / KL-04.4 permanecem preparação e disponibilidade.
7. Knowledge Services permanece única porta pública de conhecimento.
8. Learning Engine permanece única porta pedagógica / consumer para o produto.
9. CI-01 permanece wiring oficial de consumers (encapsulado pelo LE).
10. Ownership KL-02A.3 permanece válido.
11. PRODUCT-03 **compõe** — não reimplementa — a cadeia.

---

## 3. Dependency Direction (obrigatória)

### Intake

```
Product → Knowledge Services → Acquisition → Foundation
  → Search → Intelligence → Learning Engine
  → Consumer Integration → Consumers
```

### Consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Consumer Integration
  → Knowledge Services → Intelligence → Search → Foundation
```

Nenhuma dependência inversa. Nenhum bypass.

---

## 4. Sprints

| Sprint | Nome | Entrega principal | Gate |
|-------:|------|-------------------|------|
| 1 | Real User Pipeline Architecture | USER-01 + AV-USER-01 | AV-USER-01 |
| 2 | Pipeline Composition Boundary | Fronteira + contratos + guards · **PR-USER-02 ✅** | AV-USER-02 (futuro) |
| 3 | End-to-End Projection + Event Contracts | Estados + eventos-contrato | AV-USER-03 (futuro) |
| 4 | Learning & Consumer Refresh Composition | Refresh LE + Consumers | AV-USER-04 (futuro) |
| 5 | Architecture Tests + Docs Sync | AT-USER + cleanup + readiness | AV-USER-05 (futuro) |

```
PR-USER-01 Architecture
  → AV-USER-01 Architecture Gate
  → Sprint 2 Composition Boundary (PR-USER-02)
  → Sprint 3 Projection + Events (PR-USER-03 · PR-USER-04)
  → Sprint 4 Learning/Consumer Refresh (PR-USER-05 · PR-USER-06)
  → Sprint 5 Tests + Docs (PR-USER-07 · PR-USER-08)
```

---

## 5. Sprint 1 — Real User Pipeline Architecture (atual)

| Item | Status |
|------|--------|
| Fluxo ponta a ponta Usuário→…→Consumers | Definido em USER-01 §2 |
| Pipeline detalhado Upload→Study Session | Definido em USER-01 §2.3 |
| Separações Acquire…UI | Definidas em USER-01 §2.5 |
| Ownership por etapa | Definido em USER-01 §3 |
| Dependency Direction | Definida em USER-01 §4 |
| Estados requested…consumed | Definidos em USER-01 §5 |
| Eventos arquiteturais (contratos) | Definidos em USER-01 §6 |
| DTOs públicos | Definidos em USER-01 §7 |
| Responsabilidades por runtime | Definidas em USER-01 §8 |
| Non-goals / invariantes / anti-padrões | USER-01 §10–12 |
| Acceptance Criteria + Architecture Checklist | USER-01 §15–16 |
| Código / migrations / upload / OCR / UI / Event Bus | **Proibido** nesta sprint |

**Done quando:** AV-USER-01 ratificado e Sprint 2 autorizada em desenho.

---

## 6. Roadmap PR-USER-*

| PR | Nome | Sprint | Objetivo |
|----|------|-------:|----------|
| **PR-USER-01** | Real User Pipeline Architecture | 1 | Desenho canônico de composição |
| **PR-USER-02** | Pipeline Composition Boundary & Contracts | 2 | Fronteira, guards, proibições de bypass; metadata de composição |
| **PR-USER-03** | End-to-End Pipeline Projection | 3 | Projeção pública dos estados `requested`…`consumed` correlacionando Import/Job/Publish/Search/INT/LE |
| **PR-USER-04** | Architectural Event Contracts | 3 | Contratos tipados dos eventos §6 (sem bus/filas) |
| **PR-USER-05** | Learning Refresh Orchestration | 4 | ✅ Encadear `RecommendationsReady` → `LearningRefreshRequested` → LE → consumers (estrutural) |
| **PR-USER-06** | Consumer Refresh Composition | 4 | ✅ Encadear refresh Dashboard/Session/Coach/Review/Practice/Mentor via fulfill* (estrutural) |
| **PR-USER-07** | Architecture Tests (AT-USER) & Cleanup | 5 | ✅ Suite AT-USER-00…05 consolidada; meta `product-flow-architecture-tests-cleanup` |
| **PR-USER-08** | Docs Sync & Readiness Gate | 5 | ✅ Meta `product-flow-complete` · AT-USER-06 · AC-USER-01…08 · AV-USER-02 prep |

### Escopo permitido por PR (resumo)

| PR | Pode | Não pode |
|----|------|----------|
| PR-USER-02 | Módulo/docs/guards de composição; flags; testes de boundary | Alterar runtimes permanentes; upload real |
| PR-USER-03 | Views/projeções sobre portas públicas existentes | Novo Aggregate; schema; Event Bus |
| PR-USER-04 | Tipos/contratos de eventos | Implementar broker/fila |
| PR-USER-05/06 | Orquestração de refresh via LE público | UI; LLM; bypass CI |
| PR-USER-07/08 | AT-USER + docs | Migrations; providers reais |

---

## 7. Sprint 2 — Pipeline Composition Boundary (PR-USER-02) — ✅

### Objetivo

Materializar a fronteira oficial da composição Real User Pipeline: contratos, invariantes USER-*, anti-padrões AP-USER-* e garantia de Dependency Direction — **sem** implementar upload/OCR/UI.

### Entregue

| Item | Status |
|------|--------|
| Módulo `knowledge_layer/product_flow/**` | ✅ |
| Metadata `product-flow-skeleton` | ✅ |
| Ports ProductFlow / PipelineCoordinator / LearningRefresh / KnowledgePipeline | ✅ |
| Services de orquestração (sem execução) | ✅ |
| Factory `createProductFlow({ knowledgeServices, learningEngine })` | ✅ |
| DTOs ProductFlowNeed / Pipeline*View / LearningRefreshNeed / ProductFlowMetadata | ✅ |
| AT-USER-00 + `test:kl-product-flow-boundary` em `test:kl` | ✅ |
| Docs PR_USER_02 · Acceptance · Conformity Matrix · README | ✅ |

### Fora de escopo (respeitado)

- Upload físico / storage / OCR
- Event Bus / workers
- UI
- Alteração Foundation / Search / INT / LE / CI / Acquisition / Product Publication

### Critérios de aceite (arquiteturais)

1. Nenhuma importação de internals de runtimes. ✅
2. Toda intenção de conhecimento passa por `@/knowledge_layer`. ✅
3. Toda intenção pedagógica/consumer passa por `@/learning_engine`. ✅
4. Zero alteração de contratos permanentes. ✅
5. Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ LE ≠ Consumers preservado. ✅

**Done:** PR-USER-02 + AT-USER-00 verdes. Próximo autorizado: PR-USER-03 (projeção E2E) — **entregue**.

---

## 8. Sprints 3–5 — Resumo executável

### Sprint 3 — Projection + Events

- **PR-USER-03:** ✅ projeção E2E `requested`…`consumed` (`pipeline-projection-runtime` · AT-USER-01).
- **PR-USER-04:** ✅ contratos de eventos `PublicationCompleted`, `KnowledgeIndexed`, `InterpretationCompleted`, `RecommendationsReady`, `LearningRefreshRequested`, `*RefreshRequested`, `PipelineFailed` (`pipeline-event-contracts` · AT-USER-02).

### Sprint 4 — Refresh Composition

- **PR-USER-05:** ✅ Learning Refresh Orchestration (`learning-refresh-orchestration` · AT-USER-03) — cadeia RecommendationsReady → LearningRefreshRequested → LE → consumers (estrutural; sem execução).
- **PR-USER-06:** ✅ Consumer Refresh Composition (`consumer-refresh-composition` · AT-USER-04) — Dashboard → Study Session → Coach → Review → Practice → Mentor via `fulfill*` público do LE (estrutural; sem execução).

### Sprint 5 — Tests + Docs

- **PR-USER-07:** ✅ Architecture Tests & Cleanup (`product-flow-architecture-tests-cleanup` · AT-USER-05) — suite AT-USER-00…05, registry, docs sync parcial, zero mudança funcional.
- **PR-USER-08:** ✅ Final Cleanup & Docs Sync (`product-flow-complete` · AT-USER-06) — AC-USER-01…08 fechados, Conformity Matrix, AV-USER-02 Preparation, zero mudança funcional.

---

## 9. Acceptance Criteria (épico)

| ID | Critério |
|----|----------|
| AC-E03-01 | Arquitetura USER-01 responde à pergunta canônica |
| AC-E03-02 | Nenhum runtime existente alterado |
| AC-E03-03 | Nenhum contrato permanente quebrado |
| AC-E03-04 | Comunicação só via portas públicas |
| AC-E03-05 | Ownership permanece no runtime correto |
| AC-E03-06 | Zero bypass na cadeia |
| AC-E03-07 | Eventos só como contratos até autorização explícita de bus |
| AC-E03-08 | Non-goals respeitados (upload/OCR/storage/LLM/UI/filas) |
| AC-E03-09 | Roadmap PR-USER-01…08 executável |
| AC-E03-10 | Gates AV-USER autorizam avanço sem reabrir permanentes |

---

## 10. Relação com épicos anteriores

| Épico | Relação |
|-------|---------|
| PRODUCT-01 (KA) | Entrega Acquisition Runtime — pré-requisito intacto |
| PRODUCT-02 (PUB) | Entrega Product Publication Runtime — pré-requisito intacto |
| KL Sprint 1–3 | Foundation / Search / Intelligence — permanentes |
| Sprint 4 CI | Consumer Integration — permanente |
| LE | Pedagogia — permanente |
| **PRODUCT-03** | **Composição** do fluxo real de usuário sobre todos os acima |

---

## 11. Non-goals (épico)

Upload físico · OCR · Storage · Banco · Migrations · Embeddings reais · Vetores · LLM · Autenticação · Conectores ativos · Fila real · Background workers · UI · Event Bus · Novo runtime · Novo bounded context · Alteração de Dependency Direction.

---

## 12. Readiness para PR-USER-03 — ✅ entregue

| Condição | Status |
|----------|--------|
| USER-01 publicado | ✅ |
| AV-USER-01 PASS WITH OBSERVATIONS | ✅ |
| PR-USER-02 + AT-USER-00 | ✅ |
| PR-USER-03 + AT-USER-01 | ✅ |
| Metadata `pipeline-projection-runtime` · `projection: true` · `execution: false` | ✅ |
| Pré-requisitos de runtime completos | ✅ |
| Portas públicas estáveis | ✅ |
| Upload/OCR/UI/Event Bus/migrations | Não iniciados (proibido) |

**PR-USER-03 — End-to-End Pipeline Projection** implementado: estados `requested`…`consumed` projetados sobre portas públicas, sem Aggregate/schema/Event Bus.

### Readiness para PR-USER-04 — ✅ entregue

| Condição | Status |
|----------|--------|
| Projeção E2E canônica | ✅ AT-USER-01 |
| Sem Event Bus / filas / workers | ✅ |
| Contratos de eventos USER-01 §6 | ✅ PR-USER-04 · AT-USER-02 |

**PR-USER-04 — Architectural Event Contracts** implementado: 12 eventos tipados, publishers/consumers conceituais, sem broker/fila/workers.

### Readiness para PR-USER-05 — ✅ entregue

| Condição | Status |
|----------|--------|
| Event contracts tipados | ✅ AT-USER-02 |
| `RecommendationsReady` precede `LearningRefreshRequested` | ✅ E-USER-04 |
| LE público estável | ✅ |
| Sem Event Bus | ✅ |
| Learning Refresh Orchestration estrutural | ✅ PR-USER-05 · AT-USER-03 |

**PR-USER-05 — Learning Refresh Orchestration** implementado: ordem LE → Dashboard → … → Mentor, targets tipados, consumers sem KS, sem execução/Event Bus.

### Readiness para PR-USER-06 — ✅ entregue

| Condição | Status |
|----------|--------|
| Learning Refresh estrutural | ✅ AT-USER-03 |
| LE único orquestrador | ✅ |
| Consumers sem acesso a KS | ✅ |
| Sem Event Bus / execução de fulfill* | ✅ (composição) |
| Consumer Refresh Composition estrutural | ✅ PR-USER-06 · AT-USER-04 |

**PR-USER-06 — Consumer Refresh Composition** implementado: sequência Dashboard → … → Mentor via `fulfill*` público do LE, sem KS, sem execução/Event Bus.

### Readiness para PR-USER-07 — ✅ entregue

| Condição | Status |
|----------|--------|
| Consumer Refresh estrutural | ✅ AT-USER-04 |
| fulfill* only (composição) | ✅ |
| Consumers sem KS | ✅ |
| Sem Event Bus / execução | ✅ |
| AT-USER-00…04 verdes | ✅ |
| Suite AT-USER consolidada | ✅ PR-USER-07 · AT-USER-05 |

**PR-USER-07 — Architecture Tests (AT-USER) & Cleanup** implementado: suite AT-USER-00…05, meta `product-flow-architecture-tests-cleanup`, zero capability nova.

### Readiness para PR-USER-08 — ✅ entregue

| Condição | Status |
|----------|--------|
| Suite AT-USER-00…05 consolidada | ✅ AT-USER-05 · `test:kl-product-flow` |
| Meta `product-flow-architecture-tests-cleanup` | ✅ (histórico PR-USER-07) |
| Boundary / DD / Public Surface travados | ✅ |
| Docs sync parcial (Acceptance · Matrix · Epic · README) | ✅ |
| Zero mudança funcional | ✅ |
| Meta `product-flow-complete` | ✅ PR-USER-08 · AT-USER-06 |
| AC-USER-01…08 fechados | ✅ |
| Checklist PR-USER-01…08 | ✅ |
| Suite AT-USER-00…06 | ✅ |
| AV-USER-02 Preparation | ✅ |

**PR-USER-08 — Docs Sync & Readiness Gate** implementado: `product-flow-complete` · AT-USER-06 · docs finais · pronto para AV-USER-02.

### Readiness para AV-USER-02

| Condição | Status |
|----------|--------|
| PR-USER-01…08 | ✅ |
| Meta `product-flow-complete` | ✅ AT-USER-06 |
| Suite AT-USER-00…06 verde | ✅ `test:kl-product-flow` |
| Permanentes intocados | ✅ `test:kl` |
| Docs Acceptance / Conformity / AV prep | ✅ |

**AV-USER-02** pode ser executado — ver [`AV_USER_02_PREPARATION.md`](./AV_USER_02_PREPARATION.md).

---

## 13. Síntese

PRODUCT-03 não constrói infraestrutura nova: **compõe** a infraestrutura já entregue para provar o produto completo. Sprint 1 fechou o desenho; Sprint 2 materializou a boundary (`product-flow-skeleton` · AT-USER-00); Sprint 3 materializou projeção (`pipeline-projection-runtime`) e contratos de eventos (`pipeline-event-contracts` · AT-USER-02); Sprint 4 entregou Learning Refresh Orchestration (`learning-refresh-orchestration` · AT-USER-03) e Consumer Refresh Composition (`consumer-refresh-composition` · AT-USER-04); Sprint 5 consolidou Architecture Tests (`product-flow-architecture-tests-cleanup` · AT-USER-05) e fechou Docs Sync (`product-flow-complete` · AT-USER-06). Product Flow permanece composição permanente — sempre pelas portas `@/knowledge_layer` e `@/learning_engine`. Próximo gate: **AV-USER-02**.
