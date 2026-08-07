# PR-KA-02 — Acquisition Job Runtime & Intake Channels

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Fase** | Sprint 2 |
| **Status** | Implementado |
| **Runtime** | `acquisition-job-runtime` |
| **Testes** | AT-KA-00 (atualizado) · AT-KA-01 |
| **Próximo** | PR-KA-03 — Validation Runtime ✅ |

## Entrega

- Lifecycle do Acquisition Job: `created → pending → accepted \| rejected → ready_for_validation`
- Intake channels estruturais: `manual` · `drag_drop` · `batch` · `connector`
- `AcquisitionService`: `createJob` · `accept` · `reject` · `markReadyForValidation` · `getJob`
- `SourceService`: `registerSource` · `resolveSource`
- Ports: `AcquisitionJobPort` · `AcquisitionChannelPort` (sem providers / SQL / storage)
- DTOs: `AcquisitionChannel` · `AcquisitionJobState` · `AcquisitionJobHistory` · `RegisteredSource`
- Stores em memória apenas — zero upload físico, OCR, parsing, chunking, publication

## Fora de escopo (intacto / NOT_WIRED)

- Validation / Normalization / Extraction / PublicationPreparation → `NOT_WIRED`
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Document / Version / Chunk / Aggregates / Repositories

## Runtime Metadata

```
status: acquisition-job-runtime
phase: PR-KA-02
acquisitionJob: true
channels: [manual, drag_drop, batch, connector]
wired: true
validation / normalization / extraction / publicationPreparation: false
upload / ocr / processing / publication / persistence: false
```

## Readiness para PR-KA-03

Job runtime termina em `ready_for_validation`. Próxima PR pode iniciar Validation Runtime sem reabrir Foundation / Search / Intelligence / CI.

---

*Mentor Concursos — Knowledge Acquisition · PR-KA-02 · Sprint 2*
