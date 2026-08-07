# Sprint DOC — Acceptance Criteria (DOC-01)

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint DOC — Real Document Ingestion Acceptance Criteria |
| **Epic** | DOC-01 / Real Document Ingestion |
| **Tipo** | Critérios formais de aceite |
| **Status** | Completo — pós PR-DOC-06 (`document-ingestion-runtime-complete`) |
| **Arquiteturas de referência** | DOC-01 · AV-DOC-01 · PUB-01 · KA-01 · USER-01 |
| **Plano técnico** | [`DOCUMENT_INGESTION_EPIC_PLAN.md`](./DOCUMENT_INGESTION_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_DOC_CONFORMITY_MATRIX.md`](./SPRINT_DOC_CONFORMITY_MATRIX.md) |
| **Gates** | AV-DOC-01 (PASS WITH OBSERVATIONS) · AV-DOC-02 (preparado) |
| **Upload meta** | `document-ingestion-runtime-complete` · PR-DOC-06 |

---

## Checklist PR-DOC-01…06

| PR | Nome | Status |
|----|------|--------|
| **PR-DOC-01** | Physical Upload Architecture | ✅ |
| **PR-DOC-02** | Upload Service Boundary | ✅ |
| **PR-DOC-03** | Supabase Storage Provisioning | ✅ |
| **PR-DOC-04** | Upload Lifecycle + file_ref Emission | ✅ |
| **PR-DOC-05** | KS Handoff Correlation | ✅ |
| **PR-DOC-06** | Architecture Tests + Cleanup | ✅ |

---

## Acceptance Criteria DOC-01 (AC-DOC-01…08)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-01** | Upload físico fora do Knowledge Layer | DOC-01 · AT-DOC-00/04 | Crítica | ✅ |
| **AC-DOC-02** | Handoff exclusivo via `file_ref` opaco | DOC-01 · AT-DOC-02/03/04 | Crítica | ✅ |
| **AC-DOC-03** | Storage desacoplado do KL | DOC-01 · AT-DOC-00/01/04 | Crítica | ✅ |
| **AC-DOC-04** | Dependency Direction sem bypass | DOC-01 §8 · AT-DOC-00/03/04 | Crítica | ✅ |
| **AC-DOC-05** | Lifecycle `selected`…`registered` | DOC-01 §4 · AT-DOC-02/04 | Crítica | ✅ |
| **AC-DOC-06** | Sem Runtime / BC novo no KL | AV-DOC-01 · AT-DOC-00/04 | Crítica | ✅ |
| **AC-DOC-07** | Runtimes congelados intocados | AT-DOC-00/04 · diff | Crítica | ✅ |
| **AC-DOC-08** | Non-goals OCR/LLM/UI completa | DOC-01 §11 · AT-DOC-04/05 | Alta | ✅ |

---

## Objetivo da Sprint 2 (Boundary — PR-DOC-02)

Materializar a **fronteira do Upload Service** fora de `knowledge_layer/**` sem implementar buckets, upload real, UI ou alterar runtimes congelados.

**Estado:** AC-DOC-S2-01…10 ✅ (PR-DOC-02).

---

## Critérios de Aceitação — Sprint 2 (Boundary · PR-DOC-02)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-S2-01** | Boundary `application/upload/**` isolada | AT-DOC-00 | Crítica | ✅ |
| **AC-DOC-S2-02** | Metadata de fase (→ document-ingestion-runtime-complete) | AT-DOC-00/04/05 | Crítica | ✅ |
| **AC-DOC-S2-03** | Services estruturais (Upload / Validation / Correlation) | AT-DOC-00 | Crítica | ✅ |
| **AC-DOC-S2-04** | Ports + DTOs estruturais | AT-DOC-00 | Crítica | ✅ |
| **AC-DOC-S2-05** | Factory `createUploadService(StorageAdapter, KS)` | AT-DOC-00 | Crítica | ✅ |
| **AC-DOC-S2-06** | Imports proibidos (internals KL / CI / LE) | AT-DOC-00/04 | Crítica | ✅ |
| **AC-DOC-S2-07** | Somente porta pública `@/knowledge_layer` | AT-DOC-00/03/04 | Crítica | ✅ |
| **AC-DOC-S2-08** | Nenhum upload de bytes / UI nesta fase | AT-DOC-00…05 | Crítica | ✅ |
| **AC-DOC-S2-09** | Barrel KL sem leak de Upload Service | AT-DOC-00/04/05 | Crítica | ✅ |
| **AC-DOC-S2-10** | Docs PR-DOC-02 + Epic + Matrix + README | este doc | Alta | ✅ |

---

## Critérios de Aceitação — Storage Provisioning (PR-DOC-03)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-S2-11** | Bucket `user-uploads` privado | AT-DOC-01 · migration | Crítica | ✅ |
| **AC-DOC-S2-12** | Policies Owner Read/Write/Delete + Admin | AT-DOC-01 · migration | Crítica | ✅ |
| **AC-DOC-S2-13** | Path convention DOC-01 §5.3 | AT-DOC-01 | Crítica | ✅ |
| **AC-DOC-S2-14** | `SupabaseStorageAdapter` sem upload/download | AT-DOC-01 | Crítica | ✅ |
| **AC-DOC-S2-15** | DTOs Storage* + SignedUrlView | AT-DOC-01 | Crítica | ✅ |
| **AC-DOC-S2-16** | Metadata storage → lifecycle (upload: true) | AT-DOC-00/01/02 | Crítica | ✅ |
| **AC-DOC-S2-17** | Signed URL ≠ `file_ref` | AT-DOC-01/02/04 | Crítica | ✅ |
| **AC-DOC-S2-18** | KL sem Storage / sem bytes persistidos | AT-DOC-01/04 | Crítica | ✅ |
| **AC-DOC-S2-19** | Docs PR-DOC-03 + Epic + Matrix + README | este doc | Alta | ✅ |

---

## Critérios de Aceitação — Upload Lifecycle (PR-DOC-04)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-S2-20** | Lifecycle `selected`→`registered` | AT-DOC-02 | Crítica | ✅ |
| **AC-DOC-S2-21** | Services register/complete/emit/resolve/cancel/list | AT-DOC-02 | Crítica | ✅ |
| **AC-DOC-S2-22** | `file_ref` canônico `storage://user-uploads/…` | AT-DOC-02/04 | Crítica | ✅ |
| **AC-DOC-S2-23** | `file_ref` imutável · sem Signed URL / bytes / token | AT-DOC-02/04 | Crítica | ✅ |
| **AC-DOC-S2-24** | DTOs UploadReference · Lifecycle · Registration · Completed | AT-DOC-02 | Crítica | ✅ |
| **AC-DOC-S2-25** | `putObject` estrutural · `resolveObject` NOT_WIRED | AT-DOC-01/02 | Crítica | ✅ |
| **AC-DOC-S2-26** | Metadata lifecycle · `fileReference: true` | AT-DOC-00/02 | Crítica | ✅ |
| **AC-DOC-S2-27** | Handoff KS (wired em PR-DOC-05) | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S2-28** | Docs PR-DOC-04 + Epic + Matrix + README | este doc | Alta | ✅ |

---

## Critérios de Aceitação — KS Handoff (PR-DOC-05)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-S3-01** | `handoffToKnowledge` via `@/knowledge_layer` | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-02** | Product Publication `createImport(asset_ref=file_ref)` | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-03** | Acquisition `registerSource` + `createJob` | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-04** | Correlação upload→file_ref→import→job→source | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-05** | Histórico append-only · `document_id` null até existir | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-06** | `resolveKnowledgeJob` · `resolveCorrelation` · `retryHandoff` | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-07** | DTOs KnowledgeHandoff · Correlation · Import/Job/Registration | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-08** | Metadata handoff (legado `knowledge-handoff-runtime` · flags true) | AT-DOC-03 | Crítica | ✅ |
| **AC-DOC-S3-09** | Sem bypass · sem create*Runtime · Acquire ≠ Publish | AT-DOC-03/04 | Crítica | ✅ |
| **AC-DOC-S3-10** | Docs PR-DOC-05 + Epic + Matrix + README | este doc | Alta | ✅ |

---

## Critérios de Aceitação — Architecture Tests & Final Cleanup (PR-DOC-06)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-DOC-S3-11** | Meta `document-ingestion-runtime-complete` · `PR-DOC-06` | AT-DOC-04/05 | Crítica | ✅ |
| **AC-DOC-S3-12** | AT-DOC-04 Architecture (boundary · DD · storage · file_ref · handoff · correlation) | `test:doc-architecture` | Crítica | ✅ |
| **AC-DOC-S3-13** | AT-DOC-05 Docs Sync | `test:doc-docs` | Crítica | ✅ |
| **AC-DOC-S3-14** | Registry AT-DOC-00…05 + `test:doc` / `test:all` | AT-DOC-04/05 · package.json | Crítica | ✅ |
| **AC-DOC-S3-15** | Permanentes Foundation…Flow preservados | AT-DOC-04/05 | Crítica | ✅ |
| **AC-DOC-S3-16** | Zero capability nova · zero mudança funcional | AT-DOC-04/05 · diff | Crítica | ✅ |
| **AC-DOC-S3-17** | Acceptance completa (AC-DOC-01…08 · S2 · S3) | este doc | Crítica | ✅ |
| **AC-DOC-S3-18** | Conformity Matrix completa (coluna 06 ●) | Matrix | Crítica | ✅ |
| **AC-DOC-S3-19** | Docs PR-DOC-06 · AV-DOC-02 Preparation · Epic · README | AT-DOC-05 | Alta | ✅ |
| **AC-DOC-S3-20** | Readiness AV-DOC-02 | [`AV_DOC_02_PREPARATION.md`](./AV_DOC_02_PREPARATION.md) | Alta | ✅ |

---

## Readiness AV-DOC-02

Com AC-DOC-S3-11…20 verdes e meta `document-ingestion-runtime-complete`, o épico DOC-01 está **apto para AV-DOC-02** — Final Runtime Validation (sem OCR / UI completa / features novas neste gate).

---

*Mentor Concursos — Document Ingestion · Sprint DOC Acceptance · PR-DOC-06 · 2026-08-07*
