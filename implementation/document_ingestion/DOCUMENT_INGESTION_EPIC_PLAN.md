# DOC-01 — Epic Plan (Real Document Ingestion)

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **Nome** | Real Document Ingestion — Physical Upload first |
| **Status** | Sprint 3 · PR-DOC-06 implementado (`document-ingestion-runtime-complete`) · AV-DOC-01 PASS WITH OBSERVATIONS · AV-DOC-02 preparado |
| **Acceptance** | [`SPRINT_DOC_ACCEPTANCE.md`](./SPRINT_DOC_ACCEPTANCE.md) |
| **Conformity** | [`SPRINT_DOC_CONFORMITY_MATRIX.md`](./SPRINT_DOC_CONFORMITY_MATRIX.md) |
| **PR atual** | [`PR_DOC_06_FINAL_CLEANUP.md`](./PR_DOC_06_FINAL_CLEANUP.md) |
| **Gate prep** | [`AV_DOC_02_PREPARATION.md`](./AV_DOC_02_PREPARATION.md) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) · Product Flow (`product-flow-complete`) |
| **Arquitetura** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 / PR-DOC-01) |
| **Gate de desenho** | [`AV_DOC_01_ARCHITECTURE_GATE.md`](./AV_DOC_01_ARCHITECTURE_GATE.md) |
| **Porta pública Knowledge** | Exclusivamente `@/knowledge_layer` |
| **Não altera** | Foundation Runtime · Search Runtime · Intelligence Runtime · Consumer Integration · Acquisition Runtime · Product Publication Runtime · Product Flow · Learning Engine |
| **Não cria** | Runtime novo · Bounded Context novo · segunda porta pública |

---

## 1. Objetivo

Permitir que o usuário envie **arquivos reais** e que o Mentor Concursos os transforme em Knowledge disponível — sem violar o freeze do Knowledge Layer.

A primeira fatia (PR-DOC-01…06) entrega a arquitetura e a implementação do **upload físico** até o handoff `file_ref`. Todo o restante da cadeia já existe via APIs públicas.

### Princípios

```
Todo upload físico termina em file_ref.
Knowledge Layer não conhece Storage.
Storage não conhece Knowledge.
Acquire ≠ Publish.
Nenhum bypass.
Nenhum runtime novo.
Nenhum Bounded Context novo.
Implementação só sobre APIs públicas existentes.
```

### Cadeia obrigatória

```
Frontend → Upload Service → Storage → file_ref
  → Knowledge Services → Acquisition → Foundation
  → Search → Intelligence → Learning Engine → Consumers
```

### Em escopo (épico DOC-01)

- Arquitetura de Physical Upload (Sprint 1 / PR-DOC-01)
- Upload Service Boundary
- Provisionamento Supabase Storage (buckets, policies, path)
- Upload Lifecycle + emissão de `file_ref`
- Correlação handoff com Import / Acquisition (APIs públicas)
- Políticas: tamanho, tipos, retry, cancel, falhas, duplicidade, checksum
- Architecture Tests do plano Upload (fora do KL) + cleanup documental

### Fora de escopo (épico DOC-01)

- Redesign de qualquer runtime congelado
- OCR / embeddings / vetores / LLM
- Parsing / chunking como feature nova (já ownership Acquisition/Foundation)
- Search / Intelligence / LE como alvo de mudança
- UI completa de biblioteca / pipeline visual final
- Conectores Drive/OneDrive/Dropbox reais
- Novo runtime ou Bounded Context

---

## 2. Premissas herdadas

1. Knowledge Layer Architecture Freeze permanece válido.
2. Foundation / Search / Intelligence / CI / Acquisition / Product Publication / Product Flow / LE estão **completos** e intocados.
3. Product Publication Import já orquestra intenção até `waiting_acquisition` (PR-PUB-04).
4. Acquisition já valida `file_ref` / `checksum` / `size_bytes` estruturalmente (PR-KA-03+).
5. USER-01 já mapeia Upload Requested → Study Session Updated como composição.
6. `SUPPORTED_FORMATS` / Channel Matrix são o catálogo de formatos.
7. Meta flags KL `upload: false` / `storage: false` refletem ausência de I/O **dentro** do KL — e devem continuar assim; I/O vive no Upload Service.
8. Architecture tests atuais que proíbem `supabase.storage` em packages KL permanecem válidos.
9. Ownership KL-02A.3 / KA-01 / PUB-01 / USER-01 não é redistribuído.
10. Dependency Direction de intake e consumo permanece canônica.

---

## 3. Dependency Direction (obrigatória)

### Intake

```
Frontend
        ↓
Upload Service
        ↓
Storage
        ↓
file_ref
        ↓
Knowledge Services
        ↓
Acquisition
        ↓
Foundation
        ↓
Search
        ↓
Intelligence
        ↓
Learning Engine
        ↓
Consumers
```

### Consumo (CI-01 — inalterado)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

---

## 4. Sprints

| Sprint | Nome | Entrega principal | Gate |
|-------:|------|-------------------|------|
| 1 | Physical Upload Architecture | DOC-01 + AV-DOC-01 | AV-DOC-01 |
| 2 | Upload Service + Storage | Boundary + buckets + lifecycle até `registered` | AV-DOC-02 (futuro) |
| 3 | KS Handoff + Hardening | Correlação Import/Acquisition + AT-DOC + cleanup | AV-DOC-03 (futuro) |

```
PR-DOC-01 Architecture
  → AV-DOC-01 Architecture Gate
  → PR-DOC-02 Upload Service Boundary
  → PR-DOC-03 Supabase Storage Provisioning
  → PR-DOC-04 Upload Lifecycle + file_ref Emission
  → PR-DOC-05 KS Handoff Correlation
  → PR-DOC-06 Architecture Tests + Cleanup
```

---

## 5. Sprint 1 — Physical Upload Architecture (atual)

| Item | Status |
|------|--------|
| Posicionamento Upload fora do KL | Definido em DOC-01 §1 |
| Fluxo completo Frontend→…→Consumers | Definido em DOC-01 §2 |
| Ownership matrix | Definido em DOC-01 §3 |
| Upload Lifecycle | Definido em DOC-01 §4 |
| Storage Architecture (Supabase) | Definido em DOC-01 §5 |
| Políticas operacionais | Definido em DOC-01 §6 |
| Upload Service boundary | Definido em DOC-01 §7 |
| Dependency Direction + proibições | Definido em DOC-01 §8 |
| Anti-padrões / invariantes / governança | DOC-01 §8–9 · §12 |
| Non-goals | DOC-01 §11 |
| Acceptance + Architecture Checklist | DOC-01 §13–14 |
| Código / buckets / UI / OCR | **Proibido** nesta sprint |

**Done quando:** AV-DOC-01 ratificado e Sprint 2 / PR-DOC-02 autorizados em desenho.

---

## 6. Roadmap PR-DOC-*

### PR-DOC-01 — Physical Upload Architecture

| Campo | Valor |
|-------|-------|
| **Tipo** | Desenho |
| **Entrega** | DOC-01 + Epic Plan + AV-DOC-01 |
| **Altera KL?** | Não |
| **Status** | ✅ Concluído |

### PR-DOC-02 — Upload Service Boundary

| Campo | Valor |
|-------|-------|
| **Tipo** | Boundary / skeleton (fora de `knowledge_layer/**`) |
| **Objetivo** | Materializar fronteira do Upload Service: contratos, estados `selected`…`registered`, proibições |
| **Em escopo** | Module boundary · ports · DTOs de upload · invariants DOC-* como guards · metadata `upload-service-boundary` |
| **Fora** | Buckets reais · UI completa · OCR · alteração KL |
| **Critérios** | Zero import de internals Acquisition/Foundation; zero `@/knowledge_layer` dentro de Storage client; handoff só via `file_ref` |
| **Status** | ✅ Implementado · `application/upload` · AT-DOC-00 · `test:doc` / `test:all` |
| **Doc** | [`PR_DOC_02_UPLOAD_SERVICE_BOUNDARY.md`](./PR_DOC_02_UPLOAD_SERVICE_BOUNDARY.md) |

### PR-DOC-03 — Supabase Storage Provisioning

| Campo | Valor |
|-------|-------|
| **Tipo** | Infra Storage |
| **Objetivo** | Provisionar bucket `user-uploads`, path convention, ACL/policies, signed URL helpers |
| **Em escopo** | Bucket · policies · path helpers · metadata object · testes de policy |
| **Fora** | Knowledge wiring · OCR · UI completa · upload de bytes |
| **Critérios** | Privado por default; signed URL ≠ `file_ref`; KL sem cliente Storage |
| **Status** | ✅ Implementado · `storage-provisioned` · AT-DOC-01 · migration `user-uploads` |
| **Doc** | [`PR_DOC_03_STORAGE_PROVISIONING.md`](./PR_DOC_03_STORAGE_PROVISIONING.md) |

### PR-DOC-04 — Upload Lifecycle + file_ref Emission

| Campo | Valor |
|-------|-------|
| **Tipo** | Runtime Upload (fora do KL) |
| **Status** | ✅ Implementado (`upload-lifecycle-runtime`) |
| **Objetivo** | Implementar lifecycle até `registered` com checksum, cancel, dedup, emissão `file_ref` |
| **Em escopo** | Estados · checksum SHA-256 · dedup (A) · emissão `file_ref` canônico · putObject estrutural |
| **Fora** | Bytes reais · Acquisition validate dentro Upload Service · Publish · Search · handoff KS |
| **Critérios** | Todo sucesso emite `file_ref`; falhas tipadas; cancel seguro pré-handoff |
| **file_ref** | `storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}` |
| **Teste** | AT-DOC-02 · `npm run test:doc-upload-lifecycle` |

### PR-DOC-05 — KS Handoff Correlation

| Campo | Valor |
|-------|-------|
| **Tipo** | Composition / integration (APIs públicas) |
| **Status** | ✅ Implementado (`knowledge-handoff-runtime`) |
| **Objetivo** | Correlacionar `file_ref` + checksum + size com `productPublication.import` e fluxo Acquisition existente |
| **Em escopo** | Adapter/composition layer **fora** dos runtimes; uso exclusivo `@/knowledge_layer` público; correlação append-only |
| **Fora** | Alterar Acquisition/PUB runtimes · OCR · embeddings |
| **Critérios** | Import recebe ref opaca; Acquire ≠ Publish; sem bypass |
| **APIs** | `createImport` · `registerSource` · `createJob` · `resolveJob` |
| **Teste** | AT-DOC-03 · `npm run test:doc-knowledge-handoff` |
| **Doc** | [`PR_DOC_05_KNOWLEDGE_HANDOFF.md`](./PR_DOC_05_KNOWLEDGE_HANDOFF.md) |

### PR-DOC-06 — Architecture Tests + Cleanup

| Campo | Valor |
|-------|-------|
| **Tipo** | Hardening / finalização |
| **Status** | ✅ Implementado (`document-ingestion-runtime-complete`) |
| **Objetivo** | AT-DOC-* (boundary Upload/Storage/KL), sync README, conformity matrix, acceptance |
| **Em escopo** | AT-DOC-04 Architecture · AT-DOC-05 Docs Sync · meta complete · docs finais · readiness AV-DOC-02 |
| **Fora** | Features novas · OCR · UI completa · mudança funcional |
| **Critérios** | Suites verdes; DOC-01 checklist fechado; readiness para AV-DOC-02 |
| **Teste** | AT-DOC-04 · `npm run test:doc-architecture` · AT-DOC-05 · `npm run test:doc-docs` |
| **Doc** | [`PR_DOC_06_FINAL_CLEANUP.md`](./PR_DOC_06_FINAL_CLEANUP.md) · [`AV_DOC_02_PREPARATION.md`](./AV_DOC_02_PREPARATION.md) |

---

## 7. Sprint 2 — Upload Service + Storage (alvo)

### Objetivo

Entregar Upload Service operacional até `file_ref` registrado em Storage, sem alterar Knowledge Layer.

### PRs

- PR-DOC-02 · PR-DOC-03 · PR-DOC-04

### Critérios de aceite (arquiteturais)

1. Bytes só no Storage.
2. `file_ref` opaco emitido.
3. Nenhum `supabase.storage` em `knowledge_layer/**`.
4. Políticas de tipo/tamanho/retry/cancel/checksum ativas.
5. Runtimes congelados intocados.

**Done quando:** Upload Session alcança `registered` com `file_ref` estável em ambiente de desenvolvimento.

---

## 8. Sprint 3 — KS Handoff + Hardening (alvo)

### Objetivo

Ligar `file_ref` ao pipeline de produto já existente e fechar o épico DOC-01.

### PRs

- PR-DOC-05 · PR-DOC-06

### Critérios de aceite (arquiteturais)

1. Handoff exclusivamente via `@/knowledge_layer`.
2. Import → Acquisition → … → available projetável.
3. AT-DOC verdes.
4. Non-goals OCR/LLM/UI completa respeitados.
5. Readiness para PR seguinte de I/O (fora deste epic plan detalhado).

**Done quando:** Fluxo físico selecionado→registered→queued→…→available demonstrável em composição, sem redesign de runtimes.

---

## 9. Capability Matrix (épico)

| Capability | Sprint 1 | Sprint 2 | Sprint 3 |
|------------|----------|----------|----------|
| Arquitetura upload físico | ✅ | — | — |
| Upload Service boundary | Desenho | ✅ | — |
| Supabase Storage (provisioning) | Desenho | ✅ (PR-DOC-03) | — |
| Lifecycle até `registered` | Desenho | ✅ (PR-DOC-04) | — |
| Handoff KS (`file_ref`) | Desenho | Parcial (emissão ✅) | ✅ (correlação · PR-DOC-05) |
| Projeção até `available` | Desenho | — | ✅ (correlação · handoff; pipeline KL existente) |
| AT-DOC / cleanup | — | Parcial (AT-DOC-00…02) | ✅ (AT-DOC-00…05 · PR-DOC-06) |
| OCR / embeddings / LLM / UI completa | ❌ | ❌ | ❌ |

---

## 10. Anti-padrões e invariantes (herdados)

Ver DOC-01 §8–9 (`DOC-01…10`, `AP-DOC-01…14`).

Qualquer PR do épico que viole AP-DOC P0 é **FAIL** de gate.

---

## 11. Non-goals (épico)

| Non-goal |
|----------|
| OCR |
| Embeddings / vetores |
| LLM / IA |
| Parsing / chunking novos |
| Search como mudança |
| UI completa |
| Alteração de runtimes congelados |
| Novo runtime / BC |

---

## 12. Gates

| Gate | Fecha | Autoriza |
|------|-------|----------|
| **AV-DOC-01** | Desenho PR-DOC-01 | PR-DOC-02 |
| **AV-DOC-02** *(preparado)* | Upload Service + Storage + Handoff + AT-DOC | Encerramento formal DOC-01 runtime |
| AV-DOC-03 *(futuro)* | Extensões I/O (se aplicável) | Próximo épico I/O |

---

## 13. Definição de pronto do épico DOC-01

1. Usuário consegue enviar arquivo real suportado.
2. Objeto persiste em Supabase Storage sob ACL.
3. `file_ref` + checksum + size chegam às APIs públicas KS.
4. Pipeline Acquisition→…→Consumers permanece o canônico.
5. Zero alteração nos runtimes congelados.
6. Knowledge sem Storage; Storage sem Knowledge.
7. AT-DOC e docs de aceite fechados.

---

## 14. Readiness para PR-DOC-02

PR-DOC-02 pode iniciar quando:

1. AV-DOC-01 = **PASS** ou **PASS WITH OBSERVATIONS** (sem P0/P1).
2. DOC-01 permanece referência canônica do desenho.
3. Nenhum contrato de runtime congelado foi alterado no desenho.
4. Escopo de PR-DOC-02 (boundary Upload Service) está claro neste Epic Plan §6.

**Estado:** condições satisfeitas · PR-DOC-02 ✅.

---

## 15. Readiness para PR-DOC-03

PR-DOC-03 pode iniciar quando:

1. PR-DOC-02 entregue com metadata `upload-service-boundary`.
2. AT-DOC-00 verde (`npm run test:doc-upload-boundary`).
3. Upload Service permanece fora de `knowledge_layer/**`.
4. Nenhum runtime congelado alterado.

**Estado:** condições satisfeitas · PR-DOC-03 ✅ (`storage-provisioned`).

---

## 16. Readiness para PR-DOC-04

PR-DOC-04 pode iniciar quando:

1. PR-DOC-03 entregue com metadata `storage-provisioned`.
2. AT-DOC-01 verde (`npm run test:doc-storage-provisioning`).
3. Bucket `user-uploads` privado + policies + adapter sem bytes.
4. Knowledge Layer permanece sem cliente Storage.
5. Nenhum runtime congelado alterado.

**Estado:** condições satisfeitas · PR-DOC-04 ✅ (`upload-lifecycle-runtime`).

---

## 17. Readiness para PR-DOC-05

PR-DOC-05 pode iniciar quando:

1. PR-DOC-04 entregue com metadata `upload-lifecycle-runtime`.
2. AT-DOC-02 verde (`npm run test:doc-upload-lifecycle`).
3. `file_ref` canônico emitido (`storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}`).
4. Handoff KS permanece NOT_WIRED no Upload Service (a wiring é o escopo de PR-DOC-05).
5. Knowledge Layer permanece sem cliente Storage / sem alteração de contratos.
6. Nenhum runtime congelado alterado.

**Estado:** condições satisfeitas · PR-DOC-05 ✅ (`knowledge-handoff-runtime`).

---

## 18. Readiness para PR-DOC-06

PR-DOC-06 pode iniciar quando:

1. PR-DOC-05 entregue com metadata `knowledge-handoff-runtime`.
2. AT-DOC-03 verde (`npm run test:doc-knowledge-handoff`).
3. Handoff via `@/knowledge_layer` exclusivo (createImport · registerSource · createJob).
4. Correlação append-only upload→file_ref→import→job→source materializada.
5. Knowledge Layer permanece sem cliente Storage / sem alteração de contratos.
6. Nenhum runtime congelado alterado.

**Estado:** condições satisfeitas · PR-DOC-06 ✅ (`document-ingestion-runtime-complete`).

---

## 19. Readiness para AV-DOC-02

AV-DOC-02 pode ser executado quando:

1. PR-DOC-06 entregue com metadata `document-ingestion-runtime-complete`.
2. AT-DOC-00…05 verdes (`npm run test:doc`).
3. Acceptance + Conformity Matrix fechados.
4. [`AV_DOC_02_PREPARATION.md`](./AV_DOC_02_PREPARATION.md) presente.
5. Knowledge Layer permanece sem cliente Storage / sem alteração de contratos.
6. Nenhum runtime congelado alterado.

**Estado:** condições satisfeitas · **apto para AV-DOC-02**.

---

*Mentor Concursos — Document Ingestion · DOC-01 Epic Plan · PR-DOC-06 · 2026-08-07*
