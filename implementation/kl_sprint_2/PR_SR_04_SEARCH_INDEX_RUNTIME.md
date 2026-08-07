# PR-SR-04 — Search Index Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-04 |
| **Alias** | Search Index Pipeline / Derived Index Lifecycle |
| **Sprint** | Sprint 2 |
| **Tipo** | Lifecycle de derivado (Search Index) |
| **Status** | Implementado |
| **Depende de** | PR-SR-03 · AV-SR-01 |
| **Próximo** | PR-SR-05 — Retrieval Engine |

---

## Objetivo

Implementar o pipeline responsável por criar, ativar, obsoletar e rebuildar o Search Index — exclusivamente a partir de Embeddings Active. O índice permanece artefato derivado reconstruível; a verdade continua em `kl_core`.

---

## Escopo

1. Search Index lifecycle: Embedding Active → pending → build → active → obsolete → rebuild
2. `IndexProvider` (contrato apenas; sem engine real)
3. `IndexService` + `IndexServicePort` (schedule / build / activate / obsolete / rebuild / ensureProjection)
4. Wiring de contratos em `KL_SEARCH_REPOSITORY.search_index` (sem SQL)
5. Consumo exclusivo de Embedding Active (read-only via `EmbeddingRepositoryPort`)
6. Testes de lifecycle + kl_core read-only + dependência unidirecional

## Fora de escopo

- Search / locate / ranking
- Retrieval / Context Assembly
- Canonical Resolution / P-Avail-6 matrix (próximas PRs)
- Indexador real / FTS / OpenSearch / pgvector
- Alteração da Foundation Runtime
- Alteração do Embedding Pipeline / EmbeddingService
- Extensão da API pública `@/knowledge_layer`

---

## Lifecycle

```
Embedding Active
    → scheduleIndex()     → Index Pending
    → buildIndex()        → Index Pending (built)
    → activateIndex()     → Index Active
    → obsoleteIndex()     → Index Obsolete
    → rebuildIndex()      → nova geração (histórico preservado)
```

Invariantes:

- Nunca criar índice sem Embedding Active correspondente
- No máximo um `active` por projeção `(version_id, view_type, scope, chunk_id)`
- Index nunca gera embeddings
- Index nunca altera `kl_core` nem `EmbeddingService`

---

## Critérios de aceite

- [x] Lifecycle implementado
- [x] Rebuild funcional (histórico preservado)
- [x] Embeddings permanecem independentes
- [x] Search ainda inexistente
- [x] Retrieval ainda inexistente
- [x] Foundation Runtime preservada
- [x] Providers = contratos apenas
- [x] Dependência unidirecional Index → Embedding Active → kl_core (read)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| IndexService | `knowledge_layer/search/services/index.service.ts` |
| IndexServicePort | `knowledge_layer/search/ports/index.port.ts` |
| IndexProvider (contrato) | `knowledge_layer/search/internal/index-provider.ts` |
| SearchIndexRepositoryPort | `knowledge_layer/search/internal/search-index-repository.port.ts` |
| Repo contracts | `knowledge_layer/repositories/kl-search.repository.ts` |
| Teste | `npm run test:kl-search-index` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-SR-02*-index | Search Index lifecycle · kl_core read-only | `test:kl-search-index` |
| AT-SR-02* | Embedding lifecycle preservado | `test:kl-search-embedding` |
| AT-SR-00 | Boundary Search preservada | `test:kl-search-boundary` |
| AT-SR-01 | Derivados só em `kl_search` | `test:kl-search-persistence` |

---

## Conformidade AV-SR-01

| Gate | Status |
|------|--------|
| Derived isolation (`kl_search`) | Preservado |
| Dependency direction unidirecional | Preservado |
| Foundation Runtime intocada | Preservado |
| Capability separation (Locate/Select/Assemble) | Ainda NOT_WIRED (correto) |
| Index como derivado reconstruível | Implementado |

---

## Readiness PR-SR-05 — Retrieval Engine

Pré-requisitos satisfeitos para Retrieval:

- Embeddings Active disponíveis
- Search Index Active por projeção
- Ports de consumo derivados prontos (sem Search)

**PR-SR-05 implementada** — ver [`PR_SR_05_RETRIEVAL_ENGINE.md`](./PR_SR_05_RETRIEVAL_ENGINE.md).
