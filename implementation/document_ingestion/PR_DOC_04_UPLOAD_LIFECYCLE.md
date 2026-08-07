# PR-DOC-04 — Upload Lifecycle & file_ref Emission

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **PR** | PR-DOC-04 |
| **Sprint** | Sprint 2 — Upload Service + Storage |
| **Tipo** | Runtime Upload (fora de `knowledge_layer/**`) |
| **Status** | Implementado |
| **Depende de** | PR-DOC-03 (`storage-provisioned`) |
| **Próximo** | PR-DOC-05 — KS Handoff Correlation ✅ |
| **Arquitetura** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 §4 · §2.3) |

---

## Objetivo

Materializar o lifecycle estrutural do Upload Service até a emissão de `file_ref`.

Esta PR **não** realiza transferência real de bytes, parsing, OCR, chunk, IA, handoff Knowledge Services nem altera runtimes congelados.

---

## Escopo

1. Lifecycle: `selected` → `uploading` → `uploaded` → `registered` (+ `cancelled` · `failed` · `duplicate`)
2. Services: `registerUpload` · `completeUpload` · `emitFileReference` · `resolveUpload` · `cancelUpload` · `listUploads`
3. Storage Adapter: `putObject` estrutural · `resolveObject` NOT_WIRED
4. Contrato canônico `file_ref` (P2-DOC-REF-FMT)
5. DTOs: `UploadState` · `UploadReference` · `UploadCompletedView` · `UploadLifecycle` · `UploadRegistration`
6. Runtime metadata `upload-lifecycle-runtime`
7. AT-DOC-02 + atualização AT-DOC-00 · AT-DOC-01 · `test:doc` · `test:all`
8. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhuma transferência real de bytes (`bytesTransfer: false`)
- Nenhum handoff KS / Import / Acquisition (PR-DOC-05)
- Nenhum parsing · OCR · chunk · IA · UI
- Nenhum redesign Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Learning Engine
- Nenhum Runtime / BC novo no Knowledge Layer
- Knowledge Layer continua recebendo apenas `file_ref` (opaco) — sem conhecer Storage
- Barrel `@/knowledge_layer` **não** exporta Upload Service / Storage Adapter / file_ref helpers

---

## Fluxo

```
selected
   ↓
uploading
   ↓
uploaded
   ↓
registered
   ↓
emit file_ref
   ↓
Knowledge Services          ← PR-DOC-05
   ↓
Product Publication
   ↓
Acquisition
```

---

## file_ref canônico (oficial)

| Campo | Valor |
|-------|-------|
| **Forma** | `storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}` |
| **Scheme** | `storage` |
| **Bucket** | `user-uploads` |
| **Imutável** | Sim — após emissão não muda |
| **Signed URL** | Nunca |
| **Bytes** | Nunca |
| **Token** | Nunca |
| **KL** | String opaca (`ValidationNeed.file_ref` · `AssetReference.ref`) |

Helpers: `emitCanonicalFileRef` · `isCanonicalFileRef` · `parseCanonicalFileRef` · `assertOpaqueFileRef`  
(em `application/upload/ports/file-ref.ts` — **fora** do KL).

`object_ref` (Storage) e Signed URL **nunca** são `file_ref`.

### Dedup (A)

Mesmo `owner_id` + `checksum` SHA-256 → reutiliza `file_ref` existente · estado `duplicate`.

---

## Upload Service

| Método | Transição / papel |
|--------|-------------------|
| `registerUpload(request)` | → `selected` · `UploadRegistration` |
| `completeUpload(need)` | `selected`→`uploading`→`uploaded` · `putObject` estrutural |
| `emitFileReference(id)` | `uploaded`→`registered`\|`duplicate` · emite `file_ref` |
| `resolveUpload(id)` | Projeção `UploadLifecycle` |
| `cancelUpload(id)` | Pré-handoff → `cancelled` (bloqueado se já registered) |
| `listUploads(scope?)` | Lista sessões estruturais |

Aliases compat: `select` · `upload` · `register` · `getJob`.

---

## Storage Adapter

| Método | Status |
|--------|--------|
| `putObject` | Estrutural — `stored: false` · sem bytes |
| `resolveObject` | NOT_WIRED |
| Provisioning (bucket/path/signed view) | Preservado (PR-DOC-03) |

Storage **nunca** importa `@/knowledge_layer`.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `UploadState` | Estados canônicos do lifecycle |
| `UploadRegistration` | Resultado de `registerUpload` |
| `UploadCompletedView` | Resultado de `completeUpload` |
| `UploadReference` | `file_ref` emitido (imutável) |
| `UploadLifecycle` | Projeção completa da sessão |

---

## Runtime Metadata

```ts
UPLOAD_SERVICE_META = {
  status: 'upload-lifecycle-runtime',
  phase: 'PR-DOC-04',
  storage: true,
  upload: true,
  fileReference: true,
  knowledgeServices: true,
  bytesTransfer: false,
  wired: false, // handoff KS = PR-DOC-05
  // foundation / search / intelligence / CI / acquisition / PUB / productFlow preserved
}
```

---

## Dependency Direction

```
Frontend
        ↓
Upload Service          ← lifecycle + emit file_ref
        ↓
SupabaseStorageAdapter  ← putObject estrutural (sem bytes)
        ↓
file_ref (canônico · imutável)
        ↓
Knowledge Services      ← @/knowledge_layer (só file_ref · PR-DOC-05)
        ↓
Product Publication → Acquisition → Foundation → …
```

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `application/upload/services/upload.service.ts` |
| file_ref | `application/upload/ports/file-ref.ts` |
| DTOs | `application/upload/ports/public-types.ts` |
| Port | `UploadServicePort` + `StorageAdapterPort.putObject` |
| Meta | `upload-lifecycle-runtime` · `PR-DOC-04` |
| Teste | `npm run test:doc-upload-lifecycle` (AT-DOC-02) |
| Suite | `test:doc` (AT-DOC-00…02) · `test:all` |
| Docs | Este arquivo · Epic · README · Acceptance · Matrix |

---

## Critérios de aceite

- [x] Lifecycle `selected`…`registered` implementado
- [x] `file_ref` canônico oficial (`storage://user-uploads/…`)
- [x] `file_ref` imutável · sem Signed URL · sem bytes · sem token
- [x] Services `registerUpload`…`listUploads`
- [x] DTOs Upload*
- [x] `putObject` estrutural · `resolveObject` NOT_WIRED
- [x] Metadata `upload-lifecycle-runtime`
- [x] Upload Service fora do Knowledge Layer
- [x] Knowledge Layer continua conhecendo apenas `file_ref`
- [x] Storage nunca conhece Knowledge
- [x] Nenhum parsing / OCR / IA / bytes
- [x] AT-DOC-02 + AT-DOC-00/01 atualizados
- [x] Runtimes congelados intocados

---

## Testes

```
npm run test:doc-upload-lifecycle
→ AT-DOC-02

npm run test:doc
→ AT-DOC-00 · AT-DOC-01 · AT-DOC-02

npm run test:all
→ test:kl + test:doc
```

Valida: lifecycle · emissão de `file_ref` · imutabilidade · ausência de Signed URL · ausência de bytes.

---

## Conformidade AV-DOC-01

| Observação / Gate | Tratamento |
|-------------------|------------|
| Boundary Upload vs Knowledge | ✅ AT-DOC-00 |
| Lifecycle DOC-01 §4 | ✅ AT-DOC-02 |
| Handoff `file_ref` (emissão) | ✅ contrato canônico · AT-DOC-02 |
| P2-DOC-REF-FMT | ✅ `storage://user-uploads/{owner}/{yyyy}/{mm}/{upload_id}` |
| Signed URL ≠ `file_ref` | ✅ AT-DOC-01/02 |
| Sem bytes | ✅ `bytesTransfer: false` |
| Sem Runtime / BC novo | ✅ módulo de aplicação |
| Runtimes permanentes intocados | ✅ AT-DOC-00 |
| P2-DOC-CORR — correlação KS | ⏳ PR-DOC-05 |
| Roadmap PR-DOC-05+ habilitado | ✅ |

---

## Readiness para PR-DOC-05

Lifecycle + `file_ref` canônico + AT-DOC-02 verdes autorizam **PR-DOC-05 — KS Handoff Correlation** — correlacionar `file_ref` + checksum + size com `productPublication.import` e Acquisition via `@/knowledge_layer` público; sem alterar runtimes congelados; sem OCR / bytes nesta fatia de handoff.

---

*Mentor Concursos — Document Ingestion · PR-DOC-04 · 2026-08-07*
