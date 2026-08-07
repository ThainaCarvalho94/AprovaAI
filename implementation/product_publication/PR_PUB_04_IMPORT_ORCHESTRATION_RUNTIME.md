# PR-PUB-04 — Upload & Import Orchestration Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-04 |
| **Sprint** | Sprint 3 — Library + Upload/Import (Import Orchestration nesta PR) |
| **Tipo** | Runtime de orquestração (sem I/O físico) |
| **Status** | Implementado |
| **Runtime** | `import-runtime` |
| **Depende de** | PR-PUB-03 |
| **Próximo** | PR-PUB-05 — Job Queue & Visual Pipeline |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 |

---

## Objetivo

Criar a camada que orquestra a importação de documentos no Product Publication.

Ela controla o fluxo de importação, mas delega toda aquisição ao Knowledge Services.  
Nunca executa Validation.  
Nunca executa Normalization.  
Nunca executa Extraction.  
Nunca executa Publication Preparation.  
Nunca executa Publication.  
Nunca executa upload físico / Storage / OCR / parsing.

---

## Escopo

1. Lifecycle: `createImport` → `registerImport` → `queueImport` → `dispatchToAcquisition` → `waiting_acquisition`
2. `ImportService` wired
3. Ports: `ImportRepositoryPort` · `ImportReadPort` · `ImportWritePort` · `KnowledgeAcquisitionPort` (adapter)
4. DTOs: `ImportNeed` · `ImportView` · `ImportState` · `ImportHistory` · `ImportSummary` · `ImportChannel`
5. Histórico append-only
6. Integração exclusiva via `knowledgeServices.acquisition` (`createJob` + `registerSource`)
7. Runtime metadata `import-runtime`
8. AT-PUB-02 + atualização AT-PUB-00/01 · suites `test:kl-product-publication` / `test:kl`
9. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload físico / Storage / Supabase Storage / migrations
- OCR / processamento de arquivos / parsing
- Publication de produto / UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Knowledge Acquisition Runtime (permanece `acquisition-runtime-complete`, intocado)
- Acesso direto a `createAcquisitionRuntime` / `acquisition/**`
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime
- PublicationService / HistoryService / MonitoringService (permanecem `NOT_WIRED`)

---

## Fluxo

```
createImport()
  ↓
registerImport()          ← KS.acquisition.registerSource
  ↓
queueImport()
  ↓
dispatchToAcquisition()   ← KS.acquisition.createJob
  ↓
waiting_acquisition       ← terminal desta PR
```

Estados: `created` · `queued` · `waiting_acquisition` · `failed` · `cancelled`.

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `import.service.ts` · `import-lifecycle.ts` |
| Ports | `import-read` · `import-write` · `import-repository` · `import.port` · `knowledge-acquisition.port` |
| Store | `internal/in-memory-import-store.ts` |
| Adapter KS | `internal/knowledge-acquisition.adapter.ts` |
| DTOs | `ImportNeed` · `ImportView` · `ImportState` · `ImportHistory` · `ImportSummary` · `ImportChannel` |
| Runtime meta | `status: import-runtime` · `import: true` · `library: true` |
| Factory | Wire Import store + KS acquisition adapter |
| Testes | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Services

### ImportService

| Método | Papel |
|--------|-------|
| `createImport` | Cria intenção (`created`) |
| `registerImport` | Registra Source via KS (`registerSource`) |
| `queueImport` | Enfileira (`queued`) |
| `dispatchToAcquisition` | Cria Job via KS (`createJob`) → `waiting_acquisition` |
| `resolveImport` | Resolve `ImportView` |
| `listImports` | Lista do escopo |
| `getSummary` | Sumário compacto |
| `getHistory` | Histórico append-only |

---

## Integração com Knowledge Services

```
Product Publication ImportService
  → KnowledgeAcquisitionPort (Pick createJob | registerSource)
  → createKnowledgeAcquisitionAdapter
  → createKnowledgeServices().acquisition
  → Acquisition Runtime (encapsulado)
```

- Consumo exclusivo: `createJob` · `registerSource`
- Sem `validate` · `normalize` · `extract` · `preparePublication`
- Sem import de `knowledge_layer/acquisition/**`
- Sem `createAcquisitionRuntime`

---

## Ports

| Port | Papel |
|------|-------|
| `ImportRepositoryPort` | Read + Write in-memory |
| `ImportReadPort` | Leitura estrutural |
| `ImportWritePort` | Escrita + append history |
| `KnowledgeAcquisitionPort` | Adapter KS.acquisition (superfície mínima) |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `ImportNeed` | Pedido estrutural (sem bytes) |
| `ImportView` | View observável do import |
| `ImportState` | `created` \| `queued` \| `waiting_acquisition` \| `failed` \| `cancelled` |
| `ImportHistory` | Trilha append-only |
| `ImportSummary` | Sumário compacto |
| `ImportChannel` | `manual` \| `drag_drop` \| `batch` \| `connector` |

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'import-runtime',
  phase: 'PR-PUB-04',
  library: true,
  import: true,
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

- [x] Import Runtime apenas orquestra
- [x] Upload físico permanece fora
- [x] Storage permanece fora
- [x] Acquisition continua sendo a única responsável pelo pipeline de aquisição
- [x] Product Publication apenas coordena
- [x] Sem Validation / Normalization / Extraction / Publication Preparation / Publication
- [x] Sem UI · sem migrations · sem bypass Acquisition
- [x] AT-PUB-00 + AT-PUB-01 + AT-PUB-02 verdes
- [x] Suites `test:kl-product-publication` e `test:kl` incluem AT-PUB-02

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |
| AT-PUB-02 | Import Orchestration Runtime | `test:kl-product-publication-import` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02
```

---

## Conformidade AV-PUB-01

| Observação / regra | Status |
|--------------------|--------|
| Import orquestra; Acquisition executa pipeline | ✅ |
| Sem upload / OCR / processing / publicação / UI / migrations | ✅ |
| Integração exclusiva via Knowledge Services | ✅ |
| Sem bypass Acquisition Runtime | ✅ |
| Runtimes permanentes + Acquisition intocados | ✅ |
| Porta pública permanece `@/knowledge_layer` (sem export PUB) | ✅ |
| Acquire ≠ Publish | ✅ |
| Roadmap PR-PUB-05 habilitado | ✅ |

---

## Readiness para PR-PUB-05

Import Orchestration Runtime + AT-PUB-00/01/02 verdes autorizam **PR-PUB-05 — Job Queue & Visual Pipeline** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import orchestration; upload real e publicação de produto permanecem fora.

---

*Mentor Concursos — Product Publication · PR-PUB-04 · Sprint 3*
