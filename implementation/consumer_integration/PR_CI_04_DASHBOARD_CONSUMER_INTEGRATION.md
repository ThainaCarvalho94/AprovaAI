# PR-CI-04 — Dashboard Consumer Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-04 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do primeiro consumidor |
| **Status** | Implementado |
| **Depende de** | PR-CI-03 |
| **Próximo** | PR-CI-05 — Study Session Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Transformar o Dashboard no primeiro consumidor funcional da arquitetura completa.

O Dashboard é um Consumer de capacidades. Sua responsabilidade é solicitar informações agregadas ao Learning Engine. Toda composição permanece encapsulada no Learning Engine e no Consumer Runtime.

---

## Escopo

1. `DashboardConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `DashboardConsumerView` — DTO agregador público
3. Learning Engine `fulfillDashboard()` — orquestração apenas
4. Runtime metadata `dashboard-consumer-wired`
5. AT-CI-03 + atualização AT-CI-00…02
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Study Session · Guided Study · Coach · Review · Practice · Mentor AI
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Demais consumers permanecem `NOT_WIRED`

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/dashboard.consumer.ts` (`fulfill` via KS) |
| View / Need | `ports/public-types.ts` (`DashboardConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillDashboard(need)` |
| Metadata | `dashboard-consumer-wired` · `dashboard: true` · `consumersWired.dashboard: true` |
| Teste | `npm run test:kl-ci-dashboard` (AT-CI-03) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-03 |

---

## Fluxo oficial

```
Dashboard UI
    ↓  @/learning_engine
Learning Engine (fulfillDashboard)
    ↓
DashboardConsumer
    ↓  Knowledge Services (recommendation · derived.summary · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nenhum outro fluxo é permitido.

---

## Capabilities do Dashboard

| Capability | Resolução |
|------------|-----------|
| `mission` | Slot estrutural (sem pedagogia nova) |
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `priorities` | Derivadas das recommendations públicas |
| `progress` | Slot estrutural |
| `pending_reviews` | Slot estrutural |
| `indicators` | Slot estrutural |
| `summary` | `ks.derived.summary` → DTO público |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |

O Dashboard nunca solicita Search / Retrieval / Interpretation / Signals / Ranking / Foundation diretamente.

---

## DashboardConsumerView

```ts
{
  mission,
  recommendations,
  priorities,
  progress,
  pending_reviews,
  indicators,
  summary,
  runtime_status,
  metadata
}
```

Somente DTOs públicos. Sem Aggregates · Repositories · SearchResult · InterpretationView · SignalBundle.

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'dashboard-consumer-wired',
  phase: 'PR-CI-04',
  wired: true,
  dashboard: true,
  consumersWired: {
    dashboard: true,
    studySession: false,
    guidedStudy: false,
    coach: false,
    review: false,
    practice: false,
    mentor: false,
  },
  learningEngine: true,
  knowledgeServices: true,
  foundation: 'foundation-runtime-complete',
  search: 'search-runtime-complete',
  intelligence: 'intelligence-runtime-complete',
}
```

---

## Dependency Direction

```
Dashboard → Learning Engine → DashboardConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Dashboard → Knowledge Services / Search / Intelligence
- DashboardConsumer → Foundation / Search / Intelligence fora da porta pública
- Learning Engine → KS / Search / Intelligence / Foundation

---

## Critérios de aceite

- [x] Dashboard Consumer funcional
- [x] Primeiro fluxo ponta a ponta executável
- [x] Dashboard tratado como Consumer de capacidades
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Nenhum outro consumer alterado (permanecem NOT_WIRED)
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…03)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary (atualizado) | `test:kl-ci-boundary` |
| AT-CI-01 | Knowledge Services Integration (atualizado) | `test:kl-ci-ks` |
| AT-CI-02 | Learning Engine Wiring (atualizado) | `test:kl-ci-le` |
| AT-CI-03 | Dashboard Consumer Integration | `test:kl-ci-dashboard` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillDashboard`) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-07 Preferência LE = Recommendation | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-05

Dashboard Consumer funcional + AT-CI-03 verdes autorizam **PR-CI-05 — Study Session Integration** (assembled context · recommendations · summary; Guided Study incluso).

---

*Mentor Concursos — Consumer Integration · PR-CI-04 · Sprint 4*
