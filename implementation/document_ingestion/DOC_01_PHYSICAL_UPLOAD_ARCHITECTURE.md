# DOC-01 — Physical Upload Architecture

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **PR** | PR-DOC-01 |
| **Sprint** | Sprint 1 — Physical Upload Architecture |
| **Tipo** | Arquitetura de desenho (sem implementação de runtime KL) |
| **Status** | Proposto · aguarda AV-DOC-01 |
| **Epic Plan** | [`DOCUMENT_INGESTION_EPIC_PLAN.md`](./DOCUMENT_INGESTION_EPIC_PLAN.md) |
| **Gate** | [`AV_DOC_01_ARCHITECTURE_GATE.md`](./AV_DOC_01_ARCHITECTURE_GATE.md) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) · Product Flow (`product-flow-complete`) |
| **Porta pública Knowledge** | Exclusivamente `@/knowledge_layer` |
| **Não altera** | Foundation Runtime · Search Runtime · Intelligence Runtime · Consumer Integration · Acquisition Runtime · Product Publication Runtime · Product Flow · Learning Engine |
| **Não cria** | Runtime novo · Bounded Context novo · segunda porta pública |
| **Data** | 2026-08-07 |

**Não implementa** código de upload, **não cria** buckets, **não cria** migrations, **não cria** OCR, **não cria** embeddings, **não cria** parsing, **não cria** UI completa, **não redesenha** nenhum runtime congelado.

Toda implementação futura deste épico ocorre **fora** de `knowledge_layer/**` (Upload Service + Storage) e só entra no Knowledge Layer via **APIs públicas existentes**, terminando o handoff físico em um `file_ref` opaco.

---

## 0. Mandato

Projetar a arquitetura da primeira funcionalidade real do Mentor Concursos: **upload físico de documentos**.

### Resultado esperado

1. Usuário pode enviar arquivos reais (PDF, DOCX, PPTX, TXT, MD, HTML, imagem, áudio, vídeo).
2. Bytes vivem em Storage; Knowledge Layer recebe apenas `file_ref`.
3. Cadeia canônica pós-handoff permanece intacta: Knowledge Services → Acquisition → Foundation → Search → Intelligence → Learning Engine → Consumers.
4. Acquire ≠ Publish preservado.
5. Storage não conhece Knowledge; Knowledge não conhece Storage.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Implementação de Upload Service | PR-DOC-02+ |
| Redesign de Product Publication Import | Import já orquestra intenção; DOC-01 só define I/O físico a montante |
| Adapter OCR / parser | Non-goal |
| Novo runtime no Knowledge Layer | Congelado |
| UI completa de biblioteca | Non-goal desta PR |

---

## 1. Posicionamento

### 1.1 Upload físico ≠ Knowledge Layer

```
Upload físico  →  Ownership: Frontend + Upload Service + Storage
file_ref       →  Handoff opaco para Knowledge Services
Knowledge      →  Continua sem I/O de bytes / paths / buckets
```

O Knowledge Layer **já** aceita:

- `ValidationNeed.file_ref: string | null` (opaco; sem I/O)
- `AssetReference = { ref: string }` (opaco; nunca superfície de consumer)
- Import orchestration via `kl.productPublication.import` até `waiting_acquisition`
- Channel Matrix com `SUPPORTED_FORMATS` (declarativo; `upload: false` / `storage: false` hoje)

DOC-01 **não** muda esses contratos. DOC-01 define o plano **a montante** que produz o `file_ref`.

### 1.2 Runtimes herdados (permanentes / fechados)

| Runtime / composição | Status | DOC-01 |
|----------------------|--------|--------|
| Foundation | `foundation-runtime-complete` | Intocado |
| Search | `search-runtime-complete` | Intocado |
| Intelligence | `intelligence-runtime-complete` | Intocado |
| Consumer Integration | `consumer-integration-complete` | Intocado |
| Acquisition | `acquisition-runtime-complete` | Intocado |
| Product Publication | `product-publication-runtime-complete` | Intocado |
| Product Flow | `product-flow-complete` (composição, não runtime) | Intocado |
| Learning Engine | Permanente | Intocado |

### 1.3 Princípios

```
Todo upload físico termina em file_ref.
Knowledge Layer nunca recebe bytes.
Storage nunca importa @/knowledge_layer.
Acquire ≠ Publish.
Nenhum bypass da cadeia.
Nenhum runtime novo.
Nenhum Bounded Context novo.
```

---

## 2. Fluxo completo

### 2.1 Cadeia obrigatória

```
Frontend
        ↓
Upload Service
        ↓
Storage (Supabase Storage)
        ↓
file_ref (opaco)
        ↓
Knowledge Services (@/knowledge_layer)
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

### 2.2 Pipeline detalhado (físico → conhecimento)

```
[Plano Upload — fora do KL]
File Selected
        ↓
Uploading (Upload Service → Storage)
        ↓
Uploaded (objeto persistido + checksum)
        ↓
Registered (file_ref emitido / correlacionado)

[Plano Knowledge — APIs públicas existentes]
Import Created / Queued          ← productPublication.import
        ↓
Acquisition Job                  ← acquisition.createJob
        ↓
Validation (file_ref + checksum + size)  ← acquisition.validate
        ↓
Normalization → Extraction → Publication Preparation
        ↓
ready_for_publication
        ↓
Published (produto + KL-04.4)
        ↓
Available (indexado / consumível via LE → Consumers)
```

### 2.3 Handoff canônico `file_ref`

| Aspecto | Regra |
|---------|-------|
| Forma | `string` opaca (ex.: URI lógica `supabase://bucket/path#v=…` ou ID estável) |
| Conteúdo | Nunca path de filesystem local; nunca bytes; nunca signed URL como verdade |
| Consumidor KL | `ValidationNeed.file_ref` · `AssetReference.ref` · metadados de Import |
| Produtor | Upload Service (após Storage confirmar persistência) |
| Storage | Resolve bytes via `file_ref` **somente** no plano Upload/Storage |
| Knowledge | Trata `file_ref` como referência estrutural; **zero** cliente Storage |

### 2.4 Mapeamento etapas → owner → porta

| Etapa | Owner | Porta / superfície |
|-------|-------|--------------------|
| Seleção de arquivo | Frontend | UI (mínima; sem UI completa nesta PR) |
| Upload bytes | Upload Service | API de Upload (fora de `@/knowledge_layer`) |
| Persistência | Storage | Supabase Storage |
| Emissão `file_ref` | Upload Service | Contrato Upload → Product |
| Intenção Import | Product Publication | `@/knowledge_layer` · `productPublication.import` |
| Acquisition Job / Validate…Prep | Acquisition | `@/knowledge_layer` · `acquisition` |
| Document / Version / Chunk / Eligibility | Foundation | `@/knowledge_layer` · documents / versions / publication |
| Publish de produto | Product Publication + KL-04.4 | `productPublication.publication` |
| Index / Retrieve / Assemble | Search | `search` / `retrieval` / `context` |
| Interpret / Recommend | Intelligence | `intelligence` / `recommendation` |
| Pedagogy / Refresh | Learning Engine | `@/learning_engine` |
| Views Dashboard / Coach / Session | Consumers via LE | `@/learning_engine` · `fulfill*` |

Nenhuma etapa pode pular o owner seguinte.

---

## 3. Ownership

Ownership = contexto dono da consistência. Este documento **não redistribui** ownership canônico (KL-02A.3 / KA-01 / PUB-01 / USER-01).

| Concern | Owner oficial | Não-owner (proibido absorver) |
|---------|---------------|-------------------------------|
| Seleção / progress UI de upload | **Frontend** | Knowledge Layer, Storage direto sem Upload Service |
| Bytes, retry, cancel, checksum client | **Upload Service** | Acquisition, Foundation, Search, INT, LE, Consumers |
| Buckets, objetos, ACL, signed URLs, versionamento de blob | **Storage** | Knowledge Layer, Learning Engine, Consumers |
| `file_ref` como handoff | **Upload Service** (emite) · **Product/Acquisition** (consome opaco) | Storage não interpreta Knowledge |
| Intenção Upload/Import/Library | **Product Publication** | Upload Service não chama Acquisition internals |
| Validate / Normalize / Extract / Prep | **Acquisition** | Upload Service, Frontend, Storage |
| Document / Version / Chunk / Freeze | **Foundation** | Upload, Storage, Product (pós-prep sem redesign) |
| Publish disponibilidade | **Foundation KL-04.4** + ato Product | Upload / Storage |
| Index / Locate / Assemble | **Search** | Upload / Storage / Acquisition |
| Interpret / Recommend | **Intelligence** | Upload / Storage |
| Missão / progresso / refresh | **Learning Engine** | Upload / Asset / bytes |
| Views de estudo | **Consumers** (via LE) | Frontend → KS pedagógico direto |

### 3.1 Separação Storage ↔ Knowledge

```
Storage ──não conhece──► Knowledge Layer
Knowledge Layer ──não conhece──► Storage
Upload Service ──emite──► file_ref ──► Knowledge Services (API pública)
```

- Nenhum import de `@/knowledge_layer` dentro de clientes Storage.
- Nenhum `supabase.storage` dentro de `knowledge_layer/**` (já proibido por architecture tests).
- Product Publication continua orquestrando Import **sem** executar I/O físico.

---

## 4. Upload Lifecycle

### 4.1 Estados do plano Upload (produto físico)

```
selected
   ↓
uploading
   ↓
uploaded
   ↓
registered          ← file_ref estável emitido
   ↓
queued              ← intenção Import enfileirada (KS)
   ↓
processing          ← Acquisition Job em curso (projeção)
   ↓
ready_for_publication
   ↓
published
   ↓
available
```

Estados de falha / controle (laterais):

| Estado | Significado |
|--------|-------------|
| `upload_failed` | Falha de I/O / validação pré-Storage |
| `cancelled` | Cancelamento pelo usuário antes de `registered` (ou aborto de intenção) |
| `rejected` | Tipo/tamanho/ACL rejeitados pelo Upload Service |
| `duplicate_detected` | Checksum já registrado (política de dedup — ver §6.5) |
| `processing_failed` | Projeção de falha Acquisition/Import (sem mudar máquinas internas) |

### 4.2 Correlação com estados existentes (projeção — sem mutar runtimes)

| Upload Lifecycle | Product Import (PUB) | Acquisition | Publication / Downstream |
|------------------|----------------------|-------------|--------------------------|
| `selected`…`uploaded` | — (pré-Import) | — | — |
| `registered` | `created` / `registerImport` | Source registrado | — |
| `queued` | `queued` → `waiting_acquisition` | Job criado | — |
| `processing` | waiting / pipeline visual | validate→…→prepare | — |
| `ready_for_publication` | projeção prepared | `preparePublication` ok | elegibilidade |
| `published` | publish de produto | — | KL-04.4 |
| `available` | published + disponível | — | Search index + LE refresh |

**Regra:** Upload Lifecycle é **projeção de experiência**. Não substitui `ImportState`, `AcquisitionJobState`, `ProductPublicationState` nem Foundation.

### 4.3 Transições e regras

| De | Para | Condição |
|----|------|----------|
| `selected` | `uploading` | Arquivo válido (tipo/tamanho) + sessão autenticada |
| `uploading` | `uploaded` | Storage confirma objeto + checksum server-side |
| `uploaded` | `registered` | Upload Service emite `file_ref` correlacionado ao Import |
| `registered` | `queued` | `productPublication.import` queue/dispatch via KS |
| `queued` | `processing` | Acquisition Job aceito |
| `processing` | `ready_for_publication` | Publication Preparation ok |
| `ready_for_publication` | `published` | Publish (produto + KL-04.4) |
| `published` | `available` | Index readiness + superfície de consumo |
| `*` | `cancelled` | Cancel antes de handoff KL ou cancel Import permitido |
| `uploading`/`uploaded` | `upload_failed` | Erro I/O / checksum mismatch |
| `processing` | `processing_failed` | Falha Acquisition (projeção) |

---

## 5. Storage Architecture

### 5.1 Tecnologia

**Supabase Storage** — alinhado ao stack Auth/DB já presente (`lib/supabase/*`).

Storage permanece **infraestrutura de blob**. Não é Bounded Context de Knowledge. Não possui entidades Document/Version/Chunk.

### 5.2 Buckets

| Bucket | Propósito | Visibilidade |
|--------|-----------|--------------|
| `user-uploads` | Uploads pessoais / importados pelo usuário | Privado (RLS / policies) |
| `org-uploads` *(futuro)* | Material institucional / batch | Privado |
| `connector-ingest` *(futuro)* | Objetos vindos de conectores | Privado |

Sprint de implementação inicial (PR-DOC-02+): **somente `user-uploads`**. Demais buckets são reserva de naming — sem provisionamento obrigatório nesta PR de arquitetura.

### 5.3 Path Convention

```
{bucket}/{owner_id}/{yyyy}/{mm}/{upload_id}/{content_hash}.{ext}
```

| Segmento | Regra |
|----------|-------|
| `owner_id` | Subject autenticado (user id) — base de ACL |
| `yyyy/mm` | Particionamento temporal operacional |
| `upload_id` | UUID do Upload Session (plano Upload) |
| `content_hash` | SHA-256 do conteúdo (hex curto ou completo) |
| `ext` | Extensão canônica minúscula |

**Proibido** como verdade de domínio Knowledge: path completo, URL pública, signed URL.

### 5.4 Versionamento de blob

| Política | Decisão |
|----------|---------|
| Modelo | Imutabilidade por hash — novo conteúdo ⇒ novo objeto (novo `content_hash` / path) |
| Overwrite | Proibido no mesmo path após `uploaded` |
| Soft delete | Marcação lógica no registro Upload; objeto retido até GC policy |
| Correlação Knowledge | Nova Version canônica (append-only Foundation) referencia novo `file_ref` — sem mutar Version `ready` |

### 5.5 Hash / Checksum

| Camada | Algoritmo | Uso |
|--------|-----------|-----|
| Client (opcional) | SHA-256 | Progress / early duplicate hint |
| Upload Service | SHA-256 obrigatório | Verdade do handoff |
| Storage metadata | checksum no object metadata | Auditoria |
| Knowledge | `ValidationNeed.checksum` (string opaca) | Check estrutural `checksum_available` — **sem** fetch de bytes |

Mismatch client↔server ⇒ `upload_failed`; objeto não vira `registered`.

### 5.6 Metadata (plano Upload — não domínio KL)

Registro mínimo do Upload Service (conceitual; sem schema nesta PR):

| Campo | Descrição |
|-------|-----------|
| `upload_id` | UUID sessão |
| `file_ref` | Referência opaca emitida |
| `owner_id` | Dono |
| `bucket` / `object_path` | Resolução Storage (só Upload/Storage) |
| `content_hash` | SHA-256 |
| `size_bytes` | Tamanho |
| `mime_type` / `format_hint` | Alinhado a `SUPPORTED_FORMATS` |
| `original_filename` | Display only |
| `acl` | Owner + policies |
| `state` | Upload Lifecycle |
| `created_at` / `uploaded_at` | Timestamps |
| `import_correlation_id` | Correlação com Import (quando registrado) |

### 5.7 ACL

| Regra | Detalhe |
|-------|---------|
| Default | Privado; somente `owner_id` |
| Leitura de bytes | Via Signed URL de curta duração emitida pelo Upload Service |
| Knowledge Layer | **Sem** ACL de Storage; não lista buckets |
| LE / Consumers / Mentor | **Nunca** leem blob; só Knowledge publicado |
| Service role | Operações server-side do Upload Service apenas |

### 5.8 Signed URLs

| Uso | Política |
|-----|----------|
| Upload direto (opcional) | URL assinada de **write** com TTL curto + content-type/size constraints |
| Download / preview (futuro) | URL assinada de **read** TTL curto |
| Persistência | Signed URL **nunca** é `file_ref` |
| Expiração sugerida | Write: ≤ 15 min · Read: ≤ 5–15 min (ajustável em implementação) |

---

## 6. Políticas de Upload

### 6.1 Tipos aceitos

Alinhados a `SUPPORTED_FORMATS` (Channel Matrix — já canônico):

| Format hint | Extensões / MIME (orientação) |
|-------------|-------------------------------|
| `pdf` | `.pdf` · `application/pdf` |
| `docx` | `.docx` · OOXML word |
| `pptx` | `.pptx` · OOXML presentation |
| `xlsx` | `.xlsx` · OOXML sheet *(matriz; aceito se Channel Matrix permitir)* |
| `txt` | `.txt` · `text/plain` |
| `md` | `.md` · `text/markdown` |
| `html` | `.html` / `.htm` · `text/html` |
| `image` | `.png` `.jpg` `.jpeg` `.webp` `.gif` |
| `audio` | `.mp3` `.wav` `.m4a` `.ogg` |
| `video` | `.mp4` `.webm` `.mov` |

Tipos fora da matriz ⇒ `rejected` no Upload Service **antes** de Storage.

### 6.2 Tamanho máximo

| Classe | Limite inicial (arquitetura) | Nota |
|--------|------------------------------|------|
| Documentos (pdf/office/text/html/md) | **50 MiB** | Alinhado a política estrutural Acquisition quando `size_bytes` informado |
| Imagem | **20 MiB** | |
| Áudio | **100 MiB** | |
| Vídeo | **500 MiB** | Pode ser reduzido por env em implementação |

Limites são **enforçados no Upload Service**. Acquisition continua com validação estrutural de `size_bytes` via policy existente — sem alterar runtime.

### 6.3 Retry

| Aspecto | Política |
|---------|----------|
| Escopo | Somente plano Upload (`uploading`) |
| Estratégia | Retry idempotente por `upload_id` + `content_hash` |
| Máx. tentativas | 3 (exponencial backoff) |
| Após `registered` | Sem re-upload silencioso; nova sessão se necessário |
| KS / Acquisition | Retry de jobs permanece ownership Acquisition/Product — fora DOC-01 |

### 6.4 Cancelamento

| Momento | Efeito |
|---------|--------|
| Antes de `uploaded` | Abort transfer; sem `file_ref`; estado `cancelled` |
| Entre `uploaded` e `registered` | Objeto elegível a GC; sem handoff KL |
| Após `registered` / Import criado | Cancel via intenção Product (`Import` cancelled) — não apaga Knowledge canônico |
| Durante `processing` | Segue regras Acquisition/Import existentes (projeção `cancelled` / failed) |

### 6.5 Falhas

| Classe | Tratamento |
|--------|------------|
| Rede / timeout | Retry (§6.3) → `upload_failed` |
| Tipo/tamanho inválido | `rejected` (sem Storage) |
| Checksum mismatch | `upload_failed`; objeto não registrado |
| ACL / auth | `rejected` |
| Storage unavailable | `upload_failed` + retry |
| Falha pós-handoff | Projeção `processing_failed`; ownership Acquisition/Product |

### 6.6 Duplicidade

| Camada | Política |
|--------|----------|
| Upload Service | Detecta mesmo `owner_id` + `content_hash` em estado `registered+` |
| Opções | (A) Reutilizar `file_ref` existente · (B) Emitir novo `file_ref` apontando mesmo objeto · (C) Rejeitar com `duplicate_detected` |
| Default DOC-01 | **(A)** reutilizar `file_ref` + correlacionar novo Import se o produto pedir nova intenção |
| Knowledge | Dedup de Document permanece ownership Acquisition/Foundation (KA-01) — **não** reimplementado aqui |

### 6.7 Checksum (contrato de handoff)

Payload mínimo para registrar no Knowledge (via APIs existentes):

```
file_ref: string          # opaco, não-vazio
checksum: string          # sha256:<hex>
size_bytes: number        # bytes confirmados
format_hint: SupportedFormat
```

Acquisition `validate` já consome `file_ref` / `checksum` / `size_bytes` estruturalmente. DOC-01 **não** altera `ValidationNeed`.

---

## 7. Upload Service (boundary)

### 7.1 Responsabilidades

1. Autenticar subject e autorizar upload.
2. Validar tipo/tamanho antes do I/O.
3. Orquestrar put (direto signed ou via server).
4. Calcular/verificar checksum.
5. Emitir `file_ref` estável.
6. Expor lifecycle `selected`…`registered` (+ falhas).
7. Entregar `file_ref` + metadados mínimos ao fluxo Product (Import) **sem** chamar internals Acquisition.

### 7.2 Fora de escopo do Upload Service

- `validate` / `normalize` / `extract` / `preparePublication`
- Publish / Search / Intelligence / LE / Consumers
- OCR / parsing / chunking / embeddings
- Mutar aggregates Foundation
- Conhecer Document/Version/Chunk

### 7.3 Integração com Product Publication

```
Upload Service
  → emite { file_ref, checksum, size_bytes, format_hint, upload_id }
  → Frontend / Product composition chama
       kl.productPublication.import.createImport / registerImport / …
  → Import correlaciona asset_ref / metadados opacos
  → dispatchToAcquisition (KS.acquisition.createJob)
```

Product Publication **não** ganha cliente Storage. Continua `upload: false` / `storage: false` no runtime meta até uma PR futura **explicitamente** autorizar flags — e mesmo então, I/O permanece fora de `knowledge_layer/**`.

---

## 8. Dependency Direction

### 8.1 Cadeia obrigatória (intake)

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

### 8.2 Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### 8.3 Direções proibidas

| Direção | Motivo |
|---------|--------|
| Frontend → Storage sem Upload Service | Bypass de política/checksum/ACL |
| Frontend → Acquisition / Foundation internals | Bypass KS |
| Upload Service → `createAcquisitionRuntime` / `acquisition/**` | Bypass porta pública |
| Upload Service → Search / Intelligence / LE | Upload ≠ pedagogia |
| Storage → `@/knowledge_layer` | Storage não conhece Knowledge |
| Knowledge Layer → `supabase.storage` | Knowledge não conhece Storage |
| LE / Mentor / Consumers → Asset / bytes / signed URL como verdade | AP-KA / AP-PUB / AP-USER |
| Product → Validate/Normalize/Extract | Product não executa Acquisition |
| Qualquer → novo runtime / BC | Congelado |

### 8.4 Invariantes DOC-*

| ID | Invariante |
|----|------------|
| DOC-01 | Todo upload físico bem-sucedido termina em `file_ref` opaco |
| DOC-02 | Knowledge Layer nunca recebe bytes nem paths de Storage |
| DOC-03 | Storage nunca importa Knowledge Services |
| DOC-04 | Porta pública de conhecimento permanece exclusivamente `@/knowledge_layer` |
| DOC-05 | Acquire ≠ Publish |
| DOC-06 | Nenhum runtime congelado é alterado por DOC-01 |
| DOC-07 | Nenhum Bounded Context / Runtime novo é criado |
| DOC-08 | Upload Lifecycle é projeção; não substitui Import/Acquisition/Foundation states |
| DOC-09 | Signed URL nunca é `file_ref` |
| DOC-10 | LE/Consumers/Mentor nunca leem blob de upload |

---

## 9. Anti-padrões AP-DOC-*

| ID | Anti-padrão | Severidade |
|----|-------------|------------|
| AP-DOC-01 | Upload bytes direto para Knowledge Layer | P0 |
| AP-DOC-02 | `supabase.storage` dentro de `knowledge_layer/**` | P0 |
| AP-DOC-03 | Storage resolvendo Document/Version | P0 |
| AP-DOC-04 | Segunda porta pública de conhecimento | P0 |
| AP-DOC-05 | Novo runtime / BC para upload no KL | P0 |
| AP-DOC-06 | Alterar Foundation/Search/INT/CI/Acquisition/PUB/Flow/LE | P0 |
| AP-DOC-07 | LE/Mentor lendo PDF/Asset/bytes | P0 |
| AP-DOC-08 | Usar signed URL como `file_ref` persistente | P1 |
| AP-DOC-09 | Product executando Validate/Normalize/Extract | P0 |
| AP-DOC-10 | Publish sem Acquisition Preparation / KL-04.4 | P0 |
| AP-DOC-11 | OCR/embeddings/LLM nesta PR de arquitetura | P1 (escopo) |
| AP-DOC-12 | UI completa / biblioteca final nesta PR | P2 (escopo) |
| AP-DOC-13 | Bypass Frontend → Acquisition | P0 |
| AP-DOC-14 | Dedup que muta Version `ready` | P0 |

---

## 10. Capability Matrix

| Capability | DOC-01 (desenho) | PR-DOC-02+ (alvo) | Owner |
|------------|------------------|-------------------|-------|
| Physical upload | Arquitetura | Implementação Upload Service | Upload Service |
| Supabase buckets/paths | Arquitetura | Provisionamento | Storage |
| `file_ref` emission | Arquitetura | Runtime Upload | Upload Service |
| Import orchestration | Já existe (PUB) | Correlação `file_ref` | Product Publication |
| Acquisition validate(file_ref) | Já existe (KA) | Consumir refs reais | Acquisition (intocado) |
| OCR | Non-goal | Épico futuro | Acquisition adapters |
| Parsing / chunking | Non-goal | Foundation/Acquisition existentes | — |
| Embeddings / vectors | Non-goal | Search (futuro I/O) | — |
| LLM / IA | Non-goal | Fora DOC-01 | — |
| UI completa | Non-goal | Épico UI | Frontend |
| Search / Intelligence / LE | Intocados | Consumo pós-publish | Runtimes existentes |

---

## 11. Non-goals (PR-DOC-01)

| Non-goal | Motivo |
|----------|--------|
| OCR | Adapter futuro Acquisition |
| Embeddings / vetores | Search Runtime I/O futuro |
| LLM / IA | Fora do épico de upload físico |
| Parsing / chunking | Já ownership Acquisition/Foundation estrutural |
| Search | Runtime congelado; pós-publish |
| UI completa | Apenas contratos de lifecycle; UI mínima em PRs posteriores |
| Alteração de runtimes KL | Freeze oficial |
| Novo runtime / BC | Mandato DOC-01 |
| Event Bus | Não requerido para desenho |
| Migrations nesta PR | Gate de arquitetura apenas |

---

## 12. Governança G-DOC-*

| ID | Decisão |
|----|---------|
| G-DOC-01 | Upload físico vive fora do Knowledge Layer |
| G-DOC-02 | Handoff único: `file_ref` opaco |
| G-DOC-03 | Supabase Storage é o storage canônico de blobs deste épico |
| G-DOC-04 | Implementação só sobre APIs públicas existentes de KS |
| G-DOC-05 | Flags `upload`/`storage` no meta KL só mudam com ARB + PR dedicada — nunca implicam I/O dentro do KL |
| G-DOC-06 | DOC-01 docs em `implementation/document_ingestion/` (não movem ownership canônico) |
| G-DOC-07 | AV-DOC-01 fecha desenho; implementação começa em PR-DOC-02 |

---

## 13. Acceptance Criteria (desenho)

| # | Critério |
|---|----------|
| AC-DOC-01 | Fluxo Frontend→…→Consumers documentado sem bypass |
| AC-DOC-02 | Ownership Upload/Storage vs Knowledge explícito |
| AC-DOC-03 | Upload Lifecycle `selected`…`available` definido + mapeado a Import/Acquisition/Publish |
| AC-DOC-04 | Storage: buckets, path, versionamento, hash, metadata, ACL, signed URLs |
| AC-DOC-05 | Políticas: tamanho, tipos, retry, cancel, falhas, duplicidade, checksum |
| AC-DOC-06 | Dependency Direction obrigatória e proibições |
| AC-DOC-07 | Non-goals explícitos |
| AC-DOC-08 | Nenhum runtime congelado alterado no desenho |
| AC-DOC-09 | Todo upload termina em `file_ref` |
| AC-DOC-10 | Acquire ≠ Publish preservado |
| AC-DOC-11 | Epic Plan + Gate AV-DOC-01 presentes |
| AC-DOC-12 | Pronto para autorizar PR-DOC-02 em desenho |

---

## 14. Architecture Checklist

| # | Item | Status |
|---|------|--------|
| C1 | Upload fora do KL | ✅ |
| C2 | `file_ref` como único handoff | ✅ |
| C3 | Storage Supabase especificado | ✅ |
| C4 | Path convention + versionamento | ✅ |
| C5 | ACL + signed URLs | ✅ |
| C6 | Lifecycle completo | ✅ |
| C7 | Políticas operacionais | ✅ |
| C8 | Ownership matrix | ✅ |
| C9 | DD sem bypass | ✅ |
| C10 | AP-DOC / DOC invariantes | ✅ |
| C11 | Non-goals | ✅ |
| C12 | Zero alteração runtimes | ✅ |
| C13 | Zero novo runtime/BC | ✅ |
| C14 | Correlação com PUB/KA/USER sem redesign | ✅ |
| C15 | Roadmap PR-DOC-* no Epic Plan | ✅ |

---

## 15. Relação com documentos canônicos

| Documento | Relação |
|-----------|---------|
| KA-01 | Acquisition permanece intake; `file_ref` já previsto |
| PUB-01 / PR-PUB-04 | Import orquestra intenção; DOC-01 fornece I/O a montante |
| USER-01 | Pipeline real de usuário; DOC-01 preenche non-goal “upload físico” |
| KL-04.1 / KL-04.4 | Pipeline e Publish canônicos intocados |
| Channel Matrix | `SUPPORTED_FORMATS` reutilizados |
| GOV-01 | Evolução só via gates/ARB |

---

## 16. Roadmap (visão)

Ver Epic Plan completo. Sequência resumida:

```
PR-DOC-01 Physical Upload Architecture      ← este documento
  → AV-DOC-01 Architecture Gate
  → PR-DOC-02 Upload Service Boundary
  → PR-DOC-03 Supabase Storage Provisioning
  → PR-DOC-04 Upload Lifecycle + file_ref Emission
  → PR-DOC-05 KS Handoff Correlation (Import/Acquisition APIs)
  → PR-DOC-06 Architecture Tests + Cleanup
```

---

*Mentor Concursos — Document Ingestion · DOC-01 / PR-DOC-01 · Physical Upload Architecture · 2026-08-07*
