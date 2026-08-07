# PR-PUB-07 — History & Versioning Surface

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-07 |
| **Sprint** | Sprint 6 — History, Versioning & Monitoring |
| **Tipo** | Runtime de histórico / versionamento de superfície |
| **Status** | Implementado |
| **Runtime** | `history-runtime` |
| **Depende de** | PR-PUB-06 |
| **Próximo** | PR-PUB-08 — Monitoring Surface |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · AT-PUB-03 · AT-PUB-04 · AT-PUB-05 |

---

## Objetivo

Materializar a superfície de histórico do produto.

Este runtime registra apenas eventos de publicação do Product Publication.

Nunca cria Versions canônicas.  
Nunca altera Source.  
Nunca altera Document.  
Nunca altera Chunk.  
Nunca altera Foundation.

History Runtime **nunca** executa Acquisition.  
Nunca executa Validation / Normalization / Extraction.  
Nunca executa Search / Intelligence.  
Nunca faz upload / Storage / OCR / UI.  
Nunca cria migrations.

---

## Escopo

1. Fluxo: `published → recordHistory() → history_available → listHistory() → resolvePublicationVersion()`
2. `HistoryService` wired (`recordHistory` · `resolvePublicationVersion` · `listHistory` · `resolveTimeline` · `getHistorySummary`)
3. Ports: `HistoryRepositoryPort` · `HistoryReadPort` · `HistoryWritePort` · `CanonicalReferencePort`
4. DTOs: `PublicationHistoryView` · `PublicationVersionView` · `PublicationTimeline` · `PublicationHistoryEntry` · `HistorySummary`
5. Histórico append-only (nunca modifica registros anteriores)
6. Versões de superfície append-only (nunca Version canônica)
7. Integração KS somente leitura via `CanonicalReferencePort` → `KS.versions`
8. Runtime metadata `history-runtime`
9. AT-PUB-05 + atualização AT-PUB-00…04 · suites `test:kl-product-publication` / `test:kl`
10. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload físico / Storage / Supabase Storage / migrations
- OCR / processamento / Validation / Normalization / Extraction
- UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Knowledge Acquisition Runtime (permanece `acquisition-runtime-complete`, intocado)
- Publication canônica (`kl.publication`) / criação de Version Foundation
- Acesso direto a `createAcquisitionRuntime` / `acquisition/**`
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime
- ProductPublicationService (permanece `NOT_WIRED`)

---

## Lifecycle

```
published
    ↓
recordHistory()
    ↓
history_available
    ↓
listHistory()
    ↓
resolvePublicationVersion()
```

- `recordHistory` só aceita publicação de produto em `published`
- Histórico append-only: entradas nunca são reescritas
- Versões de superfície são marcadores append-only — **não** Versions canônicas

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `history.service.ts` · `history-lifecycle.ts` |
| Ports | `history-read` · `history-write` · `history-repository` · `history.port` · `canonical-reference.port` |
| Store | `internal/in-memory-history-store.ts` |
| Adapter KS | `internal/canonical-reference.adapter.ts` |
| KS thin read | `VersionServicePort` (`getById` · `getHistory` · `getCurrentForDocument` · `isReady`) |
| DTOs | `PublicationHistoryView` · `PublicationVersionView` · `PublicationTimeline` · `PublicationHistoryEntry` · `HistorySummary` · `HistoryNeed` |
| Runtime meta | `status: history-runtime` · `history: true` · `library/import/monitoring/publication: true` · `upload/processing: false` |
| Factory | Wire History store + CanonicalReference adapter |
| Testes | AT-PUB-00…05 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Services

### HistoryService

| Método | Papel |
|--------|-------|
| `recordHistory` | Registra trilha append-only após `published` |
| `resolvePublicationVersion` | Resolve versão de superfície (+ prontidão canônica observada) |
| `listHistory` | Lista históricos do escopo |
| `resolveTimeline` | Timeline consistente por `item_ref` |
| `getHistorySummary` | Sumário compacto do escopo |

---

## Integração com Knowledge Services

```
Product Publication HistoryService
  → CanonicalReferencePort (Pick getById / getHistory / getCurrentForDocument / isReady)
  → createCanonicalReferenceAdapter
  → createKnowledgeServices().versions.*
  → Foundation VersionService (leitura; scaffold)
```

- Consumo exclusivo: APIs públicas de `versions` (somente leitura)
- Sem `createAcquisitionRuntime`
- Sem Search / Intelligence
- Sem mutação de Source / Document / Version / Chunk
- Publicação de produto é lida localmente (`PublicationReadPort`) só para exigir `published`

---

## Ports

| Port | Papel |
|------|-------|
| `HistoryRepositoryPort` | Read + Write in-memory |
| `HistoryReadPort` | Leitura estrutural |
| `HistoryWritePort` | Escrita + append history / saveVersion (append-only) |
| `CanonicalReferencePort` | Adapter KS.versions (superfície mínima de observação) |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `PublicationHistoryView` | View do histórico de produto (`history_available`) |
| `PublicationVersionView` | Versão de superfície (nunca canônica) |
| `PublicationTimeline` | Timeline de eventos + versões por item |
| `PublicationHistoryEntry` | Entrada append-only |
| `HistorySummary` | Sumário compacto |

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'history-runtime',
  phase: 'PR-PUB-07',
  library: true,
  import: true,
  monitoring: true,
  publication: true,
  history: true,
  upload: false,
  processing: false,
  wired: true,
  // Foundation / Search / Intelligence / CI / Acquisition: *-complete
}
```

---

## Critérios de aceite

- [x] History Runtime registra somente histórico
- [x] Nunca cria Version canônica
- [x] Nunca altera Foundation / Acquisition / Search / Intelligence
- [x] Histórico sempre append-only
- [x] Sem Storage · sem Upload · sem UI
- [x] Integração KS somente leitura (CanonicalReference)
- [x] AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05 verdes
- [x] Suites `test:kl-product-publication` e `test:kl` incluem AT-PUB-05

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |
| AT-PUB-02 | Import Orchestration Runtime | `test:kl-product-publication-import` |
| AT-PUB-03 | Job Queue & Visual Pipeline | `test:kl-product-publication-monitoring` |
| AT-PUB-04 | Product Publication Runtime | `test:kl-product-publication-publication` |
| AT-PUB-05 | History & Versioning Surface | `test:kl-product-publication-history` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05
```

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| History é agregação de produto (PUB-01 §5) | ✅ |
| Append-only / Freeze alinhado (PUB-07) | ✅ |
| Sem mutar Version `ready` (AP-PUB-09) | ✅ |
| Product → KS → Foundation (leitura) | ✅ |
| Sem bypass Acquisition / Search / Intelligence | ✅ |
| Permanentes + Acquisition intocados | ✅ |
| Roadmap PR-PUB-08 liberado | ✅ |

---

## Readiness para PR-PUB-08

History & Versioning Surface + AT-PUB-00…05 verdes autorizam **PR-PUB-08 — Monitoring Surface** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring projection / Publication decision / History; upload real permanece fora.
