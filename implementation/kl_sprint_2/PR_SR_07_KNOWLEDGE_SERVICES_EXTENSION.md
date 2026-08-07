# PR-SR-07 — Knowledge Services Extension

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-07 |
| **Sprint** | Sprint 2 — Search Runtime |
| **Tipo** | Wiring / superfície pública |
| **Status** | Implementado |
| **Depende de** | PR-SR-06 |
| **Próximo** | PR-SR-08 — Architecture Tests & Cleanup ✅ |

---

## Objetivo

Estender os Knowledge Services para expor Search / Retrieval / Context Assembly de forma controlada — sem lógica nova, apenas wiring do Search Runtime já existente.

Consumidores continuam acessando exclusivamente `@/knowledge_layer`.

---

## Escopo entregue

1. Ports públicos thin: `search()` / `retrieve()` / `assembleContext()`
2. Adapters públicos em `knowledge_layer/services/{search,retrieval,context}.service.ts`
3. `KnowledgeServicePort += search | retrieval | context`
4. `createKnowledgeServices()` compõe `createSearchRuntime()`
5. DTOs públicos limpos (sem Embedding / Index / Asset / vectors)
6. `SearchService.locate` wired via Retrieval (composição estrutural)
7. Testes de encapsulamento (`test:kl-search-services`)

## Fora de escopo (preservado)

- Ranking semântico / IA
- Integração Learning Engine
- Redesign da Foundation Runtime
- Export de `createSearchRuntime` / Embedding / Index
- Segunda porta pública

---

## API pública

```ts
import { createKnowledgeServices } from '@/knowledge_layer'

const kl = createKnowledgeServices()

await kl.search.search({ query, scope })
await kl.retrieval.retrieve({ need, scope, limit? })
await kl.context.assembleContext({ need, scope, retrieval_set })
```

---

## Dependency Direction

```
Consumers
    ↓
Knowledge Services (@/knowledge_layer)
    ↓
Search Runtime (knowledge_layer/search/**)
    ↓
kl_search
    ↓
kl_core (read-only)
```

---

## Conformidade AV-SR-01

| Gate | Status |
|------|--------|
| G10 Ports + porta única Services | ✅ |
| G14 Services sem redesign Foundation | ✅ |
| SR-08 DTOs sem Asset/vector/index row | ✅ |
| SR-09 Locate/Select/Assemble distintos | ✅ |
| SR-10 KL ↛ LE | ✅ |
| SR-13 Sem IA como dependência | ✅ |

---

## Readiness PR-SR-08

- Superfície pública Search/Retrieval/Context disponível
- Encapsulamento do Search Runtime coberto por testes
- Pronto para suite AT-SR-* consolidada e cleanup final

**PR-SR-08 executado** — ver [`PR_SR_08_ARCHITECTURE_TESTS_CLEANUP.md`](./PR_SR_08_ARCHITECTURE_TESTS_CLEANUP.md).
