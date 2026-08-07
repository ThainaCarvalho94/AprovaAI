# Sprint 3 — Knowledge Intelligence Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint 3 — Knowledge Intelligence Acceptance Criteria |
| **Epic** | KL-IMPLEMENTATION-03 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Completo — pós PR-INT-11 (`intelligence-runtime-complete`) |
| **Arquiteturas de referência** | KL-INT-01 · KL-06.1 / 06.2 · KL-03.3 · AV-INT-01 |
| **Plano técnico** | [`KL_IMPLEMENTATION_03_EPIC_PLAN.md`](./KL_IMPLEMENTATION_03_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_3_CONFORMITY_MATRIX.md`](./SPRINT_3_CONFORMITY_MATRIX.md) |
| **Gates** | AV-INT-01 (PASS WITH OBSERVATIONS) · AV-INT-02 (pronto para execução) |
| **Runtime meta** | `intelligence-runtime-complete` · Foundation `foundation-runtime-complete` · Search `search-runtime-complete` |

---

## Objetivo da Sprint

Materializar o **Intelligence Runtime** sobre Foundation + Search aprovados, sem redesenhar contratos e sem acoplar Learning Engine / Mentor AI.

Ao encerrar formalmente a sprint (PR-INT-11; gate AV-INT-02):

- `kl_intelligence` materializa org. + Summary / Graph fora de `kl_core` / `kl_search`;
- Interpretation consome só Assembled Context;
- Signal Families + Recommendation são determinísticos e explicáveis;
- Intelligence acessível só via Knowledge Services;
- porta pública permanece `@/knowledge_layer`;
- AT-01…AT-10 + AT-SR-* + AT-INT-* verdes;
- nenhum consumidor LE / Mentor / IA;
- runtime meta oficial: `intelligence-runtime-complete`.

---

## Critérios de Aceitação da Sprint

| ID | Critério | Como validar | Resultado esperado | Prioridade | Status |
|----|----------|--------------|--------------------|------------|--------|
| **AC-S3-01** | `kl_intelligence` materializado; org./derivados fora de `kl_core`/`kl_search` | AT-INT-01 / 02 / 07 | Estruturas corretas; ownership Intelligence | Crítica | ✅ |
| **AC-S3-02** | Interpretation consome só Assembled Context | AT-INT-03 | Sem Locate/Select | Crítica | ✅ |
| **AC-S3-03** | Zero Locate/Select a partir de Intelligence | AT-INT-03 / 09 | Isolamento preservado | Crítica | ✅ |
| **AC-S3-04** | Signal Families emitem Outcomes explicáveis | AT-INT-04 / 05 | Families A/B | Crítica | ✅ |
| **AC-S3-05** | Recommendation consome só Intelligence Outcome | AT-INT-06 | SignalBundle only | Crítica | ✅ |
| **AC-S3-06** | DTOs sem Asset/Index/Embedding/LE state | AT-INT-08 / 09 | Superfície limpa | Crítica | ✅ |
| **AC-S3-07** | Porta única `@/knowledge_layer` estendida | AT-INT-08 / 09 | Sem segunda porta; sem leak `intelligence/` | Crítica | ✅ |
| **AC-S3-08** | Regressão Foundation + Search verde | `test:kl` | AT-01…10 + AT-SR-* | Crítica | ✅ |
| **AC-S3-09** | AT-INT-* verdes | `test:kl-intelligence` | AT-INT-00…10 | Crítica | ✅ |
| **AC-S3-10** | KL ↛ LE / Mentor preservado | AT-INT-09 | Zero imports cruzados | Crítica | ✅ |
| **AC-S3-11** | Zero redesign Foundation/Search | AT-INT-09 / 10 / meta | `foundation-runtime-complete` · `search-runtime-complete` | Crítica | ✅ |
| **AC-S3-12** | Docs sync + meta `intelligence-runtime-complete` | PR-INT-11 · AT-INT-10 | Fechamento formal | Alta | ✅ |

### Regra de aprovação

- Todos os critérios **Crítica** e **Alta** estão satisfeitos em PR-INT-11.
- Falha em qualquer AC crítica impede AV-INT-02 PASS.

**Estado pós PR-INT-11:** AC-S3-01…12 fechados e rastreáveis; Sprint 3 apta para AV-INT-02.

---

## Checklist PR-INT-01…PR-INT-11

| PR | Título | Status |
|----|--------|--------|
| AV-INT-01 | Architecture Gate (desenho) | ✅ PASS WITH OBSERVATIONS |
| PR-INT-01 | Intelligence Boundary & Module Skeleton | ✅ Concluída |
| PR-INT-02 | Physical Persistence Intelligence | ✅ Concluída |
| PR-INT-03 | Organizational Knowledge Runtime | ✅ Concluída |
| PR-INT-04 | Assembled Context Port & Interpretation Core | ✅ Concluída |
| PR-INT-05 | Signal Families A | ✅ Concluída |
| PR-INT-06 | Signal Families B | ✅ Concluída |
| PR-INT-07 | Recommendation Runtime | ✅ Concluída |
| PR-INT-08 | Derived Intelligence Lifecycle | ✅ Concluída |
| PR-INT-09 | Knowledge Services Extension | ✅ Concluída |
| PR-INT-10 | Architecture Tests & Consolidation | ✅ Concluída |
| PR-INT-11 | Final Cleanup & Docs Sync | ✅ Concluída |

---

## Evidência de suite

```
npm run test:kl-intelligence
→ AT-INT-00…AT-INT-10

npm run test:kl
→ AT-01…AT-10 + AT-SR-* + AT-INT-00…10
```

---

*Mentor Concursos — Knowledge Layer · Sprint 3 Acceptance · PR-INT-11*
