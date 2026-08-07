# PR-KL-07 — Architectural Tests & Isolation

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-07 |
| **Sprint** | Sprint 1 |
| **Tipo** | Hardening / testes arquiteturais |
| **Status** | Implementado |
| **Depende de** | PR-KL-06 |
| **Próximo** | PR-KL-08 |

---

## Objetivo

Consolidar a suite arquitetural `test:kl-*` e evidenciar o **KL-02A.3 §6 Architecture Compliance Checklist** para os itens aplicáveis à fundação — padrão LE-12 (`internal-ports.test.ts`, `final-cleanup.test.ts`).

Esta PR **não** adiciona funcionalidades (Search, Retrieval, Embeddings, OCR, IA, Intelligence, Consumers, LE/Mentor integration).

---

## Escopo

1. Consolidar AT-01…AT-09 como scripts executáveis
2. Evidência do checklist KL-02A.3 §6 (somente itens de fundação)
3. Regressão: Contest `knowledge*` e LE public API intactos
4. Garantir ESLint + testes cobrem bypass de superfície e schema
5. AT-09 — Public Surface Enforcement definitivo

## Fora de escopo

- Novas capabilities
- Mudança de schema além de fixes de teste
- Fechamento de débitos KL-09 / P-Avail-6

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Suite consolidada | `npm run test:kl` → `knowledge_layer/tests/kl-suite.ts` |
| AT-09 + hardening | `npm run test:kl-architecture` → `kl-architecture.test.ts` |
| ESLint AT-09 | `klInternalSegments` em `eslint.config.mjs` (domain/persistence/aggregates/entities/storage + docs adjacentes) |
| Regressão AT-01…08 | Scripts `test:kl-boundary` … `test:kl-services` preservados |

---

## Critérios de aceite

- [x] `npm run test:kl` cobre AT-01…AT-09
- [x] Checklist de fundação marcado com evidência (path/teste)
- [x] Regressão Contest knowledge / LE / PLA-02 (sem imports cruzados)
- [x] Nenhuma observação P0 aberta sem ADR
- [x] Sem testes parciais · sem exceções · sem suppressions

---

## Testes

| ID | Nome | Evidência |
|----|------|-----------|
| AT-01 | Boundary freeze | `test:kl-boundary` |
| AT-02 | KL ↛ LE | `test:kl-boundary` |
| AT-03 | Namespace isolation | `test:kl-boundary` |
| AT-04 | Schema separation | `test:kl-persistence` |
| AT-05 | Freeze immutability | `test:kl-freeze` |
| AT-06 | Pipeline order | `test:kl-ingestion` |
| AT-07 | No Asset surface | `test:kl-publication` + `test:kl-services` |
| AT-08 | Publication orthogonality | `test:kl-publication` |
| AT-09 | Public Surface Enforcement | `test:kl-architecture` (+ boundary/services) |

Suite oficial: `npm run test:kl`.

---

## KL-02A.3 §6 — evidência de fundação

| Item (fundação) | Evidência |
|-----------------|-----------|
| Nenhum consumidor lê Assets | AT-07 / AT-09 |
| Todos os módulos passam por Knowledge Services | AT-09 · ESLint + scan externo |
| Version `ready` nunca é sobrescrita | AT-05 |
| Todo Chunk pertence a exatamente uma Version | AT-05 |
| Uma Version `current` por Document | AT-05 |
| Separação LE ↔ KL | AT-02 |
| Summary/Index/Embedding ≠ fonte da verdade | AT-04 |
| IngestionFailed mantém conhecimento fora de `ready` | AT-06 |

Itens de Search/Retrieval/IA/Citation runtime permanecem fora do escopo da Sprint 1 (tracked para sprints futuras).

---

## Conformidade

| Referência | Status |
|------------|--------|
| KL-01…KL-06 (docs) | ✅ preservados |
| PR-KL-01…PR-KL-06 (runtime) | ✅ sem mudança de comportamento |
| AV-KL-01A | ✅ PASS WITH OBSERVATIONS mantido; zero P0 reaberto |
| Dependency Direction | ✅ Consumers → Services → Domain → Aggregates → Repositories |

---

## Prontidão para PR-KL-08

**SIM — apta.** Suite AT-01…AT-09 verde; superfície pública travada; Cleanup & Finalization pode sincronizar docs e fechar a Sprint 1 sem abrir Search/consumidores.

---

*Mentor Concursos — Knowledge Layer · PR-KL-07*
