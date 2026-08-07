# PR-DOC-02 — Upload Service Boundary

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **PR** | PR-DOC-02 |
| **Sprint** | Sprint 2 — Upload Service + Storage |
| **Tipo** | Boundary / skeleton (fora de `knowledge_layer/**`) |
| **Status** | Implementado |
| **Depende de** | AV-DOC-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-DOC-03 — Supabase Storage Provisioning |
| **Arquitetura** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 / PR-DOC-01) |

---

## Objetivo

Materializar o **Upload Service** como serviço de aplicação fora do Knowledge Layer — contratos, ports, DTOs, factory e metadata — sem upload real, sem buckets e sem bytes.

Esta PR **não** implementa Storage, UI, OCR, lifecycle completo, handoff KS funcional nem altera runtimes congelados.

---

## Escopo

1. Pacote `application/upload/**` (fora do Knowledge Layer)
2. Runtime metadata `upload-service-boundary` (`UPLOAD_SERVICE_META`)
3. Ports públicos (contratos tipados)
4. Services estruturais (`NOT_WIRED` para I/O)
5. Factory `createUploadService({ storageAdapter, knowledgeServices })`
6. DTOs estruturais
7. AT-DOC-00 + scripts `test:doc-upload-boundary` · `test:doc` · `test:all`
8. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhum upload real / transferência de bytes
- Nenhum bucket / Supabase Storage
- Nenhuma UI
- Nenhuma migration / DDL
- Nenhum redesign Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / Learning Engine
- Nenhum Runtime novo no Knowledge Layer
- Nenhum Bounded Context novo
- Barrel `@/knowledge_layer` **não** exporta Upload Service

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Módulo | `application/upload/` |
| Runtime meta | `runtime-meta.ts` · `UPLOAD_SERVICE` |
| Ports | UploadService · StorageAdapter · KnowledgeUpload · UploadCorrelation |
| Services | Upload · Validation · Correlation (estruturais) |
| Factory | `createUploadService()` |
| DTOs | `UploadRequest` · `UploadJobView` · `UploadDescriptor` · `UploadMetadata` · `UploadCorrelation` |
| Internal | StorageAdapter + KnowledgeUpload placeholders |
| Teste | `npm run test:doc-upload-boundary` (AT-DOC-00) |
| Suite | `test:doc` · `test:all` (KL + DOC) |
| Docs | Este arquivo · Epic Plan · README · Acceptance · Conformity Matrix |

---

## Runtime Metadata

```ts
UPLOAD_SERVICE_META = {
  status: 'upload-service-boundary',
  phase: 'PR-DOC-02',
  storage: false,
  upload: false,
  knowledgeServices: true,
  correlation: true,
  wired: false,
  buckets: false,
  bytesTransfer: false,
  // foundation / search / intelligence / CI / acquisition / PUB / productFlow preserved
}
```

---

## Dependency Direction

```
Frontend
        ↓
Upload Service          ← este módulo (boundary)
        ↓
Storage Adapter         ← placeholder (sem bytes)
        ↓
file_ref (placeholder)
        ↓
Knowledge Services      ← @/knowledge_layer (porta pública)
        ↓
Acquisition → Foundation → Search → Intelligence → LE → Consumers
```

Upload Service **não** importa: `knowledge_layer/acquisition/**`, `product_publication/**`, `core/`, `processing/`, `search/`, `intelligence/`, `consumer_integration`, `learning_engine`, mentor, `create*Runtime` internos.

Storage Adapter **nunca** importa `@/knowledge_layer`.

Nunca:

- Frontend → Storage sem Upload Service
- Upload Service → Acquisition / Foundation internals
- Knowledge Layer → `supabase.storage`
- Signed URL como `file_ref`

---

## Critérios de aceite

- [x] Upload Service fora do Knowledge Layer
- [x] Runtime metadata `upload-service-boundary`
- [x] Services estruturais (`NOT_WIRED` para I/O)
- [x] Ports públicos
- [x] Factory recebe StorageAdapter + KnowledgeServices
- [x] Nenhum upload executado
- [x] Nenhum bucket criado
- [x] Storage desacoplado (placeholder)
- [x] Knowledge Layer continua conhecendo apenas `file_ref` (opaco)
- [x] Runtimes congelados preservados
- [x] Suíte `test:doc` / `test:all` inclui AT-DOC-00

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-DOC-00 | Upload Service Boundary | `test:doc-upload-boundary` |

Valida: boundary · dependency direction · ausência de Storage real · ausência de upload · somente portas públicas · metadata.

---

## Conformidade AV-DOC-01

| Observação / regra | Status |
|--------------------|--------|
| Upload físico fora do Knowledge Layer | ✅ |
| Handoff exclusivo via `file_ref` (desenho preservado) | ✅ |
| Dependency Direction Frontend→…→Consumers | ✅ |
| Storage desacoplado (sem cliente no KL) | ✅ |
| Sem buckets / upload real nesta PR | ✅ |
| Sem Runtime / BC novo no KL | ✅ |
| Runtimes permanentes + Acquisition + PUB + Product Flow intocados | ✅ |
| Porta pública Knowledge permanece `@/knowledge_layer` | ✅ |
| DOC-DOC-01 — README aponta épico DOC | ✅ (sync parcial nesta PR) |
| Roadmap PR-DOC-03+ habilitado | ✅ |

---

## Readiness para PR-DOC-03

Boundary + AT-DOC-00 verdes autorizam **PR-DOC-03 — Supabase Storage Provisioning** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / PUB / Product Flow / LE; sem upload de bytes nesta etapa (buckets/policies apenas).

---

*Mentor Concursos — Document Ingestion · PR-DOC-02 · Sprint 2*
