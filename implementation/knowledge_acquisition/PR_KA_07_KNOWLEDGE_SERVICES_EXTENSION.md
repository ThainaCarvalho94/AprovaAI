# PR-KA-07 — Knowledge Services Extension

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **PR** | PR-KA-07 |
| **Status** | `acquisition-services-extension` |
| **Pré-requisito** | PR-KA-06 (`ready_for_publication`) |
| **Próximo** | PR-KA-08 ✅ · PR-KA-09 ✅ (`acquisition-runtime-complete`) · depois AV-KA-02 |
| **Não altera** | Foundation · Search · Intelligence · Consumer Integration · Learning Engine |

---

## Objetivo

Disponibilizar o Acquisition Runtime através da única porta pública `@/knowledge_layer`, sem expor internals e sem alterar contratos existentes.

```
Consumers / Produto
        ↓
Learning Engine (quando aplicável)
        ↓
Knowledge Services
        ↓
Acquisition Runtime
```

Nunca diretamente.

---

## Wiring

```
createKnowledgeServices()
  → createAcquisitionRuntime()
  → createAcquisitionService({ runtime: … })  // thin adapter
  → knowledgeServices.acquisition
```

---

## Serviços públicos (`kl.acquisition`)

| Método | Delegação |
|--------|-----------|
| `createJob` | `runtime.acquisition.createJob` |
| `registerSource` | `runtime.source.registerSource` |
| `validate` | `runtime.validation.validate` |
| `normalize` | `runtime.normalization.normalize` |
| `extract` | `runtime.extraction.extract` |
| `preparePublication` | `runtime.publicationPreparation.preparePublication` |

Sem lógica adicional.

---

## Ports / DTOs públicos

- Port: `AcquisitionServicePort`
- DTOs reexportados: `AcquisitionRequest` · `AcquisitionJobView` · `ValidationResult` · `NormalizationResult` · `ExtractionResult` · `PublicationPreparationResult`

Nunca exportados: `createAcquisitionRuntime`, providers, repositories, internals, Aggregates, Document/Version/Chunk top-level.

---

## Runtime Metadata

```
phase: PR-KA-07
status: acquisition-services-extension
knowledgeServices: true
publicApi: true
```

---

## Testes

| ID | Script | Arquivo |
|----|--------|---------|
| AT-KA-06 | `test:kl-acquisition-services` | `kl-acquisition-services-extension.test.ts` |

Suite: `npm run test:kl`
