# PR-SR-05 — Retrieval Engine

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-05 |
| **Alias** | Retrieval Engine / Select Capability |
| **Sprint** | Sprint 2 |
| **Tipo** | Capability Select (Locate → Select → RetrievalSet) |
| **Status** | Implementado |
| **Depende de** | PR-SR-04 · AV-SR-01 |
| **Próximo** | PR-SR-06 — Context Assembly |

---

## Objetivo

Implementar o mecanismo responsável por localizar e selecionar artefatos derivados aptos para compor um Retrieval Set. O Retrieval Engine não monta contexto — apenas resolve quais resultados serão entregues ao Assembly.

---

## Escopo

1. `RetrievalService`: `locate` → `select` → `resolveCanonicalRefs` → `buildRetrievalSet`
2. Pacote efêmero `RetrievalSet` (`KlRetrievalSetView` + `KlRetrievalSelectedHit`)
3. `KlCanonicalHitRef` como destino canônico (nunca index/embedding físico)
4. `CanonicalReadPort` (kl_core read-only) + `RetrievalStrategyProvider` (abstração estrutural)
5. Consumo exclusivo de Embedding Active + Search Index Active
6. Testes AT-SR-03*

## Fora de escopo

- Context Assembly / montagem de contexto
- Search API pública (`SearchService.locate` permanece NOT_WIRED)
- Ranking inteligente / semântico / IA
- Alteração da Foundation Runtime
- Alteração dos pipelines Embedding / Index (além de leitura)
- Extensão da API pública `@/knowledge_layer`

---

## Fluxo

```
KlRetrievalIntent
    → locate()                 # Search Index Active ∩ Embedding Active
    → select()                 # política estrutural + limit
    → resolveCanonicalRefs()   # Chunk → Version → Document → Source
    → buildRetrievalSet()      # pacote efêmero
    → KlRetrievalSetView
```

Invariantes:

- Nunca consumir pending / obsolete
- Nunca retornar `search_index_id` / `embedding_id` como destino
- Nunca mutar kl_core, embeddings ou índices
- Nunca montar payload textual (Assembly = PR-SR-06)

---

## Critérios de aceite

- [x] RetrievalSet implementado
- [x] CanonicalHitRef utilizado
- [x] Nenhuma montagem de contexto
- [x] Nenhuma IA
- [x] Nenhuma alteração da Foundation Runtime
- [x] Nenhuma alteração dos pipelines anteriores (responsabilidade)
- [x] SearchService / ContextAssemblyService NOT_WIRED

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| RetrievalService | `knowledge_layer/search/services/retrieval.service.ts` |
| RetrievalServicePort | `knowledge_layer/search/ports/retrieval.port.ts` |
| CanonicalReadPort | `knowledge_layer/search/internal/canonical-read.port.ts` |
| RetrievalStrategyProvider | `knowledge_layer/search/internal/retrieval-strategy-provider.ts` |
| Teste | `npm run test:kl-search-retrieval` |

---

## Conformidade AV-SR-01

| Gate | Status |
|------|--------|
| Derived isolation (`kl_search`) | Preservado |
| Dependency direction unidirecional | Preservado |
| Foundation Runtime intocada | Preservado |
| Capability separation (Locate/Select/Assemble) | Select wired; Assemble NOT_WIRED |
| Pacotes efêmeros sem tabela | RetrievalSet efêmero |

---

## Readiness PR-SR-06 — Context Assembly

Pré-requisitos satisfeitos para Assembly (entregues nesta PR):

- RetrievalSet disponível com hits canônicos
- Score estrutural + origem + metadata sem payload textual

**PR-SR-06 entregue** — ver `PR_SR_06_CONTEXT_ASSEMBLY.md`.
