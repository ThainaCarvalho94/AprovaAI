# KL-IMPLEMENTATION-02 — Sprint 2 Epic Plan (Search Runtime)

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 (continua) · Sprint 2 |
| **Nome** | Search Runtime |
| **Status** | Runtime completo (`search-runtime-complete`) — pendente AV-SR-02 |
| **Pré-requisito** | AV-KL-01 Final · PASS WITH OBSERVATIONS |
| **Arquitetura canônica** | [`../../knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md) (KL-SR-01) |
| **Gate de desenho** | [`AV_SR_01_ARCHITECTURE_GATE.md`](./AV_SR_01_ARCHITECTURE_GATE.md) |

Este documento **não escreve código**, **não cria migrations**, **não altera** KL-01…KL-06 nem a Foundation Runtime.

---

## 1. Objetivo da Sprint 2

Materializar o **Search Runtime**: schema `kl_search`, lifecycle de Embedding / Search Index, pipeline Locate → Select → Assemble, e extensão thin dos Knowledge Services — fechando P-Avail-6 operacionalmente.

### Em escopo

- Bounded context Search (runtime)
- `kl_search` (`embedding`, `search_index`)
- Derived Artifact Pipeline (fatia Search da etapa 11)
- Knowledge Search / Retrieval / Context Assembly runtime
- Extensão de `@/knowledge_layer` com ports `search` · `retrieval` · `context`
- Testes arquiteturais AT-SR-*
- Política P-Avail-6 por tipo de consumo

### Fora de escopo

| Item | Destino |
|------|---------|
| Intelligence / Recommendation runtime | Sprint 3 |
| LE consumindo KL real | Sprint 4 |
| Redesign Foundation / KL-01…06 | Proibido |
| OCR real / LLM / RAG execution | Futuro |
| `kl_intelligence` / `kl_publication` DDL completo | Sprints posteriores |
| Segunda porta pública | Proibido |

---

## 2. Premissas herdadas (AV-KL-01)

1. Foundation Runtime é base permanente — sem redesign.
2. KL ↛ LE; porta única = Knowledge Services.
3. Asset fora da superfície.
4. P2-01 (P-Avail-6) fecha nesta sprint.
5. P2-02…P2-05 permanecem rastreados fora do caminho crítico Search.

---

## 3. Decisões pré-PR (G-SR-*)

| ID | Decisão | Status |
|----|----------|--------|
| **G-SR-01** | Search Runtime em `knowledge_layer/**`; KL-05.* = contratos | Proposta |
| **G-SR-02** | Sprint 2 = Search only | Proposta |
| **G-SR-03** | P-Avail-6 por matriz get / lexical / semantic | Proposta |
| **G-SR-04** | Mecanismos atrás de ports; vendor não vaza domínio | Proposta |
| **G-SR-05** | Assembled Context canônico; alias Retrieval Context ok | Proposta |
| **G-SR-06** | Efêmeros sem tabela durável | Proposta |

Fechamento formal: AV-SR-01.

---

## 4. Sequência de PRs

```
AV-SR-01 Architecture Gate
  → PR-SR-01 Search Boundary & Module Skeleton
  → PR-SR-02 Physical Persistence kl_search
  → PR-SR-03 Derived Artifact Lifecycle
  → PR-SR-04 Canonical Resolution & Publication Gate
  → PR-SR-05 Knowledge Search Runtime
  → PR-SR-06 Retrieval & Context Assembly Runtime
  → PR-SR-07 Knowledge Services Extension
  → PR-SR-08 Architectural Tests AT-SR
  → PR-SR-09 Final Cleanup & Docs Sync
  → AV-SR-02 Final Runtime Validation
```

### Breakdown

| Ordem | PR | Entrega | Dependência |
|------:|----|---------|-------------|
| 0 | AV-SR-01 | Aprovar KL-SR-01 | Documento arquitetural |
| 1 | PR-SR-01 | Boundary + skeleton Search | AV-SR-01 |
| 2 | PR-SR-02 | DDL `kl_search` | PR-SR-01 |
| 3 | PR-SR-03 | Lifecycle embedding/index | PR-SR-02 |
| 4 | PR-SR-04 | Resolução canônica + P-Avail-6 | PR-SR-03 |
| 5 | PR-SR-05 | Locate + Search Result | PR-SR-04 |
| 6 | PR-SR-06 | Select + Assemble | PR-SR-05 |
| 7 | PR-SR-07 | Ports públicos Search/Retrieval/Context | PR-SR-06 |
| 8 | PR-SR-08 | Suite AT-SR-* | PR-SR-07 |
| 9 | PR-SR-09 | Cleanup + docs + runtime meta | PR-SR-08 |
| 10 | AV-SR-02 | Gate runtime; autoriza Sprint 3 | PR-SR-09 |

Detalhe normativo: KL-SR-01 §21.

---

## 5. Aceite da Sprint 2 (alvo)

| ID | Critério |
|----|----------|
| AC-S2-01 | `kl_search` materializado; derivados fora de `kl_core` |
| AC-S2-02 | Embedding/Index regeneráveis e descartáveis |
| AC-S2-03 | Locate → Select → Assemble distintos e testáveis |
| AC-S2-04 | Só conhecimento publicado no Scope |
| AC-S2-05 | DTOs sem Asset/Index/Embedding |
| AC-S2-06 | Porta única `@/knowledge_layer` estendida |
| AC-S2-07 | P-Avail-6 enforceable por tipo de consumo |
| AC-S2-08 | Regressão AT-01…AT-10 verde |
| AC-S2-09 | AT-SR-* verdes |
| AC-S2-10 | KL ↛ LE preservado |
| AC-S2-11 | Zero redesign KL-01…06 / Foundation |
| AC-S2-12 | Docs sync + runtime meta `search-runtime-complete` |

---

## 6. Testes arquiteturais (planejados)

| ID | Nome | PR âncora |
|----|------|-----------|
| AT-SR-01 | Derivados só em `kl_search` | PR-SR-02 / 08 |
| AT-SR-02 | Search ↛ write `kl_core` | PR-SR-03 / 08 |
| AT-SR-03 | Projection resolve a Canonical | PR-SR-04 / 08 |
| AT-SR-04 | Unpublished nunca em Result/Set/Context | PR-SR-05 / 06 / 08 |
| AT-SR-05 | Locate ≠ Select ≠ Assemble | PR-SR-06 / 08 |
| AT-SR-06 | DTO surface limpa | PR-SR-07 / 08 |
| AT-SR-07 | P-Avail-6 matrix | PR-SR-04 / 08 |
| AT-SR-08 | Efêmeros sem persistência canônica | PR-SR-08 |
| AT-SR-09 | Regressão Foundation AT-01…10 | PR-SR-08 |
| AT-SR-10 | Docs / cleanup sync | PR-SR-09 |

---

## 7. Roadmap pós-Sprint 2

| Sprint | Foco |
|--------|------|
| Sprint 3 — Intelligence | KL-06.1–06.2 · `kl_intelligence` |
| Sprint 4 — Consumer Integration | LE via Services · Mentor AI |
| KL-10 | Architecture Gate final do épico |

---

## 8. Artefatos desta pasta

| Arquivo | Papel |
|---------|-------|
| `KL_IMPLEMENTATION_02_EPIC_PLAN.md` | Este roadmap |
| `AV_SR_01_ARCHITECTURE_GATE.md` | Gate de desenho |
| `PR_SR_02_…` … `PR_SR_09_…` | Contratos por PR (implementados) |
| `SPRINT_2_ACCEPTANCE.md` | Aceite formal (fechado em PR-SR-09) |
| `SPRINT_2_CONFORMITY_MATRIX.md` | Matriz PR × KL-SR / KL-05 |
| `AV_SR_02_PREPARATION.md` | Preparação do gate runtime (pronto) |
| `PR_SR_09_FINAL_CLEANUP.md` | Cleanup final + `search-runtime-complete` |
| *(próximo)* `AV_SR_02_…` | Gate runtime final |

---

*Mentor Concursos — Knowledge Layer · KL-IMPLEMENTATION-02 · Sprint 2 Epic Plan · PR-SR-09*
