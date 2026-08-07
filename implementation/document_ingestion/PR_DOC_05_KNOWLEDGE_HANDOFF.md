# PR-DOC-05 — Knowledge Services Handoff

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **PR** | PR-DOC-05 |
| **Sprint** | Sprint 3 — KS Handoff + Hardening |
| **Tipo** | Composition / integration (APIs públicas) |
| **Status** | Implementado |
| **Depende de** | PR-DOC-04 (`upload-lifecycle-runtime`) |
| **Próximo** | PR-DOC-06 — Architecture Tests + Cleanup ✅ |
| **Arquitetura** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 §2.3 · §4 · §8) |

---

## Objetivo

Materializar o handoff oficial entre Upload Service e Knowledge Layer utilizando **exclusivamente** a API pública `@/knowledge_layer`.

Esta PR **não** realiza parsing, OCR, IA, transferência de bytes, nem altera runtimes congelados.

---

## Escopo

1. Upload Service: `handoffToKnowledge` · `resolveKnowledgeJob` · `resolveCorrelation` · `retryHandoff`
2. Knowledge Upload Adapter: consome só APIs públicas KS
3. Correlação append-only: `upload_id` → `file_ref` → `import_id` → `acquisition_job_id` → `source_id` → `document_id`
4. DTOs: `KnowledgeHandoff` · `KnowledgeCorrelation` · `KnowledgeImportView` · `KnowledgeJobView` · `KnowledgeRegistration`
5. Runtime metadata `knowledge-handoff-runtime`
6. AT-DOC-03 + atualização AT-DOC-00 · AT-DOC-01 · AT-DOC-02 · `test:doc` · `test:all`
7. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhum parsing · OCR · chunk · embeddings · IA · UI
- Nenhuma transferência real de bytes (`bytesTransfer: false`)
- Nenhum redesign Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Learning Engine
- Nenhum Runtime / BC novo no Knowledge Layer
- Nenhum contrato público KL alterado
- `file_ref` canônico **não** alterado
- Barrel `@/knowledge_layer` **não** exporta Upload Service
- Nunca `createAcquisitionRuntime` · internals · repositories

---

## Fluxo de handoff

```
Upload Service
   ↓
file_ref (opaco)
   ↓
Knowledge Services (@/knowledge_layer)
   ↓
Product Publication · import.createImport(asset_ref = file_ref)
   ↓
Acquisition · registerSource(external_ref = file_ref)
   ↓
Acquisition · createJob(...)
   ↓
Correlation (append-only)
   ↓
(Foundation / pipeline existente — fora desta PR)
```

**Regras:**

- Upload Service continua **fora** do Knowledge Layer.
- Knowledge Layer continua recebendo **apenas** `file_ref` opaco.
- Product Publication continua sendo a **porta de entrada**.
- Acquire ≠ Publish.
- Nenhum bypass Frontend → Acquisition internals.

---

## Upload Service

| Método | Papel |
|--------|-------|
| `handoffToKnowledge(uploadId)` | Handoff oficial → KS (exige `registered`\|`duplicate` + `file_ref`) |
| `resolveKnowledgeJob(uploadId)` | Projeta Acquisition Job correlacionado (`resolveJob`) |
| `resolveCorrelation(uploadId)` | Projeta cadeia completa + histórico append-only |
| `retryHandoff(uploadId)` | Reexecuta após falha · idempotente se já aceito |

Sem Search. Sem Intelligence. Sem Foundation.

---

## Knowledge Services (consumo exclusivo)

```ts
kl.productPublication.import.createImport({ asset_ref: file_ref, ... })
kl.acquisition.registerSource({ source: { external_ref: file_ref, ... }, ... })
kl.acquisition.createJob({ source: { external_ref: file_ref, ... }, ... })
kl.acquisition.resolveJob(jobId) // leitura · resolveKnowledgeJob
```

Implementação: `application/upload/internal/knowledge-upload.adapter.ts`.

---

## Correlação completa

```
upload_id
  → file_ref
  → import_id
  → acquisition_job_id
  → source_id
  → document_id (quando existir · null nesta PR)
```

Histórico **append-only** (`KnowledgeCorrelation.history`).  
Sem verdade paralela aos estados Import / Acquisition / Publication.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `KnowledgeHandoff` | Resultado do handoff (`accepted: true` + ids) |
| `KnowledgeCorrelation` | Cadeia + histórico append-only |
| `KnowledgeImportView` | Projeção Import |
| `KnowledgeJobView` | Projeção Acquisition Job |
| `KnowledgeRegistration` | Source registrado |

---

## Runtime Metadata

```ts
{
  status: 'knowledge-handoff-runtime',
  phase: 'PR-DOC-05',
  storage: true,
  upload: true,
  fileReference: true,
  knowledgeServices: true,
  handoff: true,
  correlation: true,
  wired: true,
  bytesTransfer: false,
  publicDoorKnowledge: '@/knowledge_layer',
}
```

---

## Testes

| Teste | Script |
|-------|--------|
| AT-DOC-03 | `npm run test:doc-knowledge-handoff` |
| Suite | `test:doc` (AT-DOC-00…03) · `test:all` |

AT-DOC-03 valida: Upload → KS · Product Publication · Acquisition · Correlation · ausência de bypass · uso exclusivo da API pública.

---

## Checklist de entrega

- [x] `handoffToKnowledge` · `resolveKnowledgeJob` · `resolveCorrelation` · `retryHandoff`
- [x] Adapter KS público (createImport · registerSource · createJob)
- [x] Correlação append-only
- [x] DTOs Knowledge*
- [x] Metadata `knowledge-handoff-runtime`
- [x] AT-DOC-03 + AT-DOC-00/01/02 · `test:doc` / `test:all`
- [x] Docs Epic · Acceptance · Conformity · README

---

## Conformidade AV-DOC-01

| Observação / Gate | Tratamento |
|-------------------|------------|
| Upload fora do KL | ✅ `application/upload` |
| Handoff exclusivo `file_ref` | ✅ adapter só envia `asset_ref` / `external_ref` = `file_ref` |
| Portas públicas KS apenas | ✅ `@/knowledge_layer` |
| Product Publication porta de entrada | ✅ `createImport` primeiro |
| Acquire ≠ Publish | ✅ Acquisition sem publish |
| Sem Runtime / BC novo | ✅ módulo de aplicação |
| Runtimes permanentes intocados | ✅ AT-DOC-00 |
| P2-DOC-CORR | ✅ resolvido nesta PR |

---

## Readiness para PR-DOC-06

Handoff KS + correlação + AT-DOC-03 verdes autorizaram **PR-DOC-06 — Architecture Tests + Cleanup** — concluído (`document-ingestion-runtime-complete` · AT-DOC-04/05 · AV-DOC-02 preparado).

---

*Mentor Concursos — Document Ingestion · PR-DOC-05 · 2026-08-07*
