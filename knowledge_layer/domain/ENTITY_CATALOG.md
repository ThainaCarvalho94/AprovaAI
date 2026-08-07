# Knowledge Layer — Entity Catalog (KL-02A.1)

Documento canônico do **Catálogo Oficial das Entidades** da Knowledge Layer do Mentor Concursos.

Continua [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01) e [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02).

**Não cria novas regras de domínio.** Documenta oficialmente as entidades e value objects já definidos no KL-02, para uso em desenvolvimento, revisão, arquitetura, documentação e futuras IAs.

Não descreve implementação, SQL, APIs, persistência nem escolha tecnológica.

---

## 1. Introdução

### Objetivo

O Entity Catalog é a **ficha oficial** de cada entidade e value object da Knowledge Layer. Consolida, em formato normativo de referência, o que o KL-02 já modelou: identidade, responsabilidades, atores, estados, dependências e invariantes.

### Relação com KL-01 e KL-02

| Documento | Papel |
|-----------|--------|
| **KL-01** | Arquitetura conceitual: princípios, limites, componentes, fluxos e fronteira com o Learning Engine |
| **KL-02** | Modelo de domínio: linguagem ubíqua, bounded contexts, entidades, agregados, eventos e regras |
| **KL-02A.1 (este)** | Catálogo fechado de entidades e VOs — referência operacional do domínio, sem alterar decisões |

Hierarquia de autoridade: **KL-01 → KL-02 → este catálogo**. Em caso de dúvida interpretativa, prevalecem KL-01 e KL-02.

### Como a equipe deve utilizar

- **Desenvolvimento:** verificar se a feature respeita responsabilidades, atores e invariantes da entidade.
- **Revisão:** checar se nomes, estados e fronteiras batem com o glossário oficial.
- **Arquitetura:** garantir que novos documentos (KL-03+) não reinventem entidades nem misturem verdades canônicas com derivados.
- **Documentação / IAs:** usar apenas os termos deste glossário; sinônimos proibidos permanecem proibidos.

Próximos documentos do Domain Catalog: **KL-02A.2 — Domain Behavior** e **KL-02A.3 — Domain Governance**.

---

## 2. Glossário Oficial

Vocabulário normativo herdado do KL-02 §2. Cada termo tem **uma** definição. Não se criam novos termos sem registro em Observações.

| Nome | Definição oficial | Sinônimos proibidos | Observações |
|------|-------------------|---------------------|-------------|
| **Knowledge** | Unidade de significado operacional gerida pela Knowledge Layer — preparado, versionado, escopado e recuperável. | “Arquivo”; “PDF” como unidade de consumo | Não é material bruto |
| **Knowledge Workspace** | Fronteira de posse e visibilidade do conhecimento | “Conta”, “tenant” como sinônimo de domínio | Todo Document vive em um Workspace |
| **Knowledge Source** | Origem rastreável (órgão, editora, usuário, curadoria, importação, URL autorizada) | “Autor” genérico sem procedência | Sem Source elegível → sem grounding de IA |
| **Knowledge Document** | Unidade lógica de material na camada | “Arquivo”, “PDF”, “upload” | Arquivo é Asset associado |
| **Knowledge Asset** | Representação física/binária ligada a Document/Version | “Documento” (confusão com Document) | Nunca interface de consumo |
| **Knowledge Version** | Instantâneo imutável (quando `ready`) de um Document | “Edição in-place”, “versão atual mutável” | Evolução = nova Version |
| **Knowledge Chunk** | Fragmento semântico estável e recuperável de uma Version | “Trecho de arquivo”, “página” como unidade canônica | Unidade principal de busca/citação |
| **Knowledge Collection** | Agrupamento intencional de Documents | “Pasta de arquivos”, “cópia do conteúdo” | Referencia; não duplica canônico |
| **Knowledge Topic** | Assunto temático alinhável à taxonomia ou emergente | “Conceito” (usar Concept); “matéria” (usar Subject) | Não carrega mastery/prioridade |
| **Knowledge Subject** | Matéria / área ampla acima de Topic | “Knowledge” genérico; progresso do aluno | ≠ Learning Engine |
| **Knowledge Concept** | Unidade semântica atômica reutilizável | “Topic”; “Chunk” | Não substitui Chunk; sem Asset |
| **Knowledge Relation** | Aresta tipada entre entidades | “Link de arquivo”, “path” | Base do Graph |
| **Knowledge Citation** | Referência explícita e imutável a Version (tipicamente Chunk) | “Fonte” genérica; ponteiro a Asset | Sempre Version concreta |
| **Knowledge Annotation** | Enriquecimento humano (nota/destaque) com autoria e escopo | “Edição da Version” | Não altera Version |
| **Knowledge Embedding** | Representação semântica derivada de um Chunk | “Índice canônico”; “conhecimento” | Sem Chunk não existe |
| **Knowledge Index** | Visão derivada para recuperação | “Verdade canônica”; “Document” | Consumidores não acessam direto |
| **Knowledge Graph** | Visão relacional de entidades e Relations | “Rede de arquivos” | Nunca aponta a Assets |
| **Knowledge Summary** | Síntese derivada ancorada em Citations | “Document substituto” | Exige Citations para grounding |
| **Knowledge Retrieval Context** | Pacote Chunks + Citations + metadados para IA/produto | “PDF da IA”; “contexto de arquivo” | Nunca inclui Assets |
| **Knowledge Search Result** | Conjunto ordenado de itens recuperados | “Lista de arquivos”; “paths” | Só itens `ready` no Scope |
| **Knowledge Ingestion Job** | Execução de domínio da preparação de uma Version | “Upload” como sinônimo do job completo | Orquestração interna Acquisition→Storage |
| **Knowledge Service** | Contrato público / porta do domínio | Acesso direto a storage/OCR/Index | Único ponto de integração |
| **Publication State** | Estado de prontidão: draft, processing, ready, deprecated, deleted | “Publicado” ambíguo sem estado | Intermediários não são consumíveis |
| **Scope** | Política de visibilidade: oficial / pessoal / compartilhado (+ eixos) | Visibilidade implícita | Obrigatório em Search/consulta/geração |
| **Ingestion** | Processo que transforma Asset + Source em Version preparada | “Indexação” como sinônimo total | Extração → normalização → chunking → indexação conceitual |
| **Search** | Capacidade de descobrir por relevância e filtros | “Consulta por id” (isso é get/resolve) | Retorna Search Result |
| **Flashcard / Mission / Coach** | Artefatos/atores **fora** do domínio KL | Tratar como entidades KL | Consomem via Knowledge Services |

### Termos auxiliares do KL-01 (não entidades de catálogo)

Extraction Result, Normalized Content — fatos/resultados do pipeline conceitual, não entidades deste catálogo. Detalhamento de processo fica em KL-04.

---

## 3. Catálogo das Entidades

Convenções das fichas:

- **Quem arquiva** — transição para fora do consumo ativo (archived / deprecated / soft delete), conforme KL-02.
- **Quem remove** — remoção definitiva ou soft delete explícito; hard delete não é fluxo padrão.
- Estados e invariantes são os do KL-02; não se inventam novos.

---

### 3.1 Knowledge Workspace

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Workspace |
| **Descrição** | Fronteira de posse e visibilidade do conhecimento (oficial, pessoal ou compartilhado). |
| **Objetivo** | Delimitar posse e visibilidade. |
| **Responsabilidades** | Agrupar Sources, Documents e Collections sob política de Scope; impedir vazamento entre workspaces. |
| **Não é responsável por** | Autenticação de conta; billing; progresso do aluno; conteúdo canônico dos Documents. |
| **Quem cria** | Plataforma (oficial); usuário (pessoal); Administration (compartilhado). |
| **Quem modifica** | Administration / dono (políticas, membros conceituais). |
| **Quem consome** | Todos os contextos via filtro de Scope. |
| **Quem arquiva** | Administration / dono. |
| **Quem remove** | Administration / dono — preferência por arquivamento. |
| **Estados possíveis** | Criado → ativo → suspenso → arquivado. |
| **Dependências** | Scope; vínculo opcional a concurso ou usuário. |
| **Invariantes** | Todo Document pertence a exatamente um Workspace. Conhecimento pessoal não vaza para workspace alheio. |
| **Exemplos de uso** | Workspace oficial Mentor; workspace pessoal do aluno; workspace de turma. |
| **Observações** | Aggregate Root (KL-02 §6.4). Eixo de multitenancy de conhecimento. |

---

### 3.2 Knowledge Source

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Source |
| **Descrição** | Origem rastreável do conhecimento, com tipo, confiança e política de uso. |
| **Objetivo** | Garantir procedência e confiança. |
| **Responsabilidades** | Identificar origem; carregar Source Type, Confidence e política; autorizar ou bloquear nova Ingestion. |
| **Não é responsável por** | Conteúdo do Document; Chunks; ranking de Search. |
| **Quem cria** | Acquisition / Administration / usuário (fonte pessoal). |
| **Quem modifica** | Administration (confiança, política); usuário só na própria fonte. |
| **Quem consome** | Storage; Consumption (metadados de Citation); Analytics. |
| **Quem arquiva** | Administration (descontinuação). |
| **Quem remove** | Administration — com impacto em elegibilidade de grounding. |
| **Estados possíveis** | Registrada → ativa → descontinuada. |
| **Dependências** | Workspace. |
| **Invariantes** | Sem Source, Document não é elegível para Citation de IA. Source descontinuada não autoriza nova Ingestion. |
| **Exemplos de uso** | CESPE; editora X; upload do usuário; curadoria Mentor. |
| **Observações** | Aggregate Root (KL-02 §6.3). Princípio KL-01: Everything has Source. |

---

### 3.3 Knowledge Document

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Document |
| **Descrição** | Unidade lógica de material (edital, apostila, anotação). Entidade de negócio; arquivo é Asset. |
| **Objetivo** | Representar a unidade lógica de material. |
| **Responsabilidades** | Metadados de negócio; Workspace; Source; ponteiro de current Version; Publication State do documento. |
| **Não é responsável por** | Bytes do arquivo; embeddings; mastery do aluno. |
| **Quem cria** | Acquisition (upload/importação) / Administration. |
| **Quem modifica** | Storage (metadados); conteúdo apenas via nova Version. |
| **Quem consome** | Organization, Search, Consumption, LE e produtos via Services. |
| **Quem arquiva** | Administration / dono (deprecated / KnowledgeArchived). |
| **Quem remove** | Administration / dono — soft delete padrão. |
| **Estados possíveis** | draft → processing → ready → deprecated → deleted (soft). |
| **Dependências** | Workspace, Source; possui Versions; pode pertencer a Collections. |
| **Invariantes** | ≥1 Source. Só consumível com Version `ready`. Exatamente um Workspace. Uma Version `current` por vez. |
| **Exemplos de uso** | “Edital Concurso Y”; “Apostila Licitações Cap. 3”; anotações do aluno. |
| **Observações** | Aggregate Root (KL-02 §6.1). Verdade canônica: Source → Document → Version → Chunk. |

---

### 3.4 Knowledge Version

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Version |
| **Descrição** | Instantâneo versionado de um Document; base de citabilidade e cutover de current. |
| **Objetivo** | Congelar um instantâneo consumível. |
| **Responsabilidades** | Imutabilidade após `ready`; produzir/possuir Chunks; associar Assets de ingestão; Publication State da versão. |
| **Não é responsável por** | Membership de Collection; Graph global; UI de produto. |
| **Quem cria** | Storage via Acquisition (nova ingestão/revisão). |
| **Quem modifica** | Ninguém após `ready`. |
| **Quem consome** | Chunks, Citations, Search, Consumption. |
| **Quem arquiva** | Storage/Administration (superseded / deprecated). |
| **Quem remove** | Soft via depreciação; hard só sob política extrema. |
| **Estados possíveis** | draft → processing → ready → superseded / deprecated. |
| **Dependências** | Document; Asset(s) de origem; produz Chunks. |
| **Invariantes** | Version `ready` é imutável. Citation sempre aponta Version específica. Chunks não migram entre Versions/Documents. |
| **Exemplos de uso** | Edital v1; Edital v2 após retificação. |
| **Observações** | Aggregate Root derivado de preparação (KL-02 §6.2). |

---

### 3.5 Knowledge Asset

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Asset |
| **Descrição** | Representação física ou binária associada a Document/Version. |
| **Objetivo** | Representar o material bruto de entrada. |
| **Responsabilidades** | Ligar forma física ao Document/Version; alimentar Ingestion. |
| **Não é responsável por** | Significado pedagógico; Search Result; Retrieval Context; Citation. |
| **Quem cria** | Acquisition. |
| **Quem modifica** | Não; substituição gera novo Asset. |
| **Quem consome** | Somente pipeline de Ingestion (interno). |
| **Quem arquiva** | Storage conforme retenção. |
| **Quem remove** | Storage/Administration (purge) — sem quebrar Citations históricas. |
| **Estados possíveis** | Recebido → em uso na Ingestion → retido → purged. |
| **Dependências** | Document; tipicamente uma Version de ingestão. |
| **Invariantes** | Nenhum consumidor externo acessa Asset. Asset não aparece em Search Result, Retrieval Context, Graph ou Citation. |
| **Exemplos de uso** | PDF do edital; imagem escaneada; transcript de aula. |
| **Observações** | KL-01: IA never accesses files directly. |

---

### 3.6 Knowledge Chunk

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Chunk |
| **Descrição** | Unidade atômica de conhecimento recuperável e citável. |
| **Objetivo** | Ser a unidade atômica recuperável. |
| **Responsabilidades** | Texto normalizado; posição; metadados; vínculos temáticos; base de Embedding e Citation. |
| **Não é responsável por** | Prioridade de estudo; Asset físico; decisão de missão. |
| **Quem cria** | Ingestion (Chunking) sob Storage. |
| **Quem modifica** | Nunca in-place após publicação; nova Version gera novos Chunks. |
| **Quem consome** | Search, Intelligence, Consumption, geradores via Services. |
| **Quem arquiva** | Com a Version (retirada de índices ativos). |
| **Quem remove** | Com a Version; não removido isoladamente se citado. |
| **Estados possíveis** | Criado na preparação → indexado → ativo (Version `ready`) → fora de índices ativos (Version depreciada); permanece referenciável por Citation. |
| **Dependências** | Exatamente uma Knowledge Version; Relations opcionais a Topics/Concepts. |
| **Invariantes** | Pertence a exatamente um Document via exatamente uma Version. Sem Chunk não há Embedding. |
| **Exemplos de uso** | Parágrafo sobre anulação de ato; trecho de edital sobre vagas. |
| **Observações** | Unidade principal de busca, grounding e citação (KL-01/KL-02). |

---

### 3.7 Knowledge Collection

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Collection |
| **Descrição** | Agrupamento intencional de Documents para publicação ou estudo. |
| **Objetivo** | Agrupar conhecimento para um propósito. |
| **Responsabilidades** | Membership por referência; filtros de consumo; escopo de publicação. |
| **Não é responsável por** | Copiar conteúdo canônico; deletar Documents membros ao arquivar. |
| **Quem cria** | Usuário / Administration. |
| **Quem modifica** | Dono / Administration (memberships, metadados). |
| **Quem consome** | Search, Consumption, produto, LE (escopo). |
| **Quem arquiva** | Dono / Administration. |
| **Quem remove** | Dono / Administration (arquivo). |
| **Estados possíveis** | Criada → publicada → atualizada → arquivada. |
| **Dependências** | Workspace; referências a Documents (opcionalmente Topics). |
| **Invariantes** | Não copia conteúdo; apenas referencia Documents/Versions. |
| **Exemplos de uso** | Material oficial Concurso X; biblioteca pessoal de Constitucional. |
| **Observações** | Aggregate Root (KL-02 §6.5). |

---

### 3.8 Knowledge Topic

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Topic |
| **Descrição** | Assunto temático do conhecimento. |
| **Objetivo** | Organizar conhecimento por assunto. |
| **Responsabilidades** | Conectar Documents/Chunks à estrutura temática e à taxonomia pedagógica quando alinhado. |
| **Não é responsável por** | Mastery; prioridade de estudo; missão do dia. |
| **Quem cria** | Organization / Intelligence / Administration. |
| **Quem modifica** | Organization / Administration. |
| **Quem consome** | Search, Graph, LE (“sobre o que”), Mapa Mental, Missões. |
| **Quem arquiva** | Administration (merge/arquivo). |
| **Quem remove** | Administration — preservando Relations históricas quando necessário. |
| **Estados possíveis** | Criado (curado ou emergente) → ativo → fundido/arquivado. |
| **Dependências** | Subject pai opcional; Relations com Documents/Chunks/Concepts. |
| **Invariantes** | Não carrega mastery nem prioridade de aluno. |
| **Exemplos de uso** | “Licitações”; “Controle de constitucionalidade”. |
| **Observações** | Parte do Aggregate Topic Map (KL-02 §6.6). |

---

### 3.9 Knowledge Subject

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Subject |
| **Descrição** | Matéria / área ampla de conhecimento. |
| **Objetivo** | Representar a matéria acima de Topic. |
| **Responsabilidades** | Agrupar Topics; eixo de filtro e alinhamento pedagógico. |
| **Não é responsável por** | Progresso do aluno; Preparation Index; recomendações do LE. |
| **Quem cria** | Organization / Administration (catálogo). |
| **Quem modifica** | Administration. |
| **Quem consome** | Search, Collections, LE (filtro), produto. |
| **Quem arquiva** | Administration. |
| **Quem remove** | Administration (arquivo). |
| **Estados possíveis** | Criado → ativo → arquivado. |
| **Dependências** | Workspace/catálogo; contém Topics. |
| **Invariantes** | Subject ≠ progresso do aluno. Alinhamento pedagógico é referência, não ownership de learning. |
| **Exemplos de uso** | “Direito Administrativo”; “Raciocínio Lógico”. |
| **Observações** | Distinto da taxonomia legada `knowledgeKeys` do produto (nota KL-01 §8). |

---

### 3.10 Knowledge Concept

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Concept |
| **Descrição** | Unidade semântica atômica reutilizável entre Documents. |
| **Objetivo** | Capturar significado atômico. |
| **Responsabilidades** | Desambiguação; Relations finas; grounding preciso. |
| **Não é responsável por** | Substituir Chunk; possuir Asset; calcular mastery. |
| **Quem cria** | Intelligence / Organization / curadoria. |
| **Quem modifica** | Organization / Administration. |
| **Quem consome** | Graph, Search, IA, Mapa Mental, geradores. |
| **Quem arquiva** | Administration (merge/arquivo). |
| **Quem remove** | Merge/arquivo sob Administration. |
| **Estados possíveis** | Detectado/curado → ativo → fundido → arquivado. |
| **Dependências** | Pode ligar-se a vários Topics, Chunks e Documents. |
| **Invariantes** | Não substitui Chunk; não possui Asset. |
| **Exemplos de uso** | “Princípio da legalidade”; “Autotutela”. |
| **Observações** | Aggregate Root (KL-02 §6.7). |

---

### 3.11 Knowledge Relation

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Relation |
| **Descrição** | Aresta tipada entre entidades de conhecimento. |
| **Objetivo** | Explicitar vínculo tipado. |
| **Responsabilidades** | Formar a base do Graph; carregar Relation Type e Confidence quando aplicável. |
| **Não é responsável por** | Apontar para Asset/path; ser lista plana de Documents. |
| **Quem cria** | Organization / Intelligence / Administration / Ingestion (estruturais). |
| **Quem modifica** | Curadoria de tipo/confiança: invalida e recria — não muda tipo silenciosamente. |
| **Quem consome** | Graph, Search (sinais), Consumption (expansão). |
| **Quem arquiva** | Intelligence / Administration (invalidação). |
| **Quem remove** | Intelligence / Administration. |
| **Estados possíveis** | Criada → ativa → invalidada/arquivada. |
| **Dependências** | Duas entidades do domínio + Relation Type. |
| **Invariantes** | Sempre tipada. Nunca aponta para Asset ou path físico. |
| **Exemplos de uso** | Document A “atualiza” B; Chunk “trata de” Concept C; Topic “pré-requisito de” Topic D. |
| **Observações** | Catálogo enumerado de Relation Types fica para KL-02A / KL-06 (débito KL-02 §14). |

---

### 3.12 Knowledge Citation

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Citation |
| **Descrição** | Referência explícita e imutável a Version (e tipicamente Chunk) usada por saída consumidora. |
| **Objetivo** | Tornar rastreável qualquer uso do conhecimento. |
| **Responsabilidades** | Ligar saída (resposta, resumo, flashcard, missão) a Version/Chunk; preservar auditoria. |
| **Não é responsável por** | Mutar conteúdo citado; apontar para Asset ou “current” abstrato. |
| **Quem cria** | Consumption (Retrieval Context ou registro de uso). |
| **Quem modifica** | Ninguém (imutável). |
| **Quem consome** | Coach, IA, Resumos, Flashcards, Questões, Analytics, auditoria. |
| **Quem arquiva** | Pode ser ocultada de UI; permanece na trilha. |
| **Quem remove** | Não remove no fluxo padrão. |
| **Estados possíveis** | Criada → permanente para auditoria. |
| **Dependências** | Version obrigatória; Chunk fortemente recomendado; Document derivado. |
| **Invariantes** | Sempre Version específica. Nunca aponta para Asset. Imutável. |
| **Exemplos de uso** | Citação do chunk X na resposta do Coach; âncora de flashcard. |
| **Observações** | Aggregate Root (KL-02 §6.9). Contrato de rastreabilidade KL-01. |

---

### 3.13 Knowledge Annotation

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Annotation |
| **Descrição** | Enriquecimento humano sobre Document, Chunk ou Concept. |
| **Objetivo** | Enriquecer conhecimento com marcações humanas. |
| **Responsabilidades** | Nota/destaque com autoria e Scope; sem alterar Version alvo. |
| **Não é responsável por** | Mutar Version; vazar de Scope pessoal. |
| **Quem cria** | Usuário / curador (Consumption). |
| **Quem modifica** | Autor / curador autorizado. |
| **Quem consome** | Autor, curadoria, eventualmente Search no escopo. |
| **Quem arquiva** | Autor / Administration. |
| **Quem remove** | Autor / Administration. |
| **Estados possíveis** | Criada → editada → arquivada/removida. |
| **Dependências** | Alvo Document \| Chunk \| Concept; Workspace/Scope. |
| **Invariantes** | Annotation pessoal não vaza de Scope. Não altera Version. |
| **Exemplos de uso** | Destaque do aluno em Chunk; nota de curadoria em Concept. |
| **Observações** | Aggregate Root (KL-02 §6.8). |

---

### 3.14 Knowledge Embedding

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Embedding |
| **Descrição** | Representação semântica derivada de um Chunk em um Semantic Space. |
| **Objetivo** | Representar semanticamente um Chunk para recuperação. |
| **Responsabilidades** | Existir como derivado versionado do Chunk; alimentar Search semântica. |
| **Não é responsável por** | Ser verdade canônica; ser exposto como “vetor obrigatório” ao produto. |
| **Quem cria** | Search/Intelligence (capacidade interna pós-chunking). |
| **Quem modifica** | Não; regeneração cria novo Embedding. |
| **Quem consome** | Search (semântico). |
| **Quem arquiva** | Com obsolescência do Chunk/espaço. |
| **Quem remove** | Com obsolescência do Chunk/espaço. |
| **Estados possíveis** | Gerado → ativo → obsoleto (novo espaço/modelo conceitual). |
| **Dependências** | Exatamente um Chunk de uma Version; Semantic Space. |
| **Invariantes** | Nunca existe sem Chunk. Não é verdade canônica. Não liga Document direto (sempre via Chunk). |
| **Exemplos de uso** | Embedding do chunk sobre autotutela no espaço vigente. |
| **Observações** | Derivado; consistência eventual aceitável após Version `ready` (KL-02 §6.10). |

---

### 3.15 Knowledge Index

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Index |
| **Descrição** | Visão derivada otimizada para recuperação (lexical, filtrada, estrutural). |
| **Objetivo** | Viabilizar recuperação eficiente. |
| **Responsabilidades** | Manter visão derivada do conhecimento `ready` por escopo/capacidade. |
| **Não é responsável por** | Substituir Document/Version; ser acessado por consumidores externos. |
| **Quem cria** | Search (capacidade interna). |
| **Quem modifica** | Search (reconstrução derivada). |
| **Quem consome** | Search apenas. |
| **Quem arquiva** | Com remoção de visibilidade de Versions. |
| **Quem remove** | Com remoção de visibilidade de Versions. |
| **Estados possíveis** | Construído → atualizado → parcialmente invalidado (depreciação). |
| **Dependências** | Documents/Chunks `ready`; Scope. |
| **Invariantes** | Não substitui Document/Version. Consumidores não acessam Index diretamente. |
| **Exemplos de uso** | Índice lexical do workspace oficial; índice filtrado por concurso. |
| **Observações** | Capacidade derivada (KL-02 §6.10). |

---

### 3.16 Knowledge Graph

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Graph |
| **Descrição** | Visão relacional do conjunto de entidades e Relations. |
| **Objetivo** | Expor a rede de Relations como capacidade de domínio. |
| **Responsabilidades** | Navegação; expansão de contexto; desambiguação; descoberta. |
| **Não é responsável por** | Possuir Assets; ser verdade canônica de Document/Version. |
| **Quem cria** | Intelligence a partir de Relations. |
| **Quem modifica** | Intelligence / Administration (via Relations). |
| **Quem consome** | Search (sinais), Consumption (expansão), Mapa Mental, Analytics. |
| **Quem arquiva** | N/A — não se “arquiva o grafo”; invalidam-se Relations. |
| **Quem remove** | Não se apaga o grafo; invalidam-se Relations. |
| **Estados possíveis** | Atualizado continuamente; revisões de curadoria. |
| **Dependências** | Relations entre Document, Chunk, Topic, Subject, Concept, Collection. |
| **Invariantes** | Nunca aponta para Assets ou arquivos. |
| **Exemplos de uso** | Expandir “Licitações” para Concepts e Chunks relacionados. |
| **Observações** | Visão sobre Relations, não Aggregate de longa vida (KL-02 §6.10). |

---

### 3.17 Knowledge Summary

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Summary |
| **Descrição** | Síntese derivada de Chunks/Versions, ancorada em Citations. |
| **Objetivo** | Oferecer síntese grounded sem substituir o Document. |
| **Responsabilidades** | Sintetizar a partir de seleção; ancorar em Citations; versionabilidade conceitual. |
| **Não é responsável por** | Ser fonte canônica; existir sem Citations quando grounded. |
| **Quem cria** | Intelligence / Consumption (e produto Resumos via Services). |
| **Quem modifica** | Nova síntese/versão derivada — não mutação silenciosa do grounded publicado. |
| **Quem consome** | Produto Resumos, Coach/IA (quando entregue), Analytics. |
| **Quem arquiva** | Curadoria / dono do escopo. |
| **Quem remove** | Política de curadoria; não apaga Citations históricas. |
| **Estados possíveis** | Gerado → publicado no escopo → superseded / arquivado. |
| **Dependências** | Citations de Versions específicas; Chunks selecionados. |
| **Invariantes** | Summary sem Citation não é publicável como grounded. Não substitui Document. |
| **Exemplos de uso** | Resumo oficial de capítulo ancorado em chunks do material. |
| **Observações** | Entidade adicional KL-02 §4.19; derivado (não verdade canônica). |

---

### 3.18 Knowledge Retrieval Context

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Retrieval Context |
| **Descrição** | Pacote montado para consumo de IA/produto. |
| **Objetivo** | Entregar conhecimento preparado sem expor física. |
| **Responsabilidades** | Selecionar Chunks; anexar Citations; carregar metadados de Version/Scope/Subject/Topic. |
| **Não é responsável por** | Incluir Assets; decidir pedagogia (LE); mutar após emissão. |
| **Quem cria** | Consumption via Knowledge Service. |
| **Quem modifica** | Ninguém após emissão (imutável). |
| **Quem consome** | Coach, IA, LE (composição), geradores. |
| **Quem arquiva** | N/A — efêmero; pode ser auditado. |
| **Quem remove** | Expiração natural / descarte. |
| **Estados possíveis** | Criado → consumido → descartável (auditável). |
| **Dependências** | Chunks `ready`; Citations; Scope/Version. |
| **Invariantes** | Nunca inclui Assets. Só conhecimento autorizado pelo Scope. |
| **Exemplos de uso** | Contexto para resposta do Coach sobre “anulação de ato”. |
| **Observações** | Objeto efêmero de domínio (KL-02 §6.10). Compõe-se com AiLearningContext (LE). |

---

### 3.19 Knowledge Search Result

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Search Result |
| **Descrição** | Materialização do resultado de uma Search. |
| **Objetivo** | Entregar itens ordenados por relevância. |
| **Responsabilidades** | Chunks + metadados + Relevance; Citations candidatas; snapshot do ranking. |
| **Não é responsável por** | Contém Assets; consultar por identidade (isso é get/resolve). |
| **Quem cria** | Search via Knowledge Service. |
| **Quem modifica** | Ninguém (snapshot). |
| **Quem consome** | Produto Busca, Consumption, IA, Analytics. |
| **Quem arquiva** | N/A — efêmero. |
| **Quem remove** | Expiração natural. |
| **Estados possíveis** | Criado na Search → consumido → descartável (pode ser auditado). |
| **Dependências** | Query, Scope; Index/Embedding/Graph internos. |
| **Invariantes** | Nunca contém Assets. Só itens `ready` e autorizados pelo Scope. |
| **Exemplos de uso** | Top N chunks sobre “anulação de ato” no workspace do concurso. |
| **Observações** | Search ≠ Consulta (KL-01 §6.3). |

---

### 3.20 Knowledge Ingestion Job

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Ingestion Job |
| **Descrição** | Execução de domínio da preparação de uma Version. |
| **Objetivo** | Orquestrar Acquisition → Storage até prontidão ou falha. |
| **Responsabilidades** | Iniciar/acompanhar preparação; alinhar estados a Publication State; impedir vazamento de intermediários. |
| **Não é responsável por** | Ser consumidor público; expor Asset a produto/IA. |
| **Quem cria** | Acquisition (upload/importação/republicação). |
| **Quem modifica** | Acquisition/Storage (transições de estado do job). |
| **Quem consome** | Administration (status/auditoria); Storage. |
| **Quem arquiva** | Conclusão ou falha registrada (histórico). |
| **Quem remove** | Política de retenção de jobs — não apaga Citations/Versions. |
| **Estados possíveis** | Alinhados a Publication State: started → processing → succeeded (`ready`) \| failed. |
| **Dependências** | Source, Asset, Document, Version. |
| **Invariantes** | Estados intermediários não são superfície de consumo. Falha mantém Document fora de `ready`. |
| **Exemplos de uso** | Job de ingestão do edital v2 após retificação. |
| **Observações** | Conceito de processo (KL-02 §4.19); detalhe de pipeline em KL-04. |

---

### 3.21 Knowledge Service

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Service |
| **Descrição** | Porta / contrato público do domínio. |
| **Objetivo** | Ser a fronteira pública da Knowledge Layer. |
| **Responsabilidades** | Expor ingestão, consulta, Search, Retrieval Context, Citation, versionamento e administração. |
| **Não é responsável por** | Implementar Learning Engine; expor Asset/Index a consumidores. |
| **Quem cria** | Definição arquitetural da camada. |
| **Quem modifica** | Governança da KL (contratos em KL-07/KL-09). |
| **Quem consome** | LE, Coach, Missões, Questões, Flashcards, Mapa Mental, Resumos, Busca, Analytics, IA, Admin. |
| **Quem arquiva** | Depreciação de contratos com migração. |
| **Quem remove** | Não; deprecia com migração. |
| **Estados possíveis** | Estável evolutivo; contratos versionados conceitualmente. |
| **Dependências** | Todos os bounded contexts internos. |
| **Invariantes** | Único ponto de integração. Nenhum consumidor contorna Service para Asset/Index. |
| **Exemplos de uso** | Buscar conhecimento; montar retrieval context; registrar citation. |
| **Observações** | Porta, não Aggregate (KL-02 §6.10). Princípio KL-01: All consumers use Knowledge Services. |

---

### 3.22 Knowledge Publication Record *(opcional — auditoria)*

| Campo | Conteúdo |
|-------|----------|
| **Nome** | Knowledge Publication Record |
| **Descrição** | Registro de mudança de Publication State e/ou cutover de current. |
| **Objetivo** | Auditar publicação e republicação. |
| **Responsabilidades** | Registrar transições de prontidão e cutover; servir Administration e Analytics. |
| **Não é responsável por** | Alterar conteúdo; ser Search Result. |
| **Quem cria** | Storage / Administration em transições de publicação. |
| **Quem modifica** | Ninguém (registro histórico). |
| **Quem consome** | Administration, Analytics. |
| **Quem arquiva** | Retenção de auditoria. |
| **Quem remove** | Política de retenção — não é fluxo de produto. |
| **Estados possíveis** | Emitido → retido. |
| **Dependências** | Document, Version, Publication State. |
| **Invariantes** | Não substitui Version; não autoriza consumo por si só. |
| **Exemplos de uso** | Registro de cutover Edital v1 → v2. |
| **Observações** | Marcado como opcional de auditoria no KL-02 §4.19; incluído para completeza do catálogo. |

---

## 4. Catálogo dos Value Objects

Value Objects **não possuem identidade própria**; igualdade por valor. Imutáveis na prática de domínio (substituição, não edição parcial ambígua). Sem ciclo de vida independente. Fonte: KL-02 §5 (+ alinhamentos nominais pedidos por este catálogo).

| Nome | Definição | Objetivo | Imutabilidade | Exemplos |
|------|-----------|----------|---------------|----------|
| **Document Type** | Classificação do Document | Tipificar material lógico | Sim — troca = novo valor | edital, apostila, lei, anotação, transcript |
| **Source Type** | Classificação da Source | Tipificar procedência | Sim | órgão, editora, usuário, curadoria, URL autorizada |
| **Asset Type** | Classificação da forma física do Asset | Distinguir representação de entrada sem virar entidade | Sim | PDF, imagem, áudio, texto bruto, página renderizada |
| **Language** | Idioma do conteúdo | Descrever idioma | Sim | pt-BR |
| **Hash** | Valor de integridade do conteúdo/Asset | Detectar identidade de conteúdo | Sim | hash do payload canônico |
| **Checksum** | Valor de verificação de integridade | Validar integridade | Sim | checksum do Asset |
| **Metadata** | Conjunto de atributos descritivos de negócio | Carregar atributos sem identidade | Sim (substituição do conjunto) | título auxiliar, concurso ligado, flags de curadoria |
| **Tags** | Conjunto de rótulos | Rotular para filtro/organização | Sim (igualdade por conjunto) | {licitações, edital-2026} |
| **Confidence** | Grau de confiança | Qualificar Source, Relation ou Concept | Sim | confiança alta da curadoria Mentor |
| **Relevance** | Pontuação/ordem em Search Result | Ordenar itens recuperados | Sim (snapshot do ranking) | score do chunk no resultado |
| **Page Range** | Intervalo de páginas descritivo | Localizar material quando aplicável | Sim | páginas 12–14 |
| **Chunk Position** | Localização lógica do Chunk no Document/Version (VO **Position** do KL-02) | Ordenar e citar posição | Sim | ordem 42; offset lógico |
| **Citation Location** | Localização descritiva usada na Citation (Page/Position/Excerpt) | Ancorar citação sem identidade própria | Sim | “Chunk #42, p. 12”; Excerpt citado |
| **Title** | Nome descritivo | Nomear Document/Collection/etc. | Sim | “Edital Concurso Y” |
| **Category** | Classificação auxiliar | Agrupar por categoria de negócio | Sim | “material oficial” |
| **Page** | Referência de página unitária | Descrever página quando aplicável | Sim | página 12 |
| **Excerpt (Trecho)** | Texto curto citável | Valor textual da Citation | Sim | trecho citado na resposta |
| **Scope** | Política de visibilidade | Filtrar e isolar conhecimento | Sim | oficial / pessoal / compartilhado |
| **Publication State** | Estado enumerado de prontidão | Controlar consumibilidade | Sim (transição cria novo valor de estado) | draft, processing, ready, deprecated, deleted |
| **Relation Type** | Tipo da aresta | Tipificar Relation | Sim | contém, referencia, contradiz, atualiza, equivalente a, pré-requisito de |
| **Version Number** | Ordenação ordinal da Version no Document | Ordenar Versions | Sim | v1, v2 |
| **Semantic Space** | Espaço conceitual de Embeddings | Isolar gerações de Embedding | Sim | espaço semântico vigente |
| **Workspace Role** | Papel do ator no Workspace | Autorizar ações conceituais | Sim | dono, curador, leitor |
| **Time Stamp de domínio** | Instante de criação/publicação | Marcar fatos de domínio | Sim | instante de VersionPublished |
| **Query** | Expressão de Search | Representar a consulta | Sim | texto + filtros de Scope |
| **Ranking Signal** | Sinal parcial de ordenamento | Compor ranking conceitual | Sim | sinal lexical / semântico / grafo |

**Nota de nomenclatura:** *Chunk Position* = VO **Position** do KL-02; *Page Range* estende **Page**; *Citation Location* agrupa Page/Position/Excerpt na Citation; *Asset Type* e *Metadata* formalizam classificações já implícitas nas fichas de Asset/Document do KL-02 (ver §5 Auditoria).

---

## 5. Auditoria

Auditoria deste catálogo contra KL-01 e KL-02. **Nenhum documento anterior foi alterado.**

### 5.1 Duplicidade de entidades

| Verificação | Resultado |
|-------------|-----------|
| Document vs Asset | Sem duplicidade — lógico vs físico |
| Document vs Version | Sem duplicidade — identidade vs instantâneo |
| Topic vs Concept vs Subject | Hierarquia semântica distinta (área → assunto → átomo) |
| Index vs Embedding vs Graph | Capacidades derivadas distintas |
| Search Result vs Retrieval Context | Descoberta ordenada vs pacote de consumo montado |
| Summary vs Document | Derivado ancorado vs verdade canônica |
| Ingestion Job vs Document | Processo vs entidade de negócio |

Nenhuma entidade duplicada detectada.

### 5.2 Entidades sobrepostas (risco de ambiguidade)

| Par | Risco | Mitigação já aprovada |
|-----|-------|------------------------|
| Topic × taxonomia pedagógica do produto | Confusão com `knowledgeKeys` | KL-01 §8: taxonomia ≠ Knowledge Layer completa; Subject/Topic KL não carregam mastery |
| Summary × Resumos de produto | Parecer fonte canônica | Summary é derivado com Citations; Document/Version mandam |
| Graph × Collection | Ambos “agrupam” | Collection = membership intencional; Graph = Relations tipadas |
| Knowledge Service × Bounded Contexts | Service parecer “dono” de tudo | Service é porta; ownership permanece nos contextos |

### 5.3 Responsabilidades ambíguas

| Ponto | Observação |
|-------|------------|
| Version como Aggregate Root “derivado” | KL-02 admite Version como root de preparação **ou** entidade interna forte do Document — fronteira precisa ser estabilizada em KL-03, sem mudar invariantes |
| Ownership Embedding: Search vs Intelligence | KL-02 atribui criação a “Search/Intelligence”; ambos internos — consumidores não veem |
| Publication Record opcional | Incluído no catálogo; obrigatoriedade operacional fica para governança (KL-02A.3 / KL-09) |

### 5.4 Inconsistências com KL-01

| Item | Avaliação |
|------|-----------|
| Princípios (Source, Version, Services, no file access, Scope) | Consistente |
| Conceitos auxiliares KL-01 (Extraction Result, Normalized Content) | Não elevados a entidades neste catálogo — corretos como fatos de pipeline |
| Ingestion Job | Nomeado no KL-01 como auxiliar; no KL-02 como entidade de processo — catálogo segue KL-02 |

Nenhuma inconsistência bloqueante com KL-01.

### 5.5 Inconsistências com KL-02

| Item | Avaliação |
|------|-----------|
| Lista de entidades §3 vs KL-02 §4 | Completa, inclusive Publication Record opcional |
| VOs Asset Type, Metadata, Page Range, Citation Location | **Não constam literalmente** na tabela KL-02 §5; são alinhamentos nominais deste catálogo sobre conceitos já presentes (forma do Asset, metadados de Document, Page/Position, localização de Citation). Não alteram regras. Registrados aqui para rastreio. |
| Nome “Chunk Position” | Alias documental de **Position** (KL-02) |

Nenhuma regra nova de negócio foi introduzida; apenas formalização catalográfica.

---

## 6. Impacto

| Pergunta | Resposta |
|----------|----------|
| **O KL-01 continua válido?** | **Sim.** Nenhuma decisão arquitetural foi alterada. |
| **O KL-02 continua válido?** | **Sim.** Este documento apenas cataloga o modelo existente. |
| **Foi necessário adicionar alguma entidade?** | **Não** como nova regra. Incluiu-se apenas o que o KL-02 já listou, inclusive **Knowledge Publication Record** (opcional) e as entidades de §4.19. |
| **Foi necessário alterar algum conceito?** | **Não.** Houve apenas aliases nominais de VOs (*Chunk Position*, *Page Range*, *Citation Location*, *Asset Type*, *Metadata*) para fechamento do catálogo — ver Auditoria §5.5. |

### Posição no roadmap

```
KL-01 Architecture
    ↓
KL-02 Domain Model
    ↓
KL-02A.1 Entity Catalog   ← este documento
    ↓
KL-02A.2 Domain Behavior
    ↓
KL-02A.3 Domain Governance
```

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-02A.1 — Entity Catalog*
