# Knowledge Layer — Domain Behavior (KL-02A.2)

Documento canônico do **comportamento oficial do domínio** da Knowledge Layer do Mentor Concursos.

Continua:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`./ENTITY_CATALOG.md`](./ENTITY_CATALOG.md) (KL-02A.1)

**Não cria novas regras de domínio.** Documenta como as entidades evoluem, quais eventos produzem, quais estados percorrem e quais responsabilidades operacionais possuem — conforme KL-01 e KL-02.

Não descreve implementação, SQL, APIs, persistência nem escolha tecnológica.

---

## 1. Introdução

### Objetivo

O Domain Behavior é a **especificação comportamental** da Knowledge Layer: eventos de domínio, ciclos de vida, ownership operacional, fluxos e regras de transição.

Responde:

- O que acontece quando o conhecimento entra, evolui, é recuperado ou sai de circulação?
- Quais fatos de negócio são emitidos?
- Quais transições de estado são legais?

### Relação com KL-01, KL-02 e KL-02A.1

| Documento | Papel |
|-----------|--------|
| **KL-01** | Arquitetura: princípios, fluxos conceituais, fronteira com Learning Engine |
| **KL-02** | Modelo: entidades, invariantes, eventos (lista), ciclos de vida, regras |
| **KL-02A.1** | Catálogo estático: fichas de entidades e VOs |
| **KL-02A.2 (este)** | Comportamento dinâmico: evolução temporal, eventos detalhados, ownership, fluxos |

Hierarquia de autoridade: **KL-01 → KL-02 → KL-02A.1 → este documento**.

### Importância para a futura implementação

- **KL-03 (persistência):** estados e transições definem o que precisa ser durável.
- **KL-04 (pipeline):** eventos de preparação ordenam o Ingestion Job.
- **KL-07 / KL-09 (serviços/API):** contratos reagem a estados `ready` e eventos públicos.
- **Testes de domínio:** pré/pós-condições deste documento são o oráculo comportamental.

Próximo: **KL-02A.3 — Domain Governance**.

---

## 2. Domain Events

Eventos são **fatos de negócio imutáveis** (KL-02 §10). Consumidores externos reagem via Integration (KL-08), não escutando storage.

Convenção: nome canônico = KL-02. Aliases de catálogo (quando o título da tarefa usa outro nome) aparecem em *Observação*.

---

### 2.1 DocumentUploaded

| Campo | Conteúdo |
|-------|----------|
| **Nome** | DocumentUploaded |
| **Objetivo** | Registrar que material bruto foi associado e o Document foi criado/iniciado no Workspace. |
| **Quem dispara** | Acquisition (via Knowledge Service), após Source + Asset + Document (+ Version draft). |
| **Quem consome** | Administration (auditoria); Acquisition (encadear Ingestion); Analytics. |
| **Pré-condições** | Workspace ativo; Source existente ou registrada; Scope definido; Asset associado. |
| **Pós-condições** | Document existe em `draft`/`processing`; Version draft pode existir; **ainda não consumível**. |
| **Garantias** | Procedência (Source) e posse (Workspace) estão estabelecidas. |
| **Impacto** | Inicia trilha de auditoria; não libera Search/IA. |

---

### 2.2 DocumentValidated *(alias de catálogo — pré-condições de Ingestion)*

| Campo | Conteúdo |
|-------|----------|
| **Nome** | DocumentValidated |
| **Objetivo** | Nomear o fato de que Document/Asset/Source estão aptos a iniciar Ingestion. |
| **Quem dispara** | Acquisition, antes de IngestionStarted. |
| **Quem consome** | Acquisition; Administration. |
| **Pré-condições** | DocumentUploaded; Source **ativa** (não descontinuada); Asset recebido; Workspace não suspenso/arquivado. |
| **Pós-condições** | Ingestion pode iniciar; Publication State permanece intermediário. |
| **Garantias** | Sem Source elegível, validação falha e grounding futuro permanece bloqueado. |
| **Impacto** | Porta de qualidade antes do pipeline. |
| **Observação** | **Não consta literalmente na tabela KL-02 §10.** Equivale às pré-condições já implícitas de IngestionStarted / regras 1–5 e 11. Não cria regra nova. Ver §7. |

---

### 2.3 SourceRegistered

| Campo | Conteúdo |
|-------|----------|
| **Nome** | SourceRegistered |
| **Objetivo** | Disponibilizar nova Source para Ingestion. |
| **Quem dispara** | Acquisition / Administration / usuário (fonte pessoal). |
| **Quem consome** | Acquisition; Storage; Administration. |
| **Pré-condições** | Workspace; Source Type; política de uso. |
| **Pós-condições** | Source ativa e reutilizável por Documents. |
| **Garantias** | Origem rastreável no domínio. |
| **Impacto** | Habilita novos Documents elegíveis a Citation de IA. |

---

### 2.4 IngestionStarted

| Campo | Conteúdo |
|-------|----------|
| **Nome** | IngestionStarted |
| **Objetivo** | Marcar o início do Ingestion Job para uma Version. |
| **Quem dispara** | Acquisition. |
| **Quem consome** | Storage; Administration; Analytics. |
| **Pré-condições** | Document + Version draft; Asset; Source ativa; DocumentValidated (conceitual). |
| **Pós-condições** | Job em processing; Document/Version em estado intermediário **não consumível**. |
| **Garantias** | Nada intermediário vaza para produto/IA. |
| **Impacto** | Abre a janela de preparação até sucesso ou IngestionFailed. |

---

### 2.5 OCRCompleted

| Campo | Conteúdo |
|-------|----------|
| **Nome** | OCRCompleted |
| **Objetivo** | Registrar conclusão da extração visual quando necessária. |
| **Quem dispara** | Acquisition (etapa OCR do pipeline conceitual). |
| **Quem consome** | Acquisition (normalização); Administration (falhas). |
| **Pré-condições** | IngestionStarted; Asset que exige OCR. |
| **Pós-condições** | Texto/estrutura visual disponíveis para normalização. |
| **Garantias** | OCR alimenta o mesmo pipeline; não é caminho paralelo de consumo. |
| **Impacto** | Desbloqueia NormalizationCompleted. Pode ser omitido se OCR não for necessário. |

---

### 2.6 NormalizationCompleted / DocumentNormalized

| Campo | Conteúdo |
|-------|----------|
| **Nome** | NormalizationCompleted |
| **Alias de catálogo** | DocumentNormalized |
| **Objetivo** | Declarar conteúdo canônico pronto para chunking. |
| **Quem dispara** | Acquisition (normalização). |
| **Quem consome** | Acquisition (Chunk Engine conceitual); Administration. |
| **Pré-condições** | Extração concluída; OCRCompleted se aplicável. |
| **Pós-condições** | Normalized Content disponível para ChunkCreated. |
| **Garantias** | Chunking não ocorre sobre texto bruto não canônico. |
| **Impacto** | Pré-condição obrigatória de indexação futura. |

---

### 2.7 VersionCreated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | VersionCreated |
| **Objetivo** | Registrar nova Version (draft/processing) de um Document. |
| **Quem dispara** | Storage via Acquisition. |
| **Quem consome** | Acquisition; Consumption (ainda sem consumo); Administration. |
| **Pré-condições** | Document existente; Source elegível; Asset de revisão quando aplicável. |
| **Pós-condições** | Version intermediária existe; ainda não `ready`. |
| **Garantias** | Não muta Version anterior `ready`. |
| **Impacto** | Base de republicação e cutover futuro. |

---

### 2.8 ChunkCreated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | ChunkCreated |
| **Objetivo** | Registrar geração de um ou mais Chunks da Version. |
| **Quem dispara** | Ingestion (Chunking) sob Storage. |
| **Quem consome** | Search/Intelligence (embeddings); Organization (relações); Administration. |
| **Pré-condições** | NormalizationCompleted; Version em processing. |
| **Pós-condições** | Chunks pertencem exclusivamente à Version. |
| **Garantias** | Chunk sem Version é impossível; Chunks não migram entre Documents. |
| **Impacto** | Habilita EmbeddingGenerated, Citations futuras e Search. |

---

### 2.9 EmbeddingGenerated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | EmbeddingGenerated |
| **Objetivo** | Registrar Embedding de um Chunk no Semantic Space. |
| **Quem dispara** | Search/Intelligence (capacidade interna). |
| **Quem consome** | Search. |
| **Pré-condições** | Chunk existe (pós-ChunkCreated); Version em caminho de prontidão. |
| **Pós-condições** | Embedding derivado ligado ao Chunk. |
| **Garantias** | Embedding nunca sem Chunk; regeneração cria novo Embedding. |
| **Impacto** | Alimenta Search semântica; não é verdade canônica. |

---

### 2.10 IndexUpdated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | IndexUpdated |
| **Objetivo** | Atualizar visão de recuperação após `ready` ou depreciação. |
| **Quem dispara** | Search (capacidade interna). |
| **Quem consome** | Search; Administration; Analytics. |
| **Pré-condições** | VersionPublished **ou** KnowledgeDeprecated/Archived afetando visibilidade. |
| **Pós-condições** | Index reflete apenas itens `ready` autorizados no Scope. |
| **Garantias** | Index não substitui Document/Version; consumidores não acessam Index direto. |
| **Impacto** | Torna (ou remove) conhecimento da superfície de Search. |

---

### 2.11 GraphUpdated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | GraphUpdated |
| **Objetivo** | Sinalizar que Relations ativas alteraram a visão do Graph. |
| **Quem dispara** | Intelligence / Organization / Ingestion (relações estruturais) / Administration. |
| **Quem consome** | Search (sinais); Consumption (expansão); Mapa Mental; Analytics. |
| **Pré-condições** | RelationCreated ou invalidação de Relation; entidades referenciadas existem. |
| **Pós-condições** | Graph reflete Relations ativas no Scope. |
| **Garantias** | Graph nunca aponta a Assets. |
| **Impacto** | Expansão de contexto e descoberta relacionais. |

---

### 2.12 RelationCreated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | RelationCreated |
| **Objetivo** | Estabelecer Relation tipada entre entidades. |
| **Quem dispara** | Organization / Intelligence / Administration / Ingestion. |
| **Quem consome** | Intelligence (GraphUpdated); Search. |
| **Pré-condições** | Ambas entidades existem no domínio; Relation Type definido. |
| **Pós-condições** | Aresta ativa; tipicamente dispara GraphUpdated. |
| **Garantias** | Sempre tipada; nunca → Asset. |
| **Impacto** | Base do Graph. |

---

### 2.13 DocumentProcessed / IngestionCompleted

| Campo | Conteúdo |
|-------|----------|
| **Nome** | DocumentProcessed |
| **Alias de catálogo** | IngestionCompleted |
| **Objetivo** | Declarar sucesso do pipeline de preparação para a Version. |
| **Quem dispara** | Acquisition/Storage ao fechar Ingestion Job com sucesso. |
| **Quem consome** | Storage (VersionPublished); Search (IndexUpdated); Administration. |
| **Pré-condições** | ChunkCreated (conjunto completo da Version); etapas de preparação concluídas. |
| **Pós-condições** | Version apta a tornar-se `ready`; Job em succeeded. |
| **Garantias** | Falha em qualquer etapa impede este evento (vai para IngestionFailed). |
| **Impacto** | Porta para VersionPublished e consumo. |

---

### 2.14 VersionPublished

| Campo | Conteúdo |
|-------|----------|
| **Nome** | VersionPublished |
| **Objetivo** | Tornar Version `ready` (e potencialmente `current`). |
| **Quem dispara** | Storage (cutover/publicação). |
| **Quem consome** | Search (IndexUpdated); Consumption; Analytics; produtos via Services. |
| **Pré-condições** | DocumentProcessed; Chunks congelados. |
| **Pós-condições** | Version `ready` **imutável**; pode ser `current`; conhecimento consumível no Scope. |
| **Garantias** | Nenhuma edição in-place; Citations futuras apontam esta Version concreta. |
| **Impacto** | Liberação oficial para Search/IA/produto. |

---

### 2.15 VersionSuperseded

| Campo | Conteúdo |
|-------|----------|
| **Nome** | VersionSuperseded |
| **Objetivo** | Registrar que uma Version deixou de ser `current` por cutover. |
| **Quem dispara** | Storage no cutover. |
| **Quem consome** | Consumption; Analytics; Administration. |
| **Pré-condições** | Nova VersionPublished promovida a current. |
| **Pós-condições** | Ex-current supersedida; Citations antigas permanecem válidas na Version histórica. |
| **Garantias** | Não invalida Citations; não muta a Version supersedida. |
| **Impacto** | Consumidores de `current` passam à nova Version. |

---

### 2.16 AnnotationCreated / AnnotationUpdated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | AnnotationCreated / AnnotationUpdated |
| **Objetivo** | Registrar criação ou edição de Annotation no Scope. |
| **Quem dispara** | Consumption (usuário/curador). |
| **Quem consome** | Autor; curadoria; Search no escopo (quando aplicável). |
| **Pré-condições** | Alvo Document\|Chunk\|Concept existe; Scope autorizado. |
| **Pós-condições** | Annotation criada/atualizada; Version alvo **inalterada**. |
| **Garantias** | Annotation pessoal não vaza de Scope. |
| **Impacto** | Enriquecimento humano sem mutar verdade canônica. |

---

### 2.17 SummaryGenerated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | SummaryGenerated |
| **Objetivo** | Registrar Summary derivado ancorado em Citations. |
| **Quem dispara** | Intelligence / Consumption (via Services). |
| **Quem consome** | Produto Resumos; Analytics; eventualmente Coach/IA. |
| **Pré-condições** | Chunks `ready` selecionados; Citations criadas/associadas. |
| **Pós-condições** | Summary existe como derivado; não substitui Document. |
| **Garantias** | Summary grounded exige Citations; nunca aponta a Asset. |
| **Impacto** | Síntese reutilizável com rastreabilidade. |

---

### 2.18 CitationCreated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | CitationCreated |
| **Objetivo** | Registrar Citation imutável no uso do conhecimento. |
| **Quem dispara** | Consumption (Retrieval Context ou registro de geração). |
| **Quem consome** | Coach, IA, Resumos, Flashcards, Questões, Analytics, auditoria. |
| **Pré-condições** | Version específica (tipicamente Chunk); consumo autorizado no Scope. |
| **Pós-condições** | Citation permanente; nunca aponta Asset; nunca “current” abstrato. |
| **Garantias** | Imutabilidade; sobrevive a depreciação da Version. |
| **Impacto** | Contrato de rastreabilidade ponta a ponta. |

---

### 2.19 RetrievalContextBuilt

| Campo | Conteúdo |
|-------|----------|
| **Nome** | RetrievalContextBuilt |
| **Objetivo** | Registrar montagem do pacote de consumo para IA/produto. |
| **Quem dispara** | Consumption via Knowledge Service. |
| **Quem consome** | Coach, IA, LE (composição), geradores. |
| **Pré-condições** | Scope; conhecimento `ready`; Search/Graph internos conforme pedido. |
| **Pós-condições** | Retrieval Context emitido (imutável); Citations anexadas; **sem Assets**. |
| **Garantias** | IA só vê o pacote montado; grounding obrigatório. |
| **Impacto** | Fronteira segura entre KL e geração. |

---

### 2.20 SearchExecuted

| Campo | Conteúdo |
|-------|----------|
| **Nome** | SearchExecuted |
| **Objetivo** | Auditar/executar Search em um Scope. |
| **Quem dispara** | Search via Knowledge Service. |
| **Quem consome** | Produto Busca; Consumption; Analytics; IA. |
| **Pré-condições** | Query; Scope obrigatório. |
| **Pós-condições** | Search Result com itens `ready` autorizados; sem Assets. |
| **Garantias** | Search ≠ consulta por identidade. |
| **Impacto** | Descoberta de relevância; sinal para Analytics. |

---

### 2.21 KnowledgeMerged

| Campo | Conteúdo |
|-------|----------|
| **Nome** | KnowledgeMerged |
| **Objetivo** | Registrar fusão curada de Concepts/Topics/Documents duplicados. |
| **Quem dispara** | Administration / Organization / Intelligence. |
| **Quem consome** | Graph; Search; Administration; Analytics. |
| **Pré-condições** | Curadoria autorizada; entidades duplicadas identificadas. |
| **Pós-condições** | Entidade canônica prevalece; Citations históricas de Chunks preservadas. |
| **Garantias** | Nada Duplicated como verdade canônica; merge não apaga trilha de Citation. |
| **Impacto** | Reduz divergência semântica. |

---

### 2.22 KnowledgeArchived / KnowledgeDeprecated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | KnowledgeArchived / KnowledgeDeprecated |
| **Objetivo** | Retirar conhecimento do consumo ativo (arquivo ou depreciação). |
| **Quem dispara** | Administration / dono no escopo. |
| **Quem consome** | Search (IndexUpdated); Consumption; Analytics. |
| **Pré-condições** | Permissão conceitual de escopo; entidade existente. |
| **Pós-condições** | Fora de Search ativa; Citations históricas preservam referência mínima. |
| **Garantias** | Soft delete padrão; hard delete não é fluxo padrão. |
| **Impacto** | Sai de superfície de produto/IA; auditoria permanece. |

---

### 2.23 IngestionFailed

| Campo | Conteúdo |
|-------|----------|
| **Nome** | IngestionFailed |
| **Objetivo** | Registrar que a preparação não alcançou `ready`. |
| **Quem dispara** | Acquisition/Storage em falha de etapa. |
| **Quem consome** | Administration; Analytics; Acquisition (reprocessamento). |
| **Pré-condições** | IngestionStarted. |
| **Pós-condições** | Document/Version **não consumíveis**; Job failed. |
| **Garantias** | Nenhum vazamento de estado intermediário para IA/produto. |
| **Impacto** | Bloqueia VersionPublished até novo ciclo bem-sucedido. |

---

### 2.24 CollectionCreated / CollectionUpdated

| Campo | Conteúdo |
|-------|----------|
| **Nome** | CollectionCreated / CollectionUpdated |
| **Objetivo** | Registrar criação ou alteração de Collection/memberships. |
| **Quem dispara** | Usuário / Administration via Services. |
| **Quem consome** | Search; Consumption; LE (escopo). |
| **Pré-condições** | Workspace; Documents referenciados no Workspace autorizado. |
| **Pós-condições** | Collection atualizada; conteúdo canônico não copiado. |
| **Garantias** | Arquivar Collection não deleta Documents membros. |
| **Impacto** | Altera filtros de Search/consumo. |

---

## 3. Lifecycle das Entidades

Estados alinhados a Publication State e ciclos do KL-02 §8 / KL-02A.1.  
**Estados intermediários nunca são superfície de consumo** (produto/IA).

---

### 3.1 Knowledge Document

```
(criação com Source + Workspace + Asset)
        ↓
draft
        ↓
processing
        ↓
ready          ← current Version pronta
        ↓
(atualização = nova Version; Document permanece ready enquanto houver current)
        ↓
deprecated     ← sai de Search ativa
        ↓
deleted (soft)
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | draft |
| **Intermediários** | processing |
| **Finais típicos** | deprecated → deleted (soft); ou ready indefinidamente |
| **Transições permitidas** | draft→processing→ready; ready→deprecated→deleted; ready + nova Version (republicação) |
| **Transições proibidas** | deleted→ready; mutar conteúdo in-place em ready; pular para ready sem Version `ready` |
| **Regras** | ≥1 Source; 1 Workspace; só consumível com Version `ready`; soft delete padrão |

---

### 3.2 Knowledge Version

```
draft
        ↓
processing
        ↓
ready          ← IMUTÁVEL
        ↓
current        ← zero ou uma por Document (papel, não mutação de conteúdo)
        ↓
superseded  ou  deprecated
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | draft |
| **Intermediários** | processing |
| **Finais típicos** | superseded / deprecated (após ready) |
| **Transições permitidas** | draft→processing→ready→(current)→superseded\|deprecated |
| **Transições proibidas** | ready→draft; ready→processing; edição de Chunks após ready; superseded→current sem nova publicação controlada |
| **Regras** | ready imutável; Citation → Version concreta; nova revisão = nova Version |

---

### 3.3 Knowledge Chunk

```
nascido na preparação da Version
        ↓
indexado / embutido
        ↓
ativo (Version ready + Scope)
        ↓
fora dos índices ativos (Version depreciada)
        ↓
referenciável por Citation histórica
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | criado na Version em processing |
| **Intermediários** | indexação/embedding |
| **Finais típicos** | ativo → fora de índices; permanece citável |
| **Transições permitidas** | criação→indexado→ativo→retirado de índices |
| **Transições proibidas** | migrar Chunk entre Documents/Versions; editar in-place após publicação; existir sem Version |
| **Regras** | 1 Chunk ⊂ 1 Version ⊂ 1 Document; nova Version ⇒ novos Chunks |

---

### 3.4 Knowledge Summary

```
seleção de Chunks ready
        ↓
geração + Citations
        ↓
publicado no Scope (grounded)
        ↓
superseded / arquivado
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | gerado |
| **Intermediários** | associação de Citations |
| **Finais típicos** | publicado → superseded/arquivado |
| **Transições permitidas** | gerar→publicar grounded→arquivo; nova síntese = novo derivado |
| **Transições proibidas** | publicar grounded sem Citation; apontar a Asset; substituir Document |
| **Regras** | derivado; exige Citations para grounding |

---

### 3.5 Knowledge Embedding

```
Chunk existe
        ↓
Embedding gerado (Semantic Space vigente)
        ↓
ativo em Search semântica
        ↓
obsoleto (espaço muda ou Chunk sai de circulação ativa)
        ↓
regeneração = NOVO Embedding
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | gerado |
| **Intermediários** | — |
| **Finais típicos** | ativo → obsoleto |
| **Transições permitidas** | gerado→ativo→obsoleto; regenerar cria outro |
| **Transições proibidas** | Embedding sem Chunk; mutar Embedding existente; ligar Document direto |
| **Regras** | derivado; não é verdade canônica |

---

### 3.6 Knowledge Ingestion Job

```
(não iniciado)
        ↓
started          ← IngestionStarted
        ↓
processing
        ↓
succeeded        ← DocumentProcessed / IngestionCompleted
   ou
failed           ← IngestionFailed
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | started |
| **Intermediários** | processing (extração/OCR/normalização/chunking/…) |
| **Finais** | succeeded \| failed |
| **Transições permitidas** | started→processing→succeeded\|failed; novo job após falha/republicação |
| **Transições proibidas** | failed→succeeded sem reprocessar; succeeded com Version não preparada |
| **Regras** | Estados do job alinham Publication State; intermediários não consumíveis |

---

### 3.7 Knowledge Graph

```
Relations criadas (Ingestion / curadoria / Intelligence)
        ↓
Graph reflete Relations ativas no Scope
        ↓
GraphUpdated (contínuo)
        ↓
invalidação de Relations remove caminhos
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | visão vazia/parcial no Scope |
| **Intermediários** | atualização contínua |
| **Finais** | N/A — capacidade viva; não se “termina” o grafo |
| **Transições permitidas** | adicionar/invalidar Relations → GraphUpdated |
| **Transições proibidas** | apontar a Asset; “apagar o grafo” inteiro como exclusão de Files |
| **Regras** | Graph é visão sobre Relations; não possui arquivos |

---

### 3.8 Knowledge Collection

```
criada no Workspace
        ↓
memberships (referências a Documents)
        ↓
publicada / usada em filtros
        ↓
atualizada (CollectionUpdated)
        ↓
arquivada
```

| Aspecto | Regra |
|---------|--------|
| **Estado inicial** | criada |
| **Intermediários** | publicada / atualizada |
| **Finais típicos** | arquivada |
| **Transições permitidas** | criar→publicar→atualizar→arquivar; add/remove membership |
| **Transições proibidas** | copiar conteúdo canônico; arquivar Collection deletando Documents membros |
| **Regras** | só referência; Documents no Workspace autorizado |

---

## 4. Ownership Matrix

Derivada de KL-02 (entidades + bounded contexts) e KL-02A.1.

| Entidade | Owner (contexto) | Cria | Atualiza | Consulta | Arquiva | Remove | Nunca pode modificar |
|----------|------------------|------|----------|----------|---------|--------|----------------------|
| **Workspace** | Administration / Storage | Plataforma, usuário, Admin | Admin / dono | Todos (filtro Scope) | Admin / dono | Admin / dono (pref. arquivo) | Consumidores de produto; LE |
| **Source** | Acquisition / Admin | Acquisition, Admin, usuário | Admin; usuário na própria | Storage, Consumption, Analytics | Admin (descontinua) | Admin | LE; produtos; mutação por Search |
| **Document** | Storage | Acquisition / Admin | Storage (metadados); conteúdo via nova Version | Org, Search, Consumption, LE, produtos | Admin / dono | Admin / dono (soft) | Mutar Version ready; LE |
| **Version** | Storage | Storage via Acquisition | **Ninguém após ready** | Chunks, Citations, Search, Consumption | Storage/Admin (supersede/deprecate) | Soft; hard extremo | Qualquer ator após ready |
| **Asset** | Acquisition / Storage | Acquisition | **Não** (novo Asset) | Só Ingestion interno | Storage (retenção) | Storage/Admin (purge) | Todos os consumidores externos; IA |
| **Chunk** | Storage (via Version) | Ingestion | **Não** após publicação | Search, Intelligence, Consumption | Com Version | Com Version (se citado, preserva ref.) | Edição in-place; migração |
| **Collection** | Organization / Admin | Usuário / Admin | Dono / Admin | Search, Consumption, LE | Dono / Admin | Dono / Admin | Copiar canônico; LE |
| **Subject** | Organization | Org / Admin | Admin | Search, LE (filtro), produto | Admin | Admin | LE (mastery); produtos de learning |
| **Topic** | Organization | Org / Intelligence / Admin | Org / Admin | Search, Graph, LE, Missões, Mapa | Admin | Admin (merge/arquivo) | Carregar prioridade/mastery |
| **Concept** | Intelligence / Org | Intelligence / Org / curadoria | Org / Admin | Graph, Search, IA, Mapa | Admin | Admin (merge) | Substituir Chunk; ter Asset |
| **Relation** | Organization / Intelligence | Org / Intelligence / Admin / Ingestion | Invalida+recria | Graph, Search, Consumption | Intelligence / Admin | Intelligence / Admin | Apontar a Asset |
| **Citation** | Consumption | Consumption | **Ninguém** | Coach, IA, geradores, Analytics | Ocultar UI ≠ apagar | Não no fluxo padrão | Qualquer modificação |
| **Annotation** | Consumption | Usuário / curador | Autor / curador | Autor, curadoria, Search (escopo) | Autor / Admin | Autor / Admin | Alterar Version alvo |
| **Embedding** | Search / Intelligence | Search/Intelligence | **Não** (regenera) | Search | Com obsolescência | Com obsolescência | Produto/IA direto como verdade |
| **Index** | Search | Search | Search | **Só Search** | Com depreciação | Com depreciação | Consumidores externos |
| **Graph** | Intelligence | Intelligence (via Relations) | Via Relations | Search, Consumption, Mapa, Analytics | N/A | N/A (invalida Relations) | Apontar a Assets |
| **Summary** | Intelligence / Consumption | Intelligence / Consumption | Nova síntese | Resumos, Analytics | Curadoria / dono | Política de curadoria | Ser Document; apontar Asset |
| **Retrieval Context** | Consumption | Knowledge Service | **Ninguém** após emissão | Coach, IA, LE, geradores | N/A (efêmero) | Descarte | Incluir Assets |
| **Search Result** | Search | Knowledge Service | **Ninguém** | Busca, Consumption, IA, Analytics | N/A | Expiração | Incluir Assets |
| **Ingestion Job** | Acquisition | Acquisition | Acquisition/Storage (estados) | Admin, Storage | Histórico | Retenção de jobs | Consumidores de produto |
| **Knowledge Service** | Governança KL | Definição arquitetural | Governança (KL-07/09) | Todos os consumidores | Deprecia contratos | Não remove | Contornar para Asset/Index |
| **Publication Record** | Administration / Storage | Storage/Admin | **Ninguém** | Admin, Analytics | Retenção | Política de retenção | Produto; LE |

---

## 5. Fluxos Operacionais

Fluxos oficiais alinhados a KL-01 §6 e casos de uso KL-02 §11.

---

### 5.1 Upload

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Material bruto + Workspace + Source (nova ou existente) + Scope |
| **Saída** | Document + Version draft + Asset; estados intermediários |
| **Eventos** | SourceRegistered (se nova); DocumentUploaded; VersionCreated; DocumentValidated (conceitual); IngestionStarted |
| **Entidades** | Workspace, Source, Asset, Document, Version, Ingestion Job |

### 5.2 Extração

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Asset em Ingestion Job processing |
| **Saída** | Extraction Result (fato de pipeline; não entidade de catálogo) |
| **Eventos** | (interno ao job; OCRCompleted se ramo visual) |
| **Entidades** | Asset, Version, Ingestion Job |

### 5.3 OCR

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Asset visual/escaneado |
| **Saída** | Texto/estrutura para normalização |
| **Eventos** | OCRCompleted |
| **Entidades** | Asset, Ingestion Job |

### 5.4 Normalização

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Resultado de extração (+ OCR se houver) |
| **Saída** | Normalized Content |
| **Eventos** | NormalizationCompleted (DocumentNormalized) |
| **Entidades** | Version, Ingestion Job |

### 5.5 Chunking

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Normalized Content da Version |
| **Saída** | Conjunto de Chunks da Version |
| **Eventos** | ChunkCreated |
| **Entidades** | Version, Chunk, Ingestion Job |

### 5.6 Embeddings

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Chunk(s) da Version |
| **Saída** | Embedding(s) no Semantic Space |
| **Eventos** | EmbeddingGenerated |
| **Entidades** | Chunk, Embedding |

### 5.7 Indexação

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Version `ready` (ou depreciação/arquivo) |
| **Saída** | Index atualizado; Relations/Graph conforme preparação |
| **Eventos** | DocumentProcessed; VersionPublished; IndexUpdated; RelationCreated; GraphUpdated |
| **Entidades** | Version, Chunk, Index, Relation, Graph, Document |

### 5.8 Busca

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Query + Scope (+ filtros) |
| **Saída** | Search Result (Chunks + metadados + Relevance; Citations candidatas) |
| **Eventos** | SearchExecuted |
| **Entidades** | Search Result, Chunk, Topic, Collection; Index/Embedding/Graph internos |

### 5.9 Construção do Retrieval Context

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Pedido de contexto (feature + Scope + tarefa/pergunta) |
| **Saída** | Retrieval Context imutável (Chunks + Citations + metadados) |
| **Eventos** | SearchExecuted (interno); RetrievalContextBuilt; CitationCreated |
| **Entidades** | Retrieval Context, Chunk, Citation, Version, Topic/Concept |

### 5.10 Atualização

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Nova revisão (novo Asset e/ou patch documental) |
| **Saída** | Nova Version processada; Citations antigas intactas |
| **Eventos** | VersionCreated; IngestionStarted; …; DocumentProcessed; VersionPublished; VersionSuperseded; IndexUpdated |
| **Entidades** | Document, Version, Asset, Chunk (novos), Ingestion Job |

### 5.11 Versionamento

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Document com Version current Vn |
| **Saída** | Vn+1 ready; cutover de current; Vn superseded |
| **Eventos** | VersionCreated; VersionPublished; VersionSuperseded |
| **Entidades** | Document, Version, Chunk, Citation (históricas) |

### 5.12 Arquivamento

| Campo | Conteúdo |
|-------|----------|
| **Entrada** | Pedido de depreciação/arquivo no Scope |
| **Saída** | Fora de Search ativa; Citations preservadas; Assets purgeáveis por política |
| **Eventos** | KnowledgeDeprecated e/ou KnowledgeArchived; IndexUpdated |
| **Entidades** | Document, Version, Collection, Workspace, Index, Citation |

---

## 6. Regras de Transição

Lista normativa consolidada (KL-01 princípios + KL-02 §9 + comportamentos deste documento).

### Preparação e prontidão

1. Documento **não** pode ser indexado para consumo antes da normalização (`NormalizationCompleted`).
2. Chunk **não** existe antes da Version.
3. Embedding **nunca** é criado sem Chunk.
4. Version **não** vai a `ready` sem DocumentProcessed / IngestionCompleted.
5. Estados `draft`/`processing` **nunca** são consumíveis por produto/IA.
6. IngestionFailed impede VersionPublished até novo ciclo bem-sucedido.
7. OCRCompleted é obrigatório **somente** quando o Asset exige ramo visual; caso contrário o fluxo segue à normalização.

### Versionamento e imutabilidade

8. Version `ready` **nunca** é editada; atualização cria nova Version.
9. Version arquivada/deprecated/superseded **não** volta a `draft`/`processing`.
10. Version superseded **não** reassume `current` sem processo controlado de republicação (nova VersionPublished + cutover).
11. Apenas **uma** Version é `current` por Document.
12. Substituição de arquivo cria **novo** Asset; Asset não é mutado.

### Graph, Search e derivados

13. Graph somente recebe Relations entre entidades **já existentes** no domínio.
14. Relation **nunca** aponta para Asset/path físico.
15. Summary **nunca** aponta para Asset; grounded exige Citations.
16. Search Result e Retrieval Context **nunca** incluem Assets.
17. Index é derivado; atualização não cria verdade canônica nova.
18. Regeneração de Embedding cria **novo** Embedding; não muta o antigo.

### Escopo, citação e fronteira

19. Search/consulta/geração **exigem** Scope.
20. Citation sempre referencia Version **específica** e é imutável.
21. Annotation **não** altera Version alvo.
22. Conhecimento pessoal **não** vaza de Workspace.
23. Sem Source elegível, conhecimento **não** entra em grounding de IA.
24. Todos os consumidores usam **Knowledge Services**; ninguém acessa Asset/Index diretamente.
25. IA **nunca** acessa Assets.
26. Learning Engine **não** implementa a Knowledge Layer e **não** escreve mastery em Subject/Topic.
27. Arquivar Collection **não** deleta Documents membros.
28. Exclusão padrão é **soft**; Citations históricas preservam referência mínima.
29. KnowledgeMerged **não** apaga Citations históricas ligadas a Chunks.
30. Cutover de current **não** invalida Citations da Version anterior.

---

## 7. Auditoria

Problemas potenciais **apenas documentados** — documentos anteriores não foram alterados.

### 7.1 Eventos duplicados / aliases

| Par | Avaliação |
|-----|-----------|
| NormalizationCompleted × DocumentNormalized | **Alias** — mesmo fato |
| DocumentProcessed × IngestionCompleted | **Alias** — sucesso de preparação / job |
| KnowledgeArchived × KnowledgeDeprecated | **Complementares** (arquivo vs depreciação); ambos no KL-02 |
| DocumentValidated | **Não está** na tabela KL-02 §10; nome de catálogo para pré-condições de IngestionStarted |

### 7.2 Estados redundantes

| Ponto | Avaliação |
|-------|-----------|
| Document `ready` vs Version `ready`/`current` | Sobreposição conceitual controlada: Document ready implica existência de Version ready; current é papel da Version |
| Job succeeded vs VersionPublished | Sequência: DocumentProcessed → VersionPublished (não são o mesmo estado) |
| Chunk “ativo” vs Version ready | Chunk ativo é derivado da Version; não é Publication State independente |

### 7.3 Transições inválidas (já proibidas)

- ready → draft
- Embedding sem Chunk
- Citation → Asset ou “current” abstrato
- Search Result → Asset
- deleted soft → consumo sem republicação

Nenhuma transição inválida foi introduzida por este documento.

### 7.4 Dependências cíclicas

| Ciclo aparente | Resolução |
|----------------|-----------|
| Search ↔ Graph | Unidirecional em sinais: Relations alimentam Graph; Search **consome** sinais — sem ciclo de ownership |
| Citation ↔ Retrieval Context | Context cria Citations; Citations não recriam Context |
| Document ↔ Version | Composição Document→Version; current é referência privilegiada, não ciclo |

### 7.5 Riscos futuros

| Risco | Mitigação canônica |
|-------|--------------------|
| Implementação tratar DocumentValidated como etapa técnica obrigatória sem alinhar a KL-04 | Tratar como pré-condição de domínio até KL-04 detalhar pipeline |
| Confundir IngestionCompleted com VersionPublished | Sempre: processado ≠ publicado/current |
| Version “god aggregate” | Manter Graph/Collection/Annotations fora do root de preparação |
| Eventos de pipeline demais no domínio | Detalhe fino de OCR/extração permanece em KL-04; aqui só fatos de negócio |
| Ownership Embedding Search vs Intelligence | Ambos internos; fronteira pública continua sendo Knowledge Service |

---

## 8. Impacto

| Pergunta | Resposta |
|----------|----------|
| **KL-01 continua válido?** | **Sim.** Fluxos e princípios preservados. |
| **KL-02 continua válido?** | **Sim.** Eventos e ciclos de vida apenas detalhados. |
| **KL-02A.1 continua válido?** | **Sim.** Ownership e estados das fichas respeitados. |
| **Foi necessário criar novos eventos?** | **Não** como regras novas. Incluiu-se **DocumentValidated** e aliases **DocumentNormalized** / **IngestionCompleted** apenas como nomes de catálogo equivalentes a fatos/pré-condições já implícitos no KL-02. Demais eventos são os do KL-02 §10. |
| **Foi necessário criar novos estados?** | **Não.** Estados usados são Publication State e ciclos já definidos (draft, processing, ready, deprecated, deleted, superseded, archived, job started/failed/succeeded). |

### Posição no roadmap

```
KL-01 Architecture
    ↓
KL-02 Domain Model
    ↓
KL-02A.1 Entity Catalog
    ↓
KL-02A.2 Domain Behavior   ← este documento
    ↓
KL-02A.3 Domain Governance
```

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-02A.2 — Domain Behavior*
