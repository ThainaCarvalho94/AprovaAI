# PR-CI-08 — Practice Integration

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-08 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring funcional do Practice Consumer |
| **Status** | Implementado |
| **Depende de** | PR-CI-07 |
| **Próximo** | PR-CI-09 — Mentor AI Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Integrar o Practice ao Consumer Runtime.

O Practice passa a consumir capacidades já produzidas pelo Knowledge Layer através do Learning Engine. Nenhuma lógica de Search, Interpretation ou Recommendation é implementada no Practice.

---

## Escopo

1. `PracticeConsumer.fulfill()` funcional (remove `NOT_WIRED`)
2. `PracticeView` / `PracticeConsumerView` — DTO agregador público
3. Learning Engine `fulfillPractice()` — orquestração apenas
4. Runtime metadata `practice-consumer-wired`
5. AT-CI-07 + atualização AT-CI-00…06
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Mentor AI
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Factory structure (composição inalterada)

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Consumer | `services/practice.consumer.ts` |
| View / Need | `ports/public-types.ts` (`PracticeConsumerView` + DTOs) |
| LE orchestration | `createLearningEngine().fulfillPractice(need)` |
| Metadata | `practice-consumer-wired` · `practice: true` |
| Teste | `npm run test:kl-ci-practice` (AT-CI-07) |
| Suite | `test:kl` inclui AT-CI-00…AT-CI-07 |

---

## Fluxo oficial

```
Practice UI
    ↓  @/learning_engine
Learning Engine (fulfillPractice)
    ↓
PracticeConsumer
    ↓  Knowledge Services (recommendation · derived.summary · runtime status)
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nenhum outro fluxo é permitido. Practice nunca executa Search, Interpretation ou Recommendation diretamente.

---

## Capabilities do Practice

| Capability | Resolução |
|------------|-----------|
| `recommendations` | `ks.recommendation.recommend` → DTO público |
| `weakness` | Slot estrutural (sem Interpretation direto) |
| `priority` | Projeção estrutural a partir de recommendations (`prioritize`) |
| `evidence` | Slot estrutural (sem Interpretation direto) |
| `summary` | `ks.derived.summary` → DTO público |
| `runtime_status` | `ks.getRuntimeStatus` → DTO público |

---

## PracticeView

```ts
{
  recommendations,
  weakness,
  priority,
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
  status: 'practice-consumer-wired',
  phase: 'PR-CI-08',
  wired: true,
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
Practice → Learning Engine → PracticeConsumer → Knowledge Services
  → Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Nunca:

- Practice → Knowledge Services / Search / Intelligence
- PracticeConsumer → Foundation / Search / Intelligence fora da porta pública
- Learning Engine → KS / Search / Intelligence / Foundation
- Practice → Interpretation / Search direto

---

## Critérios de aceite

- [x] Practice Consumer funcional
- [x] Fluxo ponta a ponta válido
- [x] Nenhuma lógica pedagógica adicionada
- [x] Nenhum bypass arquitetural
- [x] Dashboard / Study Session / Coach / Review sem regressão
- [x] Mentor permanece NOT_WIRED
- [x] Foundation / Search / Intelligence preservados
- [x] Suíte `test:kl` verde (AT-CI-00…07)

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
| AT-CI-07 | Practice Integration | `test:kl-ci-practice` |

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (`fulfillPractice`) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-07 Preferência LE = Recommendation | ✅ |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-09

Practice funcional + AT-CI-07 verdes autorizaram **PR-CI-09 — Mentor AI Integration** (implementada · `mentor-ai-ks-wired`).

---

*Mentor Concursos — Consumer Integration · PR-CI-08 · Sprint 4*
