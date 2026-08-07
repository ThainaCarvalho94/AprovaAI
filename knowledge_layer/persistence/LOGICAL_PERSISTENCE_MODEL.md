# Knowledge Layer — Logical Persistence Model (KL-03.2)

Documento canônico do **modelo lógico de persistência** da Knowledge Layer do Mentor Concursos.

Continua:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../architecture/ARCHITECTURE_FREEZE_REVIEW.md`](../architecture/ARCHITECTURE_FREEZE_REVIEW.md) (KL-02B)
- [`./PERSISTENCE_STRATEGY.md`](./PERSISTENCE_STRATEGY.md) (KL-03.1)

**Não altera** nenhum documento anterior.  
**Não descreve** SQL, tabelas físicas, colunas, schemas, APIs nem escolha tecnológica.  
Define **apenas** como o domínio será persistido conceitualmente — unidades lógicas, limites de aggregate, relacionamentos, derivados e ownership.

---

## 1. Objetivo

### Propósito do Modelo Lógico de Persistência

O Modelo Lógico de Persistência traduz o domínio congelado (KL-02 / KL-02A / KL-02B) e a estratégia (KL-03.1) em uma **estrutura lógica de armazenamento**: o que mora junto, o que se referencia por identidade, o que é derivado, e onde terminam os limites de consistência.

Ainda não existe banco. Ainda não existem tabelas. Ainda não existem colunas.  
Existe apenas a **geografia conceitual** da memória da Knowledge Layer.

Responde:

- Em quais unidades lógicas o conhecimento é agrupado para persistir?
- Quais Aggregates definem fronteiras de escrita e ownership?
- Quais relacionamentos são obrigatórios, opcionais, derivados ou reconstruíveis?
- Como derivados e efêmeros se apoiam no canônico sem virar verdade?

### Relação com o Domain Model (KL-02)

| Domain Model decide | Modelo lógico obedece |
|---------------------|------------------------|
| Entidades, Aggregates, invariantes | Unidades e limites de persistência |
| Cadeia Source → Document → Version → Chunk | Núcleo canônico persistido |
| Bounded contexts e ownership | Owners e consumidores autorizados |
| Version `ready` / Citation imutáveis | Fronteiras que nunca mutam in-place |
| Derivados vs canônicos | Separação lógica de armazenamento |

O modelo lógico **não cria** entidades de domínio.  
**Não inverte** a cadeia canônica.  
**Não promove** Index, Embedding ou Summary a verdade.

### Relação com a Persistence Strategy (KL-03.1)

| KL-03.1 | KL-03.2 (este) |
|---------|----------------|
| *O quê* persistir, descartar, reconstruir | *Como* agrupar logicamente o que persiste |
| Princípios (Canonical Data First, Rebuildable State…) | Unidades lógicas, boundaries e relacionamentos |
| Classificação canônico / derivado / efêmero | Mapeamento dessas classes em storage units |
| Fronteira Document ↔ Version (política) | Fronteira estabilizada como limites de persistência |

**Princípio de fronteira:** o modelo físico futuro (próximo artefato) materializa este modelo lógico — não o redesenha.

---

## 2. Logical Storage Units

Unidades lógicas de armazenamento agrupam entidades por **responsabilidade de persistência**, alinhadas aos bounded contexts do domínio, sem serem “schemas” físicos.

```
Knowledge Administration
         │
         ▼
Knowledge Core ──▶ Knowledge Processing ──▶ Knowledge Search
         │                    │                    │
         │                    └──────────▶ Knowledge Intelligence
         │                                         │
         └─────────────────────────────────────────▶ Knowledge Publication
                                                      (Consumption + trilha)
```

---

### 2.1 Knowledge Core

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Preservar a verdade canônica: identidade, procedência, posse, instantâneos e fragmentos citáveis. |
| **Conteúdo lógico** | Workspace, Source, Document, Version, Asset (interno), Chunk |
| **Limites** | Contém a cadeia Source → Document → Version → Chunk. Não contém Index, Embedding, Search Result, Retrieval Context, Graph-view. |
| **Dependências permitidas** | Nenhuma unidade externa para existir; Scope/Workspace como eixo interno de posse. |
| **Dependências proibidas** | Não depende de Search, Intelligence ou Publication para validar verdade canônica. Não embute mastery/LE. |

---

### 2.2 Knowledge Processing

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Durabilizar o processo de preparação até prontidão ou falha — sem expor intermediários como consumo. |
| **Conteúdo lógico** | Ingestion Job; estados de Publication State em trânsito (draft/processing); fatos de preparação alinhados a eventos (sem elevar Extraction Result / Normalized Content a entidade canônica). |
| **Limites** | Orquestra até DocumentProcessed; não publica `current`; não materializa Search. |
| **Dependências permitidas** | Knowledge Core (Document, Version, Asset, Source). |
| **Dependências proibidas** | Não depende de Index/Embedding para marcar sucesso de preparação. Não libera draft/processing a Publication/Search. |

---

### 2.3 Knowledge Search

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Persistir (como derivado) e servir projeções de recuperação: Index, Embedding; materializar Search Result apenas como efêmero. |
| **Conteúdo lógico** | Embedding, Index; Search Result (não durável padrão). |
| **Limites** | Só opera sobre itens `ready` no Scope. Nunca possui Document/Version. |
| **Dependências permitidas** | Knowledge Core (Chunks/Versions `ready`); sinais de Knowledge Intelligence (Graph-view). |
| **Dependências proibidas** | Não escreve canônico; não acessa Asset como consumo; não é lido diretamente por consumidores externos. |

---

### 2.4 Knowledge Intelligence

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Persistir fatos de organização semântica e projeções relacionais/sintéticas. |
| **Conteúdo lógico** | Subject, Topic, Concept, Relation (fatos); Graph-view (derivado); Summary (derivado versionável). |
| **Limites** | Relations tipadas entre entidades de conhecimento; Graph-view nunca aponta a Asset. Summary nunca substitui Document. |
| **Dependências permitidas** | Knowledge Core (referências por identidade a Document/Chunk/Version); Consumption para Citations de Summary grounded. |
| **Dependências proibidas** | Não muta Version/Chunk; não armazena mastery; não embute Assets. |

---

### 2.5 Knowledge Publication

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Persistir o que torna o conhecimento consumível e rastreável na borda: cutover, citações, anotações, pacotes de consumo, auditoria de publicação. |
| **Conteúdo lógico** | Citation; Annotation; Collection (memberships — também organização, mas ciclo de publicação/filtro); Publication Record (opcional); Retrieval Context (efêmero); ponteiro de `current` coordenado com Core. |
| **Limites** | Citation e Retrieval Context nunca incluem Asset. Collection referencia Documents; não copia canônico. |
| **Dependências permitidas** | Knowledge Core (Version/Chunk ids); Knowledge Search/Intelligence (descoberta/expansão internas via Services). |
| **Dependências proibidas** | Não regenera Embeddings como dono; não redefine verdade canônica; LE/Coach não escrevem nesta unidade como owners. |

---

### 2.6 Knowledge Administration

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Políticas de curadoria, arquivo, merge, auditoria operacional e governança de Workspace/Collections oficiais — como registros e autorizações de ciclo de vida. |
| **Conteúdo lógico** | Políticas de Workspace; histórico de KnowledgeArchived / KnowledgeDeprecated / KnowledgeMerged; trilha administrativa sobre Ingestion Job e Publication Record. |
| **Limites** | Autoriza e audita; não substitui Storage como dono do canônico; não vira repositório paralelo de conteúdo. |
| **Dependências permitidas** | Todas as unidades (leitura/auditoria); escrita apenas em estados de arquivo, políticas e merges governados. |
| **Dependências proibidas** | Não contorna Knowledge Services para consumidores de produto; não hard-delete como fluxo padrão com Citation. |

---

### Dependências entre unidades (permitidas)

```
Administration ──(governa)──▶ Core, Processing, Intelligence, Publication
Processing ──(prepara)──▶ Core (Version/Chunks)
Core ──(alimenta)──▶ Search, Intelligence, Publication
Intelligence ──(sinais)──▶ Search, Publication
Search / Intelligence ──(internos)──▶ Publication (via Services)
```

**Proibido:** Search → escrever Core; Publication → mutar Version `ready`; Intelligence Graph-view → Asset; qualquer unidade ← Learning Engine como writer.

---

## 3. Aggregate Persistence Boundaries

Estabilização da observação do Freeze (KL-02B): Document e Version são **dois Aggregates de persistência** com ownership Storage; Graph, Collection e Annotation permanecem fora do root de preparação.

---

### 3.1 Aggregate Document (Root: Knowledge Document)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Identidade do Document; Workspace; Source (referência); metadados (Title, Document Type, Scope); ponteiro de `current` Version; Publication State do documento; lista de identidades de Versions. |
| **Nunca pertence** | Bytes de Asset; conjunto de Chunks; Embeddings; Index; Relations do Graph; memberships embutidas de Collection; Annotations; Citations. |
| **Consistência** | Uma `current` por Document; Document sempre conhece Source e Workspace; transição de Publication State do documento coordenada no root. |
| **Persistência** | Escrita atômica lógica: criar Document + registrar primeira Version (por identidade); promover/cutover de `current`; deprecar/soft-delete do Document. |
| **Ownership** | Storage. Conteúdo consumível só muda via nova Version (Aggregate Version). |

---

### 3.2 Aggregate Version (Root: Knowledge Version)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Instantâneo da Version; Publication State da Version; Hash/Checksum; Assets de ingestão associados (por identidade/ciclo interno); **Chunks** da Version (composição). |
| **Nunca pertence** | Graph global; Collection; Annotation; Citation (referencia Version, não é interna); Embeddings como verdade (derivados satélite por Chunk); Index; Subject/Topic map. |
| **Consistência** | Todos os Chunks pertencem só a esta Version; ao marcar `ready`, Chunks congelam; ninguém edita Chunks após `ready`. |
| **Persistência** | Fechar preparação (conjunto completo de Chunks) + marcar `ready` é o limite de escrita forte; após `ready`, apenas supersede/deprecate (estado), nunca mutação de conteúdo. |
| **Ownership** | Storage (via Acquisition na criação). |

---

### 3.3 Aggregate Source (Root: Knowledge Source)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Identidade; Source Type; Confidence; política de uso; estado (ativa/descontinuada); Workspace. |
| **Nunca pertence** | Documents embutidos; Assets; Chunks. |
| **Consistência** | Source descontinuada bloqueia nova Ingestion. |
| **Persistência** | Ciclo de vida da procedência independente dos Documents que a referenciam. |
| **Ownership** | Acquisition / Administration. |

---

### 3.4 Aggregate Workspace (Root: Knowledge Workspace)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Identidade; Scope; políticas de visibilidade; estado (ativo/suspenso/arquivado). |
| **Nunca pertence** | Conteúdo canônico dos Documents; Indexes globais cruzando workspaces. |
| **Consistência** | Regras de não-vazamento de escopo. |
| **Persistência** | Fronteira de partição lógica e filtro obrigatório. |
| **Ownership** | Administration / Storage (multitenancy). |

---

### 3.5 Aggregate Collection (Root: Knowledge Collection)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Metadados; Scope; **memberships** (ids de Documents / opcionalmente Version). |
| **Nunca pertence** | Cópia de Chunks/conteúdo; deleção em cascata de Documents ao arquivar. |
| **Consistência** | Membership só a Documents do Workspace autorizado. |
| **Persistência** | Ciclo próprio; referências por identidade. |
| **Ownership** | Organization / Administration. |

---

### 3.6 Aggregate Topic Map (Root: Knowledge Subject / Topic)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Subject; Topics sob Subject; Relations hierárquicas do tipo organização; alinhamentos a Concepts por referência. |
| **Nunca pertence** | Mastery/prioridade; Documents embutidos; Assets. |
| **Consistência** | Hierarquia Subject → Topic sem ciclos inválidos no tipo “pai de”. |
| **Persistência** | Catálogo temático separado do root de preparação. |
| **Ownership** | Organization. |

---

### 3.7 Aggregate Concept (Root: Knowledge Concept)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Identidade; definição curta; aliases (VOs); Confidence; estado (ativo/fundido/arquivado). |
| **Nunca pertence** | Chunk; Asset; Citation (Citations ligam-se a Chunk/Version). |
| **Consistência** | Merge invalida duplicatas sem apagar Citations históricas de Chunks. |
| **Persistência** | Significado atômico compartilhado; referenciado por Relations. |
| **Ownership** | Intelligence / Organization. |

---

### 3.8 Aggregate Annotation (Root: Knowledge Annotation)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Alvo (id Document\|Chunk\|Concept); trecho; autoria; Scope; estado. |
| **Nunca pertence** | Mutação da Version alvo; vazamento de Scope. |
| **Consistência** | Annotation não altera canônico. |
| **Persistência** | Aggregate independente; referência por identidade. |
| **Ownership** | Consumption. |

---

### 3.9 Aggregate Citation (Root: Knowledge Citation)

| Aspecto | Definição lógica |
|---------|------------------|
| **Pertence** | Ids imutáveis de Version (obrigatório) e tipicamente Chunk; Excerpt / Citation Location; contexto de uso; identidade da Citation. |
| **Nunca pertence** | Asset; ponteiro a “current” abstrato; Embedding. |
| **Consistência** | Criada completa; nunca alterada. |
| **Persistência** | Append-only; sobrevive a depreciação; soft-hide ≠ delete. |
| **Ownership** | Consumption. |

---

### 3.10 Capacidades sem Aggregate de longa vida

| Capacidade | Tratamento lógico de persistência |
|------------|-----------------------------------|
| **Embedding / Index** | Satélites derivados por Chunk/Scope; consistência eventual; fora dos Aggregates canônicos |
| **Graph-view** | Projeção reconstruível sobre Relations persistidas |
| **Search Result / Retrieval Context** | Efêmeros; não Aggregates duráveis |
| **Ingestion Job** | Registro de processo (Processing); não Aggregate de negócio canônico |
| **Knowledge Service** | Porta; não unidade de armazenamento |
| **Publication Record** | Registro opcional de auditoria (Publication) |
| **Relation** | Fato leve tipado referenciando Aggregates por identidade (Intelligence) |
| **Summary** | Derivado versionável; âncoras em Citations; não root canônico |

**Regra:** Aggregates referenciam-se por **identidade**, nunca por estrutura interna.

---

## 4. Logical Relationships

### Cadeia principal (canônica → derivados)

```
Workspace
   └── Source
          └── Document
                 └── Version          ← current é papel (1:1 privilegiado)
                        ├── Asset     (origem interna)
                        └── Chunk
                               └── Embedding     (derivado)
                                      └── Index  (derivado, por Scope/capacidade)
                                             └── Graph-view (derivado de Relations)
                                                    └── Search Result / Retrieval Context (efêmeros)
```

### Organização e consumo (paralelos por referência)

```
Subject ──▶ Topic ──▶ Concept
    ▲          ▲         ▲
    └──── Relation (tipada) ──── Document / Chunk / Collection

Collection ──(membership)──▶ Document
Citation ──▶ Version (+ Chunk)
Annotation ──▶ Document | Chunk | Concept
Summary ──(ancora)──▶ Citations ──▶ Version/Chunk
Publication Record ──▶ Document / Version (transição)
Ingestion Job ──▶ Version (+ Asset/Source)
```

### Classificação dos relacionamentos

| Relacionamento | Natureza | Classificação |
|----------------|----------|---------------|
| Workspace → Document | 1:N posse | **Obrigatório** |
| Source → Document | 1:N procedência | **Obrigatório** |
| Document → Version | 1:N composição evolutiva | **Obrigatório** (≥0; consumível só com Version `ready`) |
| Document → current Version | 1:1 papel | **Obrigatório** quando há consumo `current` |
| Version → Chunk | 1:N composição | **Obrigatório** para Version `ready` |
| Version → Asset | 1:N origem | **Obrigatório** na ingestão típica; interno |
| Chunk → Embedding | 1:N derivado | **Opcional** até Search semântica; **reconstruível** |
| Chunk/Document → Topic/Concept | N:N via Relation | **Opcional**; fato quando existe |
| Document ↔ Collection | N:N membership | **Opcional** |
| Subject → Topic | 1:N | **Obrigatório** dentro do Topic Map quando Topic tem pai |
| Citation → Version | N:1 | **Obrigatório** na Citation |
| Citation → Chunk | N:1 | **Fortemente recomendado**; típico |
| Annotation → alvo | N:1 | **Obrigatório** na Annotation |
| Index ← Chunks `ready` | projeção | **Derivado** / **reconstruível** |
| Graph-view ← Relations | projeção | **Derivado** / **reconstruível** |
| Summary ← Chunks+Citations | síntese | **Derivado** / **reconstruível** |
| Search Result / Retrieval Context | snapshot | **Derivado efêmero** / **reconstruível sob demanda** |

### Proibições lógicas de relacionamento

- Graph / Relation → Asset  
- Search Result / Retrieval Context / Citation → Asset  
- Embedding → Document direto (sempre via Chunk)  
- Citation → “current” sem Version concreta  
- Collection → cópia de conteúdo canônico  

---

## 5. Persistência dos Derivados

| Derivado | Dependência do canônico | Reconstrução | Descarte | Regeneração |
|----------|-------------------------|--------------|----------|-------------|
| **Embedding** | Exatamente um Chunk de uma Version; Semantic Space | Sim, a partir do Chunk | Sim — não apaga conhecimento | Novo Embedding; antigo → obsoleto; não muta o anterior |
| **Index** | Chunks/Documents `ready` no Scope | Sim, reprojeção do canônico autorizado | Sim — por Scope/Version depreciada | IndexUpdated; nunca cria verdade nova |
| **Summary** | Chunks selecionados + Citations de Versions | Sim (nova síntese) | Sim — arquivo/curadoria | Nova versão derivada; não edita grounded sem nova âncora |
| **Knowledge Graph View** | Relations ativas + entidades referenciadas | Sim, a partir de Relations | Visão pode ser refeita; Relations invalidam-se como fatos | GraphUpdated; não “apaga o grafo” como se fosse arquivo |
| **Search Result** | Query + Scope + Index/Embedding/Graph internos | Sempre nova Search | Descarte natural | Não se restaura snapshot |
| **Retrieval Context** | Chunks `ready` + Citations + metadados | Remonta via Knowledge Service | Descarte natural; auditoria opcional | Não reabre pacote emitido como mutável |
| **Publication Record** | Document/Version + transição de estado/cutover | Não (é trilha) | Só por política de retenção | Não regenera — novo evento cria novo registro |

### Regras comuns dos derivados

1. Dependem do canônico; em conflito, **Version/Chunk vencem**.  
2. Descarte de derivado **não** autoriza hard delete de canônico citado.  
3. Regeneração **não** exige Asset se Chunks existem; re-chunking exige **nova Version**.  
4. Durante rebuild, intermediários de derivados não liberam draft/processing.  
5. Consumidores externos **nunca** persistem nem leem derivados como API principal — só Knowledge Services.

---

## 6. Ownership da Persistência

| Unidade lógica | Owner | Consumidores autorizados | Consumidores proibidos | Dependências | Responsável pelo ciclo de vida |
|----------------|-------|--------------------------|------------------------|--------------|--------------------------------|
| **Knowledge Core** | Storage (+ Acquisition na entrada) | Organization, Search, Intelligence, Consumption, Admin — via Services / contextos internos | LE, Coach, IA, produto lendo Asset; Search como writer | Scope/Workspace internos | Storage (canônico); Acquisition (registro inicial) |
| **Knowledge Processing** | Acquisition | Storage, Administration, Analytics | Produto/IA como consumidor do job; liberar intermediários | Core (Version, Asset, Source) | Acquisition / Storage (estados do job) |
| **Knowledge Search** | Search | Search interno; Consumption via Services | Consumidores externos no Index/Embedding crus; mutação de Document | Core `ready`; sinais Intelligence | Search (derivados); regeneração sob política |
| **Knowledge Intelligence** | Intelligence / Organization | Search, Consumption, Mapa Mental, Analytics | Relation→Asset; Graph editando Version; LE com mastery | Core por identidade; Citations para Summary grounded | Intelligence / Organization / Administration |
| **Knowledge Publication** | Consumption (+ Storage no cutover) | Coach, IA, LE, geradores, Analytics, Admin | Citation→Asset/current; Annotation mutando Version | Core (Version/Chunk); Search/Intelligence internos | Consumption (Citation/Annotation/Context); Storage (current/cutover); Admin (arquivo) |
| **Knowledge Administration** | Administration | Admin, Analytics; governança de políticas | Hard delete padrão; contorno de Services | Todas (auditoria) | Administration / dono de Workspace |

**Regra universal:** Learning Engine, Coach, Missões, Questões, Flashcards, Resumos e IA são **apenas consumidores** via Knowledge Services — nunca owners de unidade lógica.

---

## 7. Consistência

Sem implementação — apenas política lógica.

### Consistência forte

Aplicável ao **canônico** e às invariantes de Aggregate:

- Criação de Document com Source/Workspace  
- Fechamento de Chunks + Version → `ready` (imutável)  
- Cutover de `current` (uma current; sem dois currents simultâneos)  
- Criação de Citation (completa e imutável)  
- Transições de Publication State que afetam consumibilidade  

### Consistência eventual

Aplicável aos **derivados** após VersionPublished:

- EmbeddingGenerated pode atrasar  
- IndexUpdated pode atrasar  
- Graph-view pode refletir Relations com atraso  
- Search só expõe o que a visão ativa já autoriza — não inventa verdade  

### Sincronização

- Canônico é a referência; derivados sincronizam-se **a partir** dele.  
- Eventos de domínio (VersionPublished, VersionSuperseded, IndexUpdated, GraphUpdated, CitationCreated, IngestionFailed…) acompanham mudanças materiais.  
- Scope é eixo obrigatório de qualquer projeção destinada a consumo.

### Reprocessamento

| Situação | Comportamento lógico |
|----------|----------------------|
| Job falhou (não `ready`) | Novo Ingestion Job ou nova Version; nunca publicar parcial |
| Só derivados incompletos | Rebuild de Embedding/Index/Graph-view **sem** nova Version |
| Conteúdo/chunking mudou | **Nova Version** (canônico mudou) |
| Republicação | Nova Version + cutover; Citations antigas intactas |

### Reconstrução

Rebuild a partir de Version/Chunks `ready` (+ Relations para Graph-view; + Citations para Summary).  
Rebuild **nunca** altera Version `ready` nem Citation.

### Recuperação

| Cenário | Caminho lógico |
|---------|----------------|
| Derivado perdido/corrompido | Regenerar |
| Soft-deleted | Restaurar estado + reindexar; não “desmutar” Version |
| Rollback de `current` | Cutover controlado para Version `ready` anterior; append-only |
| Chunks ausentes | Re-ingestão → **nova Version**, não reparo da antiga |

---

## 8. Evolução

O modelo lógico absorve mudança **sem alteração estrutural** da geografia canônica.

| Evolução | Como o modelo acomoda |
|----------|------------------------|
| **Novos tipos de documentos** | Novo valor de Document Type (VO); mesma cadeia Document→Version→Chunk |
| **Novos Assets** | Novo Asset Type / novo Asset associado à Version; nunca vira superfície de consumo |
| **Novos derivados** | Nova projeção na unidade Search ou Intelligence; sempre descartável/reconstruível; nunca Core |
| **Novos consumidores** | Entram só por Knowledge Services / Publication; zero nova unidade canônica |
| **Novas estratégias de indexação** | Novos Indexes derivados por Scope/capacidade; rebuild; Core intacto |
| **Novos algoritmos de IA** | Novos Semantic Spaces / Summaries / rankings; regeneração de derivados; Retrieval Context remontado; Citations continuam em Version/Chunk |

**Invariante de evolução:** Source → Document → Version → Chunk permanece o eixo; unidades lógicas não se fundem; Aggregates não absorvem Graph/Collection/Annotation no root de preparação.

---

## 9. Auditoria

### Conflitos com o domínio

| Item | Avaliação |
|------|-----------|
| Cadeia canônica | Preservada |
| Version `ready` / Citation imutáveis | Preservadas nos boundaries |
| Document ↔ Version | **Estabilizado:** dois Aggregates de persistência; cutover no Document; Chunks no Version — sem mudar invariantes |
| Embedding ownership Search/Intelligence | Ambos em unidades derivadas internas; sem conflito de regra pública |
| Publication Record opcional | Mantido opcional (KL-02B / KL-09) |

Nenhum conflito de regra com KL-01–KL-03.1.

### Duplicidade de responsabilidades

| Risco | Status |
|-------|--------|
| Core vs Search como verdade | **Separados** |
| Collection vs Graph | Membership intencional vs Relations tipadas |
| Processing vs Publication | Preparar ≠ publicar/`current` |
| Summary vs Document | Derivado vs canônico |

### Dependências cíclicas

Nenhum ciclo de ownership: Processing → Core → Search/Intelligence → Publication.  
Search consome Graph-view; Graph não possui Documents.  
Citation não recria Retrieval Context.

### Limites mal definidos — mitigados

- Version “god aggregate” → Graph/Collection/Annotation **fora**  
- Document `ready` vs Version `ready`/`current` → Document ready = existência de Version ready; current = papel  
- Efêmeros vs canônicos → Search Result / Retrieval Context fora do Core  

### Acoplamentos

| Acoplamento | Status |
|-------------|--------|
| Unidades → Aggregates do domínio | Intencional |
| Consumidores → Knowledge Services | Obrigatório |
| Consumidores → Asset/Index | **Proibido** |
| LE → store lógico | **Proibido** |

### Riscos para futura implementação (modelo físico)

| Risco | Severidade | Mitigação neste modelo |
|-------|------------|------------------------|
| Materializar Index como “tabela canônica” | Alto | Unidade Search = derivado apenas |
| Embutir Chunks no Document sem Version boundary | Médio | Aggregate Version explícito |
| Rigidificar Relation Types no físico cedo demais | Baixo | Relation como fato tipado extensível (KL-06) |
| Persistir Retrieval Context como memória oficial | Médio | Efêmero; auditoria opcional |
| Contorno de Services no acesso físico futuro | Alto | Ownership matrix + KL-02A.3 checklist |

---

## 10. Impacto

| Pergunta | Resposta |
|----------|----------|
| **KL-01 continua válido?** | **Sim.** |
| **KL-02 continua válido?** | **Sim.** |
| **KL-02A continua válido?** | **Sim.** (02A.1, 02A.2, 02A.3) |
| **KL-02B continua válido?** | **Sim.** Observação Document/Version estabilizada aqui **sem** reabrir o freeze. |
| **KL-03.1 continua válido?** | **Sim.** Este documento detalha a geografia lógica da estratégia. |
| **Pendência antes do modelo físico?** | **Pendências conscientes, não bloqueantes:** (1) materialização física das unidades/aggregates; (2) retenção/purge fino de Asset (KL-09); (3) obrigatoriedade operacional de Publication Record; (4) catálogo fino de Relation/Document Types (KL-06) sem rigidificar cedo. Nenhuma exige reabrir domínio nem KL-03.1. |

### Posição no roadmap

```
KL-03.1 Persistence Strategy
    ↓
KL-03.2 Logical Persistence Model   ← este documento
    ↓
KL-03.x Modelo físico de persistência (ainda sob mandato: sem SQL de app neste artefato)
    ↓
KL-04 Pipeline · KL-05 Search · … · KL-10 Gate
```

### Síntese normativa

| Pergunta | Resposta oficial |
|----------|------------------|
| Como o domínio persiste conceitualmente? | Em seis unidades lógicas: Core, Processing, Search, Intelligence, Publication, Administration |
| Onde está a verdade? | Knowledge Core: Source → Document → Version → Chunk |
| Onde estão os derivados? | Search + Intelligence (projeções); Publication para trilha/consumo |
| Qual a fronteira Document/Version? | Document = identidade/`current`; Version = instantâneo + Chunks; Aggregates distintos |
| O que é reconstruível? | Embedding, Index, Graph-view, Summary; Search Result e Retrieval Context sob demanda |
| Quem escreve o quê? | Matriz §6; LE/produto nunca owners |

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-03.2 — Logical Persistence Model*
