# KL-06.3 — Learning Engine Integration Architecture

Documento canônico da **arquitetura de integração** entre a Knowledge Layer e o Learning Engine do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication, Knowledge Search, Knowledge Retrieval, Knowledge Context Assembly, Knowledge Intelligence nem Knowledge Recommendation.  
**Não descreve** algoritmos pedagógicos, cronogramas, modelos de aprendizado, APIs, endpoints, eventos, implementação, tecnologias nem fornecedores.

A arquitetura da Knowledge Layer encontra-se **aprovada até KL-06.2**.  
A fundação (**KL-01 até KL-05.3**) permanece **congelada**.  
As capabilities de Intelligence (**KL-06.1**) e Recommendation (**KL-06.2**) permanecem **estabilizadas**.

Este documento sucede KL-06.2 e define **exclusivamente** a arquitetura de integração entre a Knowledge Layer e o Learning Engine.

Nenhum contrato arquitetural anterior pode ser alterado.

Este documento é o **contrato arquitetural** que estabelece a fronteira clara entre:

1. **gestão, recuperação, organização e interpretação do conhecimento** (Knowledge Layer);
2. **estratégia de aprendizagem, progressão pedagógica e acompanhamento do aluno** (Learning Engine).

---

## 1. Objetivo

### Missão

Definir como o Learning Engine **consome** as capabilities públicas da Knowledge Layer — preservando a separação integral de responsabilidades entre ambas — sem fundir conhecimento com estratégia pedagógica, sem acoplar implementação e sem reabrir contratos aprovados entre KL-01 e KL-06.2.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Fronteira clara e estável entre Knowledge Layer e Learning Engine.
2. Consumo do Learning Engine **apenas** através das capabilities públicas da Knowledge Layer.
3. Preservação integral da cadeia canônica de conhecimento até Source.
4. Independência evolutiva dos dois módulos.
5. Rastreabilidade de toda recomendação consumida pelo Learning Engine.
6. Base arquitetural para múltiplos motores pedagógicos, novos consumidores e novos assistentes — sem alterar os contratos fundamentais da Knowledge Layer.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de Publication | Já fechado em KL-04.4 |
| Contrato de Search / Retrieval / Assembly | Já fechados em KL-05.1–KL-05.3 |
| Contrato de Intelligence | Já fechado em KL-06.1 |
| Contrato de Recommendation | Já fechado em KL-06.2 |
| Contrato interno do Learning Engine | Estratégias pedagógicas permanecem no LE |
| Contrato de algoritmos pedagógicos | Fora de escopo |
| Contrato de cronogramas / missões / sessões | Responsabilidade exclusiva do LE |
| Contrato de APIs / eventos / tecnologias | Implementação; documentos posteriores |
| Redefinição de domínio ou persistência | Congelados em KL-02 / KL-03 |
| Porta de integração técnica | Knowledge Services (KL-07) expõem; este documento define a fronteira arquitetural de consumo |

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
Define apenas **como o Learning Engine as consome**.

---

## 2. Propósito da Integração

A integração existe para permitir que o Learning Engine utilize conhecimento publicado, localizado, recuperado, organizado, interpretado e recomendado pela Knowledge Layer — **sem** incorporar, reimplementar ou contornar a gestão de conhecimento.

### A integração existe para

1. **Conectar** estratégia de aprendizagem a conhecimento operacional da plataforma.
2. **Preservar** a separação entre *o que existe para estudar* e *como o aluno deve estudar*.
3. **Garantir** que o Learning Engine opere sobre recomendações e sinais rastreáveis.
4. **Desacoplar** o Learning Engine da estrutura interna da Knowledge Layer.
5. **Permitir** evolução independente de ambos os módulos.
6. **Estabelecer** contratos estáveis de consumo.

### A integração não existe para

- fundir Knowledge Layer e Learning Engine em um único módulo;
- permitir ao Learning Engine indexar, recuperar ou montar contexto;
- permitir ao Learning Engine publicar, versionar ou mutar conhecimento;
- definir missões, cronogramas ou estratégias dentro da Knowledge Layer;
- acoplar algoritmos pedagógicos às capabilities de conhecimento;
- criar superfície privilegiada que quebre o contrato comum de consumidores;
- alterar qualquer contrato aprovado entre KL-01 e KL-06.2.

---

## 3. Conceito Arquitetural da Integração

### Definição

A **Learning Engine Integration** é o contrato arquitetural que estabelece o Learning Engine como **consumidor privilegiado em volume**, porém **não owner**, das capabilities públicas da Knowledge Layer — em especial Knowledge Recommendation — preservando integralmente a separação entre gestão de conhecimento e estratégia de aprendizagem.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Fronteira de consumo entre Learning Engine e Knowledge Layer |
| **Autoridade sobre conhecimento** | Nenhuma no Learning Engine |
| **Autoridade sobre pedagogia** | Exclusiva do Learning Engine |
| **Superfície de consumo** | Capabilities públicas da Knowledge Layer (via Knowledge Services) |
| **Ponto de entrada preferencial** | Knowledge Recommendation (KL-06.2) |
| **Acesso a estruturas internas da KL** | Proibido |
| **Mutação canônica pelo LE** | Proibida |
| **Ownership das capabilities da KL** | Permanece na Knowledge Layer |

### O que a integração é

- Fronteira arquitetural entre dois módulos independentes.
- Contrato de **consumo**, não de co-ownership.
- Garantia de que o Learning Engine permanece desacoplado da cadeia interna da Knowledge Layer.
- Garantia de que a Knowledge Layer permanece desacoplada das regras pedagógicas do Learning Engine.
- Base para múltiplos consumidores e futuros motores pedagógicos sob o mesmo contrato de capabilities.

### O que a integração não é

| Conceito | Por quê |
|----------|---------|
| **Capability da Knowledge Layer** | Não cria nova capability; consome as existentes |
| **Submódulo do Learning Engine** | Não incorpora gestão de conhecimento no LE |
| **Fusão de módulos** | Os módulos permanecem separados |
| **API** | Superfície técnica fica para documentos posteriores |
| **Event bus / orquestração** | Mecanismo; fora deste contrato |
| **Algoritmo pedagógico** | Responsabilidade exclusiva do Learning Engine |
| **Algoritmo de recomendação** | Fora deste contrato; Recommendation já fechado em KL-06.2 |
| **Redefinição de Search / Retrieval / Assembly / Intelligence / Recommendation** | Contratos já estabilizados |

---

## 4. Responsabilidades

### 4.1 Knowledge Layer

A Knowledge Layer permanece responsável pela **gestão, recuperação, organização e interpretação do conhecimento**.

#### Responsável por

| Responsabilidade | Capability |
|------------------|------------|
| Disponibilizar conhecimento publicado | Publication |
| Localizar conhecimento | Knowledge Search |
| Recuperar / selecionar conhecimento | Knowledge Retrieval |
| Montar contexto | Knowledge Context Assembly |
| Produzir sinais arquiteturais | Knowledge Intelligence |
| Produzir recomendações reutilizáveis | Knowledge Recommendation |
| Preservar versionamento e cadeia canônica | Domínio / Storage (KL-02 / KL-03 / KL-04) |
| Preservar rastreabilidade até Source | Cadeia canônica completa |

#### Não responsável por

| Fora da Knowledge Layer | Owner correto |
|-------------------------|---------------|
| Definir missão diária | Learning Engine |
| Definir cronogramas | Learning Engine |
| Definir estratégias pedagógicas | Learning Engine |
| Controlar progresso do aluno | Learning Engine |
| Registrar sessões de estudo | Learning Engine |
| Aplicar regras de negócio do Learning Engine | Learning Engine |
| Decidir *quando* o aluno deve estudar | Learning Engine |
| Decidir *em que ordem pedagógica* estudar | Learning Engine |
| Personalizar experiência como ownership pedagógico | Learning Engine |

A Knowledge Layer **fornece** conhecimento e recomendações.  
A Knowledge Layer **não decide** a estratégia de aprendizagem.

### 4.2 Learning Engine

O Learning Engine permanece responsável pelas **estratégias de aprendizagem, progressão pedagógica, planejamento de estudos, sessões de estudo, revisões e acompanhamento do aluno**.

#### Responsável por

1. Interpretar objetivos do estudante.
2. Definir planos de estudo.
3. Organizar sessões de estudo.
4. Controlar progresso do aluno.
5. Aplicar estratégias pedagógicas.
6. Decidir **quando** consumir recomendações da Knowledge Layer.
7. Decidir **como** aplicar Recommendation Outcomes às regras pedagógicas.
8. Manter estado de aprendizagem do aluno.
9. Orquestrar missões, revisões, preparação e acompanhamento.
10. Consumir a Knowledge Layer **apenas** pelas capabilities públicas.

#### Não responsável por

| Fora do Learning Engine | Owner correto |
|------------------------|---------------|
| Indexação | Knowledge Layer (Derived Artifacts / Search) |
| Recuperação de conhecimento | Knowledge Retrieval |
| Montagem de contexto | Knowledge Context Assembly |
| Inteligência sobre conhecimento | Knowledge Intelligence |
| Recomendação arquitetural de conhecimento | Knowledge Recommendation |
| Publicação | Publication |
| Versionamento | Domínio / Storage |
| Chunking | Pipeline / Chunk |
| Mutação de conhecimento canônico | Proibido a ambos neste contrato de integração — LE nunca muta; KL muta apenas por seus próprios contratos |

O Learning Engine **consome** conhecimento.  
O Learning Engine **nunca implementa** a Knowledge Layer.

---

## 5. Limites de Responsabilidade

### Fronteira normativa

```
┌─────────────────────────────────────┐
│         LEARNING ENGINE             │
│  Objetivos · Planos · Sessões       │
│  Progresso · Estratégias · Revisões │
│  Decisão de quando/como consumir    │
└─────────────────┬───────────────────┘
                  │ consome (somente capabilities públicas)
                  ▼
┌─────────────────────────────────────┐
│         KNOWLEDGE LAYER             │
│  Publication · Search · Retrieval   │
│  Context Assembly · Intelligence    │
│  Recommendation                     │
└─────────────────────────────────────┘
```

### Limites superiores do Learning Engine (o que o LE não ultrapassa)

- Não acessa Chunk, Version, Document, Source, Index, Embedding, Asset ou storage físico diretamente.
- Não contorna Knowledge Recommendation, Intelligence, Context Assembly, Retrieval, Search ou Publication.
- Não redefine contratos das capabilities da Knowledge Layer.
- Não publica, versiona, congela ou faz cutover.
- Não cria segunda verdade de conhecimento.
- Não incorpora ownership de Search, Retrieval, Assembly, Intelligence ou Recommendation.
- Não altera conhecimento canônico.

### Limites superiores da Knowledge Layer (o que a KL não ultrapassa nesta integração)

- Não define missão diária, cronograma ou plano de estudos.
- Não controla progresso do aluno.
- Não registra sessões de estudo.
- Não aplica regras pedagógicas exclusivas do Learning Engine.
- Não decide *quando* o Learning Engine deve consumir recomendações.
- Não incorpora estado do aluno como verdade canônica de conhecimento.
- Não se torna motor pedagógico.

### Limites inferiores da integração (pré-condições)

- Capabilities KL-04.4 a KL-06.2 permanecem estabilizadas.
- Consumo ocorre apenas por superfície pública (Knowledge Services).
- Toda recomendação consumida opera sobre conhecimento **publicado**.
- Toda recomendação permanece rastreável até Source.
- Scope autorizado permanece obrigatório.
- O Learning Engine trata Recommendation Outcome como **insumo**, não como verdade pedagógica absoluta.

---

## 6. Contratos Arquiteturais

### 6.1 Contrato de consumo

O Learning Engine consome a Knowledge Layer **exclusivamente** através das capabilities públicas:

1. Preferencialmente via **Knowledge Recommendation** (entrada de consumo de recomendações).
2. Sem acesso direto a estruturas internas.
3. Sem contorno da cadeia Recommendation → Intelligence → Context Assembly → Retrieval → Search → Publication → … → Source.
4. Sem superfície privilegiada que quebre o contrato comum de consumidores definido em KL-06.2.

### 6.2 Contrato de separação de autoridade

| Domínio | Autoridade exclusiva |
|---------|----------------------|
| Conhecimento canônico | Knowledge Layer |
| Disponibilidade publicada | Publication |
| Localização / seleção / organização | Search / Retrieval / Context Assembly |
| Interpretação de conhecimento | Knowledge Intelligence |
| Recomendação arquitetural de conhecimento | Knowledge Recommendation |
| Estratégia pedagógica | Learning Engine |
| Progresso do aluno | Learning Engine |
| Planos, sessões, missões, revisões | Learning Engine |

Em conflito entre recomendação de conhecimento e decisão pedagógica:

```
Decisão pedagógica (Learning Engine)
    decide a ação de aprendizagem

Recommendation Outcome (Knowledge Layer)
    informa com conhecimento rastreável
    nunca substitui a autoridade pedagógica
```

### 6.3 Contrato de não-mutação

- O Learning Engine **nunca** modifica conhecimento canônico.
- O Learning Engine **nunca** altera Publication, Version, Chunk ou Derived Artifacts.
- Recommendation Outcomes e Intelligence Outcomes consumidos pelo LE são **insumos efêmeros**, não verdade canônica.
- Em conflito, o canônico publicado vence qualquer Outcome.

### 6.4 Contrato de não-acesso interno

O Learning Engine **nunca**:

- acessa Chunk diretamente;
- acessa Version ou Document diretamente;
- acessa Source como superfície de produto;
- acessa Index / Embedding como “documento”;
- acessa Asset ou storage físico;
- reimplementa Search, Retrieval, Assembly, Intelligence ou Recommendation.

### 6.5 Contrato de decisão de consumo

| Quem | Decide |
|------|--------|
| **Learning Engine** | *Quando* consumir a Knowledge Layer; *como* aplicar Outcomes às estratégias pedagógicas |
| **Knowledge Layer** | *Como* localizar, recuperar, organizar, interpretar e recomendar conhecimento |

O Learning Engine pode optar por consumir ou não uma recomendação.  
Essa decisão é **pedagógica**, não de conhecimento.

### 6.6 Contrato de superfície

- Consumo externo do Learning Engine → Knowledge Layer ocorre **apenas** via Knowledge Services.
- Knowledge Services **expõem** capabilities; não as substituem.
- Este documento define a fronteira arquitetural; não define schemas, endpoints nem protocolos.

### 6.7 Contrato de reutilização

A Knowledge Layer permanece **comum** a todos os consumidores.  
O Learning Engine é consumidor privilegiado em volume, **não** owner.  
Mentor IA, Dashboard, Coach, Analytics e futuros consumidores continuam sob o mesmo contrato de capabilities — sem superfície divergente criada por este documento.

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-06.2 e o parecer KL-05A.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Separação entre conhecimento e estratégia pedagógica** | KL gerencia conhecimento; LE aplica pedagogia. |
| P2 | **Baixo acoplamento entre Learning Engine e Knowledge Layer** | LE não conhece estruturas internas da KL; KL não incorpora regras do LE. |
| P3 | **Contratos estáveis** | A integração não reabre KL-01–KL-06.2. |
| P4 | **Rastreabilidade preservada** | Toda recomendação consumida permanece reconstruível até Source. |
| P5 | **Independência de implementação** | O contrato não depende de tecnologia, API, evento ou fornecedor. |
| P6 | **Evolução independente dos dois módulos** | LE e KL evoluem sem forçar reabertura mútua de contratos fundamentais. |
| P7 | **Consumo apenas por capabilities públicas** | Nenhuma integração por contorno interno. |
| P8 | **Learning Engine nunca modifica conhecimento canônico** | Mutação canônica é proibida ao LE. |
| P9 | **Learning Engine nunca acessa Chunk diretamente** | Acesso canônico só via cadeia de capabilities. |
| P10 | **Decisão pedagógica permanece exclusiva do Learning Engine** | Recommendation informa; LE decide. |
| P11 | **Knowledge Layer não se torna motor pedagógico** | Missão, progresso e sessões ficam no LE. |
| P12 | **Uma Knowledge Layer; muitos consumidores** | LE não cria ownership exclusivo das capabilities. |
| P13 | **Scope permanece obrigatório** | Consumo respeita Workspace/Scope autorizado. |
| P14 | **Só o publicado fundamenta consumo legítimo** | Herdado de Publication e da cadeia KL-05/KL-06. |
| P15 | **Outcomes não são verdade** | Recommendation / Intelligence Outcomes são insumos; canônico publicado vence. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Fluxo Arquitetural de Consumo

### Cadeia normativa

O Learning Engine **nunca** acessa diretamente estruturas internas da Knowledge Layer.  
O fluxo conceitual de consumo é:

```
Learning Engine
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
| Learning Engine → Knowledge Recommendation | LE declara intenção de consumo de recomendações; decide *quando* consumir |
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

### Papel do Learning Engine no fluxo

1. O Learning Engine interpreta objetivos e estado pedagógico **no seu próprio domínio**.
2. Quando necessário, o Learning Engine consome **Knowledge Recommendation**.
3. O Learning Engine **não** desce a cadeia internamente (não chama Intelligence, Assembly, Retrieval, Search ou Publication como implementação própria).
4. O Learning Engine recebe Recommendation Outcome (ou equivalente exposto por Services) e aplica **suas** regras pedagógicas.
5. Em nenhum ponto o Learning Engine acessa Chunk, Version, Document, Source, Index, Embedding ou Asset diretamente.
6. Em nenhum ponto o Learning Engine modifica conhecimento canônico.
7. Em nenhum ponto a Knowledge Layer define missão, cronograma ou progresso.

### Proibições absolutas de fluxo

- Learning Engine → Chunk (direto)
- Learning Engine → Version / Document / Source (direto)
- Learning Engine → Index / Embedding / Asset (direto)
- Learning Engine → Intelligence / Assembly / Retrieval / Search / Publication como contorno de Recommendation
- Knowledge Layer → definição de missão / progresso / sessão
- Inversão da cadeia (Source → … → Learning Engine como autoridade de conhecimento)

---

## 9. Dependências

### Dependência unidirecional de consumo

```
Learning Engine
    depende de (consumo)
Knowledge Layer (capabilities públicas)
```

Mais especificamente:

```
Learning Engine
    ↓ consome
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
Chunk → Version → Document → Source
```

### Leitura normativa das dependências

| Dependência | Significado |
|-------------|-------------|
| LE → Knowledge Recommendation | LE obtém recomendações reutilizáveis; não as produz como ownership |
| Recommendation → Intelligence | Sem sinais, não há recomendação legítima |
| Intelligence → Assembly | Sem contexto organizado, não há interpretação legítima |
| Assembly → Retrieval → Search → Publication | Cadeia de consumo já estabilizada em KL-05 / KL-04.4 |
| Publication → … → Source | Fundação canônica independente do LE |

### O sentido dessa dependência nunca poderá ser invertido

Proibições absolutas:

- Knowledge Layer **não** depende do Learning Engine para publicar, buscar, recuperar, organizar, interpretar ou recomendar.
- Knowledge Recommendation **não** depende de regras pedagógicas do LE.
- Knowledge Intelligence **não** depende do estado do aluno para existir como capability.
- Context Assembly / Retrieval / Search / Publication **não** dependem do LE.
- Chunk / Version / Document / Source **não** dependem do LE para serem verdade.
- O Learning Engine **não** inverte o fluxo tornando-se owner de capabilities da KL.

O Learning Engine é **dependente** da Knowledge Layer para conhecimento.  
A Knowledge Layer é **independente** do Learning Engine.

---

## 10. Rastreabilidade

Toda integração entre Learning Engine e Knowledge Layer deve preservar rastreabilidade completa.

### Obrigatório reconstruir

A partir de qualquer recomendação consumida pelo Learning Engine, deve ser possível reconstruir:

```
Recommendation Outcome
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

### Regras de rastreabilidade na integração

1. O Learning Engine **não** quebra a cadeia ao aplicar regras pedagógicas.
2. Aplicar uma recomendação pedagogicamente **não** autoriza ocultar a procedência canônica.
3. Descartar uma recomendação pedagogicamente **não** apaga a obrigação de rastreabilidade da recomendação enquanto ela existir como Outcome.
4. Estado do aluno, progresso e sessões **não** substituem referências canônicas.
5. Auditoria de consumo pedagógico **não** altera canônico nem derivados.
6. Toda recomendação permanece vinculável ao conhecimento publicado de origem.

Rastreabilidade que termina em Asset, Index bruto, estrutura física ou estado do aluno **viola** o contrato.

---

## 11. Mapa de Ownership na Fronteira

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Publicação / disponibilidade | Publication (KL) | Learning Engine |
| Localização | Knowledge Search | Learning Engine |
| Recuperação / seleção | Knowledge Retrieval | Learning Engine |
| Montagem de contexto | Knowledge Context Assembly | Learning Engine |
| Interpretação / sinais | Knowledge Intelligence | Learning Engine |
| Recomendação arquitetural | Knowledge Recommendation | Learning Engine |
| Cadeia canônica (Chunk → Source) | Knowledge Layer / Storage | Learning Engine |
| Objetivos do estudante | Learning Engine | Knowledge Layer |
| Planos de estudo | Learning Engine | Knowledge Layer |
| Sessões de estudo | Learning Engine | Knowledge Layer |
| Progresso do aluno | Learning Engine | Knowledge Layer |
| Estratégias pedagógicas | Learning Engine | Knowledge Layer |
| Decisão de quando consumir KL | Learning Engine | Knowledge Layer |
| Aplicação pedagógica de Outcomes | Learning Engine | Knowledge Layer |
| Superfície de exposição | Knowledge Services | LE como implementador das capabilities |

Este documento **não** reatribui ownership canônico, de Publication, Search, Retrieval, Assembly, Intelligence ou Recommendation ao Learning Engine.

---

## 12. Extensibilidade e Preparação para Evolução

Esta arquitetura de integração deve permanecer extensível **sem** alterar os contratos fundamentais da Knowledge Layer (KL-01–KL-06.2) nem a fronteira definida neste documento.

### Evoluções naturalmente suportadas

| Evolução futura | Relação com KL-06.3 |
|-----------------|---------------------|
| **Novos motores pedagógicos** | Consomem a mesma Knowledge Layer; não redefinem capabilities |
| **Múltiplos Learning Engines** | Todos são consumidores; nenhum se torna owner da KL |
| **Novos consumidores** | Mentor IA, Dashboard, Coach, Analytics etc. permanecem sob o contrato comum |
| **Novos mecanismos de recomendação** | Implementam *sob* KL-06.2; a integração LE continua consumindo Recommendation |
| **Novos assistentes inteligentes** | Consomem capabilities públicas; não contornam a cadeia |
| **Especializações de planejamento / missão / revisão** | Permanecem no domínio do LE; usam Outcomes como insumo |
| **Novas políticas pedagógicas** | Evoluem no LE sem reabrir contratos da KL |

### Extensões permitidas (documentos posteriores)

- Refinamento do consumo pedagógico sobre Recommendation Outcomes.
- Novos tipos de intenção de consumo pelo Learning Engine.
- Múltiplos perfis de motores pedagógicos como consumidores.
- Exposição via Knowledge Services sem alterar a fronteira.
- Mecanismos que **implementam** consumo *sob* este contrato.

### Extensões proibidas

- Fundir Learning Engine e Knowledge Layer como ownership único.
- Permitir ao LE acessar Chunk, Version, Document, Source, Index, Embedding ou Asset diretamente.
- Permitir ao LE publicar, versionar ou mutar conhecimento.
- Incorporar regras pedagógicas dentro de Recommendation, Intelligence, Assembly, Retrieval, Search ou Publication.
- Criar superfície “só do Learning Engine” que quebre o contrato comum de capabilities.
- Invertir dependências (KL dependente do LE para existir).
- Reabrir ou alterar contratos KL-01–KL-06.2 sob pretexto de integração.
- Definir APIs, eventos ou tecnologias como parte deste contrato arquitetural.
- Tornar Recommendation Outcome verdade pedagógica absoluta.

Novas evoluções **respeitam** esta fronteira.  
Não a **substituem**.  
Não alteram os contratos definidos entre KL-01 e KL-06.2.

---

## 13. Invariantes

| # | Invariante |
|---|------------|
| I1 | Learning Engine **nunca** modifica conhecimento canônico. |
| I2 | Learning Engine **nunca** acessa Chunk diretamente. |
| I3 | Learning Engine **nunca** acessa Version, Document, Source, Index, Embedding ou Asset diretamente. |
| I4 | Toda recomendação consumida pelo Learning Engine permanece **rastreável** até Source. |
| I5 | Toda decisão pedagógica permanece responsabilidade **exclusiva** do Learning Engine. |
| I6 | A integração ocorre **apenas** através das capabilities públicas da Knowledge Layer. |
| I7 | Knowledge Layer **nunca** define missão diária, cronograma ou progresso do aluno. |
| I8 | Knowledge Layer **nunca** registra sessões de estudo nem aplica regras de negócio do LE. |
| I9 | Learning Engine **nunca** realiza indexação, recuperação, montagem de contexto, inteligência ou publicação. |
| I10 | Learning Engine **nunca** contorna Knowledge Recommendation para acessar a cadeia interna. |
| I11 | Knowledge Recommendation permanece capability da Knowledge Layer — **não** do Learning Engine. |
| I12 | Outcomes consumidos pelo LE **não** são verdade canônica. |
| I13 | Em conflito, canônico publicado vence qualquer Outcome. |
| I14 | Scope autorizado é obrigatório em todo consumo. |
| I15 | Só conhecimento **publicado** fundamenta consumo legítimo. |
| I16 | A cadeia LE → Recommendation → Intelligence → Assembly → Retrieval → Search → Publication → … → Source **nunca** é invertida. |
| I17 | Learning Engine e Knowledge Layer evoluem com **baixo acoplamento** e contratos estáveis. |
| I18 | Múltiplos motores pedagógicos / consumidores não criam ownership divergente das capabilities da KL. |
| I19 | Rastreabilidade não pode terminar em estado do aluno, Asset ou estrutura física. |
| I20 | Nenhum contrato aprovado entre KL-01 e KL-06.2 é alterado por este documento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 14. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Fronteira arquitetural entre Knowledge Layer e Learning Engine.
- Separação entre gestão de conhecimento e estratégia de aprendizagem.
- Learning Engine como consumidor — não owner — das capabilities da KL.
- Consumo apenas por capabilities públicas.
- Fluxo LE → Recommendation → Intelligence → Assembly → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Princípios P1–P15.
- Invariantes I1–I20.
- Dependência unidirecional (LE depende da KL; KL não depende do LE).
- Proibição de acesso interno e de mutação canônica pelo LE.
- Preparação para múltiplos motores pedagógicos e novos consumidores sem reabrir KL-01–KL-06.2.

### Explicitamente aberto (documentos posteriores)

- Algoritmos pedagógicos.
- Cronogramas e políticas de missão.
- Modelos de aprendizado do aluno.
- APIs, endpoints e schemas de serviço.
- Eventos e orquestração técnica.
- Implementação e tecnologias.
- Detalhamento interno do Learning Engine.
- Políticas finas de quando/como o LE consome Outcomes.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar contratos KL-01–KL-06.2;
- fundir ownership de KL e LE;
- permitir ao LE acessar estruturas internas da KL;
- permitir ao LE modificar conhecimento canônico;
- incorporar pedagogia nas capabilities da KL;
- inverter a dependência de consumo;
- quebrar rastreabilidade até Source;
- criar superfície privilegiada que anule o contrato comum de consumidores;
- transformar este contrato em especificação de API, evento ou tecnologia.

---

## 15. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-06.3 |
|------------------|------------------------|
| Knowledge Services (KL-07) | Expõem capabilities da KL ao LE; respeitam esta fronteira |
| Detalhamento interno do Learning Engine | Consome KL sob este contrato; não redefine capabilities |
| Algoritmos pedagógicos | Permanecem no LE; usam Outcomes como insumo |
| AI Assistants / Mentor IA | Consomem capabilities públicas; não contornam a cadeia |
| Novos motores pedagógicos | São consumidores adicionais sob o mesmo contrato |
| Novos mecanismos de recomendação | Especializam KL-06.2; integração LE permanece consumidora |
| Analytics / Personalization | Não reabrem fronteira nem fundação |
| Architecture Gate | Verifica P1–P15, I1–I20 e a cadeia de consumo |

---

## 16. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Algoritmos pedagógicos
- Cronogramas
- Modelos de aprendizado
- APIs / endpoints
- Eventos
- Implementação
- Tecnologias / fornecedores
- Políticas operacionais de missão / sessão
- Schemas de serviço
- Detalhes internos do Learning Engine

### O que documentos posteriores devem fazer

Subordinar todo consumo do Learning Engine sobre a Knowledge Layer a este contrato — **sem** reabrir Publication, Search, Retrieval, Context Assembly, Intelligence, Recommendation, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 17. Síntese Canônica

KL-06.3 estabelece o **contrato arquitetural oficial de integração** entre a Knowledge Layer e o Learning Engine:

- a Knowledge Layer permanece responsável por disponibilizar, localizar, recuperar, montar contexto, produzir sinais e recomendar conhecimento;
- o Learning Engine permanece responsável por objetivos, planos, sessões, progresso, estratégias pedagógicas e pela decisão de quando/como consumir recomendações;
- a integração ocorre **apenas** pelas capabilities públicas da Knowledge Layer;
- o Learning Engine **nunca** acessa estruturas internas nem modifica conhecimento canônico;
- toda recomendação consumida permanece **rastreável** até Source;
- toda decisão pedagógica permanece **exclusiva** do Learning Engine;
- os módulos evoluem com **baixo acoplamento** e **contratos estáveis**;
- a arquitetura suporta novos motores pedagógicos, múltiplos Learning Engines, novos consumidores, novos mecanismos de recomendação e novos assistentes — sem alterar os contratos fundamentais da Knowledge Layer.

```
Learning Engine                 ← estratégia pedagógica (nunca acessa internos da KL)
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
     cadeia canônica (fundamento obrigatório — inacessível diretamente ao LE)
```

Separação congelada:

| Módulo | Responsabilidade |
|--------|------------------|
| **Knowledge Layer** | Gestão, recuperação, organização e interpretação do conhecimento |
| **Learning Engine** | Estratégia de aprendizagem, progressão pedagógica e acompanhamento do aluno |

Este documento estabelece a **fronteira arquitetural oficial** entre gestão de conhecimento e estratégia de aprendizagem, preservando a independência evolutiva de ambos os módulos e a integridade de todos os contratos aprovados entre KL-01 e KL-06.2.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-06.3 — Learning Engine Integration Architecture*
