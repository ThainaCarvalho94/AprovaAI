# PR-KA-03 — Validation Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Fase** | Sprint 2 |
| **Status** | Implementado |
| **Runtime** | `validation-runtime` |
| **Testes** | AT-KA-00 (atualizado) · AT-KA-01 (atualizado) · AT-KA-02 |
| **Próximo** | PR-KA-04 — Normalization Runtime ✅ |

## Entrega

- Fluxo: `ready_for_validation → validate() → validation_passed | validation_failed → ready_for_normalization`
- Terminal nesta PR: `validation_failed` | `ready_for_normalization`
- `ValidationService`: `validate` · `validateSource` · `validateChannel` · `validateMetadata` · `validateFormat` · `buildValidationResult`
- Ports: `ValidationPort` · `ValidationPolicyPort` (sem providers / SQL / storage)
- DTOs: `ValidationNeed` · `ValidationCheck` · `ValidationIssue` · `ValidationResult` · `ValidationStatus` · `ValidationSummary`
- Checks estruturais determinísticos (sem OCR / parsing / IA)
- Acquire continua separado de Validation; Validation não altera conteúdo

## Validation Rules (estruturais)

| Check | Descrição |
|-------|-----------|
| `source_registered` | Source resolvível |
| `acquisition_accepted` | Histórico com `accepted` + estado `ready_for_validation` |
| `channel_allowed` | Canal permitido pela política |
| `metadata_required` | `workspace_id` / `source_id` / `channel` |
| `format_supported` | `format_hint` admitido |
| `file_referenced` | `file_ref` presente |
| `checksum_available` | Placeholder — ausência não falha |
| `size_allowed` | Placeholder — `null` não falha; excesso falha |

## Fora de escopo (intacto / NOT_WIRED)

- OCR · Parsing · Normalization · Chunking · Publication · Search · Intelligence
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Document / Version / Chunk / Aggregates / Repositories

## Runtime Metadata

```
status: validation-runtime
phase: PR-KA-03
validation: true
normalization / extraction / publicationPreparation: false
upload / ocr / processing / publication / persistence: false
```

## Readiness para PR-KA-04

Validation Runtime termina em `ready_for_normalization` (ou `validation_failed`).
Próxima PR pode iniciar Normalization Runtime sem reabrir Foundation / Search / Intelligence / CI.

---

*Mentor Concursos — Knowledge Acquisition · PR-KA-03 · Sprint 2*
