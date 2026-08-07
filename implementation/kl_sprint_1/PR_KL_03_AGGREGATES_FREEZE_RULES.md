# PR-KL-03 — Aggregates & Freeze Rules

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-03 |
| **Sprint** | Sprint 1 |
| **Tipo** | Regras de domínio / persistência |
| **Status** | Implementado |
| **Depende de** | PR-KL-02 |
| **Próximo** | PR-KL-04 |

---

## Objetivo

Implementar as regras de Aggregate e imutabilidade congeladas em KL-02 / KL-02A / KL-03 — especialmente Version `ready`, `current`, ownership de Chunk e soft delete — sem pipeline completo de extração.

---

## Escopo

1. Repositórios/adapters internos para Source / Document / Version / Chunk / Asset
2. Transição para Version `ready` com Freeze (conteúdo imutável)
3. Uma Version `current` por Document (papel, não mutação in-place)
4. Chunk pertence a exatamente uma Version
5. Soft delete padrão; sem hard delete como caminho default
6. Fronteira Document↔Version conforme KL-03.2/03.3 (dois Aggregates; Chunks no Version)

## Fora de escopo

- Extração/OCR/normalização real
- Embeddings / Index
- Publication eligibility (PR-KL-05)
- Knowledge Services públicos

---

## Critérios de aceite

- [x] Version `ready` não aceita UPDATE de conteúdo (AT-05)
- [x] Uma `current` por Document
- [x] Chunk⊂Version enforçado
- [x] Asset nunca retornado por qualquer superfície futura-ready
- [x] Soft delete não apaga trilha histórica necessária a Citations futuras
- [x] Checklist KL-02A.3 §6 (canônico vs derivado / estados) parcialmente evidenciável

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| Invariantes | `knowledge_layer/core/invariants.ts` |
| Freeze Rules | `knowledge_layer/core/freeze-rules.ts` |
| Aggregate Version | `knowledge_layer/core/aggregates/version.aggregate.ts` |
| Aggregate Document | `knowledge_layer/core/aggregates/document.aggregate.ts` |
| Chunk ownership | `knowledge_layer/core/aggregates/chunk.ownership.ts` |
| Asset interno | `knowledge_layer/core/aggregates/asset.internal.ts` |
| Contratos repo | `knowledge_layer/repositories/kl-core.repository.ts` |
| Migration Freeze | `supabase/migrations/20260731120000_knowledge_layer_freeze_rules.sql` |
| Teste | `npm run test:kl-freeze` |

---

## Freeze Rules (modelo aprovado)

```
draft → processing → ready → (superseded | deprecated)
                 ↑
              Freeze
         (conteúdo frozen)
```

`Frozen` não é `publication_state` separado: é o efeito do Freeze em `ready`.  
Version `ready` **nunca** volta para `draft` / `processing`.

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-05 | Freeze immutability | `test:kl-freeze` |
| UT | current uniqueness · chunk ownership · soft delete | `test:kl-freeze` |
