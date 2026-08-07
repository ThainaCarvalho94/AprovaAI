# Sprint 2 — Search Runtime Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint 2 — Search Runtime Acceptance Criteria |
| **Epic** | KL-IMPLEMENTATION-02 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Oficialmente encerrada (PR-SR-09) — pendente apenas AV-SR-02 |
| **Arquiteturas de referência** | KL-SR-01 · KL-05.1 / 05.2 / 05.3 · KL-03.3 · AV-SR-01 |
| **Plano técnico** | [`KL_IMPLEMENTATION_02_EPIC_PLAN.md`](./KL_IMPLEMENTATION_02_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_2_CONFORMITY_MATRIX.md`](./SPRINT_2_CONFORMITY_MATRIX.md) |
| **Gates** | AV-SR-01 (PASS WITH OBSERVATIONS) · AV-SR-02 (pronto para execução) |
| **Runtime meta** | `search-runtime-complete` · Foundation `foundation-runtime-complete` |

---

## Objetivo da Sprint

Materializar o **Search Runtime** sobre a Foundation Runtime aprovada (AV-KL-01), sem redesenhar contratos KL-01…KL-06 e sem acoplar a Knowledge Layer ao Learning Engine.

Ao encerrar formalmente a sprint (PR-SR-09; gate AV-SR-02):

- `kl_search` materializa derivados de recuperação fora de `kl_core`;
- Embedding / Search Index são regeneráveis e descartáveis;
- Locate → Select → Assemble são estágios distintos e testáveis;
- Search / Retrieval / Context Assembly acessíveis só via Knowledge Services;
- porta pública permanece `@/knowledge_layer`;
- AT-01…AT-10 + AT-SR-* verdes;
- nenhum consumidor LE / Mentor / Intelligence;
- runtime meta oficial: `search-runtime-complete`.

---

## Escopo / Fora de escopo

Ver [`KL_IMPLEMENTATION_02_EPIC_PLAN.md`](./KL_IMPLEMENTATION_02_EPIC_PLAN.md) §1–§4.

---

## Critérios de Aceitação da Sprint

| ID | Critério | Como validar | Resultado esperado | Prioridade | Status |
|----|----------|--------------|--------------------|------------|--------|
| **AC-S2-01** | `kl_search` materializado; derivados fora de `kl_core` | AT-SR-01 | Estruturas corretas; ownership Search | Crítica | ✅ |
| **AC-S2-02** | Embedding/Index regeneráveis e descartáveis | AT-SR-02* / index | Lifecycle schedule→activate→obsolete→rebuild | Crítica | ✅ |
| **AC-S2-03** | Locate → Select → Assemble distintos | AT-SR-03* / 04* / 05* | Estágios separados e testáveis | Crítica | ✅ |
| **AC-S2-04** | Só conhecimento publicado no Scope (estrutural) | AT-SR-03* / 04* | Paths empty / active-only | Crítica | ✅ |
| **AC-S2-05** | DTOs sem Asset/Index/Embedding | AT-SR-06* / 07 | Superfície limpa | Crítica | ✅ |
| **AC-S2-06** | Porta única `@/knowledge_layer` estendida | AT-SR-06* / 07 | Sem segunda porta; sem leak `search/` | Crítica | ✅ |
| **AC-S2-07** | P-Avail-6 enforceable por tipo (caminho estrutural) | AT-SR-02*-index + docs | Matrix preparada; enforcement pleno em gate | Alta | ✅* |
| **AC-S2-08** | Regressão AT-01…AT-10 verde | `test:kl` | Foundation intacta | Crítica | ✅ |
| **AC-S2-09** | AT-SR-* verdes | `test:kl` | AT-SR-00…07 + AT-SR-10 | Crítica | ✅ |
| **AC-S2-10** | KL ↛ LE preservado | AT-02 / AT-SR-07 | Zero imports cruzados | Crítica | ✅ |
| **AC-S2-11** | Zero redesign Foundation | AT-10 / meta | `foundation-runtime-complete` | Crítica | ✅ |
| **AC-S2-12** | Docs sync + meta `search-runtime-complete` | PR-SR-09 / AT-SR-10 | Fechamento formal | Alta | ✅ |

\* AC-S2-07: caminho operacional e invariantes estruturais presentes; validação formal completa no AV-SR-02.

### Regra de aprovação

- Todos os critérios **Crítica** e **Alta** estão satisfeitos em PR-SR-09.
- Falha em qualquer AC crítica impede AV-SR-02 PASS.

**Estado pós PR-SR-09:** AC-S2-01…12 fechados e rastreáveis. Sprint 2 oficialmente encerrada no runtime; falta apenas o Architecture Gate AV-SR-02.

---

## Checklist PR-SR-01…PR-SR-09

| PR | Título | Status |
|----|--------|--------|
| AV-SR-01 | Architecture Gate (desenho) | ✅ PASS WITH OBSERVATIONS |
| PR-SR-01 | Search Boundary & Module Skeleton | ✅ Concluída |
| PR-SR-02 | Physical Persistence Search | ✅ Concluída |
| PR-SR-03 | Embedding Pipeline | ✅ Concluída |
| PR-SR-04 | Search Index Runtime | ✅ Concluída |
| PR-SR-05 | Retrieval Engine | ✅ Concluída |
| PR-SR-06 | Context Assembly | ✅ Concluída |
| PR-SR-07 | Knowledge Services Extension | ✅ Concluída |
| PR-SR-08 | Architecture Tests & Cleanup | ✅ Concluída |
| PR-SR-09 | Final Cleanup & Docs Sync | ✅ Concluída |
| AV-SR-02 | Final Runtime Validation | ⏳ Pronto para execução |

---

## Testes obrigatórios

| Suite | IDs | Momento | Status |
|-------|-----|---------|--------|
| Foundation | AT-01…AT-10 | Regressão contínua | ✅ |
| Search Runtime | AT-SR-00…AT-SR-07 | Por PR + consolidação PR-SR-08 | ✅ |
| Cleanup formal | AT-SR-10 (docs/meta complete) | PR-SR-09 | ✅ |

Execução: `npm run test:kl`.

---

## Gates

| Gate | Momento | Pass | Status |
|------|---------|------|--------|
| AV-SR-01 | Antes de PR-SR-01 | PASS WITH OBSERVATIONS → implementação | ✅ |
| AV-SR-02 | Após PR-SR-09 | PASS → Sprint 2 encerrada · Sprint 3 autorizada | ⏳ Pronto |

---

*Mentor Concursos — Knowledge Layer · Sprint 2 Acceptance · PR-SR-09*
