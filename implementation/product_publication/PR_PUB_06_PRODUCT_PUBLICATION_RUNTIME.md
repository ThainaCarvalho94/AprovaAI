# PR-PUB-06 — Product Publication Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-06 |
| **Sprint** | Sprint 5 — Publication Product Runtime |
| **Tipo** | Runtime de publicação lógica (sem upload / processing) |
| **Status** | Implementado |
| **Runtime** | `publication-runtime` |
| **Depende de** | PR-PUB-05 |
| **Próximo** | PR-PUB-07 — History & Versioning Surface |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · AT-PUB-03 · AT-PUB-04 |

---

## Objetivo

Implementar o runtime responsável pela **publicação lógica** de conteúdos previamente preparados.

Executa somente a decisão de publicação.  
A publicação só ocorre quando o Acquisition Runtime indica `ready_for_publication` (observado via Knowledge Services).

Publication Runtime **nunca** executa Acquisition.  
Nunca executa Validation.  
Nunca executa Extraction.  
Nunca executa Processing.  
Nunca executa Search.  
Nunca executa Intelligence.  
Nunca faz upload / Storage / OCR / UI.

---

## Escopo

1. Fluxo: `ready_for_publication → publish() → published → resolvePublication()` (terminal: `published` \| `failed`)
2. `PublicationService` wired (`publish` · `resolvePublication` · `listPublications` · `getPublication` · `buildPublicationView`)
3. Ports: `PublicationRepositoryPort` · `PublicationReadPort` · `PublicationWritePort` · `KnowledgePublicationPort`
4. DTOs: `PublicationNeed` · `PublicationResult` · `PublicationStatus` · `PublicationSummary` · `PublishedItemView`
5. Histórico append-only de publicação
6. Integração exclusiva via `knowledgeServices.acquisition.resolveJob` (observa prontidão produzida por `preparePublication` upstream)
7. Runtime metadata `publication-runtime`
8. AT-PUB-04 + atualização AT-PUB-00/01/02/03 · suites `test:kl-product-publication` / `test:kl`
9. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload físico / Storage / Supabase Storage / migrations
- OCR / processamento / Validation / Normalization / Extraction
- UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Knowledge Acquisition Runtime (permanece `acquisition-runtime-complete`, intocado)
- Acesso direto a `createAcquisitionRuntime` / `acquisition/**`
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime
- HistoryService / ProductPublicationService (permanecem `NOT_WIRED` — PR-PUB-07+)

---

## Lifecycle

```
ready_for_publication   (Acquisition, via KS.resolveJob)
        ↓
     publish()
        ↓
     published          (terminal sucesso)
        ↓
 resolvePublication()

Terminal: published | failed
```

- `publish` só conclui `published` quando Acquisition indica `ready_for_publication`
- Demais estados Acquisition → terminal `failed` (sem executar Acquisition)
- Histórico append-only: `publication_ready` → `published` (ou `publication_rejected` → `failed`)

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `publication.service.ts` · `publication-lifecycle.ts` |
| Ports | `publication-read` · `publication-write` · `publication-repository` · `publication.port` · `knowledge-publication.port` |
| Store | `internal/in-memory-publication-store.ts` |
| Adapter KS | `internal/knowledge-publication.adapter.ts` |
| KS thin read | `AcquisitionServicePort.resolveJob` (observação de prontidão) |
| DTOs | `PublicationNeed` · `PublicationResult` · `PublicationStatus` · `PublicationSummary` · `PublishedItemView` |
| Runtime meta | `status: publication-runtime` · `publication: true` · `library/import/monitoring: true` · `history: false` |
| Factory | Wire Publication store + KS publication adapter |
| Testes | AT-PUB-00…04 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Services

### PublicationService

| Método | Papel |
|--------|-------|
| `publish` | Decisão de publicação — só `published` em `ready_for_publication` |
| `resolvePublication` | Resolve publicação existente (local) |
| `listPublications` | Lista do escopo + contagem de histórico |
| `getPublication` | Obtém resultado por id |
| `buildPublicationView` | View de item publicado (`PublishedItemView`) |

---

## Integração com Knowledge Services

```
Product Publication PublicationService
  → KnowledgePublicationPort (Pick resolveJob)
  → createKnowledgePublicationAdapter
  → createKnowledgeServices().acquisition.resolveJob
  → Acquisition Runtime getJob (encapsulado; leitura)
```

- Consumo exclusivo: `resolveJob` (observa estado terminal de preparation)
- `preparePublication` permanece **upstream** no Acquisition — Publication **não** o executa
- Sem `validate` · `normalize` · `extract` · `createJob`
- Sem import de `knowledge_layer/acquisition/**`
- Sem `createAcquisitionRuntime`
- Operação pública de publicação canônica (`kl.publication`) permanece elegibilidade — fora deste PR

---

## Ports

| Port | Papel |
|------|-------|
| `PublicationRepositoryPort` | Read + Write in-memory |
| `PublicationReadPort` | Leitura estrutural |
| `PublicationWritePort` | Escrita + append history |
| `KnowledgePublicationPort` | Adapter KS.acquisition (superfície mínima de observação) |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `PublicationNeed` | Pedido estrutural (`job_ref` obrigatório) |
| `PublicationResult` | Resultado da decisão de publicação |
| `PublicationStatus` | `ready_for_publication` \| `published` \| `failed` |
| `PublicationSummary` | Sumário compacto + history_entries |
| `PublishedItemView` | View de item publicado |

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'publication-runtime',
  phase: 'PR-PUB-06',
  library: true,
  import: true,
  monitoring: true,
  publication: true,
  history: false,
  upload: false,
  processing: false,
  wired: true,
  // Foundation / Search / Intelligence / CI / Acquisition: *-complete
}
```

---

## Critérios de aceite

- [x] Publication Runtime apenas publica
- [x] Nunca executa Acquisition
- [x] Nunca altera Foundation
- [x] Nunca executa Search / Intelligence
- [x] Sem Storage · sem Upload · sem UI
- [x] publish apenas em `ready_for_publication`
- [x] Histórico append-only
- [x] Integração exclusiva via Knowledge Services
- [x] AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 verdes
- [x] Suites `test:kl-product-publication` e `test:kl` incluem AT-PUB-04

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |
| AT-PUB-02 | Import Orchestration Runtime | `test:kl-product-publication-import` |
| AT-PUB-03 | Job Queue & Visual Pipeline | `test:kl-product-publication-monitoring` |
| AT-PUB-04 | Product Publication Runtime | `test:kl-product-publication-publication` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04
```

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| Acquire ≠ Publish (AP-PUB-04) | ✅ |
| Published só após prontidão Acquisition (`ready_for_publication`) | ✅ |
| Product → KS → Acquisition → Foundation | ✅ |
| Sem bypass Acquisition | ✅ |
| Publication não muta canônico / não executa processing | ✅ |
| Permanentes + Acquisition intocados | ✅ |
| Roadmap PR-PUB-07 liberado | ✅ |

---

## Readiness para PR-PUB-07

Publication Product Runtime + AT-PUB-00…04 verdes autorizam **PR-PUB-07 — History & Versioning Surface** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring / Publication decision; upload real permanece fora.

> **Atualização:** PR-PUB-07 implementado (`history-runtime`). Ver [`PR_PUB_07_HISTORY_VERSIONING_SURFACE.md`](./PR_PUB_07_HISTORY_VERSIONING_SURFACE.md).
