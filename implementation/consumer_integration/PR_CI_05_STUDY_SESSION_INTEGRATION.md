# PR-CI-05 — Study Session & Guided Study Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-05 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do segundo consumidor (+ Guided Study capability) |
| **Status** | Implementado |
| **Depende de** | PR-CI-04 |
| **Próximo** | PR-CI-06 — Coach Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Integrar a Study Session ao Consumer Runtime.

A Session passa a consumir o ecossistema completo através do Learning Engine. Guided Study é tratado como capability da Session (G-CI-06) — sem runtime próprio e sem consumer independente.

---

## Escopo

1. `StudySessionConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `StudySessionView` / `StudySessionConsumerView` — DTO agregador público
3. Guided Study como capability interna (`mode: 'guided'` / `guided_study`)
4. Learning Engine `fulfillStudySession()` — orquestração apenas
5. Runtime metadata `study-session-consumer-wired`
6. AT-CI-04 + atualização AT-CI-00…03
7. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Coach · Review · Practice · Mentor AI
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Factory structure (composição inalterada)

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/study-session.consumer.ts` + `study-session.fulfill.ts` |
| Guided capability | `services/guided-study.consumer.ts` (delega à Session) |
| View / Need | `ports/public-types.ts` (`StudySessionConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillStudySession(need)` |
| Metadata | `study-session-consumer-wired` · `studySession/guidedStudy: true` |
| Teste | `npm run test:kl-ci-session` (AT-CI-04) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-04 |

---

## Fluxo oficial

```
Study Session UI
    ↓  @/learning_engine
Learning Engine (fulfillStudySession)
    ↓
StudySessionConsumer
    ↓  Knowledge Services (retrieval · context · recommendation · derived · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Guided Study:

```
Study Session (mode: 'guided')  →  mesmo fluxo
```

Nenhum outro fluxo é permitido. Guided Study nunca acessa Search/KS diretamente.

---

## Capabilities da Study Session

| Capability | Resolução |
|------------|-----------|
| `mission` | Slot estrutural (sem pedagogia nova) |
| `assembled_context` | `ks.retrieval.retrieve` → `ks.context.assembleContext` → DTO público |
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `summary` | `ks.derived.summary` → DTO público |
| `review` | Slot estrutural (review guidance) |
| `evidence` | Slot estrutural |
| `graph` | `ks.derived.graph` → DTO público |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |
| `guided_study` | Modo/capability interna (G-CI-06) |

A Session nunca solicita Search diretamente. Retrieval/Context são portas públicas KS.

---

## StudySessionView

```ts
{
  mission,
  assembled_context,
  recommendations,
  summary,
  review,
  evidence,
  graph,
  runtime_status,
  metadata
}
```

Somente DTOs públicos. Sem Aggregates · Repositories · SearchResult · InterpretationView · SignalBundle.

---

## Guided Study (G-CI-06)

- Não cria runtime próprio
- Não cria consumer independente com lógica KS própria
- Porta `guidedStudy` no boundary delega a `fulfillStudySessionNeed(..., { mode: 'guided' })`
- Product UI deve preferir `fulfillStudySession({ mode: 'guided' })`
- Metadata: `guidedStudy: true` · `consumersWired.guidedStudy: true`

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'study-session-consumer-wired',
  phase: 'PR-CI-05',
  wired: true,
  studySession: true,
  guidedStudy: true,
  dashboard: true,
  consumersWired: {
    dashboard: true,
    studySession: true,
    guidedStudy: true,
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
Study Session → Learning Engine → StudySessionConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Study Session → Knowledge Services / Search / Intelligence
- StudySessionConsumer → Foundation / Search / Intelligence fora da porta pública
- Learning Engine → KS / Search / Intelligence / Foundation
- Guided Study → Search direto / consumer independente

---

## Critérios de aceite

- [x] Study Session Consumer funcional
- [x] Guided Study integrado como capability da Session
- [x] Fluxo ponta a ponta válido
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Dashboard sem regressão
- [x] Coach / Review / Practice / Mentor permanecem NOT_WIRED
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…04)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary (atualizado) | `test:kl-ci-boundary` |
| AT-CI-01 | Knowledge Services Integration (atualizado) | `test:kl-ci-ks` |
| AT-CI-02 | Learning Engine Wiring (atualizado) | `test:kl-ci-le` |
| AT-CI-03 | Dashboard Consumer Integration (atualizado) | `test:kl-ci-dashboard` |
| AT-CI-04 | Study Session & Guided Study Integration | `test:kl-ci-session` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillStudySession`) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-06 Guided Study sob Study Session | ✅ |
| G-CI-07 Preferência LE = Recommendation | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-06

Study Session + Guided Study funcionais + AT-CI-04 verdes autorizam **PR-CI-06 — Coach Integration** (recommendations · evidence · graph).

---

*Mentor Concursos — Consumer Integration · PR-CI-05 · Sprint 4*
