# Knowledge Layer — Physical Persistence Model (KL-03.3)

Documento canônico do **modelo físico de persistência** da Knowledge Layer do Mentor Concursos.

Continua:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../architecture/ARCHITECTURE_FREEZE_REVIEW.md`](../architecture/ARCHITECTURE_FREEZE_REVIEW.md) (KL-02B)
- [`./PERSISTENCE_STRATEGY.md`](./PERSISTENCE_STRATEGY.md) (KL-03.1)
- [`./LOGICAL_PERSISTENCE_MODEL.md`](./LOGICAL_PERSISTENCE_MODEL.md) (KL-03.2)

**Não altera** nenhum documento anterior.  
**Não descreve** SQL, DDL, migrations, dialetos de banco, ORMs, APIs nem escolha de fornecedor.  
Define **apenas** como o modelo lógico se materializa em estruturas físicas de armazenamento — coleções/tabelas lógicas, chaves, constraints, nomenclatura e separação canônico/derivado/operacional.

---

## 1. Objetivo

### Propósito do Modelo Físico de Persistência

O Modelo Físico de Persistência traduz as unidades lógicas e Aggregates de KL-03.2 em **estruturas físicas concretas de armazenamento**: onde cada entidade mora, como se identifica, como se referencia e quais invariantes de integridade o meio físico deve impor.

Ainda não há implementação. Ainda não há fornecedor.  
Existe a **planta física** da memória da Knowledge Layer — independente de tecnologia — pronta para orientar a implementação futura.

Responde:

- Quais estruturas físicas correspondem a cada entidade persistida?
- Quais são canônicas, quais são derivadas e quais são operacionais?
- Como chaves, FKs e constraints preservam Aggregates e cardinalidades?
- Como Version append-only e soft delete se realizam fisicamente?
- Como o esquema evolui sem reabrir o domínio?

### Relação com o Modelo Lógico (KL-03.2)

| Modelo lógico decide | Modelo físico obedece |
|----------------------|------------------------|
| Seis unidades lógicas | Schemas / namespaces físicos alinhados |
| Boundaries de Aggregate | Tabelas/coleções e escopos de escrita |
| Relacionamentos e cardinalidades | Chaves estrangeiras e constraints |
| Canônico vs derivado vs efêmero | Separação física de armazenamento |
| Ownership de unidade | Ownership de escrita nas estruturas |

**Princípio de fronteira:** o físico **materializa** o lógico. Não redesenha Aggregates, não move entidades entre unidades, não altera cardinalidades, não cria entidades de domínio.

### Relação com a Persistence Strategy (KL-03.1)

| KL-03.1 | KL-03.3 (este) |
|---------|----------------|
| Immutable Versions / append-only | Como Version e Citation são gravadas sem mutação de conteúdo |
| Soft delete padrão | Campos de estado e regras de remoção física |
| Derived Data is Disposable | Estruturas derivadas isoladas e regeneráveis |
| Canonical Data First | Núcleo físico canônico prioritário e protegido |

### Fora de escopo (próximos documentos)

Não trata: índices de performance, particionamento, cache, busca operacional, embedding pipeline, retenção fina de Asset (KL-09), catálogo fechado de Relation/Document Types (KL-06).

---

## 2. Princípios do Modelo Físico

1. **Physical follows Logical** — cada estrutura física pertence a exatamente uma unidade lógica de KL-03.2.
2. **One Aggregate Root → one primary structure** — o root tem registro próprio; composição interna mora em estruturas satélite com FK obrigatória ao root.
3. **Identity by stable identifier** — Aggregates referenciam-se por identidade estável; nunca por estrutura interna embutida.
4. **Canonical store is authoritative** — estruturas derivadas não podem corrigir nem substituir o canônico.
5. **Append-only for immutable facts** — Version `ready`, Citation e Publication Record acumulam; não reescrevem história.
6. **Soft state over hard erase** — remoção operacional é transição de estado; hard delete não é o caminho físico padrão.
7. **Schema namespaces mirror units** — organização por schemas/namespaces segue Core, Processing, Search, Intelligence, Publication, Administration.
8. **Vendor neutrality** — “tabela/coleção” significa estrutura física endereçável; a tecnologia concreta fica para a implementação.

---

## 3. Organização Física e Schemas

As seis unidades lógicas tornam-se **seis namespaces físicos** (schemas conceituais). Nomes abaixo são canônicos deste documento.

| Schema físico | Unidade lógica (KL-03.2) | Classe dominante |
|---------------|--------------------------|------------------|
| `kl_core` | Knowledge Core | **Canônico** |
| `kl_processing` | Knowledge Processing | **Operacional** |
| `kl_search` | Knowledge Search | **Derivado** |
| `kl_intelligence` | Knowledge Intelligence | Canônico organizacional + **derivado** |
| `kl_publication` | Knowledge Publication | Canônico de consumo/trilha + operacional |
| `kl_admin` | Knowledge Administration | **Operacional** / governança |

### Mapa schema → estruturas

| Schema | Estruturas físicas |
|--------|-------------------|
| `kl_core` | workspace, source, document, version, asset, chunk |
| `kl_processing` | ingestion_job |
| `kl_search` | embedding, search_index |
| `kl_intelligence` | subject, topic, concept, relation, summary, graph_view |
| `kl_publication` | citation, annotation, collection, collection_membership, publication_record |
| `kl_admin` | workspace_policy, lifecycle_audit *(registros administrativos; não entidades de domínio novas)* |

**Regra:** estruturas de `kl_search` e projeções derivadas de `kl_intelligence` (`summary`, `graph_view`) **nunca** vivem em `kl_core`.  
**Regra:** efêmeros (Search Result, Retrieval Context) **não** possuem estrutura física durável padrão.

### Separação canônico / derivado / operacional

| Classe | Schemas / estruturas | Papel físico |
|--------|----------------------|--------------|
| **Canônico** | `kl_core` (todo); `kl_intelligence` (subject, topic, concept, relation); `kl_publication` (citation, annotation, collection + memberships) | Verdade, organização e trilha citável |
| **Derivado** | `kl_search` (embedding, search_index); `kl_intelligence` (summary, graph_view) | Projeções regeneráveis; descartáveis |
| **Operacional** | `kl_processing` (ingestion_job); `kl_publication` (publication_record); `kl_admin` | Processo, auditoria, política — não verdade de conteúdo |

---

## 4. Convenções de Nomenclatura

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Schema / namespace | `kl_<unidade>` | `kl_core` |
| Estrutura (tabela/coleção) | singular, `snake_case`, nome do conceito de domínio | `document`, `version`, `chunk` |
| Identificador primário | `<estrutura>_id` | `version_id` |
| Chave estrangeira | mesmo nome do PK referenciado | `document_id` em `version` |
| Estado de publicação | `publication_state` | valores do domínio: draft, processing, ready, deprecated, deleted |
| Soft delete | `deleted_at` (nulo = ativo) + `publication_state` quando aplicável | coerentes entre si |
| Metadados de auditoria de linha | `created_at`, `updated_at` | `updated_at` **proibido** em conteúdo imutável após `ready` |
| Ponteiro de papel | `current_version_id` no `document` | 1:1 privilegiado |
| Tipagem de VO | coluna/atributo tipado ou valor enumerado estável | `document_type`, `source_type`, `relation_type` |
| Estruturas derivadas | prefixo semântico claro; nunca sufixo que sugira canônico | `search_index`, `graph_view`, `embedding` |
| Estruturas de junção | `<a>_<b>` ou papel explícito | `collection_membership` |

**Proibido na nomenclatura física:** nomes de fornecedor; sinônimos de domínio proibidos (ex.: chamar Document de “file”); confundir `index` canônico com `search_index` derivado.

---

## 5. Identificadores, Chaves e Constraints

### Identificadores

| Regra | Definição física |
|-------|------------------|
| **Forma** | Identificador opaco e estável por registro (UUID ou equivalente de plataforma). |
| **Escopo** | Globalmente único dentro da Knowledge Layer (não reutilizar ids após soft delete). |
| **Exposição** | Ids de Aggregates canônicos e de Citation são a superfície de referência entre estruturas e para Knowledge Services. |
| **Não identificador** | Hash/Checksum, Version Number, Excerpt, Position — são atributos/VOs, não substitutos de PK. |

### Chaves primárias

Toda estrutura física durável possui **uma** chave primária: `<estrutura>_id`.  
Estruturas de junção (ex.: `collection_membership`) possuem PK própria **ou** PK composta das FKs — desde que a unicidade da membership seja garantida.

### Chaves estrangeiras

| Tipo de referência | Implementação física |
|--------------------|----------------------|
| Composição de Aggregate | FK **obrigatória** ao root; exclusão lógica do root implica tratamento dos filhos (soft cascade de estado, não hard cascade padrão) |
| Referência entre Aggregates | FK por identidade; sem embutir payload do alvo |
| Referência a derivado | Derivado aponta ao canônico (Chunk/Version); canônico **nunca** aponta obrigatoriamente a derivado |
| Referência proibida | Nenhuma FK de Graph/Citation/Search/Embedding para `asset` |

### Constraints de integridade (normativas, sem DDL)

| Constraint | Onde | Significado |
|------------|------|-------------|
| PK not null / unique | Todas as estruturas | Identidade estável |
| FK obrigatória Source/Workspace em Document | `document` | Procedência e posse |
| FK Document em Version | `version` | Toda Version pertence a um Document |
| FK Version em Chunk | `chunk` | Chunk só existe na Version |
| Unicidade de `current` | `document.current_version_id` | No máximo uma current por Document |
| Unicidade ordinal | `(document_id, version_number)` em `version` | Ordenação estável das Versions |
| Unicidade posicional | `(version_id, position)` em `chunk` quando Position é canônica da Version | Estabilidade citável |
| Citation completa | `citation`: `version_id` obrigatório; `chunk_id` tipicamente presente | Invariante de Citation |
| Imutabilidade pós-ready | Bloqueio de UPDATE de conteúdo em `version`/`chunk` após `publication_state = ready` | Append-only de fato |
| Citation append-only | Sem UPDATE de payload; sem DELETE padrão | Trilha histórica |
| Scope presente | Em estruturas destinadas a consumo/projeção | Filtro obrigatório |
| Embedding → Chunk | `embedding.chunk_id` obrigatório | Nunca Embedding → Document direto |
| Membership no Workspace | `collection_membership` só a Documents do Workspace autorizado | Invariante de Collection |

---

## 6. Cardinalidades Físicas

Materialização das cardinalidades de KL-03.2 §4 — **inalteradas**.

| Relacionamento | Cardinalidade | Implementação física |
|----------------|---------------|----------------------|
| Workspace → Document | 1:N | FK `workspace_id` em `document` |
| Source → Document | 1:N | FK `source_id` em `document` |
| Document → Version | 1:N | FK `document_id` em `version` |
| Document → current Version | 0..1:1 papel | `document.current_version_id` → `version` (nullable até haver current) |
| Version → Chunk | 1:N | FK `version_id` em `chunk` |
| Version → Asset | 1:N | FK `version_id` (e/ou `document_id`) em `asset` |
| Chunk → Embedding | 1:N | FK `chunk_id` em `embedding` |
| Subject → Topic | 1:N | FK `subject_id` em `topic` |
| Document ↔ Collection | N:N | `collection_membership` |
| Entidades ↔ via Relation | N:N tipada | `relation` com endpoints por identidade + `relation_type` |
| Citation → Version | N:1 | FK `version_id` em `citation` |
| Citation → Chunk | N:0..1 | FK `chunk_id` em `citation` (fortemente recomendada) |
| Annotation → alvo | N:1 | FK polimórfica controlada (`target_type` + `target_id`) para Document \| Chunk \| Concept |
| Ingestion Job → Version | N:1 | FK `version_id` em `ingestion_job` |
| Publication Record → Document/Version | N:1 | FKs de trilha |
| Search Index ← Chunks ready | N:N lógica de projeção | entradas em `search_index` referenciando ids canônicos |
| Graph View ← Relations | 1 projeção : N facts | `graph_view` materializa; `relation` permanece fato |
| Summary → Citations | 1:N âncoras | estrutura de âncora ou FKs em satélite de summary |

---

## 7. Estruturas Físicas por Entidade

Legenda de classe: **C** = canônico · **D** = derivado · **O** = operacional · **E** = efêmero (sem store durável padrão).

---

### 7.1 Source — **C** · schema `kl_core` · estrutura `source`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `source_id` |
| **FKs** | `workspace_id` → `workspace` |
| **Atributos essenciais** | `source_type`, `confidence`, política de uso, estado (ativa/descontinuada), metadados de procedência |
| **Aggregate** | Root Source — ciclo próprio |
| **Soft delete** | Estado descontinuada / `deleted_at`; Documents existentes preservam FK histórica |
| **Notas** | Não embute Documents; bloqueio de nova ingestão é regra de escrita sobre estado, não cascata física |

---

### 7.2 Document — **C** · schema `kl_core` · estrutura `document`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `document_id` |
| **FKs** | `workspace_id` → `workspace` (**obrigatória**); `source_id` → `source` (**obrigatória**); `current_version_id` → `version` (papel 1:1) |
| **Atributos essenciais** | `title`, `document_type`, `scope`, `publication_state`, metadados de Document |
| **Aggregate** | Root Document — identidade, posse, current, estado do documento |
| **Nunca armazena** | Bytes de Asset; Chunks; Embeddings; Relations; memberships embutidas; Citations |
| **Escrita atômica lógica** | Criar Document + registrar primeira Version por identidade; cutover atualiza só `current_version_id` + estados |
| **Soft delete** | `publication_state = deleted` e/ou `deleted_at`; Versions/Chunks permanecem para Citation |

---

### 7.3 Version — **C** · schema `kl_core` · estrutura `version`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `version_id` |
| **FKs** | `document_id` → `document` (**obrigatória**) |
| **Atributos essenciais** | `version_number`, `publication_state`, `content_hash` / checksum, metadados do instantâneo, `created_at` |
| **Aggregate** | Root Version — instantâneo + Composition de Chunks |
| **Filhos físicos** | `chunk` (composição); `asset` (origem interna associada) |
| **Imutabilidade** | Após `ready`: **proibido** UPDATE de conteúdo, hash, conjunto de Chunks |
| **Append-only** | Nova Version = **novo registro**; nunca overwrite do registro `ready` anterior |
| **Soft delete / deprecate** | Transição de `publication_state` (deprecated/superseded via estado + eventos); registro permanece |

#### Implementação física da estratégia append-only de Version

1. **Criação:** INSERT de nova linha em `version` com `publication_state = draft|processing` e novo `version_id`.
2. **Preparação:** INSERTs de `chunk` (e associação de `asset`) sob o `version_id`; ajustes permitidos **somente** enquanto não `ready`.
3. **Fechamento:** transição atômica lógica para `ready` — conjunto de Chunks completo e congelado; daí em diante, conteúdo imutável.
4. **Cutover:** UPDATE **apenas** em `document.current_version_id` (e estados de Document); a Version anterior permanece intacta; tipicamente marcada superseded/deprecated conforme domínio.
5. **Republicação / re-chunking:** sempre novo INSERT de Version (+ novos Chunks); **nunca** mutar Chunks da Version `ready`.
6. **Rollback conceitual:** novo cutover de `current_version_id` para Version `ready` anterior válida — história append-only preservada.
7. **Proibições físicas:** UPDATE in-place de texto/chunks `ready`; reutilizar `version_id` com conteúdo diferente; apagar Version citada no fluxo padrão.

---

### 7.4 Chunk — **C** · schema `kl_core` · estrutura `chunk`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `chunk_id` |
| **FKs** | `version_id` → `version` (**obrigatória**) |
| **Atributos essenciais** | conteúdo textual/semântico preparado, `position` (Chunk Position), metadados de fragmento |
| **Aggregate** | Interno ao Aggregate Version |
| **Imutabilidade** | Congela com a Version `ready` |
| **Derivados satélite** | `embedding` referencia `chunk_id`; não vive em `kl_core` |
| **Soft delete** | Segue a Version; Citation preserva `chunk_id` + excerpt mínimo |

---

### 7.5 Citation — **C** (trilha) · schema `kl_publication` · estrutura `citation`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `citation_id` |
| **FKs** | `version_id` → `version` (**obrigatória**); `chunk_id` → `chunk` (típica); **nunca** `asset_id`; **nunca** ponteiro a “current” |
| **Atributos essenciais** | Excerpt / Citation Location; contexto de uso; `created_at` |
| **Aggregate** | Root Citation — append-only |
| **Constraints** | Registro criado completo; sem UPDATE de payload; soft-hide ≠ DELETE |
| **Sobrevivência** | Persiste após depreciação de Document/Version |

---

### 7.6 Ingestion Job — **O** · schema `kl_processing` · estrutura `ingestion_job`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `ingestion_job_id` |
| **FKs** | `version_id` → `version`; tipicamente `source_id`, `document_id`, referências a `asset` |
| **Atributos essenciais** | estado do job (started → succeeded \| failed), timestamps, motivo de falha, correlação de processo |
| **Classe** | Operacional — não Aggregate canônico de negócio |
| **Persistência** | Histórico durável para auditoria/reprocessamento |
| **Proibição** | Não autoriza consumo; intermediários de extração/normalização **não** viram estruturas canônicas |
| **Retenção** | Política operacional; falha não publica Version `ready` |

---

### 7.7 Embedding — **D** · schema `kl_search` · estrutura `embedding`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `embedding_id` |
| **FKs** | `chunk_id` → `chunk` (**obrigatória**); metadado de Semantic Space / modelo |
| **Atributos essenciais** | vetor/representação semântica; estado (ativo/obsoleto); `created_at` |
| **Classe** | Derivado reconstruível |
| **Append / obsolescência** | Regeneração = novo registro (ou marcação obsolete + novo); **não** muta o Embedding anterior como se fosse correção silenciosa da verdade |
| **Descarte** | Permitido sem apagar Chunk |
| **Proibição** | FK direta a Document; exposição como API de produto |

---

### 7.8 Search Index — **D** · schema `kl_search` · estrutura `search_index`

Corresponde à entidade de domínio **Knowledge Index** (visão derivada de recuperação). Nome físico `search_index` evita ambiguidade com “índice” genérico.

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `search_index_id` (e/ou chave de entrada de projeção) |
| **FKs / refs** | Referências por identidade a Chunks/Documents `ready` no Scope; eixo `workspace_id` / `scope` |
| **Atributos essenciais** | tipo de visão (lexical/filtrada/estrutural — conceitual); payload de projeção; geração/versão de rebuild |
| **Classe** | Derivado reconstruível |
| **Ciclo** | Rebuild reprojeta canônico autorizado; remove itens deprecated da superfície ativa |
| **Descarte** | Permitido por Scope/Version; regenerável |
| **Proibição** | Tratar como verdade canônica; ser escrito por consumidores externos |

---

### 7.9 Summary — **D** · schema `kl_intelligence` · estrutura `summary`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `summary_id` |
| **FKs / âncoras** | Referências a Citations (`citation_id`) e, indiretamente, Version/Chunk; Scope |
| **Atributos essenciais** | texto sintético; estado (ativo/arquivo/superseded); geração |
| **Classe** | Derivado versionável / regenerável |
| **Atualização** | Nova síntese = novo registro ou nova revisão derivada; não edita Summary grounded sem novas âncoras |
| **Proibição** | Substituir Document; viver em `kl_core` como canônico |

---

### 7.10 Graph View — **D** · schema `kl_intelligence` · estrutura `graph_view`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `graph_view_id` |
| **Base factual** | Estrutura canônica organizacional `relation` (fatos tipados) permanece a fonte; `graph_view` é projeção |
| **FKs / refs** | Escopo; geração; referências a entidades por identidade (**nunca** Asset) |
| **Classe** | Derivado reconstruível |
| **Ciclo** | Recomputável a partir de Relations ativas; invalidação/rebuild sem apagar fatos indevidamente |
| **Proibição** | Embutir Graph no Aggregate Version; apontar a Asset |

---

### 7.11 Publication Record — **O** (trilha opcional) · schema `kl_publication` · estrutura `publication_record`

| Aspecto | Definição física |
|---------|------------------|
| **PK** | `publication_record_id` |
| **FKs** | `document_id`, `version_id` (transição/cutover) |
| **Atributos essenciais** | tipo de transição; estados de/para; timestamp; ator/contexto administrativo |
| **Classe** | Operacional / arquivável — **opcional** (KL-02B / KL-09) |
| **Append-only** | Novo evento → novo registro; não regenera; não autoriza consumo |
| **Obrigatoriedade** | Decisão operacional futura; o modelo físico **reserva** a estrutura sem forçar uso |

---

### 7.12 Estruturas de suporte (mesmo modelo, sem nova entidade de domínio)

| Estrutura | Schema | Classe | Papel físico resumido |
|-----------|--------|--------|------------------------|
| `workspace` | `kl_core` | C | Fronteira de posse; PK `workspace_id` |
| `asset` | `kl_core` | C (interno) | Origem física; FK a Version/Document; **nunca** superfície de consumo nem alvo de Citation/Graph |
| `subject`, `topic`, `concept` | `kl_intelligence` | C org. | Topic Map / Concept Aggregates |
| `relation` | `kl_intelligence` | C org. | Fato tipado; endpoints por identidade |
| `collection`, `collection_membership` | `kl_publication` | C | Aggregate Collection; N:N por ids |
| `annotation` | `kl_publication` | C | Aggregate Annotation; alvo por identidade |
| Search Result / Retrieval Context | — | E | Sem estrutura durável padrão |

---

## 8. Relacionamentos Físicos (visão integrada)

```
kl_core
  workspace 1──N source
  workspace 1──N document
  source    1──N document
  document  1──N version
  document  0..1──1 version     [current_version_id]
  version   1──N chunk
  version   1──N asset

kl_processing
  ingestion_job N──1 version (+ source/document/asset)

kl_search                    [DERIVADO]
  embedding     N──1 chunk
  search_index  *──▶ chunk/document (ready, scoped)

kl_intelligence
  subject 1──N topic
  concept (root)
  relation *──▶ entities by id          [CANÔNICO org.]
  summary  *──▶ citation                [DERIVADO]
  graph_view ◀── relation               [DERIVADO]

kl_publication
  citation   N──1 version (+ chunk)
  annotation N──1 target (doc|chunk|concept)
  collection N──N document via collection_membership
  publication_record N──1 document/version   [OPERACIONAL opcional]
```

**Proibições físicas de relacionamento (herdadas):**

- Qualquer estrutura → `asset` como consumo/citação/grafo  
- `embedding` → `document` direto  
- `citation` → current abstrato  
- `collection` → cópia de conteúdo canônico  
- derivados em `kl_search` escrevendo `kl_core`

---

## 9. Metadados

### Onde vivem

| Tipo de metadado | Local físico | Mutável? |
|------------------|--------------|----------|
| Identidade e procedência (Source, Workspace, Document Type, Title, Scope) | Estruturas canônicas do root | Sim, no ciclo do Aggregate (não reescreve Version `ready`) |
| Instantâneo (hash, version_number, publication_state da Version) | `version` | Estado pode transicionar; **conteúdo/hash** não após `ready` |
| Posição e fragmento | `chunk` | Congela com `ready` |
| Tipagem organizacional | `relation_type`, Subject/Topic/Concept attrs | Conforme Aggregate |
| Trilha de Citation | Excerpt / Citation Location em `citation` | Imutável após create |
| Metadados de processo | `ingestion_job`, `publication_record` | Conforme job/registro |
| Metadados de derivado | Semantic Space, geração de index/view | Regeneráveis |
| Auditoria de linha | `created_at` / `updated_at` / `deleted_at` | `updated_at` só onde mutação é permitida |

### Princípios

1. Metadados de Document **não** embutem payload de Version.  
2. Metadados derivados **não** sobem para `kl_core` como verdade.  
3. Scope é metadado obrigatório em qualquer materialização de consumo/projeção.  
4. Não se persistem paths de storage como conceito de domínio — Asset permanece interno.

---

## 10. Soft Delete — Estratégia Física

| Alvo | Representação física | Efeito |
|------|----------------------|--------|
| Document | `publication_state = deleted` e/ou `deleted_at` | Fora de Search ativa; Versions/Chunks/Citations preservados |
| Version | `deprecated` / superseded + fora de current | Registro e Chunks permanecem; Citations válidas |
| Source | estado descontinuada / soft | Bloqueia nova ingestão; histórico intacto |
| Collection | archived + `deleted_at` opcional | Não cascateia hard delete em Documents |
| Annotation | soft remove no Aggregate | Não altera alvo |
| Citation | soft-hide no máximo | **Sem DELETE padrão**; referência mínima permanece |
| Embedding / Search Index / Graph View / Summary | descarte ou obsolete | Não apaga canônico |
| Ingestion Job / Publication Record | retenção; sem “corrigir” linha histórica | Novo fato = novo registro |

**Hard delete:** apenas política extrema (compliance). Proibido como fluxo padrão na presença de Citation. Se ocorrer, exige avaliação explícita de impacto — fora do caminho operacional deste modelo.

**Restauração:** reverter estado soft + reexpor a projeções derivadas via rebuild; **nunca** “desmutar” conteúdo de Version `ready`.

---

## 11. Consistência Física (limites de escrita)

Sem protocolo de transação de fornecedor — apenas fronteiras que a implementação deve respeitar.

### Consistência forte (canônico)

- INSERT Document com FKs de Source e Workspace  
- Fechar Chunks + marcar Version `ready` (congelamento)  
- Cutover: uma única `current_version_id` por Document  
- INSERT Citation completa e imutável  
- Transições de `publication_state` que afetam consumibilidade  

### Consistência eventual (derivado)

- Materialização de `embedding`, `search_index`, `graph_view`, `summary` após VersionPublished  
- Durante atraso, Search não inventa verdade além do canônico `ready` autorizado  

### Fronteira Document ↔ Version (estabilizada)

| Operação | Estruturas tocadas |
|----------|-------------------|
| Nova preparação | `version` + `chunk` (+ `asset`, `ingestion_job`) |
| Promoção `ready` | `version` (+ chunks já fechados) |
| Cutover | `document.current_version_id` (+ estados Document); opcionalmente `publication_record` |
| Soft delete Document | `document` estado; filhos preservados |

Graph, Collection e Annotation **permanecem fora** dessas escrituras de preparação.

---

## 12. Evolução do Esquema

Princípios para evolução física **sem** alteração estrutural da geografia canônica:

| Mudança | Como acomodar |
|---------|----------------|
| Novo Document Type / Source Type | Novo valor de VO; mesmas estruturas |
| Novo Asset Type | Atributo/tipo em `asset`; permanece interno |
| Novo derivado | Nova estrutura em `kl_search` ou `kl_intelligence` (derivado); nunca promover a `kl_core` |
| Novo consumidor | Só via Knowledge Services; zero estrutura canônica nova |
| Nova estratégia de indexação | Nova geração/tipo em `search_index`; rebuild; Core intacto |
| Novo Semantic Space | Novos `embedding`s; obsolescência dos anteriores |
| Extensão de Relation Types | Valores tipados extensíveis em `relation`; sem rigidificar catálogo prematuro (KL-06) |
| Publication Record tornar-se obrigatório | Ativar uso operacional da estrutura já reservada (KL-09) — sem nova entidade |
| Colunas/atributos novos compatíveis | Acrescentar campos nullable ou com default seguro; não reinterpretar PKs/FKs existentes |
| Mudança incompatível de conteúdo preparado | **Nova Version**, não migration que reescreve `ready` |

**Invariantes de evolução física:**

1. Cadeia Source → Document → Version → Chunk permanece o eixo de `kl_core`.  
2. Schemas/unidades não se fundem.  
3. Aggregates não absorvem Graph/Collection/Annotation no root de preparação.  
4. Renomear estrutura física exige período de compatibilidade; ids estáveis não mudam de significado.  
5. Expansão de esquema não autoriza mutação histórica de Citations ou Versions `ready`.

---

## 13. Matriz Canônico × Derivado × Operacional

| Estrutura | Classe | Schema | Reconstruível? | Append-only de conteúdo? |
|-----------|--------|--------|----------------|--------------------------|
| `source` | Canônico | `kl_core` | Não | Ciclo de estado; não embute docs |
| `document` | Canônico | `kl_core` | Não | Metadados mutáveis; current é papel |
| `version` | Canônico | `kl_core` | Não (é base) | **Sim** após `ready` |
| `chunk` | Canônico | `kl_core` | Não (re-chunk = nova Version) | **Sim** após Version `ready` |
| `asset` | Canônico interno | `kl_core` | N/A | Interno; purge sob política futura |
| `citation` | Canônico (trilha) | `kl_publication` | Não | **Sim** (create-only) |
| `embedding` | Derivado | `kl_search` | **Sim** | Novo registro / obsolete |
| `search_index` | Derivado | `kl_search` | **Sim** | Rebuild / regenerate |
| `summary` | Derivado | `kl_intelligence` | **Sim** | Nova síntese |
| `graph_view` | Derivado | `kl_intelligence` | **Sim** | Rebuild da projeção |
| `relation` | Canônico org. | `kl_intelligence` | Não (fato) | Invalidar/recriar fato tipado |
| `ingestion_job` | Operacional | `kl_processing` | Parcial | Histórico de processo |
| `publication_record` | Operacional | `kl_publication` | Não | **Sim** (novo evento = nova linha) |

---

## 14. Auditoria

### Conformidade com canônicos anteriores

| Verificação | Resultado |
|-------------|-----------|
| Domínio / Aggregates / ownership | **Preservados** — sem novas entidades, sem mover entre unidades |
| Cardinalidades KL-03.2 | **Preservadas** na §6 |
| Version `ready` / Citation imutáveis | Materializadas como regras físicas de escrita |
| Document ↔ Version dois Aggregates | `document` e `version` estruturas distintas; Chunks sob Version |
| Derivados descartáveis | Isolados em `kl_search` / projeções Intelligence |
| Soft delete padrão | §10 |
| Independência de fornecedor | Sem SQL/DDL/ORM/produto de banco |
| Fora de escopo respeitado | Sem índices de performance, particionamento, cache, search ops, embedding pipeline |

### Riscos mitigados neste documento

| Risco (KL-03.2) | Mitigação física |
|-----------------|------------------|
| Materializar Index como canônico | `search_index` só em `kl_search`, classe Derivado |
| Embutir Chunks no Document | `chunk.version_id` obrigatório; ausente de `document` |
| Persistir Retrieval Context como memória oficial | Sem estrutura durável padrão |
| Contorno de Services no acesso físico | Ownership de escrita permanece por schema/unidade |

### Pendências conscientes (não bloqueantes)

1. Retenção/purge fino de Asset (KL-09)  
2. Obrigatoriedade operacional de Publication Record (KL-09)  
3. Catálogo fino de Relation/Document Types (KL-06)  
4. Implementação concreta (DDL/fornecedor) — artefato futuro, sob este modelo  

Nenhuma exige reabrir KL-01–KL-03.2.

---

## 15. Impacto

| Pergunta | Resposta |
|----------|----------|
| **KL-01 … KL-03.2 permanecem válidos?** | **Sim.** |
| **Alguma decisão de domínio foi alterada?** | **Não.** |
| **Cardinalidades / Aggregates / ownership mudaram?** | **Não.** |
| **Este documento habilita implementação?** | **Sim**, como planta física vendor-neutral — ainda sem SQL de aplicação. |

### Posição no roadmap

```
KL-03.1 Persistence Strategy
    ↓
KL-03.2 Logical Persistence Model
    ↓
KL-03.3 Physical Persistence Model   ← este documento
    ↓
KL-03.x+ implementação / DDL (fornecedor) · KL-04 Pipeline · KL-05 Search · …
```

### Síntese normativa

| Pergunta | Resposta oficial |
|----------|------------------|
| Como o lógico vira físico? | Seis schemas `kl_*`; uma estrutura por conceito; FKs por identidade |
| Onde está o canônico? | `kl_core` (+ org. Intelligence + trilha Publication) |
| Onde estão os derivados? | `kl_search` + `summary` / `graph_view` |
| Como Version é append-only? | Novo registro + freeze em `ready`; cutover só no Document; sem UPDATE de conteúdo |
| Como soft delete funciona? | Estado / `deleted_at`; Citations e Versions preservadas |
| O que não se modela aqui? | Performance indexes, partição, cache, busca, embedding pipeline |

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-03.3 — Physical Persistence Model*
