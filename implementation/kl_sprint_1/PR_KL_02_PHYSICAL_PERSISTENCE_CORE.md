# PR-KL-02 — Physical Persistence Core

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-02 |
| **Sprint** | Sprint 1 |
| **Tipo** | Persistência canônica mínima |
| **Status** | Implementado |
| **Depende de** | PR-KL-01 |
| **Próximo** | PR-KL-03 |

---

## Objetivo

Materializar a planta física **KL-03.3** para o núcleo canônico e operacional de processamento — schemas `kl_core` e `kl_processing` — sem introduzir derivados de Search/Intelligence.

---

## Escopo

1. DDL/migration para estruturas de `kl_core`: workspace, source, document, version, asset, chunk (conforme KL-03.3)
2. DDL/migration para `kl_processing`: ingestion_job
3. Separação física canônico vs operacional
4. Constraints de identidade / FKs alinhadas aos Aggregates (sem enums fechados rígidos de Relation/Document Types)

## Fora de escopo

- `kl_search`, embeddings, search_index
- `kl_intelligence` (subject/topic/concept/relation/summary/graph_view)
- Publication Record obrigatório
- OCR, storage vendor coupling além do necessário para Asset interno
- Alteração do Domain Model

---

## Critérios de aceite

- [x] Schemas/namespaces seguem KL-03.3 §3
- [x] Nenhuma estrutura derivada em `kl_core`
- [x] Asset modelado como interno (nunca superfície)
- [x] Nenhuma entidade de domínio nova
- [x] AT-04 (schema separation) cobre Core/Processing

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| Migration | `supabase/migrations/20260731000000_knowledge_layer_persistence_core.sql` |
| Catálogo físico | `knowledge_layer/repositories/physical-catalog.ts` |
| Repo canônico | `knowledge_layer/repositories/kl-core.repository.ts` |
| Repo operacional | `knowledge_layer/repositories/kl-processing.repository.ts` |
| Teste | `npm run test:kl-persistence` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-04 | Schema separation | `test:kl-persistence` |
