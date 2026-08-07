# PR-KA-05 — Extraction Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Fase** | Sprint 2 |
| **Status** | Implementado |
| **Runtime** | `extraction-runtime` |
| **Testes** | AT-KA-00 (atualizado) · AT-KA-01 (atualizado) · AT-KA-02 (atualizado) · AT-KA-03 (atualizado) · AT-KA-04 |
| **Próximo** | PR-KA-06 — Publication Preparation Runtime (implementado) |

## Entrega

- Fluxo: `ready_for_extraction → extract() → Source Resolve → Document Resolve → Version Create → Chunk Build → extracted → ready_for_publication_preparation`
- Terminal nesta PR: `ready_for_publication_preparation` (também `rejected` | `validation_failed`)
- `ExtractionService`: `extract` · `resolveDocument` · `createVersion` · `buildChunks` · `buildExtractionResult`
- Ports: `ExtractionPort` · `ExtractionPolicyPort` · `CanonicalReadPort` · `CanonicalWritePort`
- DTOs: `ExtractionNeed` · `ExtractionResult` · `ExtractedDocument` · `ExtractedVersion` · `ExtractedChunk` · `ExtractionSummary` · `ExtractionIssue`
- Extração estrutural determinística (sem OCR inteligente / IA / embeddings)
- Extraction nunca publica; nunca indexa; nunca interpreta; nunca recomenda

## Cadeia canônica

```
Source (resolvido)
  → Document (resolvido ou criado)
    → Version (sempre nova, draft/processing)
      → Chunk(s) estruturais
```

Cadeia verificável via `CanonicalReadPort.resolveTrail`.

## Fora de escopo (intacto / NOT_WIRED)

- Publication · Embeddings · Search · Intelligence · Recommendation · Consumers
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- OCR inteligente · enriquecimento semântico · Freeze/cutover completo
- PublicationPreparation (permanece NOT_WIRED)

## Runtime Metadata

```
status: extraction-runtime
phase: PR-KA-05
validation: true
normalization: true
extraction: true
publicationPreparation / publication: false
upload / ocr / processing / persistence: false
```

## Conformidade AV-KA-01

- Dependency Direction preservada: Acquisition → KL (contratos públicos via ports)
- Acquisition não invoca Search / Intelligence / LE / Consumers / Mentor AI
- Acquire ≠ Publish
- Sem redesign dos runtimes permanentes

## Readiness para PR-KA-06

Extraction Runtime termina em `ready_for_publication_preparation`.
Próxima PR pode iniciar Publication Preparation sem reabrir Foundation / Search / Intelligence / CI.
Publication continua responsabilidade exclusiva da próxima etapa — artefatos canônicos já existem, mas não estão disponíveis.

---

*Mentor Concursos — Knowledge Acquisition · PR-KA-05 · Sprint 2*
