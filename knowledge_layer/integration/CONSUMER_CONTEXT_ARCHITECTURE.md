# KL-06.4 — Consumer Context Architecture

Documento canônico da **arquitetura do Consumer Context** da Knowledge Layer do Mentor Concursos.

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../architecture/ARCHITECTURE_FREEZE_REVIEW.md`](../architecture/ARCHITECTURE_FREEZE_REVIEW.md) (KL-02B)
- [`../architecture/ARCHITECTURE_CONSISTENCY_AUDIT.md`](../architecture/ARCHITECTURE_CONSISTENCY_AUDIT.md) (KL-02C)
- [`../persistence/PERSISTENCE_STRATEGY.md`](../persistence/PERSISTENCE_STRATEGY.md) (KL-03.1)
- [`../persistence/LOGICAL_PERSISTENCE_MODEL.md`](../persistence/LOGICAL_PERSISTENCE_MODEL.md) (KL-03.2)
- [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3)
- [`../processing/INGESTION_PIPELINE_ARCHITECTURE.md`](../processing/INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1)
- [`../processing/CHUNK_DOMAIN_ARCHITECTURE.md`](../processing/CHUNK_DOMAIN_ARCHITECTURE.md) (KL-04.2)
- [`../processing/DERIVED_ARTIFACT_ARCHITECTURE.md`](../processing/DERIVED_ARTIFACT_ARCHITECTURE.md) (KL-04.3)
- [`../processing/PUBLICATION_ARCHITECTURE.md`](../processing/PUBLICATION_ARCHITECTURE.md) (KL-04.4)
- [`../search/KNOWLEDGE_SEARCH_CAPABILITY.md`](../search/KNOWLEDGE_SEARCH_CAPABILITY.md) (KL-05.1)
- [`../search/KNOWLEDGE_RETRIEVAL_CAPABILITY.md`](../search/KNOWLEDGE_RETRIEVAL_CAPABILITY.md) (KL-05.2)
- [`../search/KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md`](../search/KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md) (KL-05.3)
- [`../reviews/KL-05A_KNOWLEDGE_CONSUMPTION_ARCHITECTURE_REVIEW.md`](../reviews/KL-05A_KNOWLEDGE_CONSUMPTION_ARCHITECTURE_REVIEW.md) (KL-05A)
- [`../intelligence/KNOWLEDGE_INTELLIGENCE_CAPABILITY.md`](../intelligence/KNOWLEDGE_INTELLIGENCE_CAPABILITY.md) (KL-06.1)
- [`../intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md`](../intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md) (KL-06.2)
- [`./LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md`](./LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md) (KL-06.3)

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication, Knowledge Search, Knowledge Retrieval, Knowledge Context Assembly, Knowledge Intelligence, Knowledge Recommendation nem a Learning Engine Integration.  
**Não descreve** APIs, JSON, DTOs, eventos, prompts, LLMs, protocolos, serialização, transporte, implementação, tecnologias nem fornecedores.

A arquitetura da Knowledge Layer encontra-se **aprovada até KL-06.3**.  
A fundação (**KL-01 até KL-05.3**) permanece **congelada**.  
As capabilities de Intelligence (**KL-06.1**) e Recommendation (**KL-06.2**) permanecem **estabilizadas**.  
A fronteira Learning Engine ↔ Knowledge Layer (**KL-06.3**) permanece **estabilizada**.

Este documento sucede KL-06.3 e define **exclusivamente** a arquitetura do Consumer Context — a visão conceitual do conhecimento preparada para consumo por módulos externos.

Nenhum contrato arquitetural anterior pode ser alterado.

Este documento é o **contrato arquitetural** que estabelece a fronteira estável entre:

1. **capabilities internas de conhecimento** da Knowledge Layer (Publication → Search → Retrieval → Context Assembly → Intelligence → Recommendation);
2. **qualquer consumidor** da plataforma que necessita de conhecimento organizado para consumo.

---

## 1. Objetivo

### Missão

Definir o Consumer Context como o **contrato arquitetural de consumo** da Knowledge Layer: a visão conceitual do conhecimento preparada para módulos externos — sem representar formato físico, sem representar API, sem representar prompt, sem modificar conhecimento, sem executar busca, sem executar inteligência e sem reabrir contratos aprovados entre KL-01 e KL-06.3.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma fronteira estável entre a Knowledge Layer e qualquer consumidor da plataforma.
2. Baixo acoplamento: consumidores não conhecem a estrutura interna da Knowledge Layer.
3. Preservação integral da cadeia canônica até Source em toda informação entregue.
4. Múltiplos consumidores sobre o mesmo conhecimento, sob o mesmo contrato.
5. Independência evolutiva entre Knowledge Layer e consumidores.
6. Base arquitetural para múltiplos formatos de entrega, múltiplas interfaces e múltiplos assistentes inteligentes — sem alterar os contratos fundamentais da Knowledge Layer.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de Publication | Já fechado em KL-04.4 |
| Contrato de Search / Retrieval / Assembly | Já fechados em KL-05.1–KL-05.3 |
| Contrato de Intelligence | Já fechado em KL-06.1 |
| Contrato de Recommendation | Já fechado em KL-06.2 |
| Contrato de integração Learning Engine | Já fechado em KL-06.3 |
| Formato físico / schema / DTO | Implementação; documentos posteriores |
| Contrato de API / protocolo / transporte | Superfície técnica fica para documentos posteriores |
| Contrato de prompt / LLM | Mecanismos; fora deste contrato |
| Redefinição de domínio ou persistência | Congelados em KL-02 / KL-03 |
| Porta de integração técnica | Knowledge Services (KL-07) expõem; este documento define a visão de consumo |

### Relação com a Knowledge Layer

Capabilities estabilizadas da Knowledge Layer:

| Capability | Verbo canônico | Contrato |
|------------|----------------|----------|
| **Publication** | Disponibilizar | KL-04.4 |
| **Knowledge Search** | Localizar | KL-05.1 |
| **Knowledge Retrieval** | Recuperar / selecionar | KL-05.2 |
| **Knowledge Context Assembly** | Organizar contexto | KL-05.3 |
| **Knowledge Intelligence** | Interpretar / produzir sinais | KL-06.1 |
| **Knowledge Recommendation** | Recomendar | KL-06.2 |

Este documento **não redefine** nenhuma dessas capabilities.  
Define apenas **como o conhecimento preparado por elas é apresentado conceitualmente aos consumidores**.

---

## 2. Propósito do Consumer Context

O Consumer Context existe para apresentar aos consumidores uma **visão organizada do conhecimento** — resultante da cadeia de capabilities da Knowledge Layer — sem expor estruturas internas e sem fundir consumo com gestão de conhecimento.

### O Consumer Context existe para

1. **Representar** conhecimento preparado para consumo por módulos externos.
2. **Desacoplar** consumidores da estrutura interna da Knowledge Layer.
3. **Preservar** referências canônicas e rastreabilidade até Source.
4. **Permitir** múltiplos consumidores sobre o mesmo conhecimento.
5. **Estabelecer** um contrato estável de consumo, independente de tecnologias e protocolos.
6. **Separar** a visão de consumo das capabilities que produzem, localizam, organizam, interpretam e recomendam.

### O Consumer Context não existe para

- modificar, publicar ou versionar conhecimento;
- executar busca, recuperação ou montagem de contexto;
- executar inteligência ou recomendação;
- definir regras pedagógicas;
- serializar, transportar ou expor endpoints;
- criar formato físico canônico;
- substituir Assembled Context, Intelligence Outcome ou Recommendation Outcome;
- alterar qualquer contrato aprovado entre KL-01 e KL-06.3.

---

## 3. Conceito Arquitetural do Consumer Context

### Definição

O **Consumer Context** é a **visão conceitual do conhecimento preparada para consumo** por módulos externos. Representa o contrato arquitetural sob o qual consumidores recebem conhecimento organizado — preservando integralmente a rastreabilidade da cadeia canônica — sem acesso a estruturas internas da Knowledge Layer.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Visão conceitual de conhecimento preparada para consumo |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma — não altera texto nem significado canônico |
| **Autoridade sobre busca** | Nenhuma — Search localiza |
| **Autoridade sobre recuperação** | Nenhuma — Retrieval seleciona |
| **Autoridade sobre organização interna** | Nenhuma — Context Assembly organiza |
| **Autoridade sobre interpretação** | Nenhuma — Intelligence interpreta |
| **Autoridade sobre recomendação** | Nenhuma — Recommendation recomenda |
| **Autoridade sobre pedagogia** | Nenhuma — permanece nos consumidores (ex.: Learning Engine) |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Cadeia de fundamentação** | Recommendation → Intelligence → Context Assembly → Retrieval → Search → Publication → … → Source |
| **Formato físico** | Nenhum — não é schema, DTO nem payload |
| **API / protocolo** | Nenhum — não é superfície técnica |
| **Prompt** | Nenhum — não é instrução de modelo |
| **Produto conceitual** | Visão de consumo (contrato arquitetural, não entidade de verdade) |

### O que o Consumer Context é

- Contrato arquitetural de **consumo**.
- Visão conceitual **organizada** do conhecimento entregue ao consumidor.
- Fronteira estável entre Knowledge Layer e módulos externos.
- Garantia de que consumidores permanecem **desacoplados** da cadeia interna.
- Garantia de que toda informação entregue permanece **rastreável** até Source.
- Base comum para Learning Engine, Mentor IA, Dashboard, Coach, Missões, Flashcards, Revisões, Analytics e futuros consumidores.
- Camada conceitual que **apresenta** o resultado da cadeia de capabilities — sem executá-las.

### O que o Consumer Context não é

| Conceito | Por quê |
|----------|---------|
| **Formato físico** | Não é schema, arquivo, tabela nem payload serializado |
| **API** | Superfície técnica fica para Knowledge Services / documentos posteriores |
| **Prompt** | Não é instrução nem template de modelo |
| **DTO / JSON** | Detalhe de implementação; fora deste contrato |
| **Evento** | Mecanismo de transporte; fora deste contrato |
| **Knowledge Context Assembly** | Assembly **organiza** contexto internamente; Consumer Context é a **visão de consumo** |
| **Knowledge Intelligence** | Intelligence **interpreta**; Consumer Context não interpreta |
| **Knowledge Recommendation** | Recommendation **recomenda**; Consumer Context apresenta a visão resultante |
| **Assembled Context** | Produto efêmero de Assembly; Consumer Context não o substitui |
| **Intelligence Outcome** | Pacote efêmero de sinais; Consumer Context não o substitui |
| **Recommendation Outcome** | Pacote efêmero de recomendações; Consumer Context não o substitui como capability |
| **Entidade de domínio** | Não entra no catálogo canônico como verdade |
| **Capability executora** | Não busca, não recupera, não organiza, não interpreta, não recomenda |
| **Learning Engine Integration** | KL-06.3 define a fronteira LE ↔ KL; este documento generaliza a visão de consumo |

### Separação normativa

| Conceito | Verbo / papel | Owner |
|----------|---------------|-------|
| **Knowledge Context Assembly** | Organizar contexto (capability) | Knowledge Layer |
| **Knowledge Intelligence** | Interpretar / produzir sinais | Knowledge Layer |
| **Knowledge Recommendation** | Recomendar | Knowledge Layer |
| **Consumer Context** | Representar visão de consumo | Contrato de fronteira (não ownership de verdade) |
| **Consumidor** | Aplicar regras de produto / pedagogia sobre a visão | Módulo consumidor |
| **Knowledge Services** | Expor capabilities | Porta técnica (KL-07) |

O Consumer Context **representa** a visão organizada entregue ao consumidor.  
O Consumer Context **não executa** a cadeia.  
O Consumer Context **não substitui** as capabilities.

---

## 4. Responsabilidades

### 4.1 Consumer Context é responsável por

| Responsabilidade | Significado |
|------------------|-------------|
| Representar conhecimento para consumo | Apresentar visão conceitual utilizável por módulos externos |
| Desacoplar consumidores | Impedir dependência de Chunk, Version, Document, Source, Index, Embedding, Asset ou storage |
| Preservar referências canônicas | Toda informação entregue permanece vinculável à cadeia publicada |
| Permitir múltiplos consumidores | Mesmo conhecimento, mesmo contrato, consumidores distintos |
| Manter independência tecnológica | Contrato não depende de protocolo, serialização ou fornecedor |
| Preservar rastreabilidade | Visão de consumo nunca quebra a cadeia até Source |

### 4.2 Consumer Context não é responsável por

| Fora do Consumer Context | Owner correto |
|-------------------------|---------------|
| Busca / localização | Knowledge Search |
| Recuperação / seleção | Knowledge Retrieval |
| Publicação / disponibilidade | Publication |
| Organização interna de contexto | Knowledge Context Assembly |
| Recomendação | Knowledge Recommendation |
| Interpretação / IA arquitetural | Knowledge Intelligence |
| Regras pedagógicas | Learning Engine / consumidores pedagógicos |
| Serialização | Implementação / Knowledge Services |
| Transporte / protocolos | Implementação / Knowledge Services |
| Mutação canônica | Proibido ao Consumer Context; mutação só pelos contratos próprios da KL |
| Definição de missões, cronogramas, sessões | Learning Engine / consumidores |
| Analytics de produto como ownership de conhecimento | Analytics consome; não ownership da KL |

O Consumer Context **apresenta**.  
O Consumer Context **nunca produz** verdade canônica.  
O Consumer Context **nunca executa** capabilities.

---

## 5. Limites de Responsabilidade

### Fronteira normativa

```
┌──────────────────────────────────────────┐
│              CONSUMIDORES                │
│  Learning Engine · Mentor IA · Dashboard │
│  Coach · Missões · Flashcards · Revisões │
│  Analytics · futuros consumidores        │
└────────────────────┬─────────────────────┘
                     │ consome via
                     ▼
┌──────────────────────────────────────────┐
│           CONSUMER CONTEXT               │
│  visão conceitual de consumo             │
│  (contrato — não formato, não API)       │
└────────────────────┬─────────────────────┘
                     │ fundamenta-se em
                     ▼
┌──────────────────────────────────────────┐
│           KNOWLEDGE LAYER                │
│  Recommendation · Intelligence           │
│  Context Assembly · Retrieval · Search   │
│  Publication · Derived Artifacts         │
│  Chunk → Version → Document → Source     │
└──────────────────────────────────────────┘
```

### Limites superiores (o que o Consumer Context não ultrapassa)

- Não modifica conhecimento canônico.
- Não executa Search, Retrieval, Context Assembly, Intelligence ou Recommendation.
- Não publica, versiona, congela ou faz cutover.
- Não define regras pedagógicas, missões, cronogramas ou progresso do aluno.
- Não serializa, transporta ou define protocolos.
- Não se torna entidade de verdade no domínio.
- Não substitui Knowledge Services como porta técnica.
- Não cria superfície privilegiada por consumidor que quebre o contrato comum.

### Limites inferiores (pré-condições)

- Capabilities KL-04.4 a KL-06.2 permanecem estabilizadas.
- Fronteira Learning Engine Integration (KL-06.3) permanece respeitada.
- Todo Consumer Context referencia conhecimento **publicado**.
- Toda informação permanece rastreável até Source.
- Scope autorizado permanece obrigatório.
- Consumidores nunca acessam estruturas internas da Knowledge Layer.
- O contrato permanece independente de implementações.

---

## 6. Contratos Arquiteturais

### 6.1 Contrato de visão de consumo

O Consumer Context é a **única visão conceitual** pela qual consumidores devem compreender o conhecimento preparado pela Knowledge Layer:

1. Representa o resultado organizado da cadeia de capabilities.
2. Não expõe Chunk, Version, Document, Source, Index, Embedding, Asset ou storage.
3. Não exige que o consumidor conheça a estrutura interna da Knowledge Layer.
4. Permanece o mesmo contrato para todos os consumidores — sem superfície divergente.

### 6.2 Contrato de não-execução

O Consumer Context **nunca**:

- executa busca;
- executa recuperação;
- executa montagem de contexto;
- executa inteligência;
- executa recomendação;
- publica ou muta conhecimento.

Essas responsabilidades permanecem nas capabilities canônicas.

### 6.3 Contrato de não-mutação

- O Consumer Context **nunca** modifica conhecimento canônico.
- O Consumer Context **nunca** altera Publication, Version, Chunk ou Derived Artifacts.
- A visão de consumo é **efêmera e derivada** — não verdade canônica.
- Em conflito, o canônico publicado vence qualquer visão de consumo.

### 6.4 Contrato de não-acesso interno

Consumidores, através do Consumer Context, **nunca**:

- acessam Chunk diretamente;
- acessam Version ou Document diretamente;
- acessam Source como superfície de produto;
- acessam Index / Embedding como “documento”;
- acessam Asset ou storage físico;
- reimplementam Search, Retrieval, Assembly, Intelligence ou Recommendation.

### 6.5 Contrato de fundamentação na cadeia

Todo Consumer Context fundamenta-se na cadeia:

```
Knowledge Recommendation
    → Knowledge Intelligence
    → Knowledge Context Assembly
    → Knowledge Retrieval
    → Knowledge Search
    → Publication
    → Derived Artifacts
    → Chunk → Version → Document → Source
```

O Consumer Context **não** contorna esta cadeia.  
O Consumer Context **não** inventa conhecimento fora do publicado.

### 6.6 Contrato de independência tecnológica

- O Consumer Context **não** depende de API, JSON, DTO, evento, protocolo ou fornecedor.
- Múltiplos formatos de entrega e múltiplas interfaces podem implementá-lo **sob** este contrato.
- Knowledge Services **expõem**; não redefinem o Consumer Context.
- Este documento define a visão arquitetural; não define schemas, endpoints nem protocolos.

### 6.7 Contrato de reutilização

A Knowledge Layer permanece **comum** a todos os consumidores.  
O Consumer Context é o contrato de visão **compartilhado**.  
Learning Engine, Mentor IA, Dashboard, Coach, Missões, Flashcards, Revisões, Analytics e futuros consumidores operam sob o mesmo contrato — sem ownership exclusivo da visão de consumo.

### 6.8 Contrato com a Learning Engine Integration

KL-06.3 permanece válido e inalterado:

- o Learning Engine continua consumidor — não owner — das capabilities;
- a decisão pedagógica permanece exclusiva do Learning Engine;
- o Consumer Context **generaliza** a visão de consumo para todos os consumidores;
- não cria privilégio que anule o contrato comum de KL-06.2 / KL-06.3.

---

## 7. Relação com Knowledge Recommendation

| Aspecto | Contrato |
|---------|----------|
| **Papel da Recommendation** | Produzir recomendações reutilizáveis a partir de sinais de Intelligence |
| **Papel do Consumer Context** | Apresentar a visão de consumo resultante ao consumidor |
| **Direção** | Consumer Context fundamenta-se em Recommendation; não a executa |
| **Ownership** | Recommendation permanece capability da Knowledge Layer |
| **Consumidor** | Recebe visão de consumo; aplica regras próprias sobre ela |

### Regras

1. O Consumer Context **não** substitui Knowledge Recommendation.
2. O Consumer Context **não** recomenda.
3. Recomendações permanecem produzidas por KL-06.2.
4. A visão de consumo pode incluir recomendações como **insumo apresentado**, sem torná-las verdade canônica.
5. Contornar Recommendation para “montar visão” a partir de estruturas internas é **proibido**.

```
Consumidor
    ↓
Consumer Context          ← apresenta visão de consumo
    ↓
Knowledge Recommendation  ← recomenda (capability)
```

---

## 8. Relação com Knowledge Intelligence

| Aspecto | Contrato |
|---------|----------|
| **Papel da Intelligence** | Interpretar contexto organizado e produzir sinais |
| **Papel do Consumer Context** | Apresentar visão de consumo; não interpretar |
| **Direção** | Consumer Context não chama Intelligence como ownership próprio |
| **Ownership** | Intelligence permanece capability da Knowledge Layer |

### Regras

1. O Consumer Context **nunca** executa inteligência.
2. O Consumer Context **nunca** produz sinais, insights ou decisões arquiteturais.
3. Sinais de Intelligence fundamentam Recommendation; Recommendation fundamenta a visão de consumo.
4. Consumidores não acessam Intelligence Outcome como atalho para contornar Recommendation e a cadeia.

---

## 9. Relação com Knowledge Context Assembly

| Aspecto | Contrato |
|---------|----------|
| **Papel do Context Assembly** | Organizar o conjunto recuperado em Assembled Context |
| **Papel do Consumer Context** | Visão conceitual de consumo entregue ao consumidor |
| **Diferença** | Assembly é capability de organização; Consumer Context é contrato de fronteira de consumo |
| **Ownership** | Context Assembly permanece capability da Knowledge Layer |

### Regras

1. O Consumer Context **não** é Assembled Context.
2. O Consumer Context **não** organiza contexto internamente.
3. Context Assembly permanece o único owner da organização de contexto na cadeia.
4. A visão de consumo **preserva** as referências canônicas garantidas pelo Assembly, sem reabri-lo.

Separação congelada:

| Conceito | Natureza |
|----------|----------|
| **Assembled Context** | Produto efêmero da capability Context Assembly |
| **Consumer Context** | Contrato / visão de consumo na fronteira com consumidores |

---

## 10. Relação com Consumidores

O Consumer Context é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor. A **visão** adapta-se à necessidade do consumidor; o **contrato** permanece único.

### Consumidores explícitos

| Consumidor | Uso arquitetural do Consumer Context |
|------------|--------------------------------------|
| **Learning Engine** | Consumir visão de conhecimento para apoiar estratégia pedagógica; regras pedagógicas permanecem no LE (KL-06.3) |
| **Mentor IA** | Consumir visão grounded para orientar interação; grounding canônico permanece na cadeia publicada |
| **Dashboard** | Consumir visão de cobertura, lacunas e próximos passos no Scope |
| **Coach** | Consumir visão para orientar o aluno sem acoplar ao canônico |
| **Missões** | Consumir visão associada ao conhecimento da missão |
| **Flashcards** | Consumir visão de material a revisar ou reforçar |
| **Revisões** | Consumir visão de reforço baseada em conhecimento publicado |
| **Analytics** | Consumir visão agregável sem acessar Chunk/Version diretamente |
| **Futuros consumidores** | Qualquer módulo que precise de conhecimento preparado sob o mesmo contrato |

### Regras de consumo

1. Todo consumidor acessa conhecimento da Knowledge Layer **através** do Consumer Context (visão de consumo), sem acesso interno.
2. Nenhum consumidor acessa Chunk, Version, Document, Source, Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe visão fora do **Scope** autorizado.
4. Nenhum consumidor consome conhecimento **não publicado**.
5. Nenhum consumidor contorna Recommendation, Intelligence, Context Assembly, Retrieval, Search ou Publication.
6. A mesma rastreabilidade e cadeia canônica valem para todos.
7. Consumidores aplicam suas próprias regras de produto **sobre** a visão — sem redefinir o contrato.
8. Learning Engine, Mentor IA, Dashboard e demais consumidores **não** são owners do Consumer Context nem das capabilities da KL.

Consumidores **consomem** a visão.  
A Knowledge Layer **permanece owner** das capabilities que a fundamentam.

---

## 11. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-06.3 e o parecer KL-05A.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Consumer Context nunca modifica conhecimento** | Visão de consumo não muta canônico, Publication, Chunk ou derivados. |
| P2 | **Consumer Context nunca executa busca** | Localização permanece em Knowledge Search. |
| P3 | **Consumer Context nunca executa inteligência** | Interpretação permanece em Knowledge Intelligence. |
| P4 | **Consumer Context nunca executa recomendação** | Recomendação permanece em Knowledge Recommendation. |
| P5 | **Desacoplamento dos consumidores** | Consumidores não conhecem a estrutura interna da Knowledge Layer. |
| P6 | **Independência de tecnologias e protocolos** | O contrato não depende de API, JSON, evento, LLM ou fornecedor. |
| P7 | **Toda informação permanece rastreável até Source** | A visão nunca quebra a cadeia canônica. |
| P8 | **Só o publicado fundamenta consumo legítimo** | Herdado de Publication e da cadeia KL-05/KL-06. |
| P9 | **Scope permanece obrigatório** | Consumo respeita Workspace/Scope autorizado. |
| P10 | **Uma visão; muitos consumidores** | Nenhum consumidor cria ownership exclusivo do contrato. |
| P11 | **Consumer Context não é formato físico** | Não é schema, DTO, payload nem arquivo. |
| P12 | **Consumer Context não é API** | Superfície técnica fica para Knowledge Services. |
| P13 | **Consumer Context não é prompt** | Não é instrução de modelo. |
| P14 | **Outcomes e visão não são verdade** | Canônico publicado vence qualquer visão ou Outcome. |
| P15 | **Contratos anteriores permanecem intactos** | KL-01–KL-06.3 não são reabertos. |
| P16 | **Baixo acoplamento e evolução independente** | KL e consumidores evoluem sem forçar reabertura mútua. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 12. Fluxo Arquitetural

### Cadeia normativa

O Consumer Context representa **apenas** a visão organizada entregue ao consumidor, preservando integralmente a rastreabilidade da cadeia canônica.

```
Consumer
    ↓
Consumer Context
    ↓
Knowledge Recommendation
    ↓
Knowledge Intelligence
    ↓
Knowledge Context Assembly
    ↓
Knowledge Retrieval
    ↓
Knowledge Search
    ↓
Publication
    ↓
Derived Artifacts
    ↓
Chunk
    ↓
Version
    ↓
Document
    ↓
Source
```

### Leitura do fluxo

| Elo | Significado |
|-----|-------------|
| Consumer → Consumer Context | Consumidor obtém visão conceitual de consumo; não acessa internos |
| Consumer Context → Knowledge Recommendation | Visão fundamenta-se em recomendações; Consumer Context não recomenda |
| Knowledge Recommendation → Knowledge Intelligence | Recomendações se fundamentam em sinais; Recommendation não interpreta |
| Knowledge Intelligence → Knowledge Context Assembly | Sinais se fundamentam em contexto organizado; Intelligence não organiza |
| Knowledge Context Assembly → Knowledge Retrieval | Contexto se fundamenta em conjunto selecionado; Assembly não seleciona |
| Knowledge Retrieval → Knowledge Search | Seleção se fundamenta em candidatos localizados; Retrieval não busca |
| Knowledge Search → Publication | Só o publicado é elegível |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Unidade pertence ao instantâneo |
| Version → Document | Instantâneo pertence à identidade |
| Document → Source | Identidade tem procedência |

### Papel do Consumer Context no fluxo

1. O consumidor declara necessidade de consumo no **seu** domínio.
2. O consumidor recebe a visão através do **Consumer Context**.
3. O Consumer Context **não** desce a cadeia como executor (não busca, não recupera, não organiza, não interpreta, não recomenda).
4. A cadeia de capabilities permanece owner da produção da informação.
5. Em nenhum ponto o consumidor acessa Chunk, Version, Document, Source, Index, Embedding ou Asset diretamente.
6. Em nenhum ponto o Consumer Context modifica conhecimento canônico.
7. Em nenhum ponto o Consumer Context se torna formato físico, API ou prompt.

### Proibições absolutas de fluxo

- Consumer → Chunk (direto)
- Consumer → Version / Document / Source (direto)
- Consumer → Index / Embedding / Asset (direto)
- Consumer Context → execução de Search / Retrieval / Assembly / Intelligence / Recommendation
- Consumer Context → mutação canônica
- Inversão da cadeia (Source → … → Consumer Context como autoridade de conhecimento)
- Substituição do Consumer Context por acesso interno “por conveniência”

---

## 13. Rastreabilidade

Toda visão de consumo deve preservar rastreabilidade completa da cadeia canônica.

### Obrigatório reconstruir

A partir de qualquer informação apresentada no Consumer Context, deve ser possível reconstruir:

```
Consumer Context (visão de consumo)
    → Recommendation Outcome
    → Intelligence Outcome
    → Assembled Context
    → Retrieval Set
    → Search Result
    → Publication
    → (Derived Artifacts, quando aplicável)
    → Chunk
    → Version
    → Document
    → Source
```

### Regras de rastreabilidade

1. O Consumer Context **nunca** quebra a cadeia ao apresentar a visão.
2. Adaptar a visão à necessidade do consumidor **não** autoriza ocultar a procedência canônica.
3. Descartar parte da visão no consumidor **não** apaga a obrigação de rastreabilidade da informação enquanto ela existir como visão entregue.
4. Estado do aluno, progresso, sessões e métricas de produto **não** substituem referências canônicas.
5. Auditoria de consumo **não** altera canônico nem derivados.
6. Toda informação permanece vinculável ao conhecimento publicado de origem.

Rastreabilidade que termina em Asset, Index bruto, estrutura física, prompt ou estado do aluno **viola** o contrato.

---

## 14. Mapa de Ownership na Fronteira

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Publicação / disponibilidade | Publication (KL) | Consumer Context / consumidores |
| Localização | Knowledge Search | Consumer Context / consumidores |
| Recuperação / seleção | Knowledge Retrieval | Consumer Context / consumidores |
| Montagem de contexto | Knowledge Context Assembly | Consumer Context / consumidores |
| Interpretação / sinais | Knowledge Intelligence | Consumer Context / consumidores |
| Recomendação arquitetural | Knowledge Recommendation | Consumer Context / consumidores |
| Cadeia canônica (Chunk → Source) | Knowledge Layer / Storage | Consumer Context / consumidores |
| Visão conceitual de consumo | Consumer Context (contrato de fronteira) | Capabilities como substitutas da visão |
| Estratégia pedagógica | Learning Engine | Knowledge Layer / Consumer Context |
| Progresso do aluno / missões / revisões | Learning Engine / consumidores pedagógicos | Knowledge Layer |
| Orientação conversacional | Mentor IA / Coach | Knowledge Layer como owner pedagógico |
| Visualização de produto | Dashboard | Knowledge Layer como owner de UI |
| Agregações analíticas | Analytics | Knowledge Layer como owner de Analytics |
| Superfície de exposição técnica | Knowledge Services | Consumer Context como API |

Este documento **não** reatribui ownership canônico, de Publication, Search, Retrieval, Assembly, Intelligence ou Recommendation ao Consumer Context nem aos consumidores.

---

## 15. Extensibilidade e Preparação para Evolução

O Consumer Context deve permitir naturalmente as evoluções abaixo **sem** alterar os contratos fundamentais da Knowledge Layer (KL-01–KL-06.3) nem a fronteira definida neste documento.

### Evoluções naturalmente suportadas

| Evolução futura | Relação com KL-06.4 |
|-----------------|---------------------|
| **Múltiplos consumidores** | Todos consomem sob o mesmo contrato de visão |
| **Múltiplos formatos de entrega** | Implementam a visão *sob* o contrato; não o redefinem |
| **Múltiplas interfaces** | UI, assistentes e serviços consomem a mesma visão conceitual |
| **Múltiplos assistentes inteligentes** | Consomem a visão; não contornam a cadeia |
| **Novos motores pedagógicos** | São consumidores adicionais; não owners da KL |
| **Novos mecanismos de recomendação** | Especializam KL-06.2; a visão continua fundamentada em Recommendation |
| **Knowledge Services (KL-07)** | Expõem capabilities e a visão; não substituem o contrato |
| **Personalização de apresentação** | Adapta a visão ao consumidor sem mutar canônico |

### Extensões permitidas (documentos posteriores)

- Refinamento de como cada consumidor interpreta a visão.
- Novos tipos de necessidade de consumo.
- Múltiplos perfis de apresentação *sob* o mesmo contrato.
- Exposição via Knowledge Services sem alterar a fronteira.
- Mecanismos que **implementam** entrega *sob* este contrato.

### Extensões proibidas

- Transformar Consumer Context em formato físico canônico, API ou prompt.
- Permitir a consumidores acessar Chunk, Version, Document, Source, Index, Embedding ou Asset diretamente.
- Permitir ao Consumer Context executar Search, Retrieval, Assembly, Intelligence ou Recommendation.
- Permitir ao Consumer Context publicar, versionar ou mutar conhecimento.
- Incorporar regras pedagógicas dentro do Consumer Context.
- Criar superfície “só de um consumidor” que quebre o contrato comum.
- Invertir dependências (KL dependente de consumidor específico para existir).
- Reabrir ou alterar contratos KL-01–KL-06.3 sob pretexto de consumo.
- Definir APIs, JSON, DTOs, eventos, LLMs ou tecnologias como parte deste contrato arquitetural.
- Tornar a visão de consumo verdade canônica absoluta.

Novas evoluções **respeitam** esta fronteira.  
Não a **substituem**.  
Não alteram os contratos definidos entre KL-01 e KL-06.3.

---

## 16. Invariantes

| # | Invariante |
|---|------------|
| I1 | Todo Consumer Context referencia conhecimento **publicado**. |
| I2 | Toda informação no Consumer Context permanece **rastreável** até Source. |
| I3 | Consumidores **nunca** acessam diretamente estruturas internas da Knowledge Layer. |
| I4 | O contrato permanece **independente** de implementações, tecnologias e protocolos. |
| I5 | Consumer Context **nunca** modifica conhecimento canônico. |
| I6 | Consumer Context **nunca** executa busca. |
| I7 | Consumer Context **nunca** executa recuperação. |
| I8 | Consumer Context **nunca** executa inteligência. |
| I9 | Consumer Context **nunca** executa recomendação. |
| I10 | Consumer Context **nunca** é formato físico, API, DTO, evento ou prompt. |
| I11 | Consumer Context **não** substitui Assembled Context, Intelligence Outcome ou Recommendation Outcome. |
| I12 | A cadeia Consumer → Consumer Context → Recommendation → Intelligence → Assembly → Retrieval → Search → Publication → … → Source **nunca** é invertida. |
| I13 | Scope autorizado é obrigatório em todo consumo. |
| I14 | Em conflito, canônico publicado vence qualquer visão de consumo ou Outcome. |
| I15 | Múltiplos consumidores não criam ownership divergente das capabilities da KL. |
| I16 | Learning Engine Integration (KL-06.3) permanece válida e inalterada. |
| I17 | Rastreabilidade não pode terminar em estado do aluno, Asset, prompt ou estrutura física. |
| I18 | Nenhum contrato aprovado entre KL-01 e KL-06.3 é alterado por este documento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 17. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Consumer Context como visão conceitual de consumo — não formato, não API, não prompt.
- Fronteira estável entre Knowledge Layer e qualquer consumidor.
- Desacoplamento dos consumidores da estrutura interna da KL.
- Fluxo Consumer → Consumer Context → Recommendation → Intelligence → Assembly → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Princípios P1–P16.
- Invariantes I1–I18.
- Proibição de execução de capabilities e de mutação canônica pelo Consumer Context.
- Rastreabilidade integral até Source.
- Preparação para múltiplos consumidores, formatos, interfaces e assistentes sem reabrir KL-01–KL-06.3.

### Explicitamente aberto (documentos posteriores)

- APIs, endpoints e schemas de serviço.
- JSON / DTOs / serialização.
- Eventos e orquestração técnica.
- Prompts, LLMs e mecanismos de IA.
- Protocolos e transporte.
- Implementação e tecnologias.
- Políticas finas de apresentação por consumidor.
- Detalhamento interno de cada módulo consumidor.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar contratos KL-01–KL-06.3;
- transformar Consumer Context em especificação de API, JSON, DTO, evento, prompt ou tecnologia;
- permitir a consumidores acessar estruturas internas da KL;
- permitir ao Consumer Context modificar conhecimento canônico;
- permitir ao Consumer Context executar Search, Retrieval, Assembly, Intelligence ou Recommendation;
- incorporar pedagogia no Consumer Context;
- inverter a cadeia de fundamentação;
- quebrar rastreabilidade até Source;
- criar superfície privilegiada que anule o contrato comum de consumidores.

---

## 18. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-06.4 |
|------------------|------------------------|
| Knowledge Services (KL-07) | Expõem capabilities e a visão de consumo; respeitam este contrato; não o substituem |
| Detalhamento de consumidores | Consomem sob este contrato; não redefinem a visão |
| AI Assistants / Mentor IA | Consomem a visão; não contornam a cadeia |
| Novos motores pedagógicos | São consumidores adicionais sob o mesmo contrato |
| Novos formatos de entrega | Implementam *sob* KL-06.4; não reabrem a fundação |
| Analytics / Personalization | Não reabrem fronteira nem fundação |
| Architecture Gate | Verifica P1–P16, I1–I18 e a cadeia de consumo |

---

## 19. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- APIs / endpoints
- JSON / DTOs / schemas
- Eventos
- Prompts
- LLMs / modelos
- Protocolos / transporte
- Serialização
- Implementação
- Tecnologias / fornecedores
- Políticas operacionais de UI ou produto
- Detalhes internos dos consumidores

### O que documentos posteriores devem fazer

Subordinar toda apresentação de conhecimento a consumidores a este contrato — **sem** reabrir Publication, Search, Retrieval, Context Assembly, Intelligence, Recommendation, Learning Engine Integration, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 20. Síntese Canônica

KL-06.4 estabelece o **contrato arquitetural oficial do Consumer Context**:

- o Consumer Context é a **visão conceitual** do conhecimento preparada para consumo — não formato físico, não API, não prompt;
- desacopla consumidores da estrutura interna da Knowledge Layer;
- **nunca** modifica conhecimento, **nunca** executa busca, **nunca** executa inteligência, **nunca** executa recomendação;
- fundamenta-se na cadeia Recommendation → Intelligence → Context Assembly → Retrieval → Search → Publication → … → Source;
- toda informação permanece **rastreável** até Source;
- múltiplos consumidores — Learning Engine, Mentor IA, Dashboard, Coach, Missões, Flashcards, Revisões, Analytics e futuros — operam sob o **mesmo** contrato;
- o contrato permanece **independente** de tecnologias e protocolos;
- a arquitetura suporta múltiplos formatos de entrega, múltiplas interfaces e múltiplos assistentes inteligentes — sem alterar os contratos fundamentais da Knowledge Layer.

```
Consumer                        ← módulos externos (nunca acessam internos da KL)
    ↓
Consumer Context                ← visão conceitual de consumo (contrato — não formato, não API, não prompt)
    ↓
Knowledge Recommendation        ← recomenda
    ↓
Knowledge Intelligence          ← interpreta / produz sinais
    ↓
Knowledge Context Assembly      ← organiza contexto
    ↓
Knowledge Retrieval             ← recupera / seleciona
    ↓
Knowledge Search                ← localiza
    ↓
Publication                     ← disponibiliza
    ↓
Derived Artifacts               ← projeções (não verdade)
    ↓
Chunk → Version → Document → Source
                ↑
     cadeia canônica (fundamento obrigatório — inacessível diretamente aos consumidores)
```

Separação congelada:

| Conceito | Responsabilidade |
|----------|------------------|
| **Knowledge Layer (capabilities)** | Disponibilizar, localizar, recuperar, organizar, interpretar e recomendar conhecimento |
| **Consumer Context** | Representar a visão de consumo na fronteira com módulos externos |
| **Consumidores** | Aplicar regras de produto / pedagogia sobre a visão — sem ownership da KL |

Este documento estabelece a **fronteira arquitetural oficial** entre a Knowledge Layer e qualquer consumidor da plataforma, preservando baixo acoplamento, rastreabilidade e independência evolutiva de todos os contratos aprovados entre KL-01 e KL-06.3.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-06.4 — Consumer Context Architecture*
