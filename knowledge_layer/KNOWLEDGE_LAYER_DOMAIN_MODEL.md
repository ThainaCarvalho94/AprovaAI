# Knowledge Layer — Modelo de Domínio (KL-02)

Documento canônico do **modelo de domínio** da Knowledge Layer do Mentor Concursos.

Continua diretamente o [`KNOWLEDGE_LAYER_ARCHITECTURE.md`](./KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01).

Define entidades, linguagem ubíqua, bounded contexts, agregados, invariantes, ciclos de vida, eventos e casos de uso — **exclusivamente no domínio de negócio**.

Não descreve implementação, persistência, SQL, APIs, pipelines técnicos nem escolha de infraestrutura.

Este documento é a **referência oficial** para toda modelagem futura (persistência, serviços, grafo, busca e integração).

---

## 1. Visão do Domínio

### Qual é o domínio da Knowledge Layer

O domínio da Knowledge Layer é o **conhecimento operacional do Mentor**: tudo o que o sistema precisa conhecer, organizar, versionar, relacionar, recuperar e citar para apoiar estudo, coaching e geração grounded.

Unidade de valor do domínio: transformar material bruto em **conhecimento preparado, rastreável e reutilizável**.

O domínio responde às perguntas:

- O que existe para estudar / citar / recuperar?
- De onde veio?
- Em qual versão é válido?
- Como se relaciona com outros conhecimentos?
- Em qual escopo pode ser visto?
- Como é recuperado sem expor a forma física de entrada?

### O que pertence ao domínio

| Pertence | Motivo |
|----------|--------|
| Origens (Source) | Toda unidade de conhecimento tem procedência |
| Documentos e Versões | Unidade lógica e evolução controlada |
| Assets | Material bruto associado — nunca superfície de consumo |
| Chunks | Unidade atômica recuperável e citável |
| Tópicos, Subjects e Concepts | Organização semântica e alinhamento pedagógico |
| Relações e Graph | Conhecimento não é lista plana |
| Collections e Workspaces | Escopo, agrupamento e fronteiras de visibilidade |
| Citations e Annotations | Rastreabilidade e enriquecimento humano |
| Embeddings e Indexes | Capacidades derivadas de recuperação (conceitos de domínio, não detalhes de engine) |
| Search Result e Retrieval Context | Resultados e pacotes de consumo |
| Knowledge Services | Fronteira pública do domínio |
| Summaries derivados do conhecimento | Sínteses ancoradas em versões/citações |
| Administração / curadoria de conteúdo | Publicar, deprecar, reprocessar, auditar |

### O que não pertence ao domínio

| Não pertence | Dono correto |
|--------------|--------------|
| Prioridade de estudo, mastery, missão do dia | Learning Engine |
| Preparation Index, learning metrics, agenda de revisão | Learning Engine |
| Estratégia pedagógica do Coach | Learning Engine |
| Sessão de estudos (timer, etapas, lifecycle) | Learning Engine / produto |
| Questões, Flashcards e Mapas Mentais como artefatos de produto | Módulos de produto (consomem KL) |
| Autenticação e billing | Plataforma |
| UX de dashboard / missão / prática | Produto |
| Formato de arquivo, path de storage, OCR como tecnologia | Infraestrutura (fora do modelo de domínio) |

### Como o domínio conversa com o Learning Engine

```
Learning Engine                              Knowledge Layer
────────────────                             ───────────────
Decide o que estudar agora            ←──    Oferece o que existe sobre o tema
Monta sinal pedagógico                ←──    Monta Retrieval Context + Citations
Orquestra missão / revisão / coach    ←──    Resolve Document / Chunk / Topic / Version
Nunca armazena documentos             ←──    Nunca calcula prioridade ou mastery
```

Contrato de conversa:

1. O Learning Engine **consulta e consome** Knowledge Services.
2. A Knowledge Layer **não decide** o que o aluno deve estudar.
3. Contextos de IA do produto são a **composição** de sinal de aprendizado (LE) + conhecimento grounded (KL).
4. Nenhum dos dois substitui o outro; nenhum atravessa a fronteira do outro.

---

## 2. Linguagem Ubíqua (Ubiquitous Language)

Vocabulário oficial da Knowledge Layer. Cada termo tem **uma** definição. Sinônimos são proibidos no discurso de domínio.

| Termo | Definição oficial |
|-------|-------------------|
| **Knowledge** | Qualquer unidade de significado operacional gerida pela Knowledge Layer — preparado, versionado, escopado e recuperável. Não é “arquivo”. |
| **Source** | Origem rastreável do conhecimento (órgão, editora, usuário, curadoria Mentor, importação oficial, URL autorizada). Carrega tipo, confiança e política de uso. |
| **Document** | Unidade lógica de material na camada (ex.: apostila, edital, anotação do usuário). É a entidade de negócio; o arquivo é apenas Asset associado. |
| **Asset** | Representação física ou binária ligada a um Document (PDF, imagem, áudio, texto bruto, página renderizada). Alimenta preparação; **nunca** é interface de consumo. |
| **Chunk** | Fragmento semântico estável e recuperável de uma Version de Document. Unidade principal de busca, grounding e Citation. |
| **Collection** | Agrupamento intencional de Documents (e referências correlatas) com propósito de publicação ou estudo (ex.: material oficial do concurso X, biblioteca pessoal). |
| **Workspace** | Fronteira de posse e visibilidade do conhecimento (oficial da plataforma, pessoal do usuário, compartilhado). Todo conhecimento vive em um Workspace. |
| **Topic** | Assunto temático do conhecimento, alinhável à taxonomia pedagógica (assunto/subassunto) ou emergente do conteúdo. |
| **Subject** | Matéria / área ampla de conhecimento (ex.: Direito Administrativo). Nível acima de Topic no alinhamento pedagógico. |
| **Concept** | Unidade semântica atômica de significado (ex.: “princípio da legalidade”). Mais fino que Topic; pode aparecer em vários Documents. |
| **Relation** | Aresta tipada entre entidades de conhecimento (contém, referencia, contradiz, atualiza, equivalente a, pré-requisito de, etc.). |
| **Citation** | Referência explícita e imutável a uma Version (e tipicamente a um Chunk) usada por uma saída consumidora (resposta, resumo, flashcard, missão). |
| **Embedding** | Representação semântica derivada de um Chunk (ou unidade indexável correlata), sempre ligada a uma Version e a um espaço semântico. |
| **Graph** | Visão relacional do conjunto de entidades e Relations da camada. Capacidade de navegação e expansão de contexto. |
| **Version** | Instantâneo imutável de um Document (conteúdo preparado e metadados associados àquele momento). Evolução ocorre por nova Version, nunca por mutação silenciosa. |
| **Annotation** | Enriquecimento humano sobre Document, Chunk ou Concept (nota, destaque, marcação), com escopo e autoria. |
| **Summary** | Síntese derivada de Chunks/Versions selecionados, sempre ancorada em Citations. Não substitui o Document original. |
| **Index** | Visão derivada otimizada para recuperação (lexical, filtrada, estrutural). Não é a verdade canônica. |
| **Search** | Capacidade de descobrir conhecimento por relevância, filtros de escopo e sinais relacionais. Retorna Search Result — nunca Assets. |
| **Search Result** | Conjunto ordenado de itens recuperados (Chunks e metadados), com relevância e Citations candidatas. |
| **Retrieval Context** | Pacote montado para consumo de IA/produto: Chunks selecionados + Citations + metadados de escopo/versão. |
| **Knowledge Service** | Contrato público do domínio. Único ponto pelo qual consumidores interagem com a Knowledge Layer. |
| **Publication State** | Estado de prontidão do conhecimento para consumo: draft, processing, ready, deprecated, deleted. |
| **Scope** | Política de visibilidade: oficial, pessoal ou compartilhado, eventualmente ligada a concurso, usuário ou Collection. |
| **Ingestion** | Processo de domínio que transforma Asset + Source em Document Version preparada (extração → normalização → chunking → indexação conceitual). |
| **Flashcard** | Artefato de produto de memorização. **Fora** do domínio KL; consome Chunks/Citations via Knowledge Services. |
| **Mission** | Unidade pedagógica do dia/plano. **Fora** do domínio KL; associa atividades a Topics/Documents/Chunks. |
| **Coach** | Orientação pedagógica ao aluno. **Fora** do domínio KL; pede Retrieval Context + Citations. |

### Termos proibidos como sinônimos

| Evitar | Usar |
|--------|------|
| “Arquivo” como unidade de consumo | Document / Chunk |
| “PDF da IA” | Retrieval Context + Citations |
| “Conhecimento” e “matéria” indistintos | Knowledge vs Subject |
| “Tópico” e “conceito” indistintos | Topic vs Concept |
| “Índice” como verdade canônica | Index (derivado) vs Document/Version |
| “Versão atual editada in-place” | Nova Version + cutover de current |

---

## 3. Bounded Contexts

O domínio se divide em contextos com responsabilidades claras. Comunicação entre contextos ocorre por linguagem compartilhada e eventos — não por acesso a Assets.

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│   Acquisition    │──▶│     Storage      │──▶│  Organization    │
└──────────────────┘   └──────────────────┘   └────────┬─────────┘
                                                       │
         ┌─────────────────────┬───────────────────────┼───────────────┐
         ▼                     ▼                       ▼               ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐
│    Search       │  │  Intelligence   │  │  Consumption    │  │Administration│
└─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────────┘
```

### 3.1 Knowledge Acquisition

**Responsabilidade:** trazer material para dentro do domínio.

- Registrar Source e Asset
- Iniciar Ingestion
- Acompanhar Publication State até prontidão ou falha
- Garantir que nada intermediário vaze para consumo

**Linguagem-chave:** Source, Asset, Document (draft), Ingestion, Publication State.

### 3.2 Knowledge Storage

**Responsabilidade:** preservar a verdade canônica versionada.

- Document, Version, Asset lifecycle
- Imutabilidade de Version publicada
- Rastreabilidade Source → Document → Version
- Políticas de retenção conceituais (deprecar, soft delete)

**Linguagem-chave:** Document, Version, Asset, Workspace, Scope.

### 3.3 Knowledge Organization

**Responsabilidade:** estruturar significado.

- Subject, Topic, Concept
- Collection e pertencimento
- Relation tipada
- Alinhamento com taxonomia pedagógica sem confundir com mastery

**Linguagem-chave:** Subject, Topic, Concept, Collection, Relation.

### 3.4 Knowledge Search

**Responsabilidade:** descobrir conhecimento relevante.

- Search sobre conhecimento `ready`
- Filtros obrigatórios de Scope/Workspace
- Produção de Search Result
- Combinação de sinais lexicais, semânticos e relacionais (conceitualmente)

**Linguagem-chave:** Search, Search Result, Index, Embedding, Relevance.

### 3.5 Knowledge Intelligence

**Responsabilidade:** enriquecer e relacionar conhecimento além da recuperação simples.

- Manutenção do Graph
- Inferência/curadoria de Relations e Concepts
- Expansão de contexto
- Summaries ancorados
- Sinais de confiança e desambiguação

**Linguagem-chave:** Graph, Relation, Concept, Summary, Confidence.

### 3.6 Knowledge Consumption

**Responsabilidade:** entregar conhecimento pronto aos consumidores sem expor física.

- Knowledge Services
- Retrieval Context
- Citation
- Annotation (leitura/escrita no escopo autorizado)
- Consulta por identidade (≠ Search)

**Linguagem-chave:** Knowledge Service, Retrieval Context, Citation, Annotation.

### 3.7 Administration

**Responsabilidade:** curadoria e operação humana do domínio.

- Publicar, republicar, deprecar, arquivar
- Gerir Collections oficiais e Workspaces
- Auditar origem, versões e falhas de Ingestion
- Autorizar merge/arquivamento de conhecimento

**Linguagem-chave:** Publication State, Collection, Workspace, auditabilidade.

### Mapa de ownership por contexto

| Contexto | Dono principal de |
|----------|-------------------|
| Acquisition | Ingestion, registro inicial |
| Storage | Document, Version, Asset |
| Organization | Subject, Topic, Concept, Collection, Relation |
| Search | Index, Embedding (como capacidade), Search Result |
| Intelligence | Graph, Summary, Relations avançadas |
| Consumption | Knowledge Service, Retrieval Context, Citation, Annotation |
| Administration | Políticas de publicação e curadoria |

---

## 4. Entidades do Domínio

Para cada entidade: objetivo, responsabilidade, identidade, ciclo de vida, atores, dependências, invariantes e exemplos.

### 4.1 Knowledge Workspace

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Delimitar posse e visibilidade do conhecimento. |
| **Responsabilidade** | Agrupar Sources/Documents/Collections sob uma política de Scope. |
| **Identidade** | Identificador estável do workspace (oficial da plataforma, pessoal do usuário, compartilhado de grupo). |
| **Ciclo de vida** | Criado → ativo → suspenso → arquivado. |
| **Quem cria** | Plataforma (oficial), usuário (pessoal), administração (compartilhado). |
| **Quem consome** | Todos os contextos via filtro de Scope. |
| **Quem modifica** | Administration / dono do workspace (políticas, membros conceituais). |
| **Quem remove** | Administration / dono — preferencialmente arquivamento. |
| **Dependências** | Scope; opcionalmente vínculo a concurso ou usuário. |
| **Invariantes** | Todo Document pertence a exatamente um Workspace. Conhecimento pessoal não vaza para workspace alheio. |
| **Exemplos** | Workspace oficial Mentor; workspace pessoal do aluno; workspace da turma compartilhável. |

### 4.2 Knowledge Source

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Garantir procedência e confiança. |
| **Responsabilidade** | Identificar origem, tipo e política de uso. |
| **Identidade** | Identificador estável da origem. |
| **Ciclo de vida** | Registrada → ativa → descontinuada. |
| **Quem cria** | Acquisition / Administration / usuário (fonte pessoal). |
| **Quem consome** | Storage, Consumption (metadados de Citation), Analytics. |
| **Quem modifica** | Administration (confiança, política); usuário só na própria fonte. |
| **Quem remove** | Administration — com impacto em elegibilidade de grounding. |
| **Dependências** | Workspace. |
| **Invariantes** | Sem Source, Document não é elegível para Citation de IA. Source descontinuada não autoriza nova Ingestion. |
| **Exemplos** | CESPE; editora X; upload do usuário; curadoria Mentor. |

### 4.3 Knowledge Document

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Representar a unidade lógica de material. |
| **Responsabilidade** | Carregar metadados de negócio, Workspace, Source, current Version e Publication State. |
| **Identidade** | Identificador estável do Document (independente de Version). |
| **Ciclo de vida** | Criado (draft) → processing → ready → deprecated → deleted (soft). |
| **Quem cria** | Acquisition (upload/importação) / Administration. |
| **Quem consome** | Organization, Search, Consumption, LE e produtos via Services. |
| **Quem modifica** | Storage (metadados); conteúdo só via nova Version. |
| **Quem remove** | Administration / dono no escopo — soft delete padrão. |
| **Dependências** | Workspace, Source; possui Versions; pode pertencer a Collections. |
| **Invariantes** | Possui pelo menos uma Source. Possui zero ou mais Versions; só é consumível com Version `ready`. |
| **Exemplos** | “Edital Concurso Y”; “Apostila Licitações Cap. 3”; “Anotações do aluno sobre Atos”. |

### 4.4 Knowledge Asset

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Representar o material bruto de entrada. |
| **Responsabilidade** | Associar a forma física ao Document/Version sem ser consumível. |
| **Identidade** | Identificador estável do Asset. |
| **Ciclo de vida** | Recebido → em uso na Ingestion → retido → purged (política). |
| **Quem cria** | Acquisition. |
| **Quem consome** | Somente pipeline de Ingestion (interno ao domínio). |
| **Quem modifica** | Não; substituição gera novo Asset. |
| **Quem remove** | Storage/Administration conforme retenção — sem quebrar Citations históricas. |
| **Dependências** | Document (e tipicamente uma Version de ingestão). |
| **Invariantes** | Nenhum consumidor externo acessa Asset. Asset não aparece em Search Result. |
| **Exemplos** | PDF do edital; imagem escaneada; transcript de aula. |

### 4.5 Knowledge Chunk

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Ser a unidade atômica de conhecimento recuperável. |
| **Responsabilidade** | Guardar trecho normalizado, posição, metadados e vínculos temáticos. |
| **Identidade** | Identificador estável do Chunk dentro de uma Version. |
| **Ciclo de vida** | Criado na preparação da Version → indexado → ativo enquanto Version `ready` → retirado de índices se Version depreca. |
| **Quem cria** | Ingestion (Chunking) sob Storage. |
| **Quem consome** | Search, Intelligence, Consumption, todos os geradores via Services. |
| **Quem modifica** | Nunca in-place após publicação; nova Version gera novos Chunks. |
| **Quem remove** | Com a Version (derivado); não removido isoladamente se citado. |
| **Dependências** | Exatamente um Document Version; pode ligar-se a Topics/Concepts. |
| **Invariantes** | Pertence a exatamente um Document (via exatamente uma Version). Sem Chunk não há Embedding. |
| **Exemplos** | Parágrafo sobre anulação de ato; trecho do edital sobre vagas. |

### 4.6 Knowledge Topic

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Organizar conhecimento por assunto. |
| **Responsabilidade** | Conectar Documents/Chunks à estrutura temática (e à taxonomia pedagógica quando alinhado). |
| **Identidade** | Identificador estável do Topic no domínio de conhecimento. |
| **Ciclo de vida** | Criado (curado ou emergente) → ativo → fundido/arquivado. |
| **Quem cria** | Organization / Intelligence / Administration. |
| **Quem consome** | Search, Graph, LE (para “sobre o que”), Mapa Mental, Missões. |
| **Quem modifica** | Organization / Administration. |
| **Quem remove** | Administration (merge/arquivo) — preservando Relations históricas quando necessário. |
| **Dependências** | Opcionalmente Subject pai; Relations com Documents/Chunks/Concepts. |
| **Invariantes** | Topic não carrega mastery nem prioridade de aluno. |
| **Exemplos** | “Licitações”; “Controle de constitucionalidade”. |

### 4.7 Knowledge Subject

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Representar a matéria / área ampla. |
| **Responsabilidade** | Agrupar Topics e servir de eixo de filtro e alinhamento pedagógico. |
| **Identidade** | Identificador estável da matéria no domínio de conhecimento. |
| **Ciclo de vida** | Criado → ativo → arquivado. |
| **Quem cria** | Organization / Administration (catálogo). |
| **Quem consome** | Search, Collections, LE (filtro), produto. |
| **Quem modifica** | Administration. |
| **Quem remove** | Administration (arquivo). |
| **Dependências** | Workspace/catálogo; contém Topics. |
| **Invariantes** | Subject ≠ progresso do aluno. Alinhamento com catálogo pedagógico é referência, não ownership de learning. |
| **Exemplos** | “Direito Administrativo”; “Raciocínio Lógico”. |

### 4.8 Knowledge Concept

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Capturar significado atômico reutilizável. |
| **Responsabilidade** | Permitir desambiguação, Relations finas e grounding preciso. |
| **Identidade** | Identificador estável do Concept. |
| **Ciclo de vida** | Detectado/curado → ativo → fundido → arquivado. |
| **Quem cria** | Intelligence / Organization / curadoria. |
| **Quem consome** | Graph, Search, IA, Mapa Mental, geradores. |
| **Quem modifica** | Organization / Administration. |
| **Quem remove** | Merge/arquivo sob Administration. |
| **Dependências** | Pode ligar-se a vários Topics, Chunks e Documents. |
| **Invariantes** | Concept não substitui Chunk; não possui Asset. |
| **Exemplos** | “Princípio da legalidade”; “Autotutela”. |

### 4.9 Knowledge Relation

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Explicitar vínculo tipado entre entidades. |
| **Responsabilidade** | Formar a base do Graph. |
| **Identidade** | Identificador da aresta (origem, destino, tipo). |
| **Ciclo de vida** | Criada → ativa → invalidada/arquivada. |
| **Quem cria** | Organization / Intelligence / Administration / Ingestion (relações estruturais). |
| **Quem consome** | Graph, Search (sinais), Consumption (expansão). |
| **Quem modifica** | Tipo/confiança podem ser curados; aresta publicada não vira outro tipo silenciosamente — invalida e recria. |
| **Quem remove** | Intelligence / Administration. |
| **Dependências** | Duas entidades do domínio + tipo de Relation. |
| **Invariantes** | Nunca aponta para Asset ou path físico. Sempre tipada. |
| **Exemplos** | Document A “atualiza” Document B; Chunk “trata de” Concept C; Topic “pré-requisito de” Topic D. |

### 4.10 Knowledge Collection

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Agrupar conhecimento para um propósito. |
| **Responsabilidade** | Definir conjunto publicável e filtros de consumo. |
| **Identidade** | Identificador estável da Collection. |
| **Ciclo de vida** | Criada → publicada → atualizada → arquivada. |
| **Quem cria** | Usuário / Administration. |
| **Quem consome** | Search, Consumption, produto, LE (escopo). |
| **Quem modifica** | Dono / Administration (membros Documents). |
| **Quem remove** | Dono / Administration (arquivo). |
| **Dependências** | Workspace; contém referências a Documents (e opcionalmente Topics). |
| **Invariantes** | Collection não copia conteúdo; referencia Documents/Versions. |
| **Exemplos** | “Material oficial Concurso X”; “Minha biblioteca de Constitucional”. |

### 4.11 Knowledge Version

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Congelar um instantâneo consumível do Document. |
| **Responsabilidade** | Garantir imutabilidade, citabilidade e cutover de current. |
| **Identidade** | Identificador estável da Version (Document + número/ordem). |
| **Ciclo de vida** | Criada (draft/processing) → ready → superseded / deprecated. |
| **Quem cria** | Storage via Acquisition (nova ingestão/revisão). |
| **Quem consome** | Chunks, Citations, Search, Consumption. |
| **Quem modifica** | Ninguém após `ready`. |
| **Quem remove** | Soft via depreciação; hard só sob política extrema. |
| **Dependências** | Document; Asset(s) de origem; produz Chunks. |
| **Invariantes** | Version `ready` é imutável. Citation sempre aponta para Version específica. |
| **Exemplos** | Edital v1; Edital v2 após retificação. |

### 4.12 Knowledge Citation

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Tornar rastreável qualquer uso do conhecimento. |
| **Responsabilidade** | Ligar saída do consumidor a Version/Chunk. |
| **Identidade** | Identificador estável da Citation. |
| **Ciclo de vida** | Criada no momento do uso → permanente para auditoria (mesmo se origem depreca). |
| **Quem cria** | Consumption (ao montar Retrieval Context ou registrar uso). |
| **Quem consome** | Coach, IA, Resumos, Flashcards, Questões, Analytics, auditoria. |
| **Quem modifica** | Ninguém (imutável). |
| **Quem remove** | Não remove no fluxo padrão; pode ser ocultada de UI, não apagada da trilha. |
| **Dependências** | Version obrigatória; Chunk fortemente recomendado; Document derivado. |
| **Invariantes** | Sempre Version específica. Nunca aponta para Asset. |
| **Exemplos** | Citação do chunk X na resposta do Coach; âncora do flashcard Y. |

### 4.13 Knowledge Annotation

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Enriquecer conhecimento com marcações humanas. |
| **Responsabilidade** | Guardar nota/destaque com autoria e escopo. |
| **Identidade** | Identificador estável da Annotation. |
| **Ciclo de vida** | Criada → editada → arquivada/removida no escopo do autor. |
| **Quem cria** | Usuário / curador (Consumption). |
| **Quem consome** | O próprio autor, curadoria, eventualmente Search no escopo. |
| **Quem modifica** | Autor / curador autorizado. |
| **Quem remove** | Autor / Administration. |
| **Dependências** | Alvo: Document, Chunk ou Concept; Workspace/Scope. |
| **Invariantes** | Annotation pessoal não vaza de Scope. Não altera Version. |
| **Exemplos** | Destaque do aluno em um Chunk; nota de curadoria em Concept. |

### 4.14 Knowledge Embedding

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Representar semanticamente um Chunk para recuperação. |
| **Responsabilidade** | Existir como derivado versionado do Chunk em um espaço semântico. |
| **Identidade** | Identificador do Embedding (Chunk + espaço semântico + Version). |
| **Ciclo de vida** | Gerado após Chunk ready → ativo → regenerado em novo espaço/versão de modelo conceitual → obsoleto. |
| **Quem cria** | Search/Intelligence como capacidade interna pós-chunking. |
| **Quem consome** | Search (semântico); nunca o produto diretamente como “vetor cru” obrigatório. |
| **Quem modifica** | Não; regeneração cria novo Embedding. |
| **Quem remove** | Com obsolescência do Chunk/espaço. |
| **Dependências** | Exatamente um Chunk (de uma Version). |
| **Invariantes** | Embedding nunca existe sem Chunk. Embedding não é verdade canônica. |
| **Exemplos** | Embedding do chunk sobre autotutela no espaço semântico vigente. |

### 4.15 Knowledge Index

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Viabilizar recuperação eficiente. |
| **Responsabilidade** | Manter visão derivada lexical/filtrada/estrutural do conhecimento `ready`. |
| **Identidade** | Identidade do índice por escopo/capacidade. |
| **Ciclo de vida** | Construído → atualizado com Versions → parcialmente invalidado em depreciação. |
| **Quem cria** | Search (capacidade interna). |
| **Quem consome** | Search apenas. |
| **Quem modifica** | Search (reconstrução derivada). |
| **Quem remove** | Com remoção de visibilidade de Versions. |
| **Dependências** | Documents/Chunks `ready`, Scope. |
| **Invariantes** | Index não substitui Document/Version. Consumidores não acessam Index diretamente. |
| **Exemplos** | Índice lexical do workspace oficial; índice filtrado por concurso. |

### 4.16 Knowledge Graph

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Expor a rede de Relations como capacidade de domínio. |
| **Responsabilidade** | Navegação, expansão de contexto, desambiguação e descoberta. |
| **Identidade** | Visão do grafo em um Workspace/Scope (ou fatia). |
| **Ciclo de vida** | Atualizado continuamente com Relations → revisões de curadoria. |
| **Quem cria** | Intelligence a partir de Relations. |
| **Quem consome** | Search (sinais), Consumption (expansão), Mapa Mental, Analytics. |
| **Quem modifica** | Intelligence / Administration (via Relations). |
| **Quem remove** | Não se “apaga o grafo”; invalidam-se Relations. |
| **Dependências** | Relations entre Document, Chunk, Topic, Subject, Concept, Collection. |
| **Invariantes** | Graph nunca aponta para Assets ou arquivos. |
| **Exemplos** | Expansão de “Licitações” para Concepts e Chunks relacionados. |

### 4.17 Knowledge Service

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Ser a fronteira pública do domínio. |
| **Responsabilidade** | Expor ingestão, consulta, Search, Retrieval Context, Citation, versionamento e administração. |
| **Identidade** | Capacidade/contrato nomeado (não é “classe técnica” — é porta de domínio). |
| **Ciclo de vida** | Estável evolutivo; contratos versionados conceitualmente. |
| **Quem cria** | Definição arquitetural da camada. |
| **Quem consome** | LE, Coach, Missões, Questões, Flashcards, Mapa Mental, Resumos, Busca, Analytics, IA, Admin. |
| **Quem modifica** | Governança da Knowledge Layer (KL-07/KL-09). |
| **Quem remove** | Não; deprecia contratos com migração. |
| **Dependências** | Todos os contextos internos. |
| **Invariantes** | Único ponto de integração. Nenhum consumidor contorna Service para Asset/Index. |
| **Exemplos** | “buscar conhecimento”; “montar retrieval context”; “registrar citation”. |

### 4.18 Knowledge Search Result

| Campo | Definição |
|-------|-----------|
| **Objetivo** | Materializar o resultado de uma Search. |
| **Responsabilidade** | Entregar itens ordenados (Chunks + metadados + relevância) e Citations candidatas. |
| **Identidade** | Identidade da execução de busca (consulta + escopo + ranking). |
| **Ciclo de vida** | Efêmero: criado na Search → consumido → descartável (pode ser auditado). |
| **Quem cria** | Search via Knowledge Service. |
| **Quem consome** | Produto de busca, Consumption, IA, Analytics. |
| **Quem modifica** | Ninguém (snapshot do ranking). |
| **Quem remove** | Expiração natural. |
| **Dependências** | Query, Scope, Index/Embedding/Graph (internos). |
| **Invariantes** | Nunca contém Assets. Só itens `ready` e autorizados pelo Scope. |
| **Exemplos** | Top N chunks sobre “anulação de ato” no workspace do concurso. |

### 4.19 Entidades adicionais necessárias

#### Knowledge Retrieval Context

Pacote de consumo para IA/produto: Chunks selecionados + Citations + metadados de Version/Scope/Subject/Topic. Criado por Consumption; imutável após emissão; nunca inclui Assets.

#### Knowledge Summary

Síntese derivada ancorada em Citations de Versions específicas. Criada por Intelligence/Consumption; versionável; não substitui Document.

#### Knowledge Ingestion Job (conceito de processo)

Execução de domínio da preparação de uma Version. Estados alinhados a Publication State. Não é consumidor; é orquestração interna de Acquisition → Storage.

#### Knowledge Publication Record (opcional de auditoria)

Registro de mudança de Publication State / cutover de current. Serve Administration e Analytics.

---

## 5. Value Objects

Value Objects não possuem identidade própria; são definidos por seus atributos. Dois com os mesmos valores são indistinguíveis.

| Value Object | Por que é VO |
|--------------|--------------|
| **Title** | Nome descritivo; troca de título não cria nova entidade. |
| **Hash / Checksum** | Valor de integridade do Asset/conteúdo; igualdade por valor. |
| **Language** | Idioma do conteúdo; atributo descritivo. |
| **Document Type** | Classificação (edital, apostila, lei, anotação, transcript…). |
| **Source Type** | Classificação da origem (órgão, editora, usuário, curadoria…). |
| **Category** | Classificação auxiliar de negócio. |
| **Tags** | Conjunto de rótulos; igualdade por conjunto. |
| **Relevance** | Pontuação/ordem de um item em Search Result. |
| **Confidence** | Grau de confiança de Source, Relation ou Concept. |
| **Position** | Localização do Chunk no Document (ordem/offset lógico). |
| **Page** | Referência de página quando aplicável; descritiva. |
| **Excerpt (Trecho)** | Texto curto citável; valor, não identidade. |
| **Scope** | Política de visibilidade (oficial/pessoal/compartilhado + eixos). |
| **Publication State** | Estado enumerado de prontidão. |
| **Relation Type** | Tipo da aresta (contém, referencia, contradiz…). |
| **Version Number** | Ordenação/identidade ordinal dentro do Document (como valor). |
| **Semantic Space** | Identidade conceitual do espaço de Embeddings (modelo/espaço). |
| **Workspace Role** | Papel do ator no Workspace (dono, curador, leitor). |
| **Time Stamp de domínio** | Instantes de criação/publicação como valores. |
| **Query** | Expressão de Search (texto/filtros) como valor da consulta. |
| **Ranking Signal** | Sinal parcial usado no ordenamento (lexical/semântico/grafo). |

Regras:

- VOs são imutáveis após criação na prática de domínio (substituição, não edição parcial ambígua).
- VOs não têm ciclo de vida independente.
- Persistência futura deve preservar semântica de igualdade por valor — mas isso é preocupação de KL-03, não deste documento.

---

## 6. Agregados (Aggregates)

### 6.1 Aggregate Document (Root: Knowledge Document)

**Objetos internos:** Versions, referência a Source, metadados (Title, Document Type, Scope), ponteiro de current Version, Publication State do documento.

**Consistência:**

- Um Document sempre conhece sua Source e Workspace.
- Só uma Version é `current` por vez.
- Transição de Publication State é coordenada no root.

**Limite transacional:** criar Document + primeira Version draft; promover current; deprecar Document.

**Por que existe:** o Document é a unidade de identidade de negócio que sobrevive a múltiplas Versions.

### 6.2 Aggregate Version (Root: Knowledge Version) — *ou* Version como entidade interna forte do Document

**Decisão de domínio:** Version é **Aggregate Root derivado** quando o volume de Chunks exige consistência local da preparação.

**Objetos internos:** Chunks da Version, Assets de ingestão associados, Publication State da Version, Hash/Checksum.

**Consistência:**

- Todos os Chunks de uma Version pertencem só a ela.
- Version `ready` congela Chunks.
- Embedding é derivado por Chunk, mas a prontidão semântica da Version é governada aqui.

**Limite transacional:** fechar preparação (chunking completo) e marcar `ready`; nunca editar Chunks de Version ready.

**Por que existe:** imutabilidade e citabilidade exigem fronteira clara em torno do instantâneo.

### 6.3 Aggregate Source (Root: Knowledge Source)

**Objetos internos:** Source Type, Confidence, política de uso.

**Consistência:** Source ativa/descontinuada afeta elegibilidade de nova Ingestion.

**Por que existe:** procedência é conceito autônomo reutilizado por muitos Documents.

### 6.4 Aggregate Workspace (Root: Knowledge Workspace)

**Objetos internos:** Scope, políticas de visibilidade, Collections oficiais do workspace.

**Consistência:** regras de vazamento de escopo.

**Por que existe:** multitenancy de conhecimento.

### 6.5 Aggregate Collection (Root: Knowledge Collection)

**Objetos internos:** memberships (referências a Documents), metadados, Scope.

**Consistência:** membership referencia Documents existentes no Workspace autorizado.

**Por que existe:** agrupamento intencional com ciclo de vida próprio.

### 6.6 Aggregate Topic Map (Root: Knowledge Subject ou Knowledge Topic)

**Objetos internos:** Topics sob Subject; alinhamentos a Concepts; Relations hierárquicas.

**Consistência:** hierarquia Subject → Topic sem ciclos inválidos no tipo “pai de”.

**Por que existe:** organização temática coerente sem misturar com Document storage.

### 6.7 Aggregate Concept (Root: Knowledge Concept)

**Objetos internos:** definições curtas, aliases como VOs, Confidence.

**Consistência:** merge de Concepts invalida duplicatas sem apagar Citations históricas ligadas a Chunks.

**Por que existe:** significado atômico compartilhado entre Documents.

### 6.8 Aggregate Annotation (Root: Knowledge Annotation)

**Objetos internos:** alvo (referência), trecho, autoria, Scope.

**Consistência:** Annotation não muta Version alvo.

**Por que existe:** enriquecimento humano com ownership claro.

### 6.9 Aggregate Citation (Root: Knowledge Citation)

**Objetos internos:** referências imutáveis a Version/Chunk, Excerpt, contexto de uso.

**Consistência:** criada completa e nunca alterada.

**Por que existe:** trilha de auditoria independente do ciclo de vida de UI.

### 6.10 Capacidades não-agregado (ou agregados técnicos de domínio)

| Capacidade | Tratamento |
|------------|------------|
| **Graph** | Visão sobre Relations; Relation pode ser entidade leve referenciando agregados |
| **Index / Embedding** | Derivados; consistência eventual aceitável após Version `ready` |
| **Search Result / Retrieval Context** | Objetos de aplicação de domínio efêmeros, não Aggregates de longa vida |
| **Knowledge Service** | Porta, não Aggregate |

### Regra de referência entre agregados

Agregados referenciam-se por **identidade**, nunca por estrutura interna.  
Ex.: Citation guarda id de Version/Chunk; Collection guarda ids de Documents; Graph não embute Assets.

---

## 7. Relacionamentos

### Diagrama conceitual principal

```
Workspace 1 ── * Document
Workspace 1 ── * Collection
Workspace 1 ── * Source

Source 1 ── * Document

Document 1 ── * Version
Document 1 ── (current) ── 1 Version
Document * ── * Collection          (membership)
Document * ── * Topic               (Relation tipada)
Document * ── * Concept             (Relation tipada)

Version 1 ── * Asset                (origem da ingestão)
Version 1 ── * Chunk                (composição)
Version 1 ── * Citation             (referenciada por)

Chunk 1 ── * Embedding              (composição derivada)
Chunk * ── * Topic / Concept        (Relation)
Chunk 1 ── * Annotation
Chunk 1 ── * Citation

Subject 1 ── * Topic
Topic * ── * Concept
Entity * ── * Entity                via Relation (Graph)

Collection * ── * Document
Annotation * ── 1 alvo (Document|Chunk|Concept)

Search ── produz ── Search Result ── contém ── Chunks
Knowledge Service ── monta ── Retrieval Context ── contém ── Chunks + Citations
Summary ── ancora em ── Citations
```

### Cardinalidades

| Relação | Tipo | Natureza |
|---------|------|----------|
| Workspace → Document | 1 : N | agregação de posse |
| Source → Document | 1 : N | referência obrigatória |
| Document → Version | 1 : N | composição de evolução |
| Document → current Version | 1 : 1 | referência privilegiada |
| Version → Chunk | 1 : N | **composição** |
| Version → Asset | 1 : N | agregação de origem |
| Chunk → Embedding | 1 : N | composição derivada (por espaço semântico) |
| Document ↔ Collection | N : N | membership (referência) |
| Subject → Topic | 1 : N | composição organizacional |
| Topic ↔ Concept | N : N | Relation |
| Chunk ↔ Topic/Concept | N : N | Relation |
| Citation → Version | N : 1 | referência imutável |
| Citation → Chunk | N : 1 (típica) | referência imutável |
| Annotation → alvo | N : 1 | referência |
| Relation | N : N tipada | aresta do Graph |

### Dependências vs composições vs referências

| Padrão | Significado no domínio |
|--------|------------------------|
| **Composição** | Filho não existe sem o pai (Chunk sem Version; Version sem Document) |
| **Agregação** | Pai organiza filhos com ciclo de vida parcialmente independente (Collection–Document) |
| **Referência** | Ligação por identidade sem ownership (Citation→Version; Relation) |
| **Derivação** | Existência dependente e recalculável (Embedding, Index, Summary) |

### Proibições de relacionamento

- Graph/Relation → Asset
- Search Result → Asset
- Retrieval Context → Asset
- Embedding → Document direto (sempre via Chunk)
- Citation → “current” abstrato sem Version concreta

---

## 8. Ciclo de Vida

### 8.1 Documento

```
Criação (com Source + Workspace + Asset)
        ↓
Draft / Processing (Ingestion)
        ↓
Ready (current Version pronta)
        ↓
Atualização ⇒ nova Version (processing → ready) ⇒ cutover de current
        ↓
Deprecated (sai de Search ativa)
        ↓
Deleted soft (auditoria e Citations preservadas)
```

Regras: intermediários não são consumíveis; exclusão hard não é padrão.

### 8.2 Chunk

```
Nascido na preparação de uma Version
        ↓
Indexado / embutido semanticamente
        ↓
Ativo enquanto Version ready e no Scope
        ↓
Removido dos índices se Version depreca
        ↓
Permanece referenciável por Citation histórica
```

Chunks não migram entre Documents. Nova Version ⇒ novos Chunks.

### 8.3 Version

```
Criada (draft)
        ↓
Processing (Ingestion completa)
        ↓
Ready (imutável daqui em diante)
        ↓
Current (zero ou uma por Document)
        ↓
Superseded (deixou de ser current) ou Deprecated
```

Nunca editada após Ready.

### 8.4 Embedding

```
Chunk ready
        ↓
Embedding gerado no Semantic Space vigente
        ↓
Usado em Search semântica
        ↓
Obsoleto se espaço muda ou Chunk sai de circulação ativa
        ↓
Regeneração cria novo Embedding (não muta o antigo)
```

### 8.5 Graph

```
Relations criadas (Ingestion, curadoria, Intelligence)
        ↓
Graph reflete Relations ativas no Scope
        ↓
Atualização contínua (GraphUpdated)
        ↓
Invalidação de Relations remove caminhos
        ↓
Graph nunca “possui” arquivos
```

### 8.6 Citation

```
Criada no uso (Retrieval Context / registro de geração)
        ↓
Imutável
        ↓
Sobrevive a depreciação da Version
        ↓
Não é apagada no fluxo padrão
```

### 8.7 Annotation

```
Criada no alvo (Chunk/Document/Concept)
        ↓
Editável pelo autor no Scope
        ↓
Arquivada ou removida
        ↓
Não altera Version alvo
```

### 8.8 Collection

```
Criada no Workspace
        ↓
Memberships adicionados/removidos (referências)
        ↓
Publicada / usada em filtros de Search
        ↓
Atualizada (CollectionUpdated)
        ↓
Arquivada
```

Collection não deleta Documents membros ao ser arquivada.

---

## 9. Regras de Negócio

### Origem e escopo

1. Todo conhecimento possui Origin via **Source**.
2. Todo Document pertence a exatamente um **Workspace**.
3. Todo conhecimento possui **Scope** explícito (oficial / pessoal / compartilhado).
4. Conhecimento pessoal não é visível fora do Workspace autorizado.
5. Sem Source elegível, conhecimento não entra em grounding de IA.

### Documento, versão e asset

6. Todo Document possui pelo menos uma Source.
7. Conteúdo consumível existe somente como **Version** `ready`.
8. Uma Version **nunca** é alterada após `ready`.
9. Atualização de material cria **nova Version**, não mutação.
10. Apenas uma Version é `current` por Document.
11. Asset alimenta Ingestion; nunca é retornado a consumidores.
12. Substituição de arquivo cria novo Asset.

### Chunks e derivados

13. Todo Chunk pertence a exatamente um Document (via exatamente uma Version).
14. Chunks não são compartilhados entre Documents.
15. Embedding pertence a exatamente um Chunk.
16. Embedding nunca existe sem Chunk.
17. Index é derivado; não é fonte da verdade.
18. Summary é derivado e exige Citations.

### Organização e grafo

19. Subject não armazena progresso de aprendizado.
20. Topic não decide prioridade de estudo.
21. Relation é sempre tipada.
22. Graph **nunca** aponta diretamente para Assets/arquivos.
23. Collection referencia Documents; não duplica conteúdo canônico.

### Citação, anotação e consumo

24. Citation sempre aponta para uma Version específica.
25. Citation é imutável.
26. Annotation não modifica Version.
27. Search Result contém apenas itens `ready` e autorizados pelo Scope.
28. Retrieval Context nunca inclui Assets.
29. Estados intermediários (draft/processing) **não** são consumíveis por produto/IA.

### Fronteira

30. Todos os consumidores usam **Knowledge Services**.
31. Learning Engine não implementa Knowledge Layer.
32. IA nunca acessa Assets diretamente.
33. Nada Duplicado como verdade canônica: derivados podem existir; verdades divergentes sem necessidade são proibidas.
34. Exclusão padrão é soft; Citations históricas preservam referência mínima.

---

## 10. Eventos de Domínio

| Evento | Quando ocorre |
|--------|---------------|
| **DocumentUploaded** | Material bruto associado e Document criado/iniciado no Workspace. |
| **SourceRegistered** | Nova Source disponível para Ingestion. |
| **IngestionStarted** | Ingestion Job inicia para uma Version. |
| **DocumentProcessed** | Pipeline de preparação concluiu com sucesso para a Version. |
| **OCRCompleted** | Extração visual necessária foi concluída (fato de domínio da preparação). |
| **NormalizationCompleted** | Conteúdo canônico pronto para chunking. |
| **ChunkCreated** | Um ou mais Chunks foram gerados para a Version. |
| **EmbeddingGenerated** | Embedding criado para Chunk no Semantic Space. |
| **IndexUpdated** | Visão de recuperação atualizada após mudança `ready`/depreciação. |
| **GraphUpdated** | Relations ativas alteraram a visão do Graph. |
| **RelationCreated** | Nova Relation tipada estabelecida. |
| **VersionCreated** | Nova Version (draft/processing) criada para um Document. |
| **VersionPublished** | Version tornou-se `ready` (e potencialmente current). |
| **VersionSuperseded** | Version deixou de ser current por cutover. |
| **CitationCreated** | Consumo registrou Citation imutável. |
| **AnnotationCreated** / **AnnotationUpdated** | Usuário/curador criou ou editou Annotation. |
| **CollectionCreated** / **CollectionUpdated** | Collection criada ou memberships/metadados alterados. |
| **SearchExecuted** | Search realizada em um Scope (auditoria/analytics). |
| **RetrievalContextBuilt** | Pacote de consumo montado para IA/produto. |
| **SummaryGenerated** | Summary derivado ancorado em Citations. |
| **KnowledgeMerged** | Concepts/Topics/Documents duplicados fundidos sob curadoria. |
| **KnowledgeArchived** | Document/Collection/Workspace arquivado (sai de consumo ativo). |
| **KnowledgeDeprecated** | Conhecimento marcado deprecated e removido de índices ativos. |
| **IngestionFailed** | Preparação não alcançou `ready`; Document permanece não consumível. |

Eventos são fatos de negócio. Consumidores externos reagem via Integration (KL-08), não escutando storage.

---

## 11. Casos de Uso

### UC-01 — Enviar documento

**Atores:** Usuário / Administration  
**Fluxo:** Source (existente ou nova) → Asset → Document + Version draft → IngestionStarted  
**Entidades:** Workspace, Source, Asset, Document, Version, Ingestion Job  
**Resultado:** DocumentUploaded; estados intermediários não consumíveis

### UC-02 — Atualizar documento

**Atores:** Dono / Administration  
**Fluxo:** Novo Asset e/ou revisão → VersionCreated → reprocessamento → VersionPublished → cutover  
**Entidades:** Document, Version, Asset, Chunks novos  
**Resultado:** Citations antigas permanecem na Version anterior

### UC-03 — Criar nova versão

**Atores:** Storage via Acquisition  
**Fluxo:** Explicitação de Version n+1, preparação completa, publicação  
**Entidades:** Document, Version, Chunk, Embedding, Index, Graph  
**Eventos:** VersionCreated, DocumentProcessed, VersionPublished

### UC-04 — Pesquisar conhecimento

**Atores:** Produto Busca / qualquer consumidor via Service  
**Fluxo:** Query + Scope → Search → Search Result  
**Entidades:** Search Result, Chunk, Topic, Collection, Index/Embedding/Graph (internos)  
**Invariante:** sem Assets na resposta

### UC-05 — Gerar resposta para IA

**Atores:** Coach / IA / LE  
**Fluxo:** pedido de contexto → Search + expansão Graph → Retrieval Context + Citations  
**Entidades:** Retrieval Context, Chunk, Citation, Version, Topic/Concept  
**Invariante:** IA só vê Retrieval Context

### UC-06 — Relacionar conceitos

**Atores:** Intelligence / Administration / Organization  
**Fluxo:** selecionar entidades → criar Relation tipada → GraphUpdated  
**Entidades:** Concept, Topic, Document, Relation, Graph

### UC-07 — Adicionar anotação

**Atores:** Usuário / curador  
**Fluxo:** escolher alvo → criar Annotation no Scope  
**Entidades:** Annotation, Chunk/Document/Concept, Workspace

### UC-08 — Criar coleção

**Atores:** Usuário / Administration  
**Fluxo:** criar Collection no Workspace → adicionar Documents  
**Entidades:** Collection, Document, Workspace  
**Evento:** CollectionCreated / CollectionUpdated

### UC-09 — Buscar citações

**Atores:** Analytics / produto / auditoria  
**Fluxo:** resolver por Citation id ou por Version/Chunk usados  
**Entidades:** Citation, Version, Chunk, Document

### UC-10 — Gerar resumo

**Atores:** Intelligence / produto Resumos  
**Fluxo:** selecionar Chunks → Summary + Citations  
**Entidades:** Summary, Chunk, Citation, Version  
**Invariante:** Summary sem Citation não é publicável como grounded

### UC-11 — Consultar por identidade

**Atores:** qualquer consumidor  
**Fluxo:** get Document/Version/Topic/Collection → resolução de current se pedido  
**Entidades:** Document, Version, Topic, Collection  
**Nota:** consulta ≠ Search

### UC-12 — Deprecar / arquivar conhecimento

**Atores:** Administration / dono  
**Fluxo:** Publication State → deprecated/archived → IndexUpdated → KnowledgeArchived  
**Entidades:** Document, Version, Collection, Index  
**Invariante:** Citations históricas preservadas

### UC-13 — Alinhar a Subject/Topic pedagógico

**Atores:** Organization  
**Fluxo:** mapear Document/Chunk a Subject/Topic (e Concepts)  
**Entidades:** Subject, Topic, Concept, Relation  
**Nota:** não escreve mastery no Learning Engine

---

## 12. Consumidores do Domínio

**Regra universal:** nenhum consumidor acessa Assets, storage físico, OCR ou Indexes diretamente. Todos consomem **Knowledge Services**.

| Consumidor | Interação com o domínio |
|------------|-------------------------|
| **Learning Engine** | Consulta Topics/Subjects/Chunks elegíveis; recebe Retrieval Context para compor com AiLearningContext. Não armazena Documents. Não calcula conhecimento. |
| **Coach** | Pede Retrieval Context + Citations para orientar com grounding. |
| **IA** | Consome apenas Retrieval Context montado; proibido Asset. |
| **Missões** | Associa atividades a Topic/Document/Chunk relevantes; não lê arquivos. |
| **Questões** | Usa trechos e Topics como base de geração/explicação via Services + Citations. |
| **Flashcards** | Gera e ancora cards em Chunks/Citations versionadas. |
| **Mapa Mental** | Navega Subjects/Topics/Concepts e Relations do Graph. |
| **Resumos** | Sintetiza a partir de Chunks selecionados com Citations (Summary). |
| **Analytics** | Mede cobertura, uso, lacunas e qualidade de Search/Citation — sem reprocessar Assets. |
| **Busca (produto)** | UI consome Search → Search Result. |
| **Administração** | Curadoria, republicação, auditoria, Collections oficiais. |

### Composição de contexto de IA

```
AiLearningContext (Learning Engine)  +  Retrieval Context (Knowledge Layer)
                 └─────────────── produto IA / Coach ───────────────┘
```

---

## 13. Princípios Imutáveis

Estas regras **nunca** podem ser violadas por documentos posteriores sem revisão explícita de KL-01 e KL-02.

1. Todo conhecimento possui origem (**Source**).
2. Todo conhecimento consumível possui **Version**.
3. Todo conhecimento é **rastreável** (Citation quando usado em geração/grounding).
4. Todo conhecimento `ready` é **pesquisável** no seu Scope.
5. Nenhum consumidor conhece a estrutura física dos Documents (Assets).
6. Nenhum serviço de produto acessa Assets diretamente.
7. Chunks nunca pertencem a mais de um Document.
8. Embeddings nunca existem sem Chunk.
9. Graph nunca aponta para arquivos/Assets.
10. Version `ready` é imutável.
11. Citation sempre referencia Version específica e é imutável.
12. Learning Engine não implementa a Knowledge Layer.
13. IA nunca acessa arquivos diretamente.
14. Todos os consumidores usam Knowledge Services.
15. Escopo é obrigatório em Search, consulta e geração.
16. Estados intermediários não são superfície de consumo.
17. Subject/Topic de conhecimento não carregam mastery/prioridade.
18. Verdades canônicas não são duplicadas; Indexes/Embeddings/Summaries são derivados.

---

## 14. Critérios de Qualidade

### Auditoria do modelo

| Critério | Avaliação |
|----------|-----------|
| **Coesão** | Entidades agrupadas por significado de negócio (Storage vs Search vs Organization). Capacidades derivadas não misturam ownership com verdade canônica. |
| **Baixo acoplamento** | Consumidores acoplam-se só a Knowledge Services. Aggregates referenciam-se por identidade. LE e KL separados. |
| **Escalabilidade** | Chunk como unidade de recuperação; Version como unidade de republicação; Workspace/Scope como eixo de partição lógica. |
| **Extensibilidade** | Novos Relation Types, Document Types e consumidores entram sem quebrar invariantes. |
| **DDD** | Linguagem ubíqua única; Bounded Contexts; Aggregates com invariantes; Domain Events; separação Entity/VO. |
| **SOLID (conceitual)** | Responsabilidade única por contexto; fronteira estável (Services); extensão via novos tipos/eventos sem modificar princípios. |
| **Clean Architecture (conceitual)** | Domínio no centro; Acquisition/Search/Intelligence como capacidades ao redor; produto/LE na borda consumidora. |

### Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| Confundir Subject/Topic pedagógicos com progresso do aluno | Princípio imutável 17; ownership explícito no LE |
| Version virar “god aggregate” inchado | Version como root de preparação; Graph/Collection fora |
| Vazamento de Asset para consumidores | Invariantes + UC de Search/Retrieval sem Asset |
| Duplicação de verdades (vários “currents”) | Uma current por Document; Nothing is Duplicated |
| Citations quebradas após exclusão | Soft delete; Citation imutável com referência mínima |
| Graph apontar para física | Proibição explícita Relation→Asset |
| Search sem Scope varrer tudo | Scope obrigatório |
| Summary/Flashcard virarem fonte canônica | São derivados/consumidores; Document/Version mandam |
| Acoplamento LE↔KL por atalho de implementação | KL-08 + Architecture Gate KL-10 |

### Débitos conscientes deixados para documentos seguintes

- Catálogo enumerado de Relation Types e Document Types → **KL-02A**
- Persistência e retenção → **KL-03**
- Detalhe do pipeline de Ingestion → **KL-04**
- Ranking e híbridos de Search → **KL-05**
- Semântica profunda do Graph → **KL-06**
- Contratos dos Services → **KL-07**

---

## 15. Roadmap

Próximos documentos do Épico 4 — Knowledge Layer:

| ID | Documento | Objetivo |
|----|-----------|----------|
| **KL-02** | **Modelo de Domínio** | Entidades, UL, BCs, agregados, invariantes, eventos, UCs *(este documento)* |
| **KL-02A** | Domain Catalog | Catálogo fechado de tipos (Source, Document, Relation, Scope, Publication State), enumerations e glossário normativo |
| **KL-03** | Persistência | Modelagem de armazenamento alinhada aos Aggregates e ciclos de vida *(sem código de app)* |
| **KL-04** | Pipeline de Ingestão | Extração, OCR, normalização, chunking, jobs, falhas, idempotência — em linguagem de processo |
| **KL-05** | Search Architecture | Lexical, semântico, híbrido, ranking, filtros de Scope |
| **KL-06** | Knowledge Graph | Tipos de Relation, expansão de contexto, alinhamento a Topics/Concepts |
| **KL-07** | Knowledge Services | Contratos públicos da camada (sem implementação) |
| **KL-08** | Integração com Learning Engine | Composição AiLearningContext + Retrieval Context; ownership |
| **KL-09** | Governança | Políticas de curadoria, retenção, auditoria, merge, qualidade |
| **KL-10** | Architecture Gate Final | Checklist de consolidação oficial da Knowledge Layer |

### Critério de avanço

Nenhum documento posterior altera os princípios imutáveis de KL-01/KL-02 sem revisão explícita destes canônicos.

Em especial, permanecem bloqueantes até o gate:

- IA não acessa Assets;
- consumidores só usam Knowledge Services;
- Version `ready` imutável e Citation versionada;
- Learning Engine não implementa a Knowledge Layer;
- Graph/Search nunca expõem física de documentos.

---

## Síntese canônica

A Knowledge Layer é o domínio do **conhecimento operacional versionado, escopado, relacionável e citável**.

- **Verdade canônica:** Source → Document → Version → Chunk  
- **Organização:** Workspace, Collection, Subject, Topic, Concept, Relation/Graph  
- **Recuperação:** Index, Embedding, Search Result, Retrieval Context  
- **Rastreio:** Citation (+ Annotation/Summary como enriquecimentos)  
- **Fronteira:** Knowledge Services  

Tudo o mais é consumidor, derivado ou infraestrutura — e não redefine este modelo.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-02*
