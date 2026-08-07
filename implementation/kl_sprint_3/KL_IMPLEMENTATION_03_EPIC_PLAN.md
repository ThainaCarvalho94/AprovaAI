# KL-IMPLEMENTATION-03 — Epic Plan (Sprint 3 · Knowledge Intelligence)

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Status** | Runtime completo — AV-INT-01 PASS · PR-INT-01…11 ✅ · `intelligence-runtime-complete` · aguarda AV-INT-02 |
| **Pré-requisito** | AV-KL-01 Final · PASS WITH OBSERVATIONS · AV-SR-02 · PASS |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |
| **Gate de desenho** | [`AV_INT_01_ARCHITECTURE_GATE.md`](./AV_INT_01_ARCHITECTURE_GATE.md) |
| **Não altera** | Foundation Runtime · Search Runtime · contratos públicos Search/Foundation |

---

## 1. Objetivo

Materializar o **Intelligence Runtime**: bounded context que interpreta Assembled Context, emite Signal Families e recomenda a partir de Intelligence Outcomes — fechando a Sprint 3 sobre os contratos públicos já consolidados, sem redesign de Foundation/Search e sem wiring de Learning Engine / Mentor AI.

### Em escopo

- Boundary `knowledge_layer/intelligence/**`
- Schema `kl_intelligence` (org. + Summary / Graph View) conforme KL-03.3
- Interpretation pipeline + Signal Families
- Recommendation pipeline
- Extensão thin Knowledge Services (`intelligence` / `recommendation`)
- Suite AT-INT-* + regressão Foundation/Search
- Runtime meta `intelligence-runtime-complete`

### Fora de escopo

- LLM / prompts / agentes
- Algoritmos avançados de ranking / recomendação
- Learning Engine Integration operacional
- Mentor AI / Coach / Dashboard consumers reais
- Mutação de `kl_core` / `kl_search`
- Segunda porta pública

---

## 2. Premissas herdadas

1. Foundation Runtime permanente (`foundation-runtime-complete`).
2. Search Runtime permanente (`search-runtime-complete`).
3. Porta única = Knowledge Services (`@/knowledge_layer`).
4. KL ↛ LE; KL ↛ Mentor AI.
5. Intelligence consome **apenas** Assembled Context.
6. Intelligence **não** executa Locate / Select.
7. Recommendation consome **apenas** Intelligence Outcome.
8. Sprint 3 utiliza exclusivamente contratos públicos já consolidados.

---

## 3. Dependency Direction (obrigatória)

```
Consumers
    ↓
Knowledge Services
    ↓
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nunca permitir dependências inversas.

---

## 4. Capacidades da Sprint 3

| Capacidade | Contrato | PR núcleo |
|------------|----------|-----------|
| Interpretation Core | KL-06.1 · Assembled Context → Outcome | PR-INT-04 |
| Signals | KL-06.1 · SIG.GENERIC + families | PR-INT-05 |
| Knowledge Ranking | SIG.RANKING | PR-INT-05 |
| Learning Evidence | SIG.EVIDENCE | PR-INT-05 |
| Knowledge Confidence | SIG.CONFIDENCE | PR-INT-05 |
| Study Priority | SIG.PRIORITY | PR-INT-06 |
| Weakness Detection | SIG.WEAKNESS | PR-INT-06 |
| Review Signals | SIG.REVIEW | PR-INT-06 |
| Recommendation | KL-06.2 · REC.OUTCOME | PR-INT-07 |

---

## 5. Sequência

```
KL-INT-01 Architecture
  → AV-INT-01 Architecture Gate
  → PR-INT-01 Boundary
  → PR-INT-02 Physical Persistence kl_intelligence
  → PR-INT-03 Organizational Knowledge
  → PR-INT-04 Interpretation Core
  → PR-INT-05 Signal Families A
  → PR-INT-06 Signal Families B
  → PR-INT-07 Recommendation Runtime
  → PR-INT-08 Intelligence Derived
  → PR-INT-09 Knowledge Services Extension
  → PR-INT-10 Architecture Tests
  → PR-INT-11 Final Cleanup & Docs Sync
  → AV-INT-02 Final Runtime Validation
  → Sprint 4 Consumer Integration autorizada
```

---

## 6. PR Breakdown

| Ordem | PR | Nome | Depende de |
|------:|----|------|------------|
| 0 | AV-INT-01 | Architecture Gate | KL-INT-01 |
| 1 | PR-INT-01 | Intelligence Boundary & Module Skeleton | AV-INT-01 |
| 2 | PR-INT-02 | Physical Persistence `kl_intelligence` | PR-INT-01 |
| 3 | PR-INT-03 | Organizational Knowledge Runtime | PR-INT-02 |
| 4 | PR-INT-04 | Assembled Context Port & Interpretation Core | PR-INT-01 |
| 5 | PR-INT-05 | Signal Families — Ranking · Confidence · Evidence | PR-INT-04 |
| 6 | PR-INT-06 | Signal Families — Priority · Weakness · Review | PR-INT-05 |
| 7 | PR-INT-07 | Recommendation Runtime | PR-INT-04 |
| 8 | PR-INT-08 | Intelligence Derived Artifacts | PR-INT-03 |
| 9 | PR-INT-09 | Knowledge Services Extension | PR-INT-07 |
| 10 | PR-INT-10 | Architectural Tests AT-INT | PR-INT-09 |
| 11 | PR-INT-11 | Final Cleanup & Docs Sync | PR-INT-10 |
| 12 | AV-INT-02 | Final Runtime Validation | PR-INT-11 |

Detalhamento completo: KL-INT-01 §19.

---

## 7. Critérios de aceite da Sprint (alvo)

| ID | Critério |
|----|----------|
| **AC-S3-01** | `kl_intelligence` materializado; org./derivados fora de `kl_core`/`kl_search` |
| **AC-S3-02** | Interpretation consome só Assembled Context |
| **AC-S3-03** | Zero Locate/Select a partir de Intelligence |
| **AC-S3-04** | Signal Families emitem Outcomes explicáveis |
| **AC-S3-05** | Recommendation consome só Intelligence Outcome |
| **AC-S3-06** | DTOs sem Asset/Index/Embedding/LE state |
| **AC-S3-07** | Porta única `@/knowledge_layer` estendida |
| **AC-S3-08** | Foundation + Search regressão verde |
| **AC-S3-09** | AT-INT-* verdes |
| **AC-S3-10** | KL ↛ LE / Mentor preservado |
| **AC-S3-11** | Zero redesign Foundation/Search |
| **AC-S3-12** | Meta `intelligence-runtime-complete` |

---

## 8. Gates

| Gate | Momento | Pass |
|------|---------|------|
| **AV-INT-01** | Antes de PR-INT-01 | Autoriza implementação |
| **AV-INT-02** | Após PR-INT-11 | Encerra Sprint 3 · autoriza Sprint 4 |

---

## 9. Runtime Metadata

| Momento | Meta |
|---------|------|
| Design (AV-INT-01) | `intelligence-runtime-design` |
| Pós PR-INT-01 | `intelligence-runtime-skeleton` · `wired: false` |
| Pós PR-INT-10 | `architecture-tests-cleanup` · `wired: true` · `consumersWired: false` |
| Pós PR-INT-11 (agora) | `intelligence-runtime-complete` · `wired: true` · `consumersWired: false` |
| Permanentes | `foundation-runtime-complete` · `search-runtime-complete` |

Constante: `KNOWLEDGE_INTELLIGENCE_RUNTIME` em `knowledge_layer/intelligence/runtime-meta.ts` + barrel interno.

---

## 10. Decisões de governança (G-INT-*)

| ID | Decisão |
|----|----------|
| G-INT-01 | Runtime sob `knowledge_layer/intelligence/**` |
| G-INT-02 | Sem LE/Mentor wiring na Sprint 3 |
| G-INT-03 | Assembled Context only |
| G-INT-04 | Recommendation no BC Intelligence; contrato KL-06.2 separado |
| G-INT-05 | Signal Families extensíveis sem nova porta |
| G-INT-06 | Outcomes/Signals/Rankings sem tabela |
| G-INT-07 | `kl_intelligence` = KL-03.3 |
| G-INT-08 | KS thin+; ports Search/Foundation preservados |

---

## 11. Estado atual

| Item | Status |
|------|--------|
| KL-INT-01 Architecture | ✅ Publicado |
| AV-INT-01 Gate | ✅ PASS WITH OBSERVATIONS (ratificado ARB · 2026-07-31) |
| PR-INT-01 Boundary & Module Skeleton | ✅ Implementado — [`PR_INT_01_BOUNDARY_MODULE_SKELETON.md`](./PR_INT_01_BOUNDARY_MODULE_SKELETON.md) |
| PR-INT-02 Physical Persistence `kl_intelligence` | ✅ Implementado — [`PR_INT_02_PHYSICAL_PERSISTENCE.md`](./PR_INT_02_PHYSICAL_PERSISTENCE.md) |
| PR-INT-03 Organizational Knowledge Runtime | ✅ Implementado — [`PR_INT_03_ORGANIZATIONAL_KNOWLEDGE_RUNTIME.md`](./PR_INT_03_ORGANIZATIONAL_KNOWLEDGE_RUNTIME.md) |
| PR-INT-04 Assembled Context Port & Interpretation Core | ✅ Implementado — [`PR_INT_04_ASSEMBLED_CONTEXT_PORT_INTERPRETATION_CORE.md`](./PR_INT_04_ASSEMBLED_CONTEXT_PORT_INTERPRETATION_CORE.md) |
| PR-INT-05 Signal Families A | ✅ Implementado — [`PR_INT_05_SIGNAL_FAMILIES.md`](./PR_INT_05_SIGNAL_FAMILIES.md) |
| PR-INT-06 Signal Families B | ✅ Implementado — [`PR_INT_06_SIGNAL_FAMILIES_B.md`](./PR_INT_06_SIGNAL_FAMILIES_B.md) |
| PR-INT-07 Recommendation Runtime | ✅ Implementado — [`PR_INT_07_RECOMMENDATION_RUNTIME.md`](./PR_INT_07_RECOMMENDATION_RUNTIME.md) |
| PR-INT-08 | ✅ Derived Intelligence Lifecycle (Summary · Graph View) · AT-INT-07 |
| PR-INT-09 | ✅ Knowledge Services Extension (interpret · recommend · summary/graph) · AT-INT-08 |
| PR-INT-10 | ✅ Architecture Tests & Consolidation · AT-INT-09 · [`PR_INT_10_ARCHITECTURE_TESTS_CONSOLIDATION.md`](./PR_INT_10_ARCHITECTURE_TESTS_CONSOLIDATION.md) |
| PR-INT-11 | ✅ Final Cleanup & Docs Sync · AT-INT-10 · meta `intelligence-runtime-complete` · [`PR_INT_11_FINAL_CLEANUP.md`](./PR_INT_11_FINAL_CLEANUP.md) |
| Meta runtime | `intelligence-runtime-complete` · thin ports públicos via KS · `wired: true` |
| Suite | `test:kl-intelligence` = AT-INT-00…10 · `test:kl` inclui a suite completa |
| Acceptance | [`SPRINT_3_ACCEPTANCE.md`](./SPRINT_3_ACCEPTANCE.md) (AC-S3-01…12 fechados) |
| Conformity | [`SPRINT_3_CONFORMITY_MATRIX.md`](./SPRINT_3_CONFORMITY_MATRIX.md) |
| Gate seguinte | [`AV_INT_02_PREPARATION.md`](./AV_INT_02_PREPARATION.md) — pronto para execução |

---

*Mentor Concursos — Knowledge Layer · KL-IMPLEMENTATION-03 Epic Plan · Sprint 3 · 2026-07-31*
