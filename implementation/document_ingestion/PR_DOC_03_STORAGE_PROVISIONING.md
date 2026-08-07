# PR-DOC-03 — Supabase Storage Provisioning

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **PR** | PR-DOC-03 |
| **Sprint** | Sprint 2 — Upload Service + Storage |
| **Tipo** | Infra Storage (fora de `knowledge_layer/**`) |
| **Status** | Implementado |
| **Depende de** | PR-DOC-02 (`upload-service-boundary`) |
| **Próximo** | PR-DOC-04 — Upload Lifecycle + file_ref Emission |
| **Arquitetura** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 §5) |

---

## Objetivo

Provisionar a infraestrutura de armazenamento físico dos documentos utilizando **Supabase Storage**, mantendo a separação arquitetural entre Upload Service e Knowledge Layer.

Esta PR **não** realiza upload de bytes, download, emissão de `file_ref`, UI, OCR nem altera runtimes congelados.

---

## Escopo

1. Bucket privado `user-uploads` (migration)
2. Policies: Owner Read · Owner Write · Owner Delete · Admin Access · Signed URLs (doc)
3. `SupabaseStorageAdapter` — `createReference` · `buildStoragePath` · `resolveBucket` · `resolveSignedUrl` · `validateObjectMetadata`
4. DTOs: `StorageReference` · `StorageLocation` · `StorageBucket` · `StorageMetadata` · `SignedUrlView`
5. Factory `createUploadService` recebe `SupabaseStorageAdapter`
6. Runtime metadata `storage-provisioned`
7. AT-DOC-01 + atualização AT-DOC-00 · `test:doc` · `test:all`
8. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhum upload / download / transferência de bytes
- Nenhuma emissão de `file_ref` (PR-DOC-04)
- Nenhuma UI
- Nenhum redesign Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Learning Engine
- Nenhum Runtime / BC novo no Knowledge Layer
- Knowledge Layer continua recebendo apenas `file_ref` (opaco) — sem conhecer Storage
- Barrel `@/knowledge_layer` **não** exporta Upload Service / Storage Adapter

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Migration | `supabase/migrations/20260807150000_user_uploads_storage.sql` |
| Adapter | `application/upload/internal/supabase-storage.adapter.ts` |
| DTOs | `application/upload/ports/storage-types.ts` |
| Port | `StorageAdapterPort` (provisioning + `putObject` NOT_WIRED) |
| Factory | `createUploadService({ storageAdapter, knowledgeServices })` |
| Meta | `storage-provisioned` · `PR-DOC-03` · `storage: true` · `upload: false` |
| Teste | `npm run test:doc-storage-provisioning` (AT-DOC-01) |
| Suite | `test:doc` (AT-DOC-00…01) · `test:all` |
| Docs | Este arquivo · Epic · README · Acceptance · Matrix |

---

## Storage

### Bucket

| Campo | Valor |
|-------|-------|
| Nome | `user-uploads` |
| Visibilidade | Privado (`public = false`) |
| Teto | 500 MiB (vídeo DOC-01 §6.2 · P2-DOC-SIZE-VIDEO) |

### Path convention

```
user-uploads/
{owner_id}/
{yyyy}/
{mm}/
{upload_id}/
{sha256}.{ext}
```

Objeto no bucket: `{owner_id}/{yyyy}/{mm}/{upload_id}/{sha256}.{ext}`

### Policies

| Policy | Regra |
|--------|-------|
| Owner Read | `authenticated` · SELECT · folder[1] = `auth.uid()` |
| Owner Write | `authenticated` · INSERT (+ UPDATE) · folder[1] = `auth.uid()` |
| Owner Delete | `authenticated` · DELETE · folder[1] = `auth.uid()` |
| Admin Access | `public.is_admin()` · ALL |
| Signed URLs | TTL curto via Storage API; **nunca** é `file_ref` |
| Service role | Bypass RLS (Upload Service server-side) |

### Metadata

`owner_id` · `upload_id` · `checksum` · `mime` · `extension` · `size` · `created_at`

---

## Runtime Metadata

```ts
UPLOAD_SERVICE_META = {
  status: 'storage-provisioned',
  phase: 'PR-DOC-03',
  storage: true,
  upload: false,
  knowledgeServices: true,
  buckets: true,
  bytesTransfer: false,
  migrations: true,
  // foundation / search / intelligence / CI / acquisition / PUB / productFlow preserved
}
```

---

## Dependency Direction

```
Frontend
        ↓
Upload Service
        ↓
SupabaseStorageAdapter   ← provisioning (sem bytes)
        ↓
file_ref (PR-DOC-04)
        ↓
Knowledge Services       ← @/knowledge_layer (só file_ref)
        ↓
Acquisition → Foundation → Search → Intelligence → LE → Consumers
```

Storage **nunca** importa `@/knowledge_layer`.  
Knowledge Layer **nunca** importa Storage / `supabase.storage`.  
Signed URL ≠ `file_ref`.

---

## Critérios de aceite

- [x] Storage desacoplado do Knowledge Layer
- [x] Bucket `user-uploads` privado
- [x] Policies Owner Read/Write/Delete + Admin Access
- [x] Path convention DOC-01 §5.3
- [x] `SupabaseStorageAdapter` sem upload/download
- [x] DTOs Storage*
- [x] Factory recebe SupabaseStorageAdapter
- [x] Metadata `storage-provisioned`
- [x] Nenhum byte persistido
- [x] Knowledge Layer continua conhecendo apenas `file_ref`
- [x] Runtimes congelados preservados
- [x] AT-DOC-01 + AT-DOC-00 · `test:doc` / `test:all`

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-DOC-00 | Upload Service Boundary (atualizado) | `test:doc-upload-boundary` |
| AT-DOC-01 | Storage Provisioning | `test:doc-storage-provisioning` |

Valida: bucket · path · metadata · adapter · ausência de upload · ausência de bytes · policies · signed URL ≠ file_ref.

---

## Conformidade AV-DOC-01

| Observação / regra | Status |
|--------------------|--------|
| Upload físico fora do Knowledge Layer | ✅ |
| Storage Architecture DOC-01 §5 | ✅ bucket + path + ACL |
| Storage desacoplado (sem cliente no KL) | ✅ |
| Signed URL ≠ `file_ref` | ✅ `SignedUrlView.is_file_ref = false` |
| Sem upload de bytes nesta PR | ✅ `upload: false` · NOT_WIRED |
| Sem Runtime / BC novo no KL | ✅ |
| Runtimes permanentes + Acquisition + PUB + Product Flow intocados | ✅ |
| Porta pública Knowledge permanece `@/knowledge_layer` | ✅ |
| P2-DOC-SIZE-VIDEO — limites | ✅ `STORAGE_SIZE_LIMITS` + teto bucket |
| P2-DOC-REF-FMT — forma de `file_ref` | ✅ PR-DOC-04 (`storage://user-uploads/…`) |
| Roadmap PR-DOC-04+ habilitado | ✅ PR-DOC-04 entregue |

---

## Readiness para PR-DOC-04

Storage provisionado + AT-DOC-01 verdes autorizaram **PR-DOC-04 — Upload Lifecycle + file_ref Emission** — concluído (`upload-lifecycle-runtime`). Próximo: PR-DOC-05.

---

*Mentor Concursos — Document Ingestion · PR-DOC-03 · Sprint 2*
