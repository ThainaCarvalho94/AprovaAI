# CI-IMPLEMENTATION-01 — Epic Plan (Sprint 4 · Consumer Integration)

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Status** | AV-CI-01 **PASS WITH OBSERVATIONS** · PR-CI-01…11 **implementadas** (`consumer-integration-complete`) · próximo AV-CI-02 |
| **Pré-requisitos** | Foundation Runtime complete · Search Runtime complete · Intelligence Runtime complete · KL-06.3 · KL-06.4 · MAI-01 |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |
| **Gate de desenho** | [`AV_CI_01_ARCHITECTURE_GATE.md`](./AV_CI_01_ARCHITECTURE_GATE.md) |
| **Acceptance** | [`SPRINT_4_ACCEPTANCE.md`](./SPRINT_4_ACCEPTANCE.md) (AC-S4-01…16 fechados) |
| **Conformity** | [`SPRINT_4_CONFORMITY_MATRIX.md`](./SPRINT_4_CONFORMITY_MATRIX.md) |
| **Não altera** | Foundation Runtime · Search Runtime · Intelligence Runtime · contratos públicos KS thin+ · schemas `kl_*` |

---

## 1. Objetivo

Integrar consumidores oficiais da plataforma à Knowledge Layer **exclusivamente** através de:

```
Product Consumers → Learning Engine → Knowledge Services → Intelligence → Search → Foundation
```

e, para Mentor AI:

```
Mentor AI → Learning Engine (pedagogia) + Knowledge Services (conhecimento)
```

preservando integralmente todos os contratos aprovados até Sprint 3.

### Em escopo

- Consumer Boundary oficial
- Integração de consumo via Knowledge Services (porta única)
- Wiring Learning Engine → KS (orquestração apenas)
- Integração Dashboard · Study Session (incl. Guided Study) · Coach · Review · Practice
- Integração Mentor AI (KS + LE públicos; zero bypass)
- Suite AT-CI-* + regressão Foundation/Search/Intelligence
- Metadata `consumer-integration-complete` / `consumersWired` conforme CI-01

### Fora de escopo

- Migrations / novos schemas `kl_*`
- Redesign Foundation / Search / Intelligence
- Segunda porta pública
- LLM / prompts / agentes Mentor
- Algoritmos avançados de ranking / recommendation
- Flashcards / Analytics como PRs nucleares
- Contorno Contest knowledge ↔ KL (G-01)

---

## 2. Premissas herdadas

1. Foundation Runtime permanente (`foundation-runtime-complete`).
2. Search Runtime permanente (`search-runtime-complete`).
3. Intelligence Runtime permanente (`intelligence-runtime-complete`).
4. Porta única de conhecimento = Knowledge Services (`@/knowledge_layer`).
5. Learning Engine já existe e permanece orquestrador pedagógico.
6. KL ↛ LE; KL ↛ Mentor AI.
7. LE não executa Search / Interpret / Recommend.
8. Product Consumers não importam `@/knowledge_layer`.
9. Mentor AI não chama Search/Intelligence/Foundation diretamente.
10. `consumersWired` inicia `false` e só muda após wiring validado.

---

## 3. Dependency Direction (obrigatória)

```
Consumers
    ↓
Learning Engine
    ↓
Knowledge Services
    ↓
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nunca permitir:

- Consumers → Search / Intelligence / Foundation  
- Mentor → Search / Intelligence internals  
- Learning Engine → `kl_core` / runtimes internos  
- Search → Intelligence  
- Foundation → Search  

---

## 4. Capacidades por consumidor (alvo)

| Consumidor | Capacidades | PR |
|------------|-------------|-----|
| Dashboard | recommendations · priorities · mission | PR-CI-04 |
| Study Session / Guided Study | assembled context · recommendations · summary | PR-CI-05 |
| Coach | recommendations · evidence · graph | PR-CI-06 |
| Review | review signals · confidence | PR-CI-07 |
| Practice | recommendation · weakness | PR-CI-08 |
| Mentor AI | assembled context · recommendation · evidence · graph (+ LE pedagogia) | PR-CI-09 |
| Learning Engine | orquestra consumo KS (preferência Recommendation) | PR-CI-03 |

---

## 5. Sequência

```
CI-01 Architecture
  → AV-CI-01 Architecture Gate
  → PR-CI-01 Consumer Boundary
  → PR-CI-02 Knowledge Services Integration
  → PR-CI-03 Learning Engine Wiring
  → PR-CI-04 Dashboard Integration
  → PR-CI-05 Study Session Integration
  → PR-CI-06 Coach Integration ✅
  → PR-CI-07 Review Integration
  → PR-CI-08 Practice Integration
  → PR-CI-09 Mentor AI Integration
  → PR-CI-10 Architecture Tests
  → PR-CI-11 Cleanup
  → AV-CI-02 Final Validation
```

---

## 6. PR Breakdown

| Ordem | PR | Nome | Depende de | Entrega |
|------:|----|------|------------|---------|
| 0 | AV-CI-01 | Architecture Gate | CI-01 | Autoriza implementação |
| 1 | PR-CI-01 | Consumer Boundary | AV-CI-01 | Módulo `consumer_integration/**` · `consumer-integration-skeleton` · ports/consumers NOT_WIRED · AT-CI-00 |
| 2 | PR-CI-02 | Knowledge Services Integration | PR-CI-01 | Adapter thin KS · factory injeta `createKnowledgeServices()` · consumers DI + NOT_WIRED · AT-CI-01 |
| 3 | PR-CI-03 | Learning Engine Wiring | PR-CI-02 | LE → KS operacional; LE não executa Search/Interpret/Recommend |
| 4 | PR-CI-04 | Dashboard Integration | PR-CI-03 | recommendations · priorities · mission via LE |
| 5 | PR-CI-05 | Study Session Integration | PR-CI-03 | assembled context · recommendations · summary; Guided Study incluso |
| 6 | PR-CI-06 | Coach Integration | PR-CI-03 | recommendations · evidence · graph via LE |
| 7 | PR-CI-07 | Review Integration | PR-CI-03 | review signals · confidence via LE |
| 8 | PR-CI-08 | Practice Integration | PR-CI-03 | recommendation · weakness via LE |
| 9 | PR-CI-09 | Mentor AI Integration | PR-CI-02 · PR-CI-03 | Mentor → KS + LE públicos; zero bypass |
| 10 | PR-CI-10 | Architecture Tests | PR-CI-04…09 | AT-CI-* + regressão AT-* / AT-SR-* / AT-INT-* |
| 11 | PR-CI-11 | Cleanup | PR-CI-10 | Docs sync · metadata · `consumer-integration-complete` |
| 12 | AV-CI-02 | Final Validation | PR-CI-11 | Encerra Sprint 4 |

### Notas de sequenciamento

- PR-CI-04…08 podem avançar em paralelo **após** PR-CI-03, desde que não violem boundary.
- PR-CI-09 requer PR-CI-02 (contratos KS) e PR-CI-03 (LE estável), podendo overlap parcial com superfícies de produto.
- Guided Study não tem PR próprio (G-CI-06); coberto em PR-CI-01 + PR-CI-05.
- Nenhuma PR cria migration KL.

---

## 7. Critérios de aceite da Sprint (alvo)

| ID | Critério |
|----|----------|
| **AC-S4-01** | Product Consumers não importam `@/knowledge_layer` |
| **AC-S4-02** | Learning Engine consome KL apenas via Knowledge Services |
| **AC-S4-03** | Learning Engine não executa Search / Interpret / Recommend |
| **AC-S4-04** | Mentor AI não acessa Search / Intelligence / Foundation internals |
| **AC-S4-05** | Dashboard integra recommendations · priorities · mission via LE |
| **AC-S4-06** | Study Session / Guided integram assembled context · recommendations · summary via LE |
| **AC-S4-07** | Coach integra recommendations · evidence · graph via LE |
| **AC-S4-08** | Review integra review signals · confidence via LE |
| **AC-S4-09** | Practice integra recommendation · weakness via LE |
| **AC-S4-10** | Mentor AI integra assembled context · recommendation · evidence · graph via KS (+ LE pedagogia) |
| **AC-S4-11** | Porta única `@/knowledge_layer` preservada; zero segunda porta |
| **AC-S4-12** | Foundation + Search + Intelligence regressão verde |
| **AC-S4-13** | AT-CI-* verdes |
| **AC-S4-14** | Zero migrations / redesign de runtimes KL |
| **AC-S4-15** | Metadata `consumer-integration-complete` · `consumersWired` conforme CI-01 |
| **AC-S4-16** | G-01 Contest knowledge ≠ KL Runtime preservado |

---

## 8. Gates

| Gate | Momento | Pass |
|------|---------|------|
| **AV-CI-01** | Antes de PR-CI-01 | Autoriza implementação da Sprint 4 |
| **AV-CI-02** | Após PR-CI-11 | Encerra Sprint 4 · Consumer Integration permanente |

---

## 9. Runtime Metadata

| Momento | Meta |
|---------|------|
| Design (CI-01 / AV-CI-01) | `consumer-integration-design` |
| Pós PR-CI-01 | `consumer-integration-skeleton` · `consumersWired: false` · módulo `consumer_integration/**` · AT-CI-00 |
| Pós PR-CI-02 | `knowledge-services-integration` · `knowledgeServices: true` · AT-CI-01 · consumers NOT_WIRED |
| Pós PR-CI-03 | `learning-engine-ks-wired` · `consumersWired: false` |
| Pós PR-CI-04 | `dashboard-consumer-wired` · `consumersWired.dashboard: true` |
| Pós PR-CI-05 | `study-session-consumer-wired` · `consumersWired.studySession/guidedStudy: true` |
| Pós PR-CI-06 | `coach-consumer-wired` · `consumersWired.coach: true` |
| Pós PR-CI-07 | `review-consumer-wired` · `consumersWired.review: true` |
| Pós PR-CI-08 | `practice-consumer-wired` · `consumersWired.practice: true` |
| Pós PR-CI-09 | `mentor-ai-ks-wired` |
| Pós PR-CI-10 | `architecture-tests-ci` |
| Pós PR-CI-11 | `consumer-integration-complete` · `consumersWired: true` |
| Permanentes | `foundation-runtime-complete` · `search-runtime-complete` · `intelligence-runtime-complete` |

Fonte de verdade da meta de fase: `consumer_integration/runtime-meta.ts` · `CONSUMER_INTEGRATION_RUNTIME`.

---

## 10. Decisões de governança (G-CI-*)

| ID | Decisão |
|----|----------|
| G-CI-01 | Product Consumers nunca acessam `@/knowledge_layer` |
| G-CI-02 | Learning Engine é o único orquestrador pedagógico de product consumers |
| G-CI-03 | Mentor AI consome KS + LE públicos; nunca runtimes internos |
| G-CI-04 | Foundation / Search / Intelligence intocados em redesign |
| G-CI-05 | Sem migrations KL na Sprint 4 |
| G-CI-06 | Guided Study sob Study Session (sem PR dedicado) |
| G-CI-07 | Preferência LE = Recommendation |
| G-CI-08 | AT-CI-* obrigatórios antes de AV-CI-02 |
| G-CI-09 | `consumersWired` só após wiring validado |
| G-CI-10 | Contest knowledge port permanece fora da porta KS |

Fonte: CI-01 §17.

---

## 11. Suite de testes planejada (AT-CI-*)

| Suite | Foco |
|-------|------|
| AT-CI-00 | Sanity / metadata consumer integration |
| AT-CI-01 | KS Integration: CI → `@/knowledge_layer` apenas · factory/adapter · consumers NOT_WIRED |
| AT-CI-02 | Boundary: LE ↛ `search/**` · `intelligence/**` · `kl_core` |
| AT-CI-03 | Dashboard Consumer Integration (PR-CI-04) |
| AT-CI-04 | Study Session & Guided Study Integration (PR-CI-05) |
| AT-CI-05 | Coach Integration (PR-CI-06) |
| AT-CI-06 | Review Integration (PR-CI-07) |
| AT-CI-07 | Practice Integration (PR-CI-08) |
| AT-CI-08 | Mentor AI via KS + LE públicos (PR-CI-09) |
| AT-CI-09 | Consumer Integration Architecture (consolidação + regressão + AP-CI) — PR-CI-10 |
| AT-CI-10 | Docs sync / metadata `consumer-integration-complete` — PR-CI-11 |

Numeração final ratificada em PR-CI-10.

---

## 12. Riscos e observações

| ID | Risco | Mitigação |
|----|-------|-----------|
| R-01 | UI/legado importar KS direto | PR-CI-01 freeze + ESLint + AT-CI-01 |
| R-02 | LE reimplementar recommend/search | PR-CI-03 + AT-CI-02/05; CI-01 §6 |
| R-03 | Mentor bypass para “RAG rápido” | PR-CI-09 + AT-CI-03/07; MAI-01 |
| R-04 | Confusão Contest knowledge × KS | G-CI-10 / G-01; docs + testes |
| R-05 | Scope creep KL-07 completo | Explicitamente fora; thin+ suficiente |
| R-06 | Paralelo PR-CI-04…08 divergir contratos | PR-CI-02 fecha contratos de consumo antes |

---

## 13. Estado atual

| Item | Status |
|------|--------|
| CI-01 Architecture | ✅ Publicado |
| AV-CI-01 Gate | ✅ **PASS WITH OBSERVATIONS** (ratificado ARB · 2026-07-31) |
| PR-CI-01 | ✅ Implementada — `consumer-integration-skeleton` · AT-CI-00 · [`PR_CI_01_CONSUMER_BOUNDARY.md`](./PR_CI_01_CONSUMER_BOUNDARY.md) |
| PR-CI-02 | ✅ Implementada — `knowledge-services-integration` · AT-CI-01 · [`PR_CI_02_KNOWLEDGE_SERVICES_INTEGRATION.md`](./PR_CI_02_KNOWLEDGE_SERVICES_INTEGRATION.md) |
| PR-CI-03 | ✅ Implementada — `learning-engine-ks-wired` · AT-CI-02 · [`PR_CI_03_LEARNING_ENGINE_WIRING.md`](./PR_CI_03_LEARNING_ENGINE_WIRING.md) |
| PR-CI-04 | ✅ Implementada — `dashboard-consumer-wired` · AT-CI-03 · [`PR_CI_04_DASHBOARD_CONSUMER_INTEGRATION.md`](./PR_CI_04_DASHBOARD_CONSUMER_INTEGRATION.md) |
| PR-CI-05 | ✅ Implementada — `study-session-consumer-wired` · AT-CI-04 · [`PR_CI_05_STUDY_SESSION_INTEGRATION.md`](./PR_CI_05_STUDY_SESSION_INTEGRATION.md) |
| PR-CI-06 | ✅ Implementada — `coach-consumer-wired` · AT-CI-05 · [`PR_CI_06_COACH_INTEGRATION.md`](./PR_CI_06_COACH_INTEGRATION.md) |
| PR-CI-07 | ✅ Implementada — `review-consumer-wired` · AT-CI-06 · [`PR_CI_07_REVIEW_INTEGRATION.md`](./PR_CI_07_REVIEW_INTEGRATION.md) |
| PR-CI-08 | ✅ Implementada — `practice-consumer-wired` · AT-CI-07 · [`PR_CI_08_PRACTICE_INTEGRATION.md`](./PR_CI_08_PRACTICE_INTEGRATION.md) |
| PR-CI-09 | ✅ Implementada — `mentor-ai-ks-wired` · AT-CI-08 · [`PR_CI_09_MENTOR_AI_INTEGRATION.md`](./PR_CI_09_MENTOR_AI_INTEGRATION.md) |
| PR-CI-10 | ✅ Implementada — `architecture-tests-ci` · AT-CI-09 · [`PR_CI_10_ARCHITECTURE_TESTS_CONSOLIDATION.md`](./PR_CI_10_ARCHITECTURE_TESTS_CONSOLIDATION.md) |
| PR-CI-11 | ✅ Implementada — `consumer-integration-complete` · AT-CI-10 · [`PR_CI_11_FINAL_CLEANUP.md`](./PR_CI_11_FINAL_CLEANUP.md) |
| AV-CI-02 | ⏳ Pronto para execução · prep [`AV_CI_02_PREPARATION.md`](./AV_CI_02_PREPARATION.md) |

---

## 14. Síntese

Sprint 4 **não constrói** conhecimento.  
Sprint 4 **conecta** consumidores ao conhecimento já operacional — com Learning Engine orquestrando pedagogia e Knowledge Services como única porta — mantendo Foundation, Search e Intelligence fechados.
