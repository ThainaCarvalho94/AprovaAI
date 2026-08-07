# PR-PUB-03 — Library Conceptual Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-03 |
| **Sprint** | Sprint 3 — Library + Upload/Import (Library only nesta PR) |
| **Tipo** | Runtime conceitual (organização; sem I/O) |
| **Status** | Implementado |
| **Runtime** | `library-runtime` |
| **Depende de** | PR-PUB-02 |
| **Próximo** | PR-PUB-04 — Upload & Import Orchestration |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 (atualizado) · AT-PUB-01 |

---

## Objetivo

Materializar o domínio conceitual da Biblioteca do usuário.

A Biblioteca representa apenas a organização dos artefatos publicados.  
Ela nunca executa upload.  
Ela nunca executa processamento.  
Ela nunca publica conhecimento.  
Ela apenas organiza.

---

## Escopo

1. Lifecycle conceitual: `createLibrary` · `createCollection` · `createFolder` · `moveItem` · `archiveItem` · `restoreItem` · `listItems` · `resolveCurrent`
2. Entidades estruturais: Library · Collection · Folder · LibraryItem · PublicationReference · AssetReference · HistoryReference
3. `LibraryService` wired
4. Ports: `LibraryRepositoryPort` (in-memory) · `LibraryReadPort` · `LibraryWritePort`
5. DTOs: `LibraryNeed` · `LibraryView` · `CollectionView` · `FolderView` · `LibraryItemView` · `LibrarySummary` · `LibraryHistory`
6. Histórico organizacional append-only
7. Runtime metadata `library-runtime`
8. AT-PUB-01 + suite `test:kl-product-publication`
9. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload / Storage / Supabase / migrations
- OCR / processamento / publicação
- UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine · Acquisition
- ImportService / PublicationService / HistoryService / MonitoringService (permanecem `NOT_WIRED`)
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `library.service.ts` · `library-lifecycle.ts` |
| Ports | `library-read` · `library-write` · `library-repository` · `library.port` |
| Store | `internal/in-memory-library-store.ts` |
| DTOs | `LibraryNeed` · views · `LibrarySummary` · `LibraryHistory` |
| Runtime meta | `status: library-runtime` · `library: true` |
| Factory | Wire do store in-memory em `createLibraryService` |
| Testes | AT-PUB-00 · AT-PUB-01 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Lifecycle

```
createLibrary
  → createFolder / createCollection (+ itens estruturais opcionais)
  → moveItem
  → archiveItem ↔ restoreItem
  → listItems / resolveCurrent
```

Estados organizacionais do item nesta PR: `draft` ↔ `archived`.  
Histórico append-only em toda mutação.

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'library-runtime',
  phase: 'PR-PUB-03',
  library: true,
  import: false,
  publication: false,
  history: false,
  monitoring: false,
  upload: false,
  processing: false,
  wired: true,
  // Foundation / Search / Intelligence / CI / Acquisition: *-complete
}
```

---

## Critérios de aceite

- [x] Biblioteca apenas organizacional
- [x] Não cria conhecimento canônico
- [x] Não altera Knowledge Layer / Foundation / Search / Intelligence / CI / LE / Acquisition
- [x] Não publica · não processa · não executa upload
- [x] Sem UI · sem migrations · sem Storage
- [x] AT-PUB-00 + AT-PUB-01 verdes
- [x] Suite `test:kl-product-publication` e `test:kl` incluem AT-PUB-01

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01
```

---

## Conformidade AV-PUB-01

| Observação / regra | Status |
|--------------------|--------|
| Library / Folder / Collection conceituais sem DDL | ✅ |
| Biblioteca ≠ filesystem de Assets | ✅ |
| Sem upload / OCR / processing / publicação / UI / migrations | ✅ |
| Runtimes permanentes + Acquisition intocados | ✅ |
| Porta pública permanece `@/knowledge_layer` (sem export PUB) | ✅ |
| Acquire ≠ Publish | ✅ |
| Organização apenas (organizes_only) | ✅ |
| Roadmap PR-PUB-04 habilitado | ✅ |

---

## Readiness para PR-PUB-04

Library Conceptual Runtime + AT-PUB-00/01 verdes autorizam **PR-PUB-04 — Upload & Import Orchestration** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library organization; upload real permanece fora desta PR.

---

*Mentor Concursos — Product Publication · PR-PUB-03 · Sprint 3*
