# PR-SR-03 — Embedding Pipeline

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-03 |
| **Alias** | Derived Artifact Lifecycle — Embedding |
| **Sprint** | Sprint 2 |
| **Tipo** | Lifecycle de derivado (Embedding) |
| **Status** | Implementado |
| **Depende de** | PR-SR-02 · AV-SR-01 |
| **Próximo** | PR-SR-04 — Search Index Runtime |

---

## Objetivo

Implementar o pipeline responsável por criar, atualizar e obsoletar embeddings derivados do conteúdo canônico — exclusivamente após Freeze. Embeddings permanecem derivados reconstruíveis; a verdade continua em `kl_core`.

---

## Escopo

1. Embedding lifecycle: Freeze → pending → generate → active → obsolete
2. `EmbeddingProvider` (abstração + placeholder; sem OpenAI / sem rede)
3. `EmbeddingService` + `EmbeddingServicePort` (schedule / generate / activate / obsolete / rebuild)
4. Wiring de contratos em `KL_SEARCH_REPOSITORY` (sem SQL)
5. Consumo exclusivo do sinal Freeze (`VersionReady`)
6. Testes AT-SR-02* (lifecycle + kl_core read-only)

## Fora de escopo

- Search / locate / ranking
- Retrieval / Context Assembly
- Index lifecycle (`search_index`)
- Provider real / vetores / pgvector
- Alteração da Foundation Runtime
- Extensão da API pública `@/knowledge_layer`

---

## Critérios de aceite

- [x] Lifecycle implementado
- [x] Provider abstraído (placeholder)
- [x] Embeddings derivados / reconstruíveis
- [x] Rebuild preserva histórico
- [x] Apenas um active por `(chunk_id, semantic_space)`
- [x] Pipeline só após Freeze
- [x] Nenhuma alteração na Foundation Runtime
- [x] Nenhum Search / Retrieval implementado

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| EmbeddingService | `knowledge_layer/search/services/embedding.service.ts` |
| EmbeddingServicePort | `knowledge_layer/search/ports/embedding.port.ts` |
| EmbeddingProvider | `knowledge_layer/search/internal/embedding-provider.ts` |
| EmbeddingRepositoryPort | `knowledge_layer/search/internal/embedding-repository.port.ts` |
| Freeze signal | `knowledge_layer/search/internal/processing-signal.port.ts` |
| Repo contracts | `knowledge_layer/repositories/kl-search.repository.ts` |
| Teste | `npm run test:kl-search-embedding` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-SR-02* | Embedding lifecycle · Search ↛ write kl_core | `test:kl-search-embedding` |
| AT-SR-00 | Boundary Search preservada | `test:kl-search-boundary` |
| AT-SR-01 | Derivados só em `kl_search` | `test:kl-search-persistence` |
