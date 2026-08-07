# LEA-01 — Learning Engine Architecture

Documento canônico da **arquitetura consolidada** do Learning Engine do Mentor Concursos.

Consolida e respeita como canônicos e válidos:

- Documentos **LE-01 até LE-06** — decisões arquiteturais já aprovadas do Learning Engine
- Documentos da Knowledge Layer **até KL-06.4**, em especial:
  - KL-01 — Knowledge Layer Architecture
  - KL-06.1 — Knowledge Intelligence Capability
  - KL-06.2 — Knowledge Recommendation Capability
  - KL-06.3 — Learning Engine Integration Architecture
  - KL-06.4 — Consumer Context Architecture

**Este documento NÃO substitui** os documentos anteriores.  
**Não altera** nenhum contrato, decisão ou documento aprovado entre LE-01–LE-06 e KL-01–KL-06.4.  
**Não descreve** banco de dados, APIs, eventos, algoritmos, tecnologias, implementação nem interfaces de usuário.

Os documentos LE-01 até LE-06 permanecem válidos e representam decisões arquiteturais já aprovadas.  
A Knowledge Layer encontra-se arquiteturalmente concluída e aprovada até KL-06.4.

Este documento é a **referência arquitetural principal** para toda a evolução futura do Learning Engine — à luz da existência da Knowledge Layer — estabelecendo claramente as fronteiras entre ambos.

---

## 1. Objetivo

### Missão

Definir a arquitetura consolidada do Learning Engine como o **bounded context** responsável por transformar objetivos de aprendizagem em experiências de estudo personalizadas, utilizando **exclusivamente** as capabilities públicas da Knowledge Layer.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Posicionamento claro do Learning Engine na arquitetura geral do Mentor Concursos.
2. Fronteira estável entre pedagogia (Learning Engine) e conhecimento (Knowledge Layer).
3. Consumo exclusivo das capabilities públicas da Knowledge Layer.
4. Consolidação dos conceitos já existentes do Learning Engine sem incorporar responsabilidades da Knowledge Layer.
5. Independência evolutiva entre Learning Engine e Knowledge Layer.
6. Base arquitetural para personalização, múltiplos concursos, Mentor IA, Analytics e novos motores pedagógicos.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Substituição de LE-01–LE-06 | Permanecem válidos e aprovados |
| Substituição de KL-01–KL-06.4 | Permanecem válidos e aprovados |
| Contrato de integração LE ↔ KL | Já fechado em KL-06.3 |
| Contrato de Consumer Context | Já fechado em KL-06.4 |
| Contrato de Recommendation / Intelligence | Já fechados em KL-06.2 / KL-06.1 |
| Especificação de APIs, eventos ou banco | Implementação; fora de escopo |
| Definição de algoritmos pedagógicos | Fora de escopo arquitetural deste documento |
| Definição de interfaces de usuário | Fora de escopo |

### Relação com documentos anteriores

| Documento | Relação com LEA-01 |
|-----------|-------------------|
| **LE-01–LE-06** | Permanecem canônicos; LEA-01 consolida o papel do Learning Engine sem reabri-los |
| **KL-06.3** | Define a fronteira de integração LE ↔ KL; LEA-01 a respeita integralmente |
| **KL-06.4** | Define o Consumer Context; LEA-01 o consome como capability pública de visão de consumo |
| **KL-06.1 / KL-06.2** | Intelligence e Recommendation permanecem capabilities da Knowledge Layer |

LEA-01 **consolida**.  
LEA-01 **não redefine**.  
LEA-01 **não reabre**.

---

## 2. Missão Arquitetural do Learning Engine

O Learning Engine é o bounded context responsável pela **estratégia pedagógica** do Mentor Concursos.

Sua missão é transformar objetivos de aprendizagem — do estudante, do concurso e do momento de estudo — em **experiências de estudo personalizadas**, orquestrando jornadas, missões, sessões, revisões, progresso e métricas pedagógicas.

O Learning Engine **decide** como o aluno deve estudar.  
O Learning Engine **não possui** o conhecimento canônico que fundamenta o estudo.

```
Objetivo de aprendizagem
        ↓
Learning Engine          ← interpreta, decide, orquestra
        ↓
Experiência de estudo personalizada
        ↑
Knowledge Layer          ← fornece conhecimento organizado, interpretado e recomendável
```

---

## 3. Papel na Plataforma

### Posição na arquitetura do Mentor Concursos

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRODUTO                                  │
│  Dashboard · Sessão · Coach · Mentor IA · Questões · Revisões   │
│  Missões · Flashcards · Mind Map · Analytics                     │
└───────────────────────────────┬─────────────────────────────────┘
                                │ consome experiência pedagógica
                                ▼
┌───────────────────────────────────────────────────────────────┐
│                     LEARNING ENGINE                           │
│  Estratégia pedagógica · Missões · Sessões · Progresso        │
│  Revisões · Métricas · Orquestração da experiência            │
└───────────────────────────────┬───────────────────────────────┘
                                │ consome capabilities públicas
                                ▼
┌───────────────────────────────────────────────────────────────┐
│                     KNOWLEDGE LAYER                           │
│  Knowledge Recommendation · Knowledge Intelligence            │
│  Consumer Context · (cadeia interna opaca ao LE)              │
└───────────────────────────────────────────────────────────────┘
```

| Camada | Papel |
|--------|--------|
| **Produto** | Apresenta e executa a experiência de estudo |
| **Learning Engine** | Decide *o que estudar*, *quando*, *em que ordem*, *com que prioridade* e *como acompanhar* |
| **Knowledge Layer** | Define *o que existe para estudar*, *como se interpreta* e *o que se recomenda* como conhecimento |

O Learning Engine é o cérebro de **aprendizagem**.  
A Knowledge Layer é a plataforma de **conhecimento**.

### Papel consolidado

O Learning Engine:

1. Interpreta objetivos de aprendizagem.
2. Orquestra a jornada de estudo.
3. Coordena missões e sessões.
4. Controla progresso e revisões.
5. Acompanha métricas pedagógicas.
6. Decide quando e como consumir a Knowledge Layer.
7. Entrega a experiência pedagógica aos consumidores de produto (Dashboard, Coach, Mentor IA, Analytics e demais).

O Learning Engine **não** é a Knowledge Layer.  
O Learning Engine **não** duplica a Knowledge Layer.  
O Learning Engine **orquestra** a aprendizagem **sobre** o conhecimento fornecido pela Knowledge Layer.

---

## 4. Bounded Context

### Definição

O Learning Engine é um **bounded context** independente, com linguagem, responsabilidades e fronteiras próprias, dedicado à **pedagogia operacional** da plataforma.

### Limites do contexto

| Dentro do Learning Engine | Fora do Learning Engine |
|---------------------------|-------------------------|
| Objetivos de aprendizagem | Conhecimento canônico |
| Estratégias pedagógicas | Indexação e recuperação de conhecimento |
| Jornadas de estudo | Publicação e versionamento |
| Missões e sessões | Embeddings e artefatos derivados |
| Progresso do aluno | Inteligência sobre o conhecimento |
| Revisões e preparação | Recomendação arquitetural de conhecimento |
| Métricas pedagógicas | Persistência da Knowledge Layer |
| Orquestração da experiência | Montagem de contexto de conhecimento |

### Relação com outros bounded contexts

| Contexto | Relação |
|----------|---------|
| **Knowledge Layer** | Fornecedor de conhecimento; o LE consome, nunca ownership |
| **Produto (Dashboard, Sessão, etc.)** | Consumidor da experiência pedagógica orquestrada pelo LE |
| **Coach** | Consome orientação pedagógica do LE; não redefine estratégia |
| **Mentor IA** | Consome contexto de aprendizagem do LE; grounding de conhecimento permanece na KL |
| **Analytics** | Consome métricas e sinais pedagógicos do LE; não ownership pedagógico |

O Learning Engine permanece **autônomo** em decisões pedagógicas e **dependente** apenas das capabilities públicas da Knowledge Layer para conhecimento.

---

## 5. Responsabilidades

### 5.1 O Learning Engine é responsável por

| Responsabilidade | Significado |
|------------------|-------------|
| Definir estratégias pedagógicas | Decidir *como* o aluno deve estudar |
| Interpretar objetivos de aprendizagem | Traduzir metas do estudante/concurso em intenção pedagógica |
| Organizar jornadas de estudo | Estruturar a progressão ao longo do tempo |
| Gerar missões | Materializar a unidade pedagógica do dia / momento |
| Coordenar sessões de estudo | Orquestrar o ciclo de execução da experiência |
| Controlar progresso | Manter e evoluir o estado de aprendizagem do aluno |
| Controlar revisões | Decidir *quando* e *o quê* reforçar pedagogicamente |
| Acompanhar métricas pedagógicas | Produzir e manter indicadores de preparação, domínio e ritmo |
| Decidir quando consumir a Knowledge Layer | Autoridade sobre o *momento* e a *aplicação* do consumo |
| Orquestrar a experiência de aprendizagem | Coordenar Mission, Session, Dashboard, Coach e demais superfícies |

### 5.2 O Learning Engine NÃO é responsável por

| Fora do Learning Engine | Owner correto |
|------------------------|---------------|
| Armazenar conhecimento | Knowledge Layer |
| Recuperar conhecimento | Knowledge Layer |
| Indexar documentos | Knowledge Layer |
| Interpretar documentos | Knowledge Layer |
| Gerar embeddings | Knowledge Layer |
| Publicar conhecimento | Knowledge Layer |
| Montar contexto de conhecimento | Knowledge Layer |
| Produzir inteligência sobre o conhecimento | Knowledge Layer |
| Produzir recomendação arquitetural de conhecimento | Knowledge Layer (Knowledge Recommendation) |
| Apresentar visão de consumo de conhecimento | Knowledge Layer (Consumer Context) |

Essas responsabilidades pertencem **exclusivamente** à Knowledge Layer.

O Learning Engine **consome** conhecimento.  
O Learning Engine **nunca implementa** a Knowledge Layer.

---

## 6. Limites

### Fronteira normativa

```
┌─────────────────────────────────────┐
│         LEARNING ENGINE             │
│  Objetivos · Estratégias · Jornadas │
│  Missões · Sessões · Progresso      │
│  Revisões · Métricas · Orquestração │
│  Decisão de quando/como consumir    │
└─────────────────┬───────────────────┘
                  │ consome (somente capabilities públicas)
                  ▼
┌─────────────────────────────────────┐
│         KNOWLEDGE LAYER             │
│  Knowledge Recommendation           │
│  Knowledge Intelligence             │
│  Consumer Context                   │
│  (cadeia interna inacessível ao LE) │
└─────────────────────────────────────┘
```

### Limites superiores (o que o Learning Engine não ultrapassa)

- Não armazena, indexa, recupera ou publica conhecimento.
- Não interpreta documentos nem gera embeddings.
- Não monta contexto de conhecimento nem produz inteligência sobre o conhecimento.
- Não acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
- Não modifica conhecimento canônico.
- Não incorpora ownership das capabilities da Knowledge Layer.
- Não cria segunda verdade de conhecimento.

### Limites inferiores (pré-condições)

- LE-01 até LE-06 permanecem válidos.
- Knowledge Layer permanece aprovada até KL-06.4.
- Consumo ocorre apenas pelas capabilities públicas declaradas neste documento.
- Toda recomendação consumida permanece rastreável até Source (contrato KL).
- Recommendation Outcomes e visões de consumo são **insumos**, não verdade pedagógica absoluta.
- Toda decisão pedagógica permanece exclusiva do Learning Engine.

---

## 7. Contratos Públicos Consumidos

O Learning Engine depende **apenas** das seguintes capabilities / contratos públicos da Knowledge Layer:

| Contrato público | Papel para o Learning Engine |
|------------------|------------------------------|
| **Knowledge Recommendation** | Fornece recomendações reutilizáveis de conhecimento como insumo pedagógico |
| **Knowledge Intelligence** | Fornece sinais interpretativos sobre o conhecimento como fundamentação das recomendações |
| **Consumer Context** | Fornece a visão conceitual de consumo do conhecimento, desacoplada da estrutura interna da KL |

### Leitura normativa

1. **Knowledge Recommendation** é o ponto de entrada preferencial para consumo de recomendações de conhecimento.
2. **Knowledge Intelligence** fundamenta as recomendações com sinais interpretativos — o LE não a reimplementa.
3. **Consumer Context** apresenta a visão de consumo pela qual o LE permanece desacoplado da cadeia interna da Knowledge Layer.
4. Nenhum outro contrato interno da Knowledge Layer é superfície legítima de dependência do Learning Engine.

### O que esses contratos não autorizam

- Ownership de Recommendation, Intelligence ou Consumer Context pelo Learning Engine.
- Contorno da cadeia interna da Knowledge Layer.
- Tratamento de Outcomes ou visões de consumo como verdade canônica.
- Substituição da autoridade pedagógica do Learning Engine por Outcomes da Knowledge Layer.

---

## 8. Dependências

### Dependência unidirecional

```
Learning Engine
    depende de (consumo)
Knowledge Layer (capabilities públicas)
```

Mais especificamente, o Learning Engine depende **apenas** de:

```
Learning Engine
    ↓ consome
Knowledge Recommendation
Knowledge Intelligence
Consumer Context
```

### O Learning Engine nunca acessa diretamente

| Estrutura / capability interna | Proibição |
|--------------------------------|-----------|
| **Source** | Acesso direto proibido |
| **Document** | Acesso direto proibido |
| **Version** | Acesso direto proibido |
| **Chunk** | Acesso direto proibido |
| **Derived Artifacts** | Acesso direto proibido |
| **Publication** | Acesso direto proibido |
| **Search** | Acesso direto proibido |
| **Retrieval** | Acesso direto proibido |

Essas estruturas e capabilities pertencem à cadeia interna / intermediária da Knowledge Layer.  
O Learning Engine **não as conhece**, **não as invoca** e **não as reimplementa**.

### O sentido da dependência nunca poderá ser invertido

- A Knowledge Layer **não** depende do Learning Engine para existir, publicar, interpretar ou recomendar conhecimento.
- Knowledge Recommendation **não** incorpora regras pedagógicas do Learning Engine.
- Knowledge Intelligence **não** depende do estado do aluno para existir como capability.
- Consumer Context **não** embute estratégia pedagógica.
- O Learning Engine é **dependente** da Knowledge Layer para conhecimento.
- A Knowledge Layer é **independente** do Learning Engine.

---

## 9. Fluxo Arquitetural

### Representação conceitual

```
Usuário
    ↓
Learning Engine
    ↓
Knowledge Recommendation
    ↓
Knowledge Intelligence
    ↓
Consumer Context
    ↓
Knowledge Layer
```

### Leitura do fluxo

| Elo | Significado |
|-----|-------------|
| **Usuário → Learning Engine** | O estudante interage com a experiência de estudo; o LE interpreta objetivos e estado pedagógico |
| **Learning Engine → Knowledge Recommendation** | O LE decide *quando* consumir recomendações de conhecimento |
| **Knowledge Recommendation → Knowledge Intelligence** | Recomendações se fundamentam em sinais interpretativos; Recommendation não interpreta |
| **Knowledge Intelligence → Consumer Context** | A visão de consumo apresenta o conhecimento preparado sem expor a cadeia interna |
| **Consumer Context → Knowledge Layer** | Toda visão permanece fundamentada na Knowledge Layer e em sua cadeia canônica |

### Separação de papéis no fluxo

O **Learning Engine** coordena a experiência de aprendizagem.  
A **Knowledge Layer** fornece conhecimento organizado, interpretado e recomendável.

1. O usuário expressa intenção de estudo através do produto.
2. O Learning Engine interpreta objetivos, progresso e estratégia pedagógica.
3. Quando necessário, o Learning Engine consome **Knowledge Recommendation**.
4. Recommendation fundamenta-se em **Knowledge Intelligence**.
5. O **Consumer Context** mantém o LE desacoplado da estrutura interna da Knowledge Layer.
6. Em nenhum ponto o Learning Engine acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
7. Em nenhum ponto o Learning Engine modifica conhecimento canônico.
8. Em nenhum ponto a Knowledge Layer define missão, sessão, progresso ou estratégia pedagógica.

### Proibições absolutas de fluxo

- Learning Engine → Source / Document / Version / Chunk (direto)
- Learning Engine → Derived Artifacts / Publication / Search / Retrieval (direto)
- Learning Engine → mutação de conhecimento canônico
- Knowledge Layer → definição de missão / progresso / sessão / estratégia pedagógica
- Inversão da dependência (Knowledge Layer dependente do Learning Engine)

---

## 10. Integração com a Knowledge Layer

### Natureza da integração

A integração entre Learning Engine e Knowledge Layer é de **consumo**, não de co-ownership.

| Aspecto | Contrato |
|---------|----------|
| **Tipo** | Dependência unidirecional de consumo |
| **Superfície** | Knowledge Recommendation, Knowledge Intelligence, Consumer Context |
| **Autoridade sobre conhecimento** | Knowledge Layer |
| **Autoridade sobre pedagogia** | Learning Engine |
| **Mutação canônica pelo LE** | Proibida |
| **Acesso interno à KL pelo LE** | Proibido |

### Como a integração opera arquiteturalmente

1. A Knowledge Layer disponibiliza conhecimento publicado, interpretado e recomendável.
2. O Learning Engine decide **quando** consumir e **como** aplicar o insumo às regras pedagógicas.
3. Recommendation Outcomes e a visão de Consumer Context são **insumos efêmeros**.
4. A decisão pedagógica final permanece sempre no Learning Engine.
5. Em conflito entre recomendação de conhecimento e decisão pedagógica, a **decisão pedagógica prevalece** como autoridade de aprendizagem; o canônico publicado prevalece como autoridade de conhecimento.

### O que a integração preserva

- Separação entre conhecimento e pedagogia (KL-06.3).
- Rastreabilidade de toda recomendação até Source.
- Baixo acoplamento e evolução independente.
- Contrato comum de consumidores da Knowledge Layer (KL-06.4) — o LE não cria superfície privilegiada que anule o contrato comum.

---

## 11. Integração com a Arquitetura Existente do Learning Engine

Este documento consolida os conceitos já existentes do Learning Engine.  
Eles permanecem no domínio pedagógico e passam a consumir a Knowledge Layer **sem incorporar** suas responsabilidades.

### 11.1 Mission

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Unidade pedagógica que materializa a intenção de estudo |
| **Owner** | Learning Engine |
| **Papel** | Traduz estratégia e objetivos em ação de estudo |
| **Consumo da KL** | Pode fundamentar-se em recomendações de conhecimento; nunca ownership de conhecimento |
| **Não faz** | Publicar, recuperar ou indexar conhecimento |

### 11.2 Session

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Ciclo de execução da experiência de estudo |
| **Owner** | Learning Engine |
| **Papel** | Coordenar início, progresso, pausa, retomada e conclusão da sessão |
| **Consumo da KL** | Consome conhecimento apenas como insumo da experiência orquestrada |
| **Não faz** | Montar contexto de conhecimento nem interpretar documentos |

### 11.3 Dashboard Slice

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Visão pedagógica consolidada para a superfície inicial do Mentor |
| **Owner** | Learning Engine |
| **Papel** | Apresentar estado de preparação, missão, prioridades e próximos passos pedagógicos |
| **Consumo da KL** | Pode refletir insumos de conhecimento recomendado; não expõe cadeia interna da KL |
| **Não faz** | Buscar, recuperar ou publicar conhecimento |

### 11.4 Study Pipeline

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Orquestração pedagógica do ciclo de estudo |
| **Owner** | Learning Engine |
| **Papel** | Coordenar a sequência que transforma estado de aprendizagem em experiência atualizada |
| **Consumo da KL** | Pode solicitar recomendações no momento pedagógico adequado |
| **Não faz** | Executar Search, Retrieval, Publication ou inteligência de conhecimento |

### 11.5 Recommendation Pipeline

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Pipeline pedagógico de recomendações de estudo |
| **Owner** | Learning Engine |
| **Papel** | Decidir prioridades, missões e próximos estudos sob autoridade pedagógica |
| **Relação com KL** | Consome **Knowledge Recommendation** como insumo; não a substitui nem a reimplementa |
| **Separação crítica** | Recommendation pedagógica (LE) ≠ Knowledge Recommendation (KL) |

A recomendação pedagógica responde: *o que o aluno deve fazer agora para aprender melhor*.  
A recomendação de conhecimento responde: *qual conhecimento é adequado e rastreável para fundamentar o estudo*.

### 11.6 Progress Tracking

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Acompanhamento do estado de aprendizagem do aluno |
| **Owner** | Learning Engine |
| **Papel** | Registrar e evoluir progresso, domínio e preparação |
| **Consumo da KL** | Progresso não substitui referências canônicas de conhecimento |
| **Não faz** | Versionar ou mutar conhecimento canônico |

### 11.7 Review Scheduling

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Controle pedagógico de revisões |
| **Owner** | Learning Engine |
| **Papel** | Decidir *quando* e *o quê* reforçar |
| **Consumo da KL** | Pode apoiar-se em visão de conhecimento recomendável; a política de revisão é pedagógica |
| **Não faz** | Indexar material nem recuperar Chunks diretamente |

### 11.8 Coach Integration

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Integração da orientação contínua ao aluno |
| **Owner** | Learning Engine (estratégia); Coach consome a orquestração |
| **Papel** | Fornecer direção pedagógica coerente com missão, progresso e sessão |
| **Consumo da KL** | Orientação pode fundamentar-se em conhecimento via capabilities públicas; Coach não acessa internos da KL |
| **Não faz** | Transformar a Knowledge Layer em motor pedagógico |

### Princípio de consolidação

Todos os componentes acima **permanecem** no Learning Engine.  
Todos passam a consumir a Knowledge Layer **sem** incorporar armazenamento, recuperação, indexação, publicação, embeddings, montagem de contexto ou inteligência sobre o conhecimento.

---

## 12. Integração com Dashboard

| Aspecto | Contrato |
|---------|----------|
| **Papel do Dashboard** | Superfície de produto que apresenta o estado pedagógico consolidado |
| **Papel do Learning Engine** | Produzir a visão pedagógica (incluindo Dashboard Slice) |
| **Papel da Knowledge Layer** | Fornecer conhecimento recomendável quando o LE decidir consumir |
| **Direção** | Dashboard → Learning Engine → (capabilities públicas da KL, quando necessário) |

### Regras

1. O Dashboard **não** implementa estratégia pedagógica.
2. O Dashboard **não** acessa a Knowledge Layer diretamente para decisões de estudo.
3. O Dashboard consome a orquestração do Learning Engine.
4. Qualquer conhecimento exibido permanece rastreável pela cadeia da Knowledge Layer — sem expor Source/Document/Chunk ao Dashboard como superfície de decisão.

---

## 13. Integração com Coach

| Aspecto | Contrato |
|---------|----------|
| **Papel do Coach** | Orientar o aluno na execução da jornada |
| **Papel do Learning Engine** | Definir a direção pedagógica que o Coach materializa |
| **Papel da Knowledge Layer** | Fornecer conhecimento organizado/recomendável como insumo, nunca como estratégia |
| **Direção** | Coach → Learning Engine → capabilities públicas da KL (quando o LE consumir) |

### Regras

1. O Coach **não** redefine prioridades, missões ou revisões fora do Learning Engine.
2. O Coach **não** acessa Search, Retrieval, Chunk ou Source.
3. A coerência pedagógica do Coach deriva do Learning Engine.
4. O grounding de conhecimento, quando necessário, ocorre via consumo do LE sobre a Knowledge Layer — não por atalho do Coach.

---

## 14. Integração com Mentor IA

| Aspecto | Contrato |
|---------|----------|
| **Papel do Mentor IA** | Assistente inteligente que apoia o estudante |
| **Papel do Learning Engine** | Fornecer contexto de aprendizagem (estado pedagógico, missão, progresso, intenção de estudo) |
| **Papel da Knowledge Layer** | Fornecer grounding de conhecimento via capabilities públicas |
| **Direção** | Mentor IA consome contexto pedagógico do LE e conhecimento pela KL — sem fundir os ownerships |

### Regras

1. O Mentor IA **não** se torna owner de estratégia pedagógica.
2. O Mentor IA **não** contorna o Learning Engine para decidir missões, progresso ou revisões.
3. O Mentor IA **não** acessa estruturas internas da Knowledge Layer.
4. Contexto de aprendizagem (LE) e grounding de conhecimento (KL) permanecem responsabilidades separadas.
5. O Learning Engine pode fornecer contexto pedagógico ao Mentor IA sem expor a persistência da Knowledge Layer.

---

## 15. Integração com Analytics

| Aspecto | Contrato |
|---------|----------|
| **Papel do Analytics** | Observar, agregar e analisar sinais da plataforma |
| **Papel do Learning Engine** | Produzir métricas e eventos conceituais de natureza pedagógica |
| **Papel da Knowledge Layer** | Permanecer fonte de conhecimento; Analytics não ownership da KL nem do LE |
| **Direção** | Analytics consome sinais; não define pedagogia nem conhecimento canônico |

### Regras

1. Analytics **não** redefine estratégias pedagógicas.
2. Analytics **não** acessa Chunk, Version, Document ou Source como atalho de produto.
3. Métricas pedagógicas pertencem ao domínio do Learning Engine.
4. Agregações sobre conhecimento respeitam o contrato de Consumer Context e a rastreabilidade da KL.
5. Analytics é consumidor — não bounded context pedagógico nem de conhecimento.

---

## 16. Princípios Arquiteturais

Estes princípios são **obrigatórios**.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Separação entre conhecimento e pedagogia** | KL gerencia conhecimento; LE aplica pedagogia. |
| P2 | **Baixo acoplamento** | LE não conhece a persistência nem as estruturas internas da KL. |
| P3 | **Alta coesão** | Tudo que é estratégia de aprendizagem permanece no LE. |
| P4 | **Independência evolutiva** | LE e KL evoluem sem forçar reabertura mútua de contratos fundamentais. |
| P5 | **Reutilização das capabilities públicas** | LE consome Recommendation, Intelligence e Consumer Context — nada mais. |
| P6 | **Orquestração em vez de duplicação** | LE coordena a experiência; não reimplementa a Knowledge Layer. |
| P7 | **Responsabilidade única** | Cada bounded context possui um propósito claro e não o invade do outro. |
| P8 | **Decisão pedagógica exclusiva do Learning Engine** | Outcomes da KL informam; o LE decide. |
| P9 | **Learning Engine nunca modifica conhecimento canônico** | Mutação canônica é proibida ao LE. |
| P10 | **Knowledge Layer nunca se torna motor pedagógico** | Missão, sessão, progresso e revisão ficam no LE. |
| P11 | **Rastreabilidade preservada** | Toda recomendação consumida permanece vinculável até Source. |
| P12 | **Uma Knowledge Layer; muitos consumidores** | O LE não cria ownership exclusivo das capabilities da KL. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 17. Invariantes

| # | Invariante |
|---|------------|
| I1 | O Learning Engine **nunca** modifica conhecimento canônico. |
| I2 | Toda decisão pedagógica pertence ao **Learning Engine**. |
| I3 | Toda recuperação de conhecimento pertence à **Knowledge Layer**. |
| I4 | Toda recomendação permanece **rastreável** até Source. |
| I5 | O Learning Engine permanece **desacoplado** da persistência da Knowledge Layer. |
| I6 | O Learning Engine depende **apenas** de Knowledge Recommendation, Knowledge Intelligence e Consumer Context. |
| I7 | O Learning Engine **nunca** acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval. |
| I8 | O Learning Engine **nunca** armazena, indexa, publica ou interpreta documentos como ownership de conhecimento. |
| I9 | A Knowledge Layer **nunca** define missão, sessão, progresso ou estratégia pedagógica. |
| I10 | Recommendation Outcomes e visões de Consumer Context **não** são verdade pedagógica absoluta. |
| I11 | Em conflito de autoridade de aprendizagem, a decisão pedagógica do LE prevalece. |
| I12 | Em conflito de autoridade de conhecimento, o canônico publicado da KL prevalece. |
| I13 | Mission, Session, Dashboard Slice, Study Pipeline, Recommendation Pipeline, Progress Tracking, Review Scheduling e Coach Integration **não** incorporam responsabilidades da Knowledge Layer. |
| I14 | A dependência LE → KL é **unidirecional** e nunca invertida. |
| I15 | Nenhum documento LE-01–LE-06 ou KL-01–KL-06.4 é alterado por este documento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 18. Preparação para Evolução

A arquitetura consolidada do Learning Engine deve suportar naturalmente as evoluções abaixo **sem** fundir pedagogia com conhecimento e **sem** reabrir os contratos fundamentais da Knowledge Layer.

### Evoluções naturalmente suportadas

| Evolução futura | Como a arquitetura suporta |
|-----------------|----------------------------|
| **Múltiplos concursos** | O LE interpreta objetivos por escopo pedagógico; a KL permanece comum e scopada |
| **Múltiplos perfis de aprendizagem** | Estratégias e jornadas evoluem no LE sem alterar capabilities da KL |
| **Novos algoritmos pedagógicos** | Permanecem internos ao LE; consomem Outcomes como insumo |
| **Personalização** | Personalização é responsabilidade pedagógica do LE |
| **Integração com Mentor IA** | LE fornece contexto de aprendizagem; KL fornece grounding de conhecimento |
| **Analytics** | Consome sinais pedagógicos do LE e visões de conhecimento sob contrato da KL |
| **Novos consumidores da Knowledge Layer** | Permanecem sob o contrato comum (KL-06.4); o LE não os bloqueia nem os ownershipa |
| **Novos motores pedagógicos** | Podem coexistir como consumidores da mesma KL; nenhum se torna owner da KL |
| **Novas superfícies de produto** | Consomem a orquestração do LE sem reimplementar pedagogia |

### Extensões permitidas (documentos posteriores)

- Refinamento de estratégias pedagógicas internas ao LE.
- Novos tipos de missão, sessão ou revisão **no domínio do LE**.
- Novos perfis de personalização.
- Políticas finas de *quando* consumir Recommendation / Intelligence / Consumer Context.
- Detalhamento de integração com Mentor IA e Analytics **sob** esta arquitetura.

### Extensões proibidas

- Fundir Learning Engine e Knowledge Layer.
- Permitir ao LE acessar Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
- Permitir ao LE publicar, versionar ou mutar conhecimento.
- Incorporar regras pedagógicas dentro das capabilities da Knowledge Layer.
- Criar superfície “só do Learning Engine” que quebre o contrato comum de consumidores da KL.
- Invertir a dependência de consumo.
- Substituir LE-01–LE-06 ou KL-01–KL-06.4.
- Transformar este documento em especificação de banco, API, evento, algoritmo ou tecnologia.

Novas evoluções **respeitam** esta arquitetura.  
Não a **substituem**.  
Não alteram os documentos anteriores.

---

## 19. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Missão arquitetural do Learning Engine como bounded context pedagógico.
- Separação entre conhecimento e pedagogia.
- Dependência exclusiva de Knowledge Recommendation, Knowledge Intelligence e Consumer Context.
- Proibição de acesso a Source, Document, Version, Chunk, Derived Artifacts, Publication, Search e Retrieval.
- Fluxo conceitual Usuário → Learning Engine → Knowledge Recommendation → Knowledge Intelligence → Consumer Context → Knowledge Layer.
- Consolidação de Mission, Session, Dashboard Slice, Study Pipeline, Recommendation Pipeline, Progress Tracking, Review Scheduling e Coach Integration como conceitos do LE.
- Integrações arquiteturais com Dashboard, Coach, Mentor IA e Analytics.
- Princípios P1–P12.
- Invariantes I1–I15.
- Preparação para múltiplos concursos, perfis, algoritmos pedagógicos, personalização, Mentor IA, Analytics e novos consumidores da KL.

### Explicitamente aberto (documentos posteriores)

- Algoritmos pedagógicos concretos.
- Políticas operacionais de missão, sessão e revisão.
- Modelos detalhados de personalização.
- APIs, endpoints e schemas.
- Eventos e orquestração técnica.
- Persistência e tecnologias.
- Interfaces de usuário.
- Detalhamento interno de implementação do Learning Engine.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar LE-01–LE-06 ou KL-01–KL-06.4;
- fundir ownership de LE e KL;
- permitir ao LE acessar estruturas internas da KL;
- permitir ao LE modificar conhecimento canônico;
- incorporar pedagogia nas capabilities da KL;
- inverter a dependência de consumo;
- quebrar rastreabilidade até Source;
- transformar este contrato em especificação de banco, API, evento, algoritmo ou tecnologia.

---

## 20. Diretriz de Modelagem

Este documento permanece **exclusivamente em nível arquitetural**.

### Explicitamente fora de escopo

- Banco de dados
- APIs / endpoints
- Eventos
- Algoritmos
- Tecnologias / fornecedores
- Implementação
- Interfaces de usuário
- Schemas / DTOs / protocolos
- Políticas operacionais finas de produto

### O que documentos posteriores devem fazer

Subordinar toda evolução do Learning Engine a este contrato consolidado — **sem** reabrir LE-01–LE-06, **sem** reabrir KL-01–KL-06.4, e **sem** incorporar responsabilidades da Knowledge Layer no Learning Engine.

---

## 21. Síntese Canônica

LEA-01 estabelece a **arquitetura consolidada oficial** do Learning Engine:

- o Learning Engine é o bounded context responsável pela **estratégia pedagógica** do Mentor Concursos;
- transforma objetivos de aprendizagem em experiências de estudo personalizadas;
- orquestra Mission, Session, Dashboard Slice, Study Pipeline, Recommendation Pipeline, Progress Tracking, Review Scheduling e Coach Integration;
- depende **apenas** de Knowledge Recommendation, Knowledge Intelligence e Consumer Context;
- **nunca** acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval;
- **nunca** modifica conhecimento canônico;
- toda decisão pedagógica permanece exclusiva do Learning Engine;
- toda recuperação e inteligência de conhecimento permanece exclusiva da Knowledge Layer;
- Dashboard, Coach, Mentor IA e Analytics consomem a orquestração pedagógica sem redefinir fronteiras;
- a arquitetura suporta múltiplos concursos, perfis, personalização, novos algoritmos pedagógicos e novos consumidores da Knowledge Layer.

```
Usuário
    ↓
Learning Engine                 ← estratégia pedagógica (orquestra a experiência)
    ↓
Knowledge Recommendation        ← recomenda conhecimento
    ↓
Knowledge Intelligence          ← interpreta / produz sinais
    ↓
Consumer Context                ← visão de consumo (desacopla o LE da cadeia interna)
    ↓
Knowledge Layer                 ← conhecimento organizado, interpretado e recomendável
```

Separação congelada:

| Módulo | Responsabilidade |
|--------|------------------|
| **Learning Engine** | Estratégia pedagógica, jornadas, missões, sessões, progresso, revisões, métricas e orquestração da experiência |
| **Knowledge Layer** | Gestão, recuperação, organização, interpretação e recomendação do conhecimento |

Este documento consolida a arquitetura do Learning Engine à luz da Knowledge Layer, estabelece fronteiras claras e desacopladas entre ambos, e serve como **referência arquitetural principal** para toda a evolução futura do Learning Engine — sem substituir LE-01–LE-06 nem KL-01–KL-06.4.

---

*Mentor Concursos — Learning Engine · LEA-01 — Learning Engine Architecture*
