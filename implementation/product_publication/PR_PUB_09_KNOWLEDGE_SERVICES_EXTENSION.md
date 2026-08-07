# PR-PUB-09 — Knowledge Services Product Extension

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-09 |
| **Status** | `product-publication-services-extension` |
| **Pré-requisito** | PR-PUB-08 (`monitoring-surface-runtime`) |
| **Próximo** | PR-PUB-10 — Connector Framework |
| **Não altera** | Foundation · Search · Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime |

---

## Objetivo

Disponibilizar o Product Publication Runtime através da única porta pública `@/knowledge_layer`, sem expor internals e sem alterar contratos permanentes.

```
Consumers / Produto
        ↓
Knowledge Services
        ↓
Product Publication Runtime
        ↓
Knowledge Services → Acquisition → Foundation
```

Nunca diretamente.

---

## Wiring

```
createKnowledgeServices()
  → createProductPublicationRuntime({ knowledgeServices: host })
  → createProductPublicationService({ runtime: … })  // thin adapter
  → knowledgeServices.productPublication
```

Host mínimo (`acquisition` + `versions`) evita recursão
`createKnowledgeServices` → `createProductPublicationRuntime` → `createKnowledgeServices`.

---

## Serviços públicos (`kl.productPublication`)

| Sub-porta | Delegação |
|-----------|-----------|
| `library` | `runtime.library` |
| `import` | `runtime.import` |
| `monitoring` | `runtime.monitoring` |
| `publication` | `runtime.publication` |
| `history` | `runtime.history` |
| `monitoringSurface` | `runtime.monitoringSurface` |

Todos adapters thin. Sem lógica adicional.

---

## Ports / DTOs públicos

### Ports

| Port | Nota |
|------|------|
| `ProductPublicationServicePort` | Fachada aninhada |
| `LibraryServicePort` | Organização |
| `ImportServicePort` | Orquestração |
| `ProductLogicalPublicationServicePort` | Publicação lógica (alias; Foundation reserva `PublicationServicePort`) |
| `HistoryServicePort` | Histórico append-only |
| `MonitoringServicePort` | Pipeline visual |
| `MonitoringSurfaceServicePort` | Superfície de consulta |

### DTOs

Reexport seletivo: `LibraryView` · `ImportView` · `PublicationResult` · `PublicationNeed` · `HistoryNeed` · `MonitoringSurfaceView` · … (sem Records / RepositoryPorts).

Nunca exportados: `createProductPublicationRuntime`, `PRODUCT_PUBLICATION_RUNTIME`, stores, adapters KS, repositories, providers.

---

## Runtime Metadata

```
phase: PR-PUB-09
status: product-publication-services-extension
knowledgeServices: true
publicApi: true
```

`KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension = 'PR-PUB-09'`  
`KL_PUBLIC_CONTRACTS.exposesProductPublicationRuntimeFactory = false`

---

## Testes

| ID | Script | Arquivo |
|----|--------|---------|
| AT-PUB-07 | `test:kl-product-publication-services` | `kl-product-publication-services-extension.test.ts` |

Suite: `npm run test:kl-product-publication` · `npm run test:kl`

Valida: porta única · adapters thin · ausência de leaks · runtime interno inacessível · barrels corretos · dependency direction.

---

## Critérios

- Product Publication disponível somente por `@/knowledge_layer`
- Sem segunda porta
- Sem bypass
- Sem runtime exportado
- Sem providers / repositories
- Sem UI / upload / Storage / OCR / processing / Search / Intelligence

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| Porta única `@/knowledge_layer` | ✅ |
| Product → KS → Acquisition (sem bypass) | ✅ |
| Sem export de runtime / repos / providers | ✅ |
| Permanentes + Acquisition intocados | ✅ |
| Sem upload / Storage / OCR / processing / UI | ✅ |

---

## Readiness para PR-PUB-10

Knowledge Services Product Extension + AT-PUB-00…07 verdes autorizam **PR-PUB-10 — Connector Framework** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring / Publication / History / Monitoring Surface / KS extension; upload real permanece fora.

**Estado:** PR-PUB-10 implementado (`connector-framework-runtime` · AT-PUB-08).
