# Knowledge Layer — Domain Governance (KL-02A.3)

Documento canônico da **governança oficial do domínio** da Knowledge Layer do Mentor Concursos.

**Conclui oficialmente o Domain Catalog** (KL-02A).

Continua:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`./ENTITY_CATALOG.md`](./ENTITY_CATALOG.md) (KL-02A.1)
- [`./DOMAIN_BEHAVIOR.md`](./DOMAIN_BEHAVIOR.md) (KL-02A.2)

**Não cria novas regras de domínio.** Consolida ownership, invariantes, anti-patterns, decision log e critérios de conformidade já estabelecidos.

Não descreve implementação, SQL, APIs, persistência nem escolha tecnológica.

---

## 1. Introdução

### Objetivo

Definir **quem manda no quê**, o que **nunca pode ser violado**, o que é **proibido na prática**, **por que** as decisões arquiteturais foram tomadas e **como** verificar conformidade em implementações futuras.

### Importância da governança

Sem governança explícita:

- Learning Engine e produto tendem a “atalhar” para arquivos;
- verdades canônicas se misturam com derivados (Index, Embedding, Summary);
- ownership se dissolve entre contextos;
- IAs e features geram conteúdo sem Citation.

Com governança:

- fronteiras permanecem estáveis até o Architecture Gate (KL-10);
- revisões e futuras IAs têm oráculo normativo único;
- KL-03+ implementam sem reinterpretar o domínio.

### Relação com documentos anteriores

| Documento | Papel |
|-----------|--------|
| **KL-01** | Princípios e limites arquiteturais |
| **KL-02** | Modelo, invariantes, agregados, princípios imutáveis |
| **KL-02A.1** | Catálogo estático de entidades/VOs |
| **KL-02A.2** | Comportamento: eventos, ciclos, fluxos, transições |
| **KL-02A.3 (este)** | Governança: ownership normativo, anti-patterns, decision log, checklist |

Hierarquia: **KL-01 → KL-02 → KL-02A.1 → KL-02A.2 → este documento**.

Alterar princípios imutáveis exige revisão explícita de KL-01 e KL-02.

---

## 2. Ownership Rules

Ownership = **contexto dono da consistência**, não “módulo de UI”.  
Consumo externo ocorre **somente** via Knowledge Services.

### 2.1 Aggregate Roots

#### Knowledge Workspace

| Papel | Quem |
|-------|------|
| **Owner oficial** | Administration / Storage (multitenancy de conhecimento) |
| **Consumidores autorizados** | Todos os contextos internos (filtro de Scope); produtos/LE via Services |
| **Consumidores proibidos** | Qualquer ator que ignore Scope ou tente ler Assets do workspace |
| **Cria** | Plataforma (oficial), usuário (pessoal), Administration (compartilhado) |
| **Altera** | Administration / dono (políticas, membros conceituais) |
| **Arquiva** | Administration / dono |
| **Remove** | Administration / dono — preferência por arquivamento |
| **Nunca modifica** | Learning Engine; Coach; geradores de produto; Search como dono |

**Motivo:** Workspace é a fronteira de vazamento. Sem owner único, conhecimento pessoal vaza.

#### Knowledge Source

| Papel | Quem |
|-------|------|
| **Owner oficial** | Acquisition + Administration (procedência) |
| **Consumidores autorizados** | Storage, Consumption (metadados de Citation), Analytics |
| **Consumidores proibidos** | IA/produto tratando Source como “arquivo”; LE alterando confiança |
| **Cria** | Acquisition / Administration / usuário (fonte pessoal) |
| **Altera** | Administration (confiança/política); usuário só na própria |
| **Arquiva** | Administration (descontinuação) |
| **Remove** | Administration |
| **Nunca modifica** | LE; Coach; Search; Intelligence como substituto de curadoria oficial |

**Motivo:** Sem Source elegível não há grounding. Procedência é política, não detalhe de pipeline.

#### Knowledge Document

| Papel | Quem |
|-------|------|
| **Owner oficial** | Storage |
| **Consumidores autorizados** | Organization, Search, Consumption, LE e produtos **via Services** |
| **Consumidores proibidos** | Acesso direto a Asset; mutação de conteúdo in-place |
| **Cria** | Acquisition / Administration |
| **Altera** | Storage (metadados); conteúdo **somente** via nova Version |
| **Arquiva** | Administration / dono |
| **Remove** | Administration / dono (soft delete) |
| **Nunca modifica** | LE; Coach; Summary/Embedding como “editores” do Document |

**Motivo:** Document é identidade de negócio que sobrevive a Versions; conteúdo mutável quebraria Citations.

#### Knowledge Version *(Aggregate Root derivado de preparação)*

| Papel | Quem |
|-------|------|
| **Owner oficial** | Storage |
| **Consumidores autorizados** | Chunks, Citations, Search, Consumption |
| **Consumidores proibidos** | Qualquer edição após `ready` |
| **Cria** | Storage via Acquisition |
| **Altera** | **Ninguém** após `ready` |
| **Arquiva** | Storage / Administration (superseded / deprecated) |
| **Remove** | Soft; hard só política extrema |
| **Nunca modifica** | Todos os consumidores após `ready` — incluindo Admin no conteúdo |

**Motivo:** Imutabilidade é pré-condição de Citation e rollback seguro.

#### Knowledge Collection

| Papel | Quem |
|-------|------|
| **Owner oficial** | Organization / Administration |
| **Consumidores autorizados** | Search, Consumption, LE (escopo), produto |
| **Consumidores proibidos** | Quem copia conteúdo canônico para “ter a coleção” |
| **Cria / Altera / Arquiva / Remove** | Dono / Administration |
| **Nunca modifica** | LE (não decide membership pedagógico como mastery); mutação de Documents membros via Collection |

**Motivo:** Collection referencia; não é repositório paralelo de verdade.

#### Knowledge Subject / Topic Map

| Papel | Quem |
|-------|------|
| **Owner oficial** | Organization |
| **Consumidores autorizados** | Search, Graph, LE (filtro “sobre o quê”), Mapa Mental, Missões |
| **Consumidores proibidos** | LE escrevendo mastery/prioridade no Subject/Topic |
| **Cria / Altera / Arquiva** | Organization / Administration |
| **Nunca modifica** | Coach como editor de taxonomia; módulos de learning metrics |

**Motivo:** Separar “o que existe” de “o que o aluno precisa estudar agora”.

#### Knowledge Concept

| Papel | Quem |
|-------|------|
| **Owner oficial** | Intelligence / Organization |
| **Consumidores autorizados** | Graph, Search, IA, Mapa Mental, geradores |
| **Consumidores proibidos** | Tratar Concept como Chunk ou Asset |
| **Cria / Altera / Arquiva** | Intelligence / Organization / Administration |
| **Nunca modifica** | Ingestion sobrescrevendo Concept curado sem governança; LE |

**Motivo:** Significado atômico compartilhado exige curadoria, não mutação ad hoc.

#### Knowledge Annotation

| Papel | Quem |
|-------|------|
| **Owner oficial** | Consumption (autoria no Scope) |
| **Consumidores autorizados** | Autor, curadoria, Search no escopo |
| **Consumidores proibidos** | Quem usa Annotation para mutar Version |
| **Cria / Altera / Arquiva / Remove** | Autor / curador / Administration |
| **Nunca modifica** | Version alvo; Scope alheio |

**Motivo:** Enriquecimento humano sem corromper verdade canônica.

#### Knowledge Citation

| Papel | Quem |
|-------|------|
| **Owner oficial** | Consumption |
| **Consumidores autorizados** | Coach, IA, Resumos, Flashcards, Questões, Analytics, auditoria |
| **Consumidores proibidos** | Quem aponta Citation a Asset ou “current” abstrato |
| **Cria** | Consumption |
| **Altera** | **Ninguém** |
| **Arquiva** | Ocultar em UI ≠ apagar trilha |
| **Remove** | Não no fluxo padrão |
| **Nunca modifica** | Qualquer ator — imutabilidade absoluta |

**Motivo:** Auditoria e grounding dependem de trilha não reescrevível.

### 2.2 Entidades e capacidades principais (não-root ou derivadas)

| Entidade / Capacidade | Owner | Autorizados | Proibidos | Cria | Altera | Arquiva / Remove | Nunca modifica | Motivo |
|----------------------|-------|-------------|-----------|------|--------|------------------|----------------|--------|
| **Asset** | Acquisition / Storage | Só Ingestion interno | Todos consumidores externos, IA, LE, Coach | Acquisition | Não (novo Asset) | Storage/Admin (retenção/purge) | Consumidores; mutação in-place | Física ≠ consumo |
| **Chunk** | Storage (via Version) | Search, Intelligence, Consumption | Compartilhar entre Documents | Ingestion | Não após publicação | Com Version | Edição/migração | Unidade citável estável |
| **Relation** | Org / Intelligence | Graph, Search, Consumption | Relation→Asset | Org/Intel/Admin/Ingestion | Invalida+recria | Intel/Admin | Mudança silenciosa de tipo | Base tipada do Graph |
| **Embedding** | Search / Intelligence | Search | Produto como verdade | Search/Intel | Não (regenera) | Obsolescência | Mutar vetor “no lugar” | Derivado |
| **Index** | Search | **Só Search** | Consumidores externos | Search | Search | Com depreciação | Acesso direto de produto | Derivado |
| **Graph** | Intelligence | Search, Consumption, Mapa, Analytics | Apontar Assets; “ser Document” | Via Relations | Via Relations | Invalida Relations | Modificar Document/Version | Visão, não canônico |
| **Summary** | Intelligence / Consumption | Resumos, Analytics | Ser fonte da verdade | Intel/Consumption | Nova síntese | Curadoria | Apontar Asset; editar sem Citation | Derivado grounded |
| **Retrieval Context** | Consumption | Coach, IA, LE, geradores | Incluir Assets | Knowledge Service | Ninguém após emissão | Efêmero | Reabrir pacote emitido | Fronteira segura |
| **Search Result** | Search | Busca, Consumption, IA, Analytics | Conter Assets | Knowledge Service | Ninguém | Efêmero | Usar como Document | Snapshot de ranking |
| **Ingestion Job** | Acquisition | Admin, Storage | Produto/IA como consumidor do job | Acquisition | Acquisition/Storage | Histórico | Contornar para liberar draft | Orquestração interna |
| **Knowledge Service** | Governança KL | **Todos** os consumidores externos | Contorno para Asset/Index | Definição arquitetural | Governança (KL-07/09) | Deprecia contratos | Remover porta sem migração | Única porta pública |
| **Publication Record** | Admin / Storage | Admin, Analytics | Produto como editor | Storage/Admin | Ninguém | Retenção | Reescrever histórico | Auditoria |

### 2.3 Regra universal de ownership

1. **Verdade canônica:** Source → Document → Version → Chunk (Storage + Acquisition).  
2. **Organização:** Subject, Topic, Concept, Collection, Relation (Organization + Intelligence).  
3. **Derivados:** Embedding, Index, Summary, Graph-view (Search/Intelligence) — **nunca** viram canônicos.  
4. **Consumo:** Citation, Annotation, Retrieval Context, Search Result (Consumption/Search) via **Knowledge Services**.  
5. **Learning Engine / Coach / Missões / Questões / Flashcards / Resumos / IA:** apenas **consumidores**. Nunca owners de conhecimento.

---

## 3. Invariantes

Invariantes são **leis do domínio**. Violá-los invalida conformidade com KL-01/KL-02.

### Origem, escopo e fronteira

1. Todo conhecimento possui **Source**.
2. Todo Document pertence a exatamente um **Workspace**.
3. Todo conhecimento possui **Scope** explícito (oficial / pessoal / compartilhado).
4. Conhecimento pessoal não é visível fora do Workspace autorizado.
5. Sem Source elegível, conhecimento não entra em grounding de IA.
6. Todos os consumidores usam **Knowledge Services**.
7. Learning Engine **nunca altera** conhecimento e **não implementa** a Knowledge Layer.
8. Coach **apenas consome** serviços (Retrieval Context + Citations).
9. IA **nunca** acessa Assets / arquivos diretamente.
10. Assets **nunca** são consumidos pela IA nem retornados a produto.

### Documento, Version e Asset

11. Todo Document possui pelo menos uma Source.
12. Todo conhecimento **consumível** possui **Version** `ready`.
13. Toda Version `ready` é **imutável**.
14. Atualização cria **nova** Version — nunca sobrescreve.
15. Apenas uma Version é `current` por Document.
16. Asset alimenta Ingestion; substituição gera novo Asset.
17. Estados intermediários (`draft` / `processing`) não são superfície de consumo.

### Chunks e derivados

18. Todo Chunk pertence exatamente a **uma** Version (logo a um Document).
19. Chunks **não** são compartilhados entre Documents.
20. Todo Embedding pertence exatamente a **um** Chunk.
21. Embedding **nunca** existe sem Chunk.
22. Embedding / Index / Summary **não** são fonte da verdade.
23. Summary **nunca** é fonte da verdade; grounded exige Citations.
24. Summary **nunca** aponta para Asset.

### Graph e Search

25. Graph **nunca** referencia Assets / arquivos.
26. Knowledge Graph **nunca modifica** Document / Version (só Relations / visão).
27. Relation é sempre tipada e nunca aponta a path físico.
28. Search **nunca** consulta Assets / arquivos físicos.
29. Search Result contém apenas itens `ready` autorizados pelo Scope.
30. Retrieval Context **nunca** inclui Assets.
31. Scope é obrigatório em Search, consulta e geração.

### Citação, anotação e exclusão

32. Citation **sempre** aponta para Version específica.
33. Citation é **imutável**.
34. Citation **nunca** aponta para Asset nem para “current” abstrato.
35. Annotation **não** modifica Version.
36. Annotation pessoal não vaza de Scope.
37. Exclusão padrão é soft; Citations históricas preservam referência mínima.
38. Subject / Topic **não** carregam mastery nem prioridade de aluno.
39. Verdades canônicas não são duplicadas; derivados podem existir.
40. Collection referencia Documents; não duplica conteúdo canônico.
41. Arquivar Collection não deleta Documents membros.
42. Nada Duplicated: múltiplos “currents” ou verdades divergentes sem necessidade são proibidos.

---

## 4. Anti-patterns

Práticas **proibidas**. Cada uma viola princípios de KL-01/KL-02.

| Anti-pattern | Por que viola |
|--------------|---------------|
| **IA lendo PDFs / blobs / paths** | Viola “IA never accesses files”; quebra grounding e Citation |
| **Consumidor lendo Assets diretamente** | Viola Knowledge Services como única porta; acopla produto a física |
| **Learning Engine acessando armazenamento** | Viola fronteira LE↔KL; LE implementaria a camada |
| **Coach modificando conhecimento** | Coach é consumidor; mutação quebra ownership de Storage |
| **Duplicação de Document** (mesma verdade canônica sem necessidade) | Viola Nothing is Duplicated; gera currents divergentes |
| **Duplicação de Chunk** entre Documents | Viola composição Version→Chunk; Citations ambíguas |
| **Chunks compartilhados** entre Versions/Documents | Quebra imutabilidade e rastreio |
| **Version sendo sobrescrita** in-place | Viola Version `ready` imutável; invalida Citations |
| **Summary editado manualmente** como se fosse Document | Summary é derivado; edição sem nova âncora/Citation falsifica grounding |
| **Summary sem Citation** publicado como grounded | Viola rastreabilidade |
| **Embeddings como fonte da verdade** | Embedding é derivado; verdade é Document/Version/Chunk |
| **Index tratado como canônico** | Index é visão de recuperação |
| **Graph apontando Assets** | Viola Graph desacoplado da física |
| **Graph “editando” Document** | Graph não é owner de Storage |
| **Search usando arquivos físicos** | Search opera sobre Chunks `ready` / índices derivados |
| **Search sem Scope** | Viola multitenancy; risco de vazamento |
| **Citation apontando a Asset ou “current”** | Citation exige Version concreta |
| **Annotation alterando Version** | Annotation não muta canônico |
| **Liberar draft/processing para IA** | Estados intermediários não são consumíveis |
| **Hard delete de conhecimento citado** como padrão | Quebra auditoria; soft delete é o fluxo |
| **Subject/Topic com mastery** | Confunde domínio de conhecimento com aprendizado |
| **Flashcard / Missão como entidades KL** | São artefatos de produto/LE consumidores |
| **Contornar Knowledge Service** | Quebra Clean Architecture conceitual e ownership |
| **Reprocessar “em silêncio” sem nova Version** | Viola versionamento e eventos de domínio |

---

## 5. Decision Log

Decisões arquiteturais desde KL-01. Estáveis até revisão explícita.

---

### D-01 — Knowledge Layer separada do Learning Engine

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Duas camadas: LE = aprendizagem; KL = conhecimento operacional. |
| **Problema resolvido** | Mistura de “quanto o aluno sabe” com “o que o sistema sabe”; acoplamento a arquivos. |
| **Alternativas** | Monólito pedagógico+conteúdo; KL embutida no LE; cada feature com ingestão própria. |
| **Razão da escolha** | Evolução independente; reuso; fronteira clara de ownership. |
| **Consequências** | Integração explícita (KL-08); contextos compostos (AiLearningContext + Retrieval Context). |
| **Impacto futuro** | LE nunca implementa pipeline/OCR/embeddings; KL nunca calcula missão/mastery. |

### D-02 — Cadeia canônica Source → Document → Version → Chunk

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Verdade canônica linear: origem → unidade lógica → instantâneo → fragmento citável. |
| **Problema resolvido** | Consumo de arquivos; falta de rastreio; ausência de unidade de grounding. |
| **Alternativas** | Asset como unidade de negócio; só Document sem Chunk; só embeddings. |
| **Razão da escolha** | Separar lógica, física, evolução e recuperação. |
| **Consequências** | Chunk é unidade de Search/Citation; Asset fica interno. |
| **Impacto futuro** | Persistência (KL-03) modela essa cadeia; não inverte. |

### D-03 — Versionamento imutável

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Version `ready` nunca muta; republicação = nova Version + cutover. |
| **Problema resolvido** | Edição in-place quebrando Citations e histórico de estudo. |
| **Alternativas** | Mutação com audit log; branching livre; “sempre current”. |
| **Razão da escolha** | Citabilidade e rollback seguros. |
| **Consequências** | Mais Versions; Citations históricas preservadas. |
| **Impacto futuro** | Cutover e retenção em KL-03/KL-09. |

### D-04 — Embeddings e Indexes derivados

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Embedding/Index são capacidades derivadas, não verdade. |
| **Problema resolvido** | Tratar vetores/índices como “o conhecimento”. |
| **Alternativas** | Embedding-first; Index como store canônico. |
| **Razão da escolha** | Regeneração e reindexação sem redefinir Document. |
| **Consequências** | Consistência eventual aceitável após `ready`. |
| **Impacto futuro** | KL-05 pode trocar ranking/espaço sem reescrever domínio. |

### D-05 — Graph desacoplado dos Assets

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Relations só entre entidades de conhecimento; nunca Assets. |
| **Problema resolvido** | Grafo de arquivos; navegação acoplada a storage. |
| **Alternativas** | Grafo de paths; Graph embutido no Document blob. |
| **Razão da escolha** | Expansão semântica estável e citável. |
| **Consequências** | Graph é visão; Relation tipada é fato. |
| **Impacto futuro** | KL-06 aprofunda tipos sem tocar física. |

### D-06 — Knowledge Services como única porta

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Todo consumidor externo passa por Knowledge Services. |
| **Problema resolvido** | Acesso direto a storage/OCR/índices; acoplamento. |
| **Alternativas** | Repositórios compartilhados; LE lendo tabelas da KL. |
| **Razão da escolha** | Fronteira estável; cache/filas/políticas sem mudar consumidores. |
| **Consequências** | Contratos em KL-07/KL-09; proibição de contorno. |
| **Impacto futuro** | Mobile e novos módulos integram pela mesma porta. |

### D-07 — Consumidores nunca acessam armazenamento

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Produto, LE, Coach, IA não conhecem Assets/storage. |
| **Problema resolvido** | Features reinventando OCR/chunking; vazamento de paths. |
| **Alternativas** | Shared filesystem; signed URLs como API principal. |
| **Razão da escolha** | Prepared before consumed; grounding real. |
| **Consequências** | Retrieval Context obrigatório para IA. |
| **Impacto futuro** | Gate KL-10 verifica ausência de acesso a arquivos. |

### D-08 — Escopos oficial / pessoal / compartilhado

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Scope obrigatório; Workspace como fronteira de posse. |
| **Problema resolvido** | Silos sem contrato; vazamento entre usuários. |
| **Alternativas** | Um único catálogo global; ACLs só na UI. |
| **Razão da escolha** | Multitenancy de conhecimento na arquitetura. |
| **Consequências** | Filtro obrigatório em Search/consulta/geração. |
| **Impacto futuro** | Partição lógica e políticas de retenção por escopo. |

### D-09 — Citation obrigatória para grounding

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Uso em geração/grounding registra Citation imutável a Version/Chunk. |
| **Problema resolvido** | Respostas sem origem; auditoria impossível. |
| **Alternativas** | “Fonte” textual livre; citar só Document sem Version. |
| **Razão da escolha** | Rastreabilidade ponta a ponta com Version concreta. |
| **Consequências** | Soft delete; referência mínima histórica. |
| **Impacto futuro** | Analytics de cobertura e qualidade de Citation. |

### D-10 — Subject/Topic sem mastery

| Campo | Conteúdo |
|-------|----------|
| **Descrição** | Organização temática na KL; progresso/prioridade no LE. |
| **Problema resolvido** | Confusão com taxonomia pedagógica e learning metrics. |
| **Alternativas** | Unificar Subject com mastery; KL dona recomendações. |
| **Razão da escolha** | Domínios distintos; evita god-model. |
| **Consequências** | Alinhamento por Relation/referência, não ownership cruzado. |
| **Impacto futuro** | KL-08 define composição sem fusão de modelos. |

---

## 6. Architecture Compliance Checklist

Checklist para **KL-03+** e revisões. Marcar só com evidência.

### Domínio e DDD

- [ ] Nenhuma entidade de domínio “conhece” banco de dados, SQL ou storage paths
- [ ] Linguagem ubíqua respeitada (sem sinônimos proibidos)
- [ ] Todo Aggregate Root possui Owner explícito
- [ ] Referências entre agregados são por identidade, não por estrutura interna
- [ ] Value Objects tratados por igualdade de valor / imutabilidade
- [ ] Bounded contexts não são atravessados por atalhos de implementação
- [ ] Domain Events emitidos nos fluxos oficiais (upload→ready, search, retrieval, arquivo)

### Fronteira e consumidores

- [ ] Nenhum consumidor lê Assets
- [ ] Nenhum consumidor acessa Index/Embedding “crus” como API principal
- [ ] Learning Engine não implementa ingestão/OCR/chunking/embeddings
- [ ] Learning Engine não altera Documents/Versions/Chunks
- [ ] Coach apenas consome Knowledge Services
- [ ] IA recebe apenas Retrieval Context (nunca PDF/path)
- [ ] Toda resposta de IA grounded é rastreável por Citation
- [ ] Todos os módulos passam por Knowledge Services

### Canônico vs derivado

- [ ] Todo conhecimento possui origem (Source)
- [ ] Todo conhecimento consumível possui Version `ready`
- [ ] Version `ready` nunca é sobrescrita
- [ ] Todo Chunk pertence a exatamente uma Version
- [ ] Todo Embedding pertence a exatamente um Chunk
- [ ] Summary/Index/Embedding não são tratados como fonte da verdade
- [ ] Graph nunca referencia Assets
- [ ] Search nunca consulta arquivos físicos

### Escopo, estados e auditoria

- [ ] Scope obrigatório em Search, consulta e geração
- [ ] Estados intermediários não são expostos a produto/IA
- [ ] Soft delete padrão; Citations históricas preservadas
- [ ] Uma Version `current` por Document
- [ ] Collection não duplica conteúdo canônico
- [ ] Subject/Topic não armazenam mastery/prioridade
- [ ] Fluxos de publicação/cutover geram eventos (VersionPublished / VersionSuperseded / IndexUpdated)
- [ ] IngestionFailed mantém conhecimento fora de `ready`

### Conformidade arquitetural

- [ ] Nenhum serviço quebra bounded contexts (ex.: Search mutando Document)
- [ ] Separação LE ↔ KL preservada na composição de contextos de IA
- [ ] Anti-patterns da §4 ausentes no desenho/PR
- [ ] Mudanças de princípio passam por revisão explícita de KL-01/KL-02
- [ ] Débitos (Relation Types, pipeline fino) não são “resolvidos” violando invariantes

---

## 7. Auditoria Final do Domínio

Auditoria do Domain Catalog completo (KL-02A.1–02A.3) contra KL-01/KL-02.  
**Nenhum documento anterior foi alterado.**

### 7.1 Conflitos

| Item | Avaliação |
|------|-----------|
| DocumentValidated (KL-02A.2) vs lista KL-02 §10 | Alias/pré-condição — não conflito de regra |
| Version como root derivado vs entidade interna do Document | Tensão consciente do KL-02; estabilizar em KL-03 sem mudar invariantes |
| KL-09 “Governança” no roadmap KL-02 vs este KL-02A.3 | **Complementares:** este documento governa o *domínio*; KL-09 cobrirá políticas operacionais de curadoria/retenção/qualidade na camada — sem conflito se KL-09 não redefinir ownership |

### 7.2 Dependências cíclicas

Nenhum ciclo de ownership detectado. Search consome Graph; Graph não possui Documents. Citation não recria Retrieval Context. LE consome KL; KL não consome LE para verdade canônica.

### 7.3 Duplicidades

Entidades do catálogo não duplicam responsabilidades canônicas. Summary/Flashcard/Resumo de produto permanecem distintos (derivado vs artefato consumidor). Taxonomia `knowledgeKeys` do produto ≠ Subject/Topic da KL (nota KL-01 §8) — risco de nomenclatura, não de modelo.

### 7.4 Acoplamentos

| Acoplamento | Status |
|-------------|--------|
| Consumidores → Knowledge Services | **Intencional e correto** |
| Consumidores → Asset/Index | **Proibido** |
| LE ↔ KL | Acoplamento só por contrato de consumo (KL-08) |
| Embedding ownership Search/Intelligence | Ambíguo internamente, aceitável; ambos atrás da porta pública |

### 7.5 Violação de DDD

Não encontrada no modelo canônico. Riscos futuros: anêmico domain se Services virarem CRUD de tabelas; Version god-aggregate se Graph/Collection forem embutidos.

### 7.6 Violação de SOLID (conceitual)

Não encontrada nos princípios. Risco: Knowledge Service “faz-tudo” sem contratos por capacidade (mitigar em KL-07 com fachadas nomeadas sem quebrar a porta única).

### 7.7 Violação de Clean Architecture (conceitual)

Não encontrada: domínio no centro; Acquisition/Search/Intelligence ao redor; produto/LE na borda. Violação ocorreria se persistência ou UI ditassem entidades — checklist §6 bloqueia.

### 7.8 Débitos conscientes (não bloqueiam o Domain Catalog)

- Catálogo enumerado completo de Relation Types / Document Types (parcialmente em VOs; detalhe em KL-06 / extensões)
- Persistência e retenção → KL-03
- Pipeline fino → KL-04
- Ranking → KL-05
- Contratos de serviço → KL-07
- Integração LE → KL-08
- Governança operacional de plataforma → KL-09
- Gate final → KL-10

---

## 8. Impacto

| Pergunta | Resposta |
|----------|----------|
| **KL-01 continua válido?** | **Sim.** |
| **KL-02 continua válido?** | **Sim.** |
| **KL-02A.1 continua válido?** | **Sim.** |
| **KL-02A.2 continua válido?** | **Sim.** |
| **Foi necessário alterar algum conceito?** | **Não.** |
| **Foi necessário adicionar alguma regra?** | **Não.** Este documento apenas **consolida e normatiza** ownership, invariantes, anti-patterns e decisões já presentes em KL-01/KL-02/KL-02A. |

### Encerramento do Domain Catalog

```
KL-01 Architecture
    ↓
KL-02 Domain Model
    ↓
KL-02A.1 Entity Catalog
    ↓
KL-02A.2 Domain Behavior
    ↓
KL-02A.3 Domain Governance   ← este documento (fim do Domain Catalog)
    ↓
KL-03 Persistência → … → KL-10 Architecture Gate
```

**Síntese de governança:** a Knowledge Layer é governada pela cadeia canônica **Source → Document → Version → Chunk**, pela porta única **Knowledge Services**, pela imutabilidade de **Version/Citation**, pelo desacoplamento **Graph/Search ↔ Assets**, e pela fronteira absoluta com o **Learning Engine**.

O Domain Catalog está **oficialmente concluído**.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-02A.3 — Domain Governance*
