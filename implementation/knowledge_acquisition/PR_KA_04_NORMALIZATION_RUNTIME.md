# PR-KA-04 — Normalization Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Fase** | Sprint 2 |
| **Status** | Implementado |
| **Runtime** | `normalization-runtime` |
| **Testes** | AT-KA-00 (atualizado) · AT-KA-01 (atualizado) · AT-KA-02 (atualizado) · AT-KA-03 |
| **Próximo** | PR-KA-05 — Extraction Runtime |

## Entrega

- Fluxo: `ready_for_normalization → normalize() → normalized → ready_for_extraction`
- Terminal nesta PR: `ready_for_extraction` (também `rejected` | `validation_failed`)
- `NormalizationService`: `normalize` · `normalizeMetadata` · `normalizeMime` · `normalizeEncoding` · `normalizeFilename` · `buildNormalizationResult`
- Ports: `NormalizationPort` · `NormalizationPolicyPort` (sem providers / SQL / storage)
- DTOs: `NormalizationNeed` · `NormalizationRule` · `NormalizationIssue` · `NormalizationResult` · `NormalizationSummary` · `NormalizedDescriptor`
- Regras estruturais determinísticas (sem OCR / parsing semântico / IA)
- Normalization nunca interpreta; nunca extrai conhecimento; nunca cria Document / Version / Chunk

## Normalization Rules (estruturais)

| Rule | Descrição |
|------|-----------|
| `metadata_canonical` | Formato canônico a partir de `format_hint` / extensão |
| `mime_canonical` | MIME canônico (hint ou mapa format→MIME; sem sniffing) |
| `encoding_canonical` | Encoding canônico; default `utf-8` quando ausente |
| `filename_canonical` | Nome sem path; espaços → `_`; extensão minúscula |
| `extension_canonical` | Extensão a partir do nome ou `format_hint` |
| `language_placeholder` | Idioma `und` (placeholder — sem detecção de conteúdo) |

## Fora de escopo (intacto / NOT_WIRED)

- OCR · Parsing semântico · Chunking · Publication · Search · Intelligence · Recommendation
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Document / Version / Chunk / Aggregates / Repositories
- Extraction · PublicationPreparation (permanecem NOT_WIRED)

## Runtime Metadata

```
status: normalization-runtime
phase: PR-KA-04
validation: true
normalization: true
extraction / publicationPreparation: false
upload / ocr / processing / publication / persistence: false
```

## Readiness para PR-KA-05

Normalization Runtime termina em `ready_for_extraction`.
Próxima PR pode iniciar Extraction Runtime sem reabrir Foundation / Search / Intelligence / CI.
Extraction responde à preparação de conteúdo — Normalization já respondeu apenas à representação.

---

*Mentor Concursos — Knowledge Acquisition · PR-KA-04 · Sprint 2*
