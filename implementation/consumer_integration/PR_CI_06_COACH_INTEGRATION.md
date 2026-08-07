# PR-CI-06 — Coach Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-06 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do Coach Consumer |
| **Status** | Implementado |
| **Depende de** | PR-CI-05 |
| **Próximo** | PR-CI-07 — Review Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Integrar o Coach ao Consumer Runtime.

O Coach passa a consumir capacidades já produzidas pelo Knowledge Layer através do Learning Engine. Nenhuma lógica de Search, Interpretation ou Recommendation é implementada no Coach.

---

## Escopo

1. `CoachConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `CoachView` / `CoachConsumerView` — DTO agregador público
3. Learning Engine `fulfillCoach()` — orquestração apenas
4. Runtime metadata `coach-consumer-wired`
5. AT-CI-05 + atualização AT-CI-00…04
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Review · Practice · Mentor AI
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Factory structure (composição inalterada)

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/coach.consumer.ts` |
| View / Need | `ports/public-types.ts` (`CoachConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillCoach(need)` |
| Metadata | `coach-consumer-wired` · `coach: true` |
| Teste | `npm run test:kl-ci-coach` (AT-CI-05) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-05 |

---

## Fluxo oficial

```
Coach UI
    ↓  @/learning_engine
Learning Engine (fulfillCoach)
    ↓
CoachConsumer
    ↓  Knowledge Services (recommendation · derived · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nenhum outro fluxo é permitido. Coach nunca executa Search, Interpretation ou Recommendation diretamente.

---

## Capabilities do Coach

| Capability | Resolução |
|------------|-----------|
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `evidence` | Slot estrutural (sem Interpretation direto) |
| `graph` | `ks.derived.graph` → DTO público |
| `summary` | `ks.derived.summary` → DTO público |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |
| `confidence` | Projeção estrutural a partir de recommendations |
| `priority` | Projeção estrutural a partir de recommendations (`prioritize`) |
| `weakness` | Slot estrutural (sem Interpretation direto) |

---

## CoachView

```ts
{
  recommendations,
  evidence,
  graph,
  summary,
  confidence,
  priority,
  weakness,
  runtime_status,
  metadata
}
```

Somente DTOs públicos. Sem Aggregates · Repositories · SearchResult · InterpretationView · SignalBundle.

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'coach-consumer-wired',
  phase: 'PR-CI-06',
  wired: true,
  coach: true,
  dashboard: true,
  studySession: true,
  guidedStudy: true,
  consumersWired: {
    dashboard: true,
    studySession: true,
    guidedStudy: true,
    coach: true,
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
Coach → Learning Engine → CoachConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Coach → Knowledge Services / Search / Intelligence
- CoachConsumer → Foundation / Search / Intelligence fora da porta pública
- Learning Engine → KS / Search / Intelligence / Foundation
- Coach → Interpretation / Search direto

---

## Critérios de aceite

- [x] Coach Consumer funcional
- [x] Fluxo ponta a ponta válido
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Dashboard / Study Session sem regressão
- [x] Review / Practice / Mentor permanecem NOT_WIRED
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…05)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary (atualizado) | `test:kl-ci-boundary` |
| AT-CI-01 | Knowledge Services Integration (atualizado) | `test:kl-ci-ks` |
| AT-CI-02 | Learning Engine Wiring (atualizado) | `test:kl-ci-le` |
| AT-CI-03 | Dashboard Consumer Integration (atualizado) | `test:kl-ci-dashboard` |
| AT-CI-04 | Study Session Integration (atualizado) | `test:kl-ci-session` |
| AT-CI-05 | Coach Integration | `test:kl-ci-coach` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillCoach`) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-07 Preferência LE = Recommendation | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-07

Coach funcional + AT-CI-05 verdes autorizam **PR-CI-07 — Review Integration** (review signals · confidence).

---

*Mentor Concursos — Consumer Integration · PR-CI-06 · Sprint 4*
