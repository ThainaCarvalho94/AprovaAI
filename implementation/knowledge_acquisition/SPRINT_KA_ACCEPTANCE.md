# Sprint Knowledge Acquisition — Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint KA — Acquisition Runtime Acceptance Criteria |
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Fechado pós PR-KA-09 (`acquisition-runtime-complete`) — pronto para AV-KA-02 |
| **Arquiteturas de referência** | KA-01 · AV-KA-01 · KL-04.1 / KL-04.4 |
| **Plano técnico** | [`PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md`](./PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_KA_CONFORMITY_MATRIX.md`](./SPRINT_KA_CONFORMITY_MATRIX.md) |
| **Gates** | AV-KA-01 (PASS WITH OBSERVATIONS) · AV-KA-02 (pronto para execução) |
| **Runtime meta** | `acquisition-runtime-complete` · PR-KA-09 · Foundation / Search / Intelligence / CI complete |

---

## Objetivo da Sprint

Materializar o **Acquisition Runtime** (Boundary → Job → Validation → Normalization → Extraction → Publication Preparation → KS Extension) sem redesenhar Foundation / Search / Intelligence / Consumer Integration / Learning Engine.

Ao encerrar formalmente a sprint (PR-KA-09; gate AV-KA-02):

- Acquisition encapsulado; porta pública `@/knowledge_layer`
- Pipeline estrutural até `ready_for_publication` (sem Publish de produto)
- AT-KA-00…08 verdes
- meta oficial: `acquisition-runtime-complete`

---

## Critérios de Aceitação

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-KA-01** | Boundary Acquisition isolada | AT-KA-00 | Crítica | ✅ |
| **AC-KA-02** | Job lifecycle + canais estruturais | AT-KA-01 | Crítica | ✅ |
| **AC-KA-03** | Validation Runtime | AT-KA-02 | Crítica | ✅ |
| **AC-KA-04** | Normalization Runtime | AT-KA-03 | Crítica | ✅ |
| **AC-KA-05** | Extraction → Source/Document/Version/Chunk | AT-KA-04 | Crítica | ✅ |
| **AC-KA-06** | Publication Preparation (Acquire ≠ Publish) | AT-KA-05 | Crítica | ✅ |
| **AC-KA-07** | KS thin surface `kl.acquisition` | AT-KA-06 | Crítica | ✅ |
| **AC-KA-08** | Encapsulamento + Dependency Direction | AT-KA-07 | Crítica | ✅ |
| **AC-KA-09** | Sem bypass / sem leak de runtime | AT-KA-06 / 07 | Crítica | ✅ |
| **AC-KA-10** | Permanentes preservados | AT-KA-07 + `test:kl` | Crítica | ✅ |
| **AC-KA-11** | Docs sync + meta architecture cleanup | PR-KA-08 / AT-KA-07 | Alta | ✅ |
| **AC-KA-12** | Meta `acquisition-runtime-complete` | PR-KA-09 / AT-KA-08 | Alta | ✅ |

### Regra de aprovação

- Critérios **Crítica** e **Alta** satisfeitos em PR-KA-09.
- Suite AT-KA-00…08 verde; meta `acquisition-runtime-complete`.

**Estado pós PR-KA-09:** AC-KA-01…12 fechados; documentação sincronizada; runtime `acquisition-runtime-complete`. Único passo restante: **AV-KA-02**.

---

## Checklist PR-KA-01…PR-KA-09

| PR | Título | Status |
|----|--------|--------|
| AV-KA-01 | Architecture Gate (desenho) | ✅ PASS WITH OBSERVATIONS |
| PR-KA-01 | Acquisition Boundary | ✅ |
| PR-KA-02 | Acquisition Job Runtime | ✅ |
| PR-KA-03 | Validation Runtime | ✅ |
| PR-KA-04 | Normalization Runtime | ✅ |
| PR-KA-05 | Extraction Runtime | ✅ |
| PR-KA-06 | Publication Preparation Runtime | ✅ |
| PR-KA-07 | Knowledge Services Extension | ✅ |
| PR-KA-08 | Architecture Tests & Cleanup | ✅ |
| PR-KA-09 | Final Cleanup & Docs Sync | ✅ |
| AV-KA-02 | Final Runtime Validation | ⏳ Pronto para execução |

---

## Testes obrigatórios

| Suite | IDs | Momento | Status |
|-------|-----|---------|--------|
| Foundation / Search / Intelligence / CI | AT-* / AT-SR-* / AT-INT-* / AT-CI-* | Regressão | ✅ |
| Knowledge Acquisition | AT-KA-00…07 | PR-KA-08 | ✅ |
| Cleanup formal | AT-KA-08 | PR-KA-09 | ✅ |
| Suite KA completa | AT-KA-00…08 | PR-KA-09 | ✅ |

Execução: `npm run test:kl-acquisition` · `npm run test:kl`.

---

*Mentor Concursos — Knowledge Acquisition · SPRINT_KA_ACCEPTANCE · PR-KA-09*
