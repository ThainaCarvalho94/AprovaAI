# PR-CI-07 — Review Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-07 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do Review Consumer |
| **Status** | Implementado |
| **Depende de** | PR-CI-06 |
| **Próximo** | PR-CI-08 — Practice Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Integrar o Review ao Consumer Runtime.

O Review passa a consumir capacidades já produzidas pelo Knowledge Layer através do Learning Engine. Nenhuma lógica de Search, Interpretation ou Recommendation é implementada no Review.

---

## Escopo

1. `ReviewConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `ReviewView` / `ReviewConsumerView` — DTO agregador público
3. Learning Engine `fulfillReview()` — orquestração apenas
4. Runtime metadata `review-consumer-wired`
5. AT-CI-06 + atualização AT-CI-00…05
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Practice · Mentor AI
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Factory structure (composição inalterada)

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/review.consumer.ts` |
| View / Need | `ports/public-types.ts` (`ReviewConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillReview(need)` |
| Metadata | `review-consumer-wired` · `review: true` |
| Teste | `npm run test:kl-ci-review` (AT-CI-06) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-06 |

---

## Fluxo oficial

```
Review UI
    ↓  @/learning_engine
Learning Engine (fulfillReview)
    ↓
ReviewConsumer
    ↓  Knowledge Services (recommendation · derived.summary · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nenhum outro fluxo é permitido. Review nunca executa Search, Interpretation ou Recommendation diretamente.

---

## Capabilities do Review

| Capability | Resolução |
|------------|-----------|
| `review_guidance` | Projeção estrutural a partir de recommendations → DTO público |
| `confidence` | Projeção estrutural a partir de recommendations |
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `evidence` | Slot estrutural (sem Interpretation direto) |
| `summary` | `ks.derived.summary` → DTO público |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |

---

## ReviewView

```ts
{
  review,
  confidence,
  recommendations,
  evidence,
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
  status: 'review-consumer-wired',
  phase: 'PR-CI-07',
  wired: true,
  review: true,
  coach: true,
  dashboard: true,
  studySession: true,
  guidedStudy: true,
  consumersWired: {
    dashboard: true,
    studySession: true,
    guidedStudy: true,
    coach: true,
    review: true,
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
Review → Learning Engine → ReviewConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Review → Knowledge Services / Search / Intelligence
- ReviewConsumer → Foundation / Search / Intelligence fora da porta pública
- Learning Engine → KS / Search / Intelligence / Foundation
- Review → Interpretation / Search direto

---

## Critérios de aceite

- [x] Review Consumer funcional
- [x] Fluxo ponta a ponta válido
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Dashboard / Study Session / Coach sem regressão
- [x] Practice / Mentor permanecem NOT_WIRED
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…06)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary (atualizado) | `test:kl-ci-boundary` |
| AT-CI-01 | Knowledge Services Integration (atualizado) | `test:kl-ci-ks` |
| AT-CI-02 | Learning Engine Wiring (atualizado) | `test:kl-ci-le` |
| AT-CI-03 | Dashboard Consumer Integration (atualizado) | `test:kl-ci-dashboard` |
| AT-CI-04 | Study Session Integration (atualizado) | `test:kl-ci-session` |
| AT-CI-05 | Coach Integration (atualizado) | `test:kl-ci-coach` |
| AT-CI-06 | Review Integration | `test:kl-ci-review` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillReview`) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-07 Preferência LE = Recommendation | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-08

Review funcional + AT-CI-06 verdes autorizaram **PR-CI-08 — Practice Integration** (implementada · `practice-consumer-wired`).

---

*Mentor Concursos — Consumer Integration · PR-CI-07 · Sprint 4*
