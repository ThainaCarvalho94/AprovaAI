# PR-CI-09 — Mentor AI Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-09 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do Mentor AI Consumer |
| **Status** | Implementado |
| **Depende de** | PR-CI-08 |
| **Próximo** | PR-CI-10 — Architecture Tests CI ✅ |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Integrar o Mentor AI ao Consumer Runtime.

O Mentor AI passa a consumir exclusivamente capacidades públicas do Learning Engine e do Knowledge Services. Nenhum bypass arquitetural é permitido. Nenhuma lógica pedagógica nova é introduzida.

---

## Escopo

1. `MentorConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `MentorView` / `MentorConsumerView` — DTO agregador público
3. Learning Engine `fulfillMentor()` — orquestração apenas
4. Runtime metadata `mentor-ai-ks-wired`
5. AT-CI-08 + atualização AT-CI-00…07
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Foundation Runtime / Search Runtime / Knowledge Intelligence
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign de factories (composição inalterada)
- LLM / prompts / agentes conversacionais do Mentor AI

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/mentor.consumer.ts` |
| View / Need | `ports/public-types.ts` (`MentorConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillMentor(need)` |
| Metadata | `mentor-ai-ks-wired` · `mentor: true` · `mentorAi: true` |
| Teste | `npm run test:kl-ci-mentor` (AT-CI-08) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-08 |

---

## Fluxo oficial

```
Mentor AI
    ↓  @/learning_engine
Learning Engine (fulfillMentor)
    ↓
MentorConsumer
    ↓  Knowledge Services (retrieval · context · recommendation · derived · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nenhum outro fluxo é permitido. Mentor AI nunca executa Search, Interpretation ou Recommendation diretamente.

---

## Capabilities do Mentor AI

| Capability | Resolução |
|------------|-----------|
| `assembled_context` | `ks.retrieval.retrieve` + `ks.context.assembleContext` → DTO público |
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `evidence` | Slot estrutural (sem Interpretation direto) |
| `graph` | `ks.derived.graph` → DTO público |
| `summary` | `ks.derived.summary` → DTO público |
| `confidence` | Projeção estrutural a partir de recommendations |
| `priority` | Projeção estrutural a partir de recommendations (`prioritize`) |
| `weakness` | Slot estrutural (sem Interpretation direto) |
| `review` | Projeção estrutural (review guidance) a partir de recommendations |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |

---

## MentorView

```ts
{
  assembled_context,
  recommendations,
  evidence,
  graph,
  summary,
  confidence,
  priority,
  weakness,
  review,
  runtime_status,
  metadata
}
```

Somente DTOs públicos. Sem Aggregates · Repositories · SearchResult · InterpretationView · SignalBundle.

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'mentor-ai-ks-wired',
  phase: 'PR-CI-09',
  wired: true,
  mentor: true,
  mentorAi: true,
  practice: true,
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
    practice: true,
    mentor: true,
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
Mentor AI → Learning Engine → MentorConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Mentor AI → Search / Intelligence / Foundation internos
- MentorConsumer → Search / Interpretation direto
- Learning Engine → KS / Search / Intelligence / Foundation
- Consumer Integration → Learning Engine (ciclo)

---

## Critérios de aceite

- [x] Mentor AI Consumer funcional
- [x] Fluxo ponta a ponta válido
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Dashboard / Study Session / Coach / Review / Practice sem regressão
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…08)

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
| AT-CI-06 | Review Integration (atualizado) | `test:kl-ci-review` |
| AT-CI-07 | Practice Integration (atualizado) | `test:kl-ci-practice` |
| AT-CI-08 | Mentor AI Integration | `test:kl-ci-mentor` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillMentor`) |
| G-CI-03 Mentor AI consome KS + LE públicos; nunca runtimes internos | ✅ |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |
| AP-CI-05…07 Mentor bypass | ✅ (proibido e testado) |

---

## Readiness para PR-CI-10

Mentor AI funcional + AT-CI-08 verdes autorizam **PR-CI-10 — Architecture Tests CI**.

---

*Mentor Concursos — Consumer Integration · PR-CI-09 · Sprint 4*
