# PR-SR-02 — Physical Persistence `kl_search`

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-02 |
| **Alias** | Search Persistence Foundation |
| **Sprint** | Sprint 2 |
| **Tipo** | Persistência física de derivados |
| **Status** | Implementado |
| **Depende de** | PR-SR-01 · AV-SR-01 |
| **Próximo** | PR-SR-03 — Embedding Pipeline *(implementado)* |

---

## Objetivo

Materializar o schema **`kl_search`** com estruturas físicas `embedding` e `search_index` — exclusivamente artefatos derivados e reconstruíveis. A verdade canônica permanece em **`kl_core`**.

---

## Escopo

1. Migration DDL para `kl_search.embedding` e `kl_search.search_index`
2. Constraints, FKs unidirecionais → `kl_core`, índices, timestamps
3. Catálogo físico + tipos estruturais + ownership de repository (sem I/O)
4. AT-SR-01 (derivados só em `kl_search`)

## Fora de escopo

- Vetores reais / embedding generation
- Indexação, ranking, lexical, semantic search
- Retrieval / Context Assembly / Consumers
- Alteração de migrations da Foundation Runtime
- Extensão da API pública `@/knowledge_layer`

---

## Critérios de aceite

- [x] Schema `kl_search` criado
- [x] Tabelas `embedding` e `search_index` criadas
- [x] Constraints e FKs corretas (derivado → canônico)
- [x] Nenhum comportamento / algoritmo implementado
- [x] Nenhuma API pública alterada
- [x] Foundation Runtime preservada

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| Migration | `supabase/migrations/20260731230000_knowledge_layer_search_persistence.sql` |
| Schemas | `knowledge_layer/constants/schemas.ts` |
| Catálogo físico | `knowledge_layer/repositories/physical-catalog.ts` |
| Repo ownership | `knowledge_layer/repositories/kl-search.repository.ts` |
| Tipos | `knowledge_layer/types/persistence.ts` |
| Teste | `npm run test:kl-search-persistence` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-SR-01 | Derivados só em `kl_search` | `test:kl-search-persistence` |
| AT-SR-00 | Boundary Search preservada | `test:kl-search-boundary` |
| AT-04 | Foundation sem derivados | `test:kl-persistence` (inalterada no DDL) |
