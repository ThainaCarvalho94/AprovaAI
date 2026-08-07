# Sprint 4 — Consumer Integration Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint 4 — Consumer Integration Acceptance Criteria |
| **Epic** | CI-IMPLEMENTATION-01 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Fechado pós PR-CI-11 (`consumer-integration-complete`) — pronto para AV-CI-02 |
| **Arquiteturas de referência** | CI-01 · KL-06.3 / 06.4 · MAI-01 · AV-CI-01 |
| **Plano técnico** | [`CI_IMPLEMENTATION_01_EPIC_PLAN.md`](./CI_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_4_CONFORMITY_MATRIX.md`](./SPRINT_4_CONFORMITY_MATRIX.md) |
| **Gates** | AV-CI-01 (PASS WITH OBSERVATIONS) · AV-CI-02 (pronto para execução) |
| **Runtime meta** | `consumer-integration-complete` · Foundation / Search / Intelligence complete |

---

## Objetivo da Sprint

Integrar consumidores oficiais à Knowledge Layer exclusivamente via:

```
Product Consumers → Learning Engine → Consumer Integration → Knowledge Services
        ↓
Knowledge Intelligence → Search Runtime → Foundation Runtime
```

Ao encerrar formalmente a sprint (PR-CI-11; gate AV-CI-02):

- todos os consumers oficiais wired e funcionais;
- porta pública permanece `@/knowledge_layer`;
- AT-01…AT-10 + AT-SR-* + AT-INT-* + AT-CI-* verdes;
- runtime meta oficial: `consumer-integration-complete`.

---

## Critérios de Aceitação da Sprint

| ID | Critério | Como validar | Resultado esperado | Prioridade | Status |
|----|----------|--------------|--------------------|------------|--------|
| **AC-S4-01** | Product Consumers não importam `@/knowledge_layer` | AT-CI-09 | Zero imports product → KS | Crítica | ✅ |
| **AC-S4-02** | LE consome KL apenas via Consumer Runtime → KS | AT-CI-02 / 09 | LE ↛ `@/knowledge_layer` | Crítica | ✅ |
| **AC-S4-03** | LE não executa Search / Interpret / Recommend | AT-CI-02 | Orquestração only | Crítica | ✅ |
| **AC-S4-04** | Mentor AI sem Search / Intelligence / Foundation | AT-CI-08 / 09 | Zero bypass | Crítica | ✅ |
| **AC-S4-05** | Dashboard via LE | AT-CI-03 | fulfillDashboard wired | Crítica | ✅ |
| **AC-S4-06** | Study Session / Guided via LE | AT-CI-04 | fulfillStudySession wired | Crítica | ✅ |
| **AC-S4-07** | Coach via LE | AT-CI-05 | fulfillCoach wired | Crítica | ✅ |
| **AC-S4-08** | Review via LE | AT-CI-06 | fulfillReview wired | Crítica | ✅ |
| **AC-S4-09** | Practice via LE | AT-CI-07 | fulfillPractice wired | Crítica | ✅ |
| **AC-S4-10** | Mentor AI via LE + KS | AT-CI-08 | fulfillMentor wired | Crítica | ✅ |
| **AC-S4-11** | Porta única `@/knowledge_layer` | AT-CI-01 / 09 | Sem segunda porta | Crítica | ✅ |
| **AC-S4-12** | Regressão Foundation + Search + Intelligence | `test:kl` | AT-* / AT-SR-* / AT-INT-* | Crítica | ✅ |
| **AC-S4-13** | AT-CI-* verdes | `test:kl-ci` | AT-CI-00…10 | Crítica | ✅ |
| **AC-S4-14** | Zero migrations / redesign KL | AT-CI-00 / 09 / 10 | Statuses complete preservados | Crítica | ✅ |
| **AC-S4-15** | Metadata `consumer-integration-complete` | PR-CI-11 · AT-CI-10 | Fechamento formal | Alta | ✅ |
| **AC-S4-16** | G-01 Contest knowledge ≠ KL Runtime | AT-CI-00 / docs | Isolamento preservado | Crítica | ✅ |

### Regra de aprovação

- Critérios **Crítica** e **Alta** satisfeitos em PR-CI-11.
- Suite AT-CI-00…10 verde; meta `consumer-integration-complete`.

**Estado pós PR-CI-11:** AC-S4-01…16 fechados; documentação sincronizada; runtime `consumer-integration-complete`. Único passo restante: **AV-CI-02**.

---

## Checklist PR-CI-01…PR-CI-11

| PR | Título | Status |
|----|--------|--------|
| AV-CI-01 | Architecture Gate (desenho) | ✅ PASS WITH OBSERVATIONS |
| PR-CI-01 | Consumer Boundary | ✅ Concluída |
| PR-CI-02 | Knowledge Services Integration | ✅ Concluída |
| PR-CI-03 | Learning Engine Wiring | ✅ Concluída |
| PR-CI-04 | Dashboard Consumer Integration | ✅ Concluída |
| PR-CI-05 | Study Session & Guided Study | ✅ Concluída |
| PR-CI-06 | Coach Integration | ✅ Concluída |
| PR-CI-07 | Review Integration | ✅ Concluída |
| PR-CI-08 | Practice Integration | ✅ Concluída |
| PR-CI-09 | Mentor AI Integration | ✅ Concluída |
| PR-CI-10 | Architecture Tests & Consolidation | ✅ Concluída |
| PR-CI-11 | Final Cleanup & Docs Sync | ✅ Concluída |

---

## Evidência de suite

```
npm run test:kl-ci
→ AT-CI-00…AT-CI-10

npm run test:kl
→ AT-01…AT-10 + AT-SR-* + AT-INT-* + AT-CI-00…10
```

---

*Mentor Concursos — Consumer Integration · Sprint 4 Acceptance · PR-CI-11*
