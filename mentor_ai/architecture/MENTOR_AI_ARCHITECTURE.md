# MAI-01 — Mentor AI Architecture

Documento canônico da **arquitetura** do bounded context Mentor AI do Mentor Concursos.

Continua e respeita como canônicos e válidos:

- Documentos da Knowledge Layer **até KL-06.4**, em especial:
  - KL-01 — Knowledge Layer Architecture
  - KL-06.1 — Knowledge Intelligence Capability
  - KL-06.2 — Knowledge Recommendation Capability
  - KL-06.3 — Learning Engine Integration Architecture
  - KL-06.4 — Consumer Context Architecture
- Documentos do Learning Engine **LEA-01** e **LE-01 até LE-06**

**Este documento NÃO substitui** os documentos anteriores.  
**Não altera** nenhum contrato, decisão ou documento aprovado entre KL-01–KL-06.4, LEA-01 e LE-01–LE-06.  
**Não descreve** prompts, RAG, LLMs específicos, agentes, APIs, protocolos, banco de dados, implementação nem tecnologias.

A Knowledge Layer encontra-se arquiteturalmente concluída e aprovada até KL-06.4.  
O Learning Engine encontra-se consolidado em LEA-01 e nos documentos LE-01 até LE-06.

Este documento **inicia oficialmente** a arquitetura do Mentor AI como bounded context independente.

Nenhum documento anterior pode ser alterado.

Este documento é a **referência arquitetural principal** para toda a evolução futura da experiência conversacional do Mentor Concursos.

---

## 1. Objetivo

### Missão

Definir a arquitetura do Mentor AI como o **bounded context** responsável pela experiência conversacional inteligente do Mentor Concursos — orquestrando capacidades públicas da plataforma para responder, orientar e acompanhar o estudante, sem assumir responsabilidades pertencentes aos demais bounded contexts.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Posicionamento claro do Mentor AI na arquitetura geral do Mentor Concursos.
2. Fronteira estável entre interação conversacional (Mentor AI), pedagogia (Learning Engine) e conhecimento (Knowledge Layer).
3. Consumo exclusivo das interfaces públicas da Knowledge Layer e do Learning Engine.
4. Independência tecnológica em relação a provedores e modelos de IA.
5. Rastreabilidade e explicabilidade obrigatórias em toda resposta fundamentada na plataforma.
6. Base arquitetural para múltiplos modelos, agentes especializados, multimodalidade, voz e futuras aplicações conversacionais — sem alterar os contratos públicos da Knowledge Layer ou do Learning Engine.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Substituição de KL-01–KL-06.4 | Permanecem válidos e aprovados |
| Substituição de LEA-01 ou LE-01–LE-06 | Permanecem válidos e aprovados |
| Contrato de integração LE ↔ KL | Já fechado em KL-06.3 |
| Contrato de Consumer Context | Já fechado em KL-06.4 |
| Contrato de Recommendation / Intelligence | Já fechados em KL-06.2 / KL-06.1 |
| Especificação de prompts, RAG ou LLMs | Infraestrutura / implementação; fora de escopo |
| Definição de agentes ou protocolos | Documentos posteriores |
| Especificação de APIs, banco ou tecnologias | Implementação; fora de escopo |
| Representação de um provedor de IA | IA é infraestrutura, não domínio |

### Relação com documentos anteriores

| Documento | Relação com MAI-01 |
|-----------|-------------------|
| **KL-01–KL-06.4** | Permanecem canônicos; MAI-01 consome apenas as capabilities públicas da Knowledge Layer |
| **KL-06.3** | Define a fronteira LE ↔ KL; MAI-01 a respeita integralmente |
| **KL-06.4** | Define o Consumer Context; MAI-01 o solicita como capability pública de visão de consumo |
| **KL-06.1 / KL-06.2** | Intelligence e Recommendation permanecem capabilities da Knowledge Layer |
| **LEA-01 / LE-01–LE-06** | Permanecem canônicos; MAI-01 consome capacidades públicas do Learning Engine |

MAI-01 **inicia**.  
MAI-01 **não redefine**.  
MAI-01 **não reabre**.

---

## 2. Missão Arquitetural do Mentor AI

O Mentor AI é o bounded context responsável pela **experiência conversacional inteligente** do Mentor Concursos.

Sua missão é:

> Oferecer uma experiência conversacional inteligente, personalizada e explicável, orquestrando capacidades públicas da plataforma sem assumir responsabilidades pertencentes aos demais bounded contexts.

O Mentor AI **não representa** um modelo de IA.  
O Mentor AI **representa** o orquestrador responsável por coordenar capacidades da plataforma para responder, orientar e acompanhar o estudante.

Os modelos de IA (LLMs) são **dependências externas** e não fazem parte do domínio arquitetural deste documento.

```
Intenção do estudante
        ↓
Mentor AI                 ← interpreta, decide, orquestra a conversação
        ↓
Resposta conversacional inteligente, personalizada e explicável
        ↑
Learning Engine           ← pedagogia
Knowledge Layer           ← conhecimento (via contratos públicos)
```

---

## 3. Papel na Plataforma

### Posição na arquitetura do Mentor Concursos

A plataforma Mentor Concursos encontra-se organizada em três camadas arquiteturais:

```
┌─────────────────────────────────────────────────────────────────┐
│                         APLICAÇÕES                               │
│  Mentor AI · Dashboard · Coach · Analytics · futuras aplicações │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
┌───────────────────────────┐     ┌───────────────────────────────┐
│     LEARNING ENGINE       │     │       KNOWLEDGE LAYER         │
│  Estratégia pedagógica    │────▶│  Plataforma de conhecimento   │
│  Missão, planejamento,    │ usa │  Recommendation, Intelligence │
│  progresso, estratégias   │     │  Consumer Context             │
└───────────────────────────┘     └───────────────────────────────┘
                                ▲
                                │
                        PLATAFORMA
```

| Camada | Papel |
|--------|--------|
| **Aplicações** | Superfícies de produto que materializam a experiência do estudante |
| **Learning Engine** | Decide *como* o aluno deve estudar — pedagogia operacional |
| **Knowledge Layer** | Define *o que existe para estudar* — conhecimento organizado, interpretado e recomendável |
| **Mentor AI** | Orquestra a *experiência conversacional* — sem ownership de pedagogia nem de conhecimento |

### Papel consolidado

O Mentor AI:

1. Interpreta intenções do usuário.
2. Identifica necessidades do estudante.
3. Decide quais capacidades consultar.
4. Solicita Consumer Context.
5. Consome Knowledge Recommendation e Knowledge Intelligence.
6. Consome capacidades públicas do Learning Engine.
7. Combina respostas provenientes da plataforma.
8. Preserva explicabilidade e rastreabilidade.
9. Informa limitações quando conhecimento suficiente não estiver disponível.
10. Coordena a experiência conversacional.

O Mentor AI **não** é a Knowledge Layer.  
O Mentor AI **não** é o Learning Engine.  
O Mentor AI **não** é um provedor de IA.  
O Mentor AI **orquestra** a conversação **sobre** pedagogia e conhecimento fornecidos pelos bounded contexts da plataforma.

---

## 4. Bounded Context

### Definição

O Mentor AI é um **bounded context** independente, com linguagem, responsabilidades e fronteiras próprias, dedicado exclusivamente à **orquestração da experiência conversacional** da plataforma.

### Limites do contexto

| Dentro do Mentor AI | Fora do Mentor AI |
|---------------------|-------------------|
| Interpretação de intenções do usuário | Armazenamento de conhecimento |
| Identificação de necessidades do estudante | Recuperação direta de conhecimento |
| Decisão sobre quais capacidades consultar | Indexação de conteúdo |
| Orquestração da experiência conversacional | Montagem de contexto de conhecimento |
| Combinação de respostas da plataforma | Produção de recomendações de conhecimento |
| Preservação de explicabilidade | Definição de estratégias pedagógicas |
| Preservação de rastreabilidade | Controle de progresso |
| Informação de limitações | Modificação de conhecimento |
| Coordenação conversacional | Substituição da Knowledge Layer ou do Learning Engine |

### Relação com outros bounded contexts

| Contexto | Relação |
|----------|---------|
| **Knowledge Layer** | Fornecedor de conhecimento; o Mentor AI consome apenas contratos públicos |
| **Learning Engine** | Fornecedor de pedagogia; o Mentor AI consome apenas capacidades públicas |
| **Dashboard** | Aplicação irmã; não redefine a orquestração conversacional do Mentor AI |
| **Coach** | Aplicação irmã; orientação pedagógica permanece no Learning Engine |
| **Analytics** | Aplicação irmã; observa sinais; não ownership conversacional |
| **Usuário (estudante)** | Interage com o Mentor AI; recebe experiência conversacional orquestrada |

O Mentor AI permanece **autônomo** na orquestração conversacional e **dependente** exclusivamente das interfaces públicas dos demais bounded contexts.

---

## 5. Responsabilidades

### 5.1 O Mentor AI é responsável por

| Responsabilidade | Significado |
|------------------|-------------|
| Interpretar intenções do usuário | Traduzir a expressão conversacional em intenção acionável |
| Identificar necessidades do estudante | Reconhecer o que o estudante precisa no momento da interação |
| Decidir quais capacidades consultar | Autoridade sobre *quais* contratos públicos acionar e *quando* |
| Solicitar Consumer Context | Obter a visão de consumo de conhecimento desacoplada da cadeia interna da KL |
| Consumir Knowledge Recommendation | Utilizar recomendações de conhecimento como insumo da resposta |
| Consumir Knowledge Intelligence | Utilizar sinais interpretativos sobre o conhecimento como fundamentação |
| Consumir capacidades públicas do Learning Engine | Utilizar missão, planejamento, progresso e estratégias pedagógicas como contexto |
| Combinar respostas provenientes da plataforma | Sintetizar insumos de pedagogia e conhecimento na experiência conversacional |
| Preservar explicabilidade | Tornar compreensível *por que* a resposta foi formulada daquela forma |
| Preservar rastreabilidade | Manter vínculos até a origem do conhecimento utilizado |
| Informar limitações | Declarar quando conhecimento suficiente não estiver disponível |
| Coordenar a experiência conversacional | Orquestrar o ciclo completo da interação inteligente |

### 5.2 O Mentor AI NÃO é responsável por

| Fora do Mentor AI | Owner correto |
|-------------------|---------------|
| Armazenar conhecimento | Knowledge Layer |
| Recuperar conhecimento diretamente | Knowledge Layer |
| Indexar conteúdo | Knowledge Layer |
| Montar contexto de conhecimento | Knowledge Layer |
| Produzir recomendações de conhecimento | Knowledge Layer (Knowledge Recommendation) |
| Definir estratégias pedagógicas | Learning Engine |
| Controlar progresso | Learning Engine |
| Modificar conhecimento | Knowledge Layer |
| Substituir a Knowledge Layer | — (proibido) |
| Substituir o Learning Engine | — (proibido) |
| Representar um provedor específico de IA | Infraestrutura externa (fora do domínio) |

Essas responsabilidades pertencem **exclusivamente** aos bounded contexts corretos — ou à infraestrutura externa, no caso de provedores de IA.

O Mentor AI **consome** capacidades.  
O Mentor AI **nunca implementa** a Knowledge Layer.  
O Mentor AI **nunca implementa** o Learning Engine.  
O Mentor AI **nunca incorpora** um modelo de IA como parte do domínio.

---

## 6. Limites

### Fronteira normativa

```
┌─────────────────────────────────────┐
│            MENTOR AI                │
│  Intenções · Necessidades           │
│  Decisão de capacidades             │
│  Orquestração conversacional        │
│  Explicabilidade · Rastreabilidade  │
└─────────────────┬───────────────────┘
                  │ consome (somente contratos públicos)
      ┌───────────┴───────────┐
      ▼                       ▼
┌─────────────────┐   ┌─────────────────────────┐
│ LEARNING ENGINE │   │    KNOWLEDGE LAYER      │
│ Missão          │   │ Knowledge Recommendation│
│ Planejamento    │   │ Knowledge Intelligence  │
│ Progresso       │   │ Consumer Context        │
│ Estratégias     │   │ (cadeia interna opaca)  │
└─────────────────┘   └─────────────────────────┘
```

### Limites superiores (o que o Mentor AI não ultrapassa)

- Não armazena, indexa, recupera ou publica conhecimento.
- Não monta contexto de conhecimento nem produz inteligência sobre o conhecimento.
- Não produz recomendações de conhecimento.
- Não define estratégias pedagógicas, missões, progresso ou revisões.
- Não acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
- Não acessa estruturas internas, pipelines internos, persistência ou modelos internos do Learning Engine.
- Não modifica conhecimento canônico.
- Não modifica estratégias pedagógicas.
- Não incorpora ownership das capabilities da Knowledge Layer ou do Learning Engine.
- Não representa um provedor, modelo ou tecnologia específica de IA.

### Limites inferiores (pré-condições)

- Knowledge Layer permanece aprovada até KL-06.4.
- Learning Engine permanece consolidado em LEA-01 e LE-01–LE-06.
- Consumo ocorre apenas pelos contratos públicos declarados neste documento.
- Toda resposta baseada em conhecimento permanece rastreável até Source (contrato KL).
- Toda estratégia pedagógica permanece exclusiva do Learning Engine.
- Modelos de IA permanecem dependências externas, fora do domínio arquitetural.

---

## 7. Contratos Públicos Consumidos

O Mentor AI depende **exclusivamente** das interfaces públicas dos bounded contexts existentes.

### 7.1 Knowledge Layer

| Contrato público | Papel para o Mentor AI |
|------------------|------------------------|
| **Consumer Context** | Visão conceitual de consumo do conhecimento, desacoplada da estrutura interna da KL |
| **Knowledge Recommendation** | Recomendações reutilizáveis de conhecimento como insumo da resposta conversacional |
| **Knowledge Intelligence** | Sinais interpretativos sobre o conhecimento como fundamentação das recomendações |

### 7.2 Learning Engine

| Capacidade pública | Papel para o Mentor AI |
|--------------------|------------------------|
| **Missão** | Contexto da unidade pedagógica atual do estudante |
| **Planejamento** | Contexto da jornada e organização do estudo |
| **Progresso** | Contexto do estado de aprendizagem do aluno |
| **Estratégias pedagógicas** | Contexto da direção pedagógica definida pelo Learning Engine |

### Leitura normativa

1. O Mentor AI **solicita** Consumer Context; não o produz.
2. O Mentor AI **consome** Knowledge Recommendation; não a reimplementa.
3. O Mentor AI **consome** Knowledge Intelligence; não a reimplementa.
4. O Mentor AI **consome** capacidades públicas do Learning Engine; não redefine pedagogia.
5. Nenhum contrato interno da Knowledge Layer ou do Learning Engine é superfície legítima de dependência do Mentor AI.

### O que esses contratos não autorizam

- Ownership de Recommendation, Intelligence ou Consumer Context pelo Mentor AI.
- Ownership de missão, planejamento, progresso ou estratégias pelo Mentor AI.
- Contorno da cadeia interna da Knowledge Layer.
- Contorno das estruturas internas do Learning Engine.
- Tratamento de Outcomes ou visões de consumo como verdade pedagógica absoluta.
- Substituição da autoridade pedagógica do Learning Engine.
- Substituição da autoridade de conhecimento da Knowledge Layer.

---

## 8. Dependências

### Dependência exclusiva de contratos públicos

```
Mentor AI
    ↓ consome
Learning Engine (capacidades públicas: missão, planejamento, progresso, estratégias)
    ↓
Knowledge Recommendation
Knowledge Intelligence
Consumer Context
    ↓
Knowledge Layer
```

### O Mentor AI nunca acessa diretamente

#### Knowledge Layer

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

#### Learning Engine

| Estrutura interna | Proibição |
|-------------------|-----------|
| **Estruturas internas** | Acesso direto proibido |
| **Pipelines internos** | Acesso direto proibido |
| **Persistência** | Acesso direto proibido |
| **Modelos internos** | Acesso direto proibido |

Essas estruturas pertencem à cadeia interna dos respectivos bounded contexts.  
O Mentor AI **não as conhece**, **não as invoca** e **não as reimplementa**.

### O sentido da dependência nunca poderá ser invertido

- A Knowledge Layer **não** depende do Mentor AI para existir, publicar, interpretar ou recomendar conhecimento.
- O Learning Engine **não** depende do Mentor AI para definir pedagogia, progresso ou estratégias.
- Knowledge Recommendation **não** incorpora regras conversacionais do Mentor AI.
- Knowledge Intelligence **não** depende da conversação para existir como capability.
- Consumer Context **não** embute orquestração conversacional.
- O Mentor AI é **dependente** da Knowledge Layer e do Learning Engine.
- A Knowledge Layer e o Learning Engine são **independentes** do Mentor AI.

### IA como infraestrutura externa

Modelos de IA (LLMs), provedores, runtimes e mecanismos de geração são **infraestrutura**.  
Não fazem parte do bounded context Mentor AI.  
Não fazem parte do domínio arquitetural deste documento.  
Sua evolução não altera os contratos públicos da Knowledge Layer nem do Learning Engine.

---

## 9. Fluxo Arquitetural

### Representação conceitual

```
Usuário
    ↓
Mentor AI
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
| **Usuário → Mentor AI** | O estudante expressa intenção conversacional; o Mentor AI interpreta e orquestra |
| **Mentor AI → Learning Engine** | O Mentor AI consome contexto pedagógico público (missão, planejamento, progresso, estratégias) |
| **Learning Engine → Knowledge Recommendation** | Quando a experiência requer conhecimento, a cadeia pública da KL é acionada sob os contratos existentes |
| **Knowledge Recommendation → Knowledge Intelligence** | Recomendações se fundamentam em sinais interpretativos; Recommendation não interpreta |
| **Knowledge Intelligence → Consumer Context** | A visão de consumo apresenta o conhecimento preparado sem expor a cadeia interna |
| **Consumer Context → Knowledge Layer** | Toda visão permanece fundamentada na Knowledge Layer e em sua cadeia canônica |

### Separação de papéis no fluxo

O **Mentor AI** atua como orquestrador da experiência conversacional.  
Ele **nunca** incorpora responsabilidades pertencentes aos demais bounded contexts.

1. O usuário expressa uma intenção conversacional.
2. O Mentor AI interpreta a intenção e identifica necessidades.
3. O Mentor AI decide quais capacidades públicas consultar.
4. O Mentor AI consome capacidades públicas do Learning Engine para contexto pedagógico.
5. Quando necessário, solicita Consumer Context e consome Knowledge Recommendation e Knowledge Intelligence.
6. Combina os insumos da plataforma em uma resposta conversacional.
7. Preserva explicabilidade e rastreabilidade.
8. Informa limitações quando conhecimento suficiente não estiver disponível.
9. Em nenhum ponto o Mentor AI acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
10. Em nenhum ponto o Mentor AI acessa estruturas internas do Learning Engine.
11. Em nenhum ponto o Mentor AI modifica conhecimento canônico ou estratégias pedagógicas.
12. Em nenhum ponto um modelo de IA se torna parte do domínio arquitetural.

### Proibições absolutas de fluxo

- Mentor AI → Source / Document / Version / Chunk (direto)
- Mentor AI → Derived Artifacts / Publication / Search / Retrieval (direto)
- Mentor AI → estruturas internas / pipelines / persistência / modelos do Learning Engine (direto)
- Mentor AI → mutação de conhecimento canônico
- Mentor AI → mutação de estratégias pedagógicas
- Mentor AI → ownership de Recommendation, Intelligence ou Consumer Context
- Inversão da dependência (KL ou LE dependentes do Mentor AI)
- Incorporação de provedor/modelo de IA como domínio do Mentor AI

---

## 10. Relação com a Knowledge Layer

### Natureza da relação

A relação entre Mentor AI e Knowledge Layer é de **consumo**, não de co-ownership.

| Aspecto | Contrato |
|---------|----------|
| **Tipo** | Dependência unidirecional de consumo |
| **Superfície** | Consumer Context, Knowledge Recommendation, Knowledge Intelligence |
| **Autoridade sobre conhecimento** | Knowledge Layer |
| **Autoridade sobre conversação** | Mentor AI |
| **Mutação canônica pelo Mentor AI** | Proibida |
| **Acesso interno à KL pelo Mentor AI** | Proibido |

### Como a relação opera arquiteturalmente

1. A Knowledge Layer disponibiliza conhecimento publicado, interpretado e recomendável.
2. O Mentor AI decide **quando** solicitar Consumer Context e **quando** consumir Recommendation / Intelligence.
3. Outcomes e visões de consumo são **insumos** da experiência conversacional — não verdade conversacional absoluta nem verdade pedagógica.
4. O grounding de conhecimento permanece na Knowledge Layer.
5. Em conflito de autoridade de conhecimento, o canônico publicado da Knowledge Layer prevalece.

### O que a relação preserva

- Separação entre conhecimento e interação conversacional.
- Rastreabilidade de toda resposta baseada em conhecimento até Source.
- Baixo acoplamento e evolução independente.
- Contrato comum de consumidores da Knowledge Layer (KL-06.4) — o Mentor AI não cria superfície privilegiada que anule o contrato comum.

---

## 11. Relação com o Learning Engine

### Natureza da relação

A relação entre Mentor AI e Learning Engine é de **consumo**, não de co-ownership.

| Aspecto | Contrato |
|---------|----------|
| **Tipo** | Dependência unidirecional de consumo |
| **Superfície** | Capacidades públicas de missão, planejamento, progresso e estratégias pedagógicas |
| **Autoridade sobre pedagogia** | Learning Engine |
| **Autoridade sobre conversação** | Mentor AI |
| **Mutação pedagógica pelo Mentor AI** | Proibida |
| **Acesso interno ao LE pelo Mentor AI** | Proibido |

### Como a relação opera arquiteturalmente

1. O Learning Engine define e mantém a estratégia pedagógica.
2. O Mentor AI consome o contexto pedagógico público para personalizar a conversação.
3. O Mentor AI **não** decide missões, progresso, revisões ou estratégias.
4. Em conflito de autoridade de aprendizagem, a decisão pedagógica do Learning Engine prevalece.
5. Contexto de aprendizagem (LE) e grounding de conhecimento (KL) permanecem responsabilidades separadas — o Mentor AI as orquestra na conversação sem fundir ownerships.

### O que a relação preserva

- Separação entre pedagogia e interação conversacional.
- Autoridade exclusiva do Learning Engine sobre estratégias pedagógicas.
- Baixo acoplamento e evolução independente.
- Coerência da experiência conversacional com a jornada pedagógica do estudante.

---

## 12. Relação com o Usuário

### Natureza da relação

O usuário (estudante) interage com o Mentor AI como superfície conversacional da plataforma.

| Aspecto | Contrato |
|---------|----------|
| **Papel do usuário** | Expressa intenções, dúvidas, necessidades e pedidos de orientação |
| **Papel do Mentor AI** | Interpreta, orquestra capacidades e responde de forma personalizada e explicável |
| **Papel do Learning Engine** | Fornece o contexto pedagógico que fundamenta a orientação |
| **Papel da Knowledge Layer** | Fornece o conhecimento rastreável que fundamenta as respostas |
| **Direção** | Usuário → Mentor AI → Learning Engine / contratos públicos da Knowledge Layer |

### Regras

1. O Mentor AI é a porta conversacional — não a porta de conhecimento nem a porta de pedagogia.
2. Toda resposta fundamentada em conhecimento permanece rastreável.
3. Toda orientação pedagógica permanece coerente com o Learning Engine.
4. Quando conhecimento suficiente não estiver disponível, o Mentor AI **informa a limitação**.
5. O usuário nunca recebe acesso indireto a estruturas internas da Knowledge Layer ou do Learning Engine através do Mentor AI.

---

## 13. Rastreabilidade

### Obrigatoriedade

Toda resposta do Mentor AI baseada em conhecimento **deve** permanecer rastreável até a Source, pela cadeia canônica da Knowledge Layer.

| Aspecto | Contrato |
|---------|----------|
| **O que se rastreia** | Origem do conhecimento utilizado na resposta |
| **Até onde** | Source (contrato da Knowledge Layer) |
| **Quem garante a cadeia** | Knowledge Layer |
| **Quem preserva na conversação** | Mentor AI |
| **Quem não inventa origem** | Mentor AI |

### Regras

1. Rastreabilidade não é opcional quando a resposta se fundamenta em conhecimento.
2. O Mentor AI não cria uma cadeia de rastreabilidade paralela.
3. O Mentor AI não contorna a cadeia canônica da Knowledge Layer.
4. Ausência de conhecimento suficiente implica declaração de limitação — não fabricação de origem.

---

## 14. Explicabilidade

### Obrigatoriedade

Toda resposta orquestrada pelo Mentor AI deve preservar **explicabilidade**: o estudante (e a plataforma) devem poder compreender a fundamentação da resposta no nível arquitetural adequado.

| Aspecto | Contrato |
|---------|----------|
| **O que se explica** | Fundamentação em conhecimento e/ou contexto pedagógico utilizados |
| **O que não se explica neste documento** | Mecanismos de prompt, cadeias de raciocínio de modelo ou detalhes de implementação |
| **Separação** | Explicabilidade arquitetural ≠ transparência de infraestrutura de IA |

### Regras

1. Explicabilidade é obrigação do bounded context Mentor AI, não do modelo de IA.
2. Respostas fundamentadas em conhecimento citam/vinculam a origem via contratos da KL.
3. Orientações pedagógicas permanecem atribuíveis ao Learning Engine.
4. Limitações de conhecimento são comunicadas explicitamente.
5. A troca de provedor ou modelo de IA não elimina a obrigação de explicabilidade.

---

## 15. Extensibilidade

### Princípio

O Mentor AI deve evoluir como bounded context de orquestração conversacional **sem** alterar os contratos públicos da Knowledge Layer ou do Learning Engine.

### O que a extensibilidade cobre

| Dimensão | Significado |
|----------|-------------|
| **Novas intenções conversacionais** | Novas formas de interpretar e atender o estudante |
| **Novos padrões de orquestração** | Novas combinações de capacidades públicas já existentes |
| **Novas superfícies conversacionais** | Futuras aplicações que reutilizam o mesmo bounded context |
| **Novos modos de interação** | Texto, voz, multimodalidade — sem reabrir KL ou LE |
| **Novos provedores de IA** | Substituição de infraestrutura sem alterar o domínio |

### O que a extensibilidade não autoriza

- Estender o Mentor AI para ownership de conhecimento.
- Estender o Mentor AI para ownership de pedagogia.
- Criar atalhos para estruturas internas da KL ou do LE.
- Embutir regras pedagógicas ou de conhecimento no domínio conversacional.
- Alterar KL-01–KL-06.4, LEA-01 ou LE-01–LE-06.

---

## 16. Princípios Arquiteturais

Estes princípios são **obrigatórios**.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **IA é infraestrutura, não domínio** | Modelos e provedores de IA são dependências externas; não definem o bounded context. |
| P2 | **Mentor AI é um bounded context** | Possui missão, responsabilidades, limites e contratos próprios. |
| P3 | **Conversação é separada de conhecimento** | KL gerencia conhecimento; Mentor AI orquestra a conversação. |
| P4 | **Conversação é separada de pedagogia** | LE define pedagogia; Mentor AI não a redefine. |
| P5 | **Baixo acoplamento** | Mentor AI não conhece persistência nem estruturas internas da KL ou do LE. |
| P6 | **Alta coesão** | Tudo que é orquestração conversacional permanece no Mentor AI. |
| P7 | **Rastreabilidade obrigatória** | Toda resposta baseada em conhecimento permanece vinculável até Source. |
| P8 | **Explicabilidade obrigatória** | Toda resposta orquestrada preserva fundamentação compreensível. |
| P9 | **Dependência exclusiva de contratos públicos** | Mentor AI consome apenas interfaces públicas da KL e do LE. |
| P10 | **Evolução independente entre bounded contexts** | Mentor AI, LE e KL evoluem sem forçar reabertura mútua de contratos fundamentais. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 17. Invariantes

| # | Invariante |
|---|------------|
| I1 | Toda resposta baseada em conhecimento permanece **rastreável até a Source**. |
| I2 | Toda estratégia pedagógica permanece responsabilidade **exclusiva do Learning Engine**. |
| I3 | Toda recuperação de conhecimento permanece responsabilidade **exclusiva da Knowledge Layer**. |
| I4 | O Mentor AI **nunca** modifica conhecimento. |
| I5 | O Mentor AI **nunca** modifica estratégias pedagógicas. |
| I6 | O Mentor AI **nunca** acessa estruturas internas dos demais bounded contexts. |
| I7 | O Mentor AI depende **exclusivamente** de contratos públicos da Knowledge Layer e do Learning Engine. |
| I8 | O Mentor AI **nunca** acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval. |
| I9 | O Mentor AI **nunca** acessa estruturas internas, pipelines internos, persistência ou modelos internos do Learning Engine. |
| I10 | O Mentor AI **não** representa um modelo, provedor ou tecnologia específica de IA. |
| I11 | Quando conhecimento suficiente não estiver disponível, o Mentor AI **informa a limitação**. |
| I12 | Em conflito de autoridade de aprendizagem, a decisão pedagógica do Learning Engine prevalece. |
| I13 | Em conflito de autoridade de conhecimento, o canônico publicado da Knowledge Layer prevalece. |
| I14 | A dependência Mentor AI → Learning Engine / Knowledge Layer é **unidirecional** e nunca invertida. |
| I15 | Nenhum documento KL-01–KL-06.4, LEA-01 ou LE-01–LE-06 é alterado por este documento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 18. Preparação para Evolução

A arquitetura do Mentor AI deve suportar naturalmente as evoluções abaixo **sem** fundir conversação com conhecimento ou pedagogia, e **sem** alterar os contratos públicos da Knowledge Layer ou do Learning Engine.

### Evoluções naturalmente suportadas

| Evolução futura | Como a arquitetura suporta |
|-----------------|----------------------------|
| **Múltiplos provedores de IA** | Provedores são infraestrutura; o bounded context permanece estável |
| **Múltiplos modelos** | Troca de modelo não altera contratos públicos da KL ou do LE |
| **Modelos locais** | Runtime local é detalhe de infraestrutura, fora do domínio |
| **Modelos em nuvem** | Runtime em nuvem é detalhe de infraestrutura, fora do domínio |
| **Agentes especializados** | Especialização ocorre na orquestração conversacional; não na KL nem no LE |
| **Multimodalidade** | Novos modos de entrada/saída não reabrem contratos de conhecimento ou pedagogia |
| **Voz** | Canal de interação; o fluxo arquitetural permanece o mesmo |
| **Colaboração entre agentes** | Coordenação permanece no domínio conversacional do Mentor AI |
| **Futuras aplicações conversacionais** | Reutilizam o bounded context Mentor AI sem alterar KL ou LE |

### Extensões permitidas (documentos posteriores)

- Refinamento da orquestração conversacional.
- Políticas de *quando* solicitar Consumer Context e *quando* consumir Recommendation / Intelligence / capacidades do LE.
- Detalhamento de integração com superfícies de produto.
- Documentos próprios sobre prompts, RAG, agentes, APIs e tecnologias — **subordinados** a este contrato.
- Novos modos de interação (voz, multimodalidade) **sob** esta arquitetura.

### Extensões proibidas

- Fundir Mentor AI e Knowledge Layer.
- Fundir Mentor AI e Learning Engine.
- Permitir ao Mentor AI acessar Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
- Permitir ao Mentor AI acessar estruturas internas do Learning Engine.
- Permitir ao Mentor AI publicar, versionar ou mutar conhecimento.
- Permitir ao Mentor AI definir ou mutar estratégias pedagógicas, progresso ou missões.
- Incorporar regras pedagógicas ou de conhecimento no domínio conversacional como ownership.
- Invertir a dependência de consumo.
- Substituir KL-01–KL-06.4, LEA-01 ou LE-01–LE-06.
- Transformar este documento em especificação de prompt, RAG, LLM, agente, API, banco ou tecnologia.
- Tratar um provedor ou modelo de IA como parte do domínio do Mentor AI.

Novas evoluções **respeitam** esta arquitetura.  
Não a **substituem**.  
Não alteram os documentos anteriores.  
Não alteram os contratos públicos da Knowledge Layer ou do Learning Engine.

---

## 19. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Missão arquitetural do Mentor AI como bounded context de orquestração conversacional.
- Separação entre conhecimento, pedagogia e interação conversacional.
- Dependência exclusiva de contratos públicos da Knowledge Layer e do Learning Engine.
- Proibição de acesso a Source, Document, Version, Chunk, Derived Artifacts, Publication, Search e Retrieval.
- Proibição de acesso a estruturas internas do Learning Engine.
- Fluxo conceitual Usuário → Mentor AI → Learning Engine → Knowledge Recommendation → Knowledge Intelligence → Consumer Context → Knowledge Layer.
- Obrigatoriedade de rastreabilidade e explicabilidade.
- Princípio de que IA é infraestrutura, não domínio.
- Princípios P1–P10.
- Invariantes I1–I15.
- Preparação para múltiplos provedores, múltiplos modelos, modelos locais/nuvem, agentes especializados, multimodalidade, voz, colaboração entre agentes e futuras aplicações conversacionais.

### Explicitamente aberto (documentos posteriores)

- Prompts e políticas de geração.
- RAG e mecanismos de grounding técnicos.
- LLMs, provedores e runtimes específicos.
- Agentes e colaboração técnica entre agentes.
- APIs, endpoints e schemas.
- Protocolos e transporte.
- Banco de dados e persistência do Mentor AI.
- Implementação e tecnologias.
- Interfaces de usuário conversacionais.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar KL-01–KL-06.4, LEA-01 ou LE-01–LE-06;
- fundir ownership de Mentor AI, Learning Engine e Knowledge Layer;
- permitir ao Mentor AI acessar estruturas internas da KL ou do LE;
- permitir ao Mentor AI modificar conhecimento canônico;
- permitir ao Mentor AI modificar estratégias pedagógicas;
- incorporar pedagogia ou conhecimento no Mentor AI como ownership;
- inverter a dependência de consumo;
- quebrar rastreabilidade até Source;
- eliminar a obrigação de explicabilidade;
- transformar este contrato em especificação de prompt, RAG, LLM, agente, API, banco ou tecnologia;
- elevar um provedor ou modelo de IA a domínio do Mentor AI.

---

## 20. Diretriz de Modelagem

Este documento permanece **exclusivamente em nível arquitetural**.

### Explicitamente fora de escopo

- Prompts
- RAG
- LLMs específicos
- Agentes
- APIs
- Protocolos
- Banco de dados
- Implementação
- Tecnologias / fornecedores

Esses assuntos serão tratados em **documentos próprios**, subordinados a este contrato.

### O que documentos posteriores devem fazer

Subordinar toda evolução da experiência conversacional a este contrato — **sem** reabrir KL-01–KL-06.4, **sem** reabrir LEA-01 ou LE-01–LE-06, e **sem** incorporar responsabilidades da Knowledge Layer ou do Learning Engine no Mentor AI.

---

## 21. Síntese Canônica

MAI-01 estabelece a **arquitetura oficial** do Mentor AI:

- o Mentor AI é o bounded context responsável pela **experiência conversacional inteligente** do Mentor Concursos;
- não é um modelo de IA — é o orquestrador da conversação;
- interpreta intenções, identifica necessidades e decide quais capacidades consultar;
- depende **exclusivamente** de contratos públicos da Knowledge Layer (Consumer Context, Knowledge Recommendation, Knowledge Intelligence) e do Learning Engine (missão, planejamento, progresso, estratégias pedagógicas);
- **nunca** acessa Source, Document, Version, Chunk, Derived Artifacts, Publication, Search ou Retrieval;
- **nunca** acessa estruturas internas do Learning Engine;
- **nunca** modifica conhecimento nem estratégias pedagógicas;
- preserva rastreabilidade até Source e explicabilidade obrigatória;
- informa limitações quando conhecimento suficiente não estiver disponível;
- mantém separação integral entre conhecimento, pedagogia e interação conversacional;
- suporta múltiplos provedores, modelos, agentes, multimodalidade, voz e futuras aplicações conversacionais sem alterar os contratos públicos da Knowledge Layer ou do Learning Engine.

```
Usuário
    ↓
Mentor AI                       ← orquestração da experiência conversacional
    ↓
Learning Engine                 ← pedagogia (capacidades públicas)
    ↓
Knowledge Recommendation        ← recomenda conhecimento
    ↓
Knowledge Intelligence          ← interpreta / produz sinais
    ↓
Consumer Context                ← visão de consumo (desacopla da cadeia interna)
    ↓
Knowledge Layer                 ← conhecimento organizado, interpretado e recomendável
```

Separação congelada:

| Módulo | Responsabilidade |
|--------|------------------|
| **Mentor AI** | Orquestração da experiência conversacional inteligente, personalizada e explicável |
| **Learning Engine** | Estratégia pedagógica, missões, planejamento, progresso e acompanhamento |
| **Knowledge Layer** | Gestão, recuperação, organização, interpretação e recomendação do conhecimento |
| **IA (LLMs)** | Infraestrutura externa — fora do domínio arquitetural |

Este documento inicia a arquitetura do Mentor AI como bounded context independente, estabelece fronteiras claras e desacopladas com a Knowledge Layer e o Learning Engine, e serve como **referência arquitetural principal** para toda a evolução futura da experiência conversacional do Mentor Concursos — sem alterar nenhum documento anterior e sem acoplar a plataforma a provedores ou modelos de IA.

---

*Mentor Concursos — Mentor AI · MAI-01 — Mentor AI Architecture*
