# Sprint 1 — Knowledge Layer Runtime Foundation Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint 1 — Runtime Foundation Acceptance Criteria |
| **Epic** | KL-IMPLEMENTATION-01 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Sprint 1 **oficialmente encerrada** — AV-KL-01 Final: PASS WITH OBSERVATIONS |
| **Arquiteturas de referência** | KL-01 … KL-06.4 · KL-02B · KL-02C · KL-05A · KL-02A.3 §6 |
| **Plano técnico** | [`KL_IMPLEMENTATION_01_EPIC_PLAN.md`](./KL_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_1_CONFORMITY_MATRIX.md`](./SPRINT_1_CONFORMITY_MATRIX.md) |
| **Gates** | AV-KL-01A (PASS WITH OBSERVATIONS) · AV-KL-01 (**PASS WITH OBSERVATIONS**) |

---

## Objetivo da Sprint

Garantir a **fundação runtime** do Knowledge Layer sem redesenhar contratos aprovados e sem acoplar a camada ao Learning Engine.

Ao encerrar a sprint (PR-KL-08):

- existe módulo runtime isolado com boundary freeze;
- persistência canônica mínima (`kl_core` + `kl_processing`) materializa KL-03.3;
- Version `ready` é imutável; Publication é ortogonal a Freeze/Cutover;
- Ingestion Job skeleton respeita a ordem Freeze → Cutover → (derivados futuros) → Publication;
- Knowledge Services scaffold é a única porta pública;
- nenhum consumidor real (LE / Mentor / produto) consome a KL nesta sprint;
- Contest `knowledge*` permanece intocado como taxonomia pedagógica;
- AT-01…AT-10 verdes; docs sincronizados.

---

## Escopo / Fora de escopo

Ver [`KL_IMPLEMENTATION_01_EPIC_PLAN.md`](./KL_IMPLEMENTATION_01_EPIC_PLAN.md) §4.

---

## Critérios de Aceitação da Sprint

| ID | Critério | Como validar | Resultado esperado | Prioridade | Status |
|----|----------|--------------|--------------------|------------|--------|
| **AC-01** | Boundary freeze impede contorno | Importar internos KL de `app/**` / `modules/**` / `learning_engine/**` | ESLint/teste rejeitam | Crítica | ✅ |
| **AC-02** | KL não conhece LE | Imports de `@/learning_engine` em `knowledge_layer/**` | Zero ocorrências | Crítica | ✅ |
| **AC-03** | Namespace isolado do Contest knowledge | Barrels e docs | Contest `knowledge*` não reexportado como KL | Crítica | ✅ |
| **AC-04** | Schemas `kl_core` / `kl_processing` alinhados a KL-03.3 | Migration/DDL vs planta física | Estruturas corretas; sem derivados em core | Crítica | ✅ |
| **AC-05** | Version `ready` imutável | AT-05 | Mutação de conteúdo rejeitada | Crítica | ✅ |
| **AC-06** | Pipeline Freeze antes de publish/current | AT-06 | Ordem canônica; falha ≠ ready | Crítica | ✅ |
| **AC-07** | Publication ortogonal | AT-08 | Ready≠Published; Publish exige Freeze | Crítica | ✅ |
| **AC-08** | Asset fora da superfície | AT-07 | Services não expõem Asset/path/blob | Crítica | ✅ |
| **AC-09** | Única porta pública | AT-09 | Só Knowledge Services scaffold | Crítica | ✅ |
| **AC-10** | Sem consumidores reais | LE / Mentor / modules | Zero chamada runtime à nova KL | Crítica | ✅ |
| **AC-11** | PLA-02 e LE-12 intactos | Regressão Session Lifecycle + freeze LE | Sem regressão | Crítica | ✅ |
| **AC-12** | Checklist KL-02A.3 §6 (fundação) | Evidência AT | Itens de fundação marcados | Alta | ✅ |
| **AC-13** | Cleanup sem dívida P0 | PR-KL-08 + AT-10 | Sem TODO/FIXME de sprint na fundação | Alta | ✅ |

### Regra de aprovação

- Todos os critérios **Crítica** devem passar.
- Todos os **Alta** devem passar.
- Falha em qualquer AC-01–AC-13 impede merge da Sprint 1 / AV-KL-01.

**Estado pós AV-KL-01:** AC-01…AC-13 satisfeitos. Sprint 1 oficialmente encerrada. Sprint 2 — Search Runtime autorizada.

---

## Checklist PR-KL-01…PR-KL-08

| PR | Título | Status |
|----|--------|--------|
| PR-KL-01 | Boundary Freeze & Module Skeleton | ✅ Concluída |
| PR-KL-02 | Physical Persistence Core | ✅ Concluída |
| PR-KL-03 | Aggregates & Freeze Rules | ✅ Concluída |
| PR-KL-04 | Ingestion Job Skeleton | ✅ Concluída |
| PR-KL-05 | Publication Eligibility Stub | ✅ Concluída |
| AV-KL-01A | Mid-Sprint Validation | ✅ PASS WITH OBSERVATIONS |
| PR-KL-06 | Knowledge Services Scaffold | ✅ Concluída |
| PR-KL-07 | Architectural Tests & Isolation | ✅ Concluída |
| PR-KL-08 | Final Cleanup & Docs Sync | ✅ Concluída |
| AV-KL-01 | Final Architecture Validation | ✅ PASS WITH OBSERVATIONS |

---

## Testes obrigatórios

| Suite | IDs | Momento | Status |
|-------|-----|---------|--------|
| Arquiteturais | AT-01…AT-10 | Por PR + consolidação PR-KL-07/08 | ✅ |
| Unitários de domínio | Freeze, current, soft delete, job transitions | PR-KL-03…05 | ✅ |
| Regressão plataforma | Session Lifecycle + LE public API | Cada PR | ✅ |

Detalhe dos testes arquiteturais: Epic Plan §7.  
Execução: `npm run test:kl`.

---

## Gates

| Gate | Momento | Pass | Status |
|------|---------|------|--------|
| AV-KL-01A | Após PR-KL-01…05 | PASS WITH OBSERVATIONS → PR-KL-06 | ✅ |
| AV-KL-01 | Após PR-KL-01…08 | PASS WITH OBSERVATIONS → Sprint 1 encerrada · Sprint 2 autorizada | ✅ |

---

*Mentor Concursos — Knowledge Layer · Sprint 1 Acceptance · PR-KL-08*
