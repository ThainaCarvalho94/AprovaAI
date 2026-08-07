# PLA-01 — Platform Architecture

Documento canônico da **arquitetura consolidada da plataforma** Mentor Concursos.

Consolida e respeita como canônicos e válidos:

- Documentos da Knowledge Layer **até KL-06.4**, em especial:
  - KL-01 — Knowledge Layer Architecture
  - KL-06.1 — Knowledge Intelligence Capability
  - KL-06.2 — Knowledge Recommendation Capability
  - KL-06.3 — Learning Engine Integration Architecture
  - KL-06.4 — Consumer Context Architecture
- Documentos do Learning Engine **LEA-01** e **LE-01 até LE-06**
- Documento do Mentor AI **MAI-01**

**Este documento NÃO substitui** nenhuma arquitetura anterior.  
**Não altera** nenhum bounded context, contrato, decisão ou documento aprovado.  
**Não descreve** APIs, eventos, banco de dados, tecnologias, algoritmos nem implementação.

Os bounded contexts Knowledge Layer, Learning Engine e Mentor AI encontram-se **aprovados** e permanecem **inalteráveis** por este documento.

Os consumidores Dashboard, Coach, Study Session e Analytics encontram-se **previstos** como Applications da plataforma.

Este documento é a **referência arquitetural principal da plataforma** Mentor Concursos — consolidando bounded contexts, responsabilidades, contratos públicos e relações de dependência.

PLA-01 **consolida**.  
PLA-01 **não redefine**.  
PLA-01 **não reabre**.

---

## 1. Objetivo

### Missão

Definir a arquitetura global da plataforma Mentor Concursos como um conjunto de **bounded contexts independentes** que colaboram exclusivamente através de **contratos públicos bem definidos**.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Visão unificada da plataforma Mentor Concursos.
2. Posicionamento claro de cada bounded context aprovado.
3. Separação estável entre conhecimento, pedagogia, interação inteligente e superfícies de produto.
4. Direção de dependências unidirecional e não invertível.
5. Colaboração exclusiva via contratos públicos.
6. Base arquitetural para novos consumidores, novos contextos, múltiplos modelos de IA, múltiplos motores pedagógicos e novas interfaces — sem alterar a arquitetura existente.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Substituição de KL-01–KL-06.4 | Permanecem válidos e aprovados |
| Substituição de LEA-01 ou LE-01–LE-06 | Permanecem válidos e aprovados |
| Substituição de MAI-01 | Permanece válido e aprovado |
| Contrato de integração LE ↔ KL | Já fechado em KL-06.3 |
| Contrato de Consumer Context | Já fechado em KL-06.4 |
| Contrato de Recommendation / Intelligence | Já fechados em KL-06.2 / KL-06.1 |
| Arquitetura interna de qualquer bounded context | Pertence aos documentos canônicos de cada contexto |
| Especificação de APIs, eventos ou banco | Implementação; fora de escopo |
| Definição de tecnologias ou provedores | Infraestrutura; fora de escopo |

### Relação com documentos anteriores

| Documento | Relação com PLA-01 |
|-----------|-------------------|
| **KL-01–KL-06.4** | Permanecem canônicos; PLA-01 os posiciona na plataforma sem reabri-los |
| **LEA-01 / LE-01–LE-06** | Permanecem canônicos; PLA-01 os posiciona na plataforma sem reabri-los |
| **MAI-01** | Permanece canônico; PLA-01 o posiciona na plataforma sem reabri-lo |
| **Applications** | São consumidores previstos; não são bounded contexts da plataforma |

---

## 2. Visão Arquitetural da Plataforma

### Propósito

A plataforma Mentor Concursos é o sistema que transforma **conhecimento organizado**, **estratégia pedagógica** e **orquestração conversacional** em experiências de estudo personalizadas, explicáveis e rastreáveis.

Ela não é um monólito de domínio.  
Ela não é um único motor.  
Ela é um conjunto de **bounded contexts independentes**, cada um com missão, linguagem, responsabilidades e contratos próprios, colaborando por fronteiras estáveis.

### Visão consolidada

```
┌─────────────────────────────────────────────────────────────────┐
│                         USUÁRIO                                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       APPLICATIONS                               │
│  Dashboard · Coach · Study Session · Analytics                   │
│  (superfícies de produto — consumidores previstos)               │
└───────────────────────────────┬─────────────────────────────────┘
                                │ consome contratos públicos
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MENTOR AI                                 │
│  Experiência conversacional · Orquestração · Interação           │
└───────────────────────────────┬─────────────────────────────────┘
                                │ consome contratos públicos
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     LEARNING ENGINE                              │
│  Estratégia pedagógica · Planejamento · Missão · Progresso       │
│  Revisões · Aprendizagem                                         │
└───────────────────────────────┬─────────────────────────────────┘
                                │ consome contratos públicos
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     KNOWLEDGE LAYER                              │
│  Gestão · Publicação · Recuperação · Inteligência                │
│  Recomendações de conhecimento                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Leitura da visão

| Camada | Papel na plataforma |
|--------|---------------------|
| **Usuário** | Interage com a experiência de estudo através das Applications |
| **Applications** | Materializam a experiência de produto; consomem contratos públicos |
| **Mentor AI** | Orquestra a experiência conversacional inteligente |
| **Learning Engine** | Decide como o aluno deve estudar |
| **Knowledge Layer** | Define o que existe para estudar e como esse conhecimento é recuperado, interpretado e recomendado |

A plataforma deve ser lida de cima para baixo como **fluxo de consumo**, e de baixo para cima como **fundamentação de capacidades**.

---

## 3. Bounded Contexts

A plataforma reconhece três bounded contexts **aprovados** e **independentes**.

Nenhum deles poderá ser alterado por este documento.

### 3.1 Visão dos contextos

| Bounded Context | Missão essencial | Documento canônico |
|-----------------|------------------|--------------------|
| **Knowledge Layer** | Plataforma de conhecimento | KL-01–KL-06.4 |
| **Learning Engine** | Estratégia pedagógica | LEA-01 / LE-01–LE-06 |
| **Mentor AI** | Experiência conversacional inteligente | MAI-01 |

### 3.2 Independência

Cada bounded context:

1. Possui linguagem ubíqua própria.
2. Possui responsabilidades exclusivas.
3. Expõe apenas contratos públicos.
4. Oculta estruturas internas.
5. Evolui sem forçar reabertura dos demais.
6. Não incorpora ownership dos demais.

A colaboração ocorre **somente** por contratos públicos.  
A independência é **arquitetural**, não meramente organizacional.

---

## 4. Knowledge Layer

### Missão

A Knowledge Layer é o bounded context responsável pela **plataforma de conhecimento** do Mentor Concursos.

### Responsabilidades

| Responsabilidade | Significado |
|------------------|-------------|
| **Gestão do conhecimento** | Organizar, versionar e manter o conhecimento operacional da plataforma |
| **Publicação** | Tornar conhecimento elegível para consumo sob contrato |
| **Recuperação** | Disponibilizar conhecimento preparado para consumidores autorizados |
| **Inteligência** | Produzir sinais interpretativos sobre o conhecimento |
| **Recomendações** | Produzir recomendações reutilizáveis de conhecimento |

### O que a Knowledge Layer não é

| Fora da Knowledge Layer | Owner correto |
|-------------------------|---------------|
| Estratégia pedagógica | Learning Engine |
| Missão, progresso, revisão | Learning Engine |
| Orquestração conversacional | Mentor AI |
| Superfície de produto | Applications |

### Contratos públicos relevantes para a plataforma

| Contrato público | Papel na plataforma |
|------------------|---------------------|
| **Knowledge Recommendation** | Superfície preferencial de recomendações de conhecimento |
| **Knowledge Intelligence** | Sinais interpretativos que fundamentam recomendações |
| **Consumer Context** | Visão de consumo desacoplada da cadeia interna da Knowledge Layer |

### Princípio de fronteira

A Knowledge Layer **nunca conhece** o Learning Engine.  
A Knowledge Layer **nunca conhece** o Mentor AI.  
A Knowledge Layer **nunca conhece** as Applications.

Ela fornece conhecimento; não decide pedagogia; não orquestra conversação; não apresenta produto.

---

## 5. Learning Engine

### Missão

O Learning Engine é o bounded context responsável pela **estratégia pedagógica** do Mentor Concursos.

### Responsabilidades

| Responsabilidade | Significado |
|------------------|-------------|
| **Estratégia pedagógica** | Decidir *como* o aluno deve estudar |
| **Planejamento** | Organizar a jornada de aprendizagem |
| **Missão** | Materializar a unidade pedagógica do momento |
| **Progresso** | Controlar o estado de aprendizagem do aluno |
| **Revisões** | Decidir *quando* e *o quê* reforçar |
| **Aprendizagem** | Orquestrar a experiência pedagógica operacional |

### O que o Learning Engine não é

| Fora do Learning Engine | Owner correto |
|-------------------------|---------------|
| Gestão ou publicação de conhecimento | Knowledge Layer |
| Recuperação, inteligência ou recomendação de conhecimento | Knowledge Layer |
| Orquestração conversacional | Mentor AI |
| Superfície de produto | Applications |

### Contratos públicos consumidos

| Contrato público | Origem |
|------------------|--------|
| Knowledge Recommendation | Knowledge Layer |
| Knowledge Intelligence | Knowledge Layer |
| Consumer Context | Knowledge Layer |

### Capacidades públicas relevantes para a plataforma

| Capacidade pública | Papel na plataforma |
|--------------------|---------------------|
| **Missão** | Contexto da unidade pedagógica atual |
| **Planejamento** | Contexto da jornada e organização do estudo |
| **Progresso** | Contexto do estado de aprendizagem |
| **Estratégias pedagógicas** | Direção pedagógica definida pelo Learning Engine |
| **Revisões** | Contexto de reforço pedagógico |
| **Aprendizagem / orquestração** | Experiência pedagógica consumível por Applications e Mentor AI |

### Princípio de fronteira

O Learning Engine **consome** a Knowledge Layer.  
O Learning Engine **nunca modifica** conhecimento.  
O Learning Engine **nunca implementa** a Knowledge Layer.  
O Learning Engine **nunca se torna** Mentor AI nem Application.

---

## 6. Mentor AI

### Missão

O Mentor AI é o bounded context responsável pela **experiência conversacional inteligente** do Mentor Concursos.

### Responsabilidades

| Responsabilidade | Significado |
|------------------|-------------|
| **Experiência conversacional** | Materializar a interação inteligente com o estudante |
| **Orquestração** | Coordenar quais capacidades públicas consultar e quando |
| **Interação inteligente** | Combinar pedagogia e conhecimento em resposta explicável e rastreável |

### O que o Mentor AI não é

| Fora do Mentor AI | Owner correto |
|-------------------|---------------|
| Conhecimento canônico | Knowledge Layer |
| Estratégia pedagógica | Learning Engine |
| Modelo ou provedor de IA | Infraestrutura externa (fora do domínio) |
| Superfície de produto genérica | Applications |

### Contratos públicos consumidos

#### Da Knowledge Layer

| Contrato público | Papel |
|------------------|-------|
| Consumer Context | Visão de consumo de conhecimento |
| Knowledge Recommendation | Insumo de conhecimento recomendável |
| Knowledge Intelligence | Fundamentação interpretativa do conhecimento |

#### Do Learning Engine

| Capacidade pública | Papel |
|--------------------|-------|
| Missão | Contexto pedagógico atual |
| Planejamento | Contexto da jornada |
| Progresso | Estado de aprendizagem |
| Estratégias pedagógicas | Direção pedagógica |

### Princípio de fronteira

O Mentor AI **orquestra**; não substitui.  
O Mentor AI **nunca substitui** capacidades da plataforma.  
O Mentor AI **nunca ownership** conhecimento nem pedagogia.  
Modelos de IA são **infraestrutura**, não domínio do Mentor AI.

---

## 7. Applications

### Definição

Applications são **consumidores previstos** da plataforma.  
Não são bounded contexts.  
Não ownership conhecimento, pedagogia nem orquestração conversacional.

### Consumidores previstos

| Application | Papel conceitual |
|-------------|------------------|
| **Dashboard** | Apresenta a visão consolidada da jornada, missões, progresso e orientação ao estudante |
| **Coach** | Apresenta orientação pedagógica e acompanhamento no fluxo de estudo |
| **Study Session** | Materializa a execução da sessão de estudo orquestrada pela plataforma |
| **Analytics** | Observa e apresenta sinais, métricas e agregações sem ownership de domínio |

### Relação normativa com a plataforma

| Application | Consome | Não faz |
|-------------|---------|---------|
| **Dashboard** | Contratos públicos da plataforma (experiência pedagógica e, quando aplicável, interação inteligente) | Não redefine pedagogia nem conhecimento |
| **Coach** | Orientação e contexto pedagógico públicos | Não redefine estratégia pedagógica |
| **Study Session** | Orquestração da experiência de estudo | Não acessa estruturas internas |
| **Analytics** | Sinais e métricas públicos | Não ownership pedagógico nem de conhecimento |

### Princípio de consumo

Applications **nunca** acessam estruturas internas.  
Applications **nunca** conhecem Source, Document, Version, Chunk, Derived Artifacts, Publication, Search, Retrieval, pipelines internos ou persistência dos bounded contexts.  
Toda comunicação ocorre através de **contratos públicos**.

Applications podem coexistir, evoluir e multiplicar-se **sem** alterar os bounded contexts aprovados.

---

## 8. Fluxo Arquitetural

### Representação conceitual

```
Usuário
    ↓
Applications
    ↓
Mentor AI
    ↓
Learning Engine
    ↓
Knowledge Layer
```

### Leitura normativa do fluxo

1. O **Usuário** interage com a plataforma através das **Applications**.
2. As **Applications** consomem a plataforma exclusivamente por **contratos públicos**.
3. O **Mentor AI** orquestra a experiência conversacional inteligente quando a interação assim o exige.
4. O **Learning Engine** decide e orquestra a estratégia pedagógica.
5. A **Knowledge Layer** fundamenta a plataforma com conhecimento organizado, interpretado e recomendável.

### Fluxo expandido (contratos)

```
Usuário
    ↓
Applications                   ← Dashboard · Coach · Study Session · Analytics
    ↓
Mentor AI                      ← experiência conversacional / orquestração
    ↓
Learning Engine                ← pedagogia (missão, planejamento, progresso, estratégias)
    ↓
Knowledge Recommendation       ← recomenda conhecimento
    ↓
Knowledge Intelligence         ← interpreta / produz sinais
    ↓
Consumer Context               ← visão de consumo (desacopla da cadeia interna)
    ↓
Knowledge Layer                ← conhecimento organizado, interpretado e recomendável
```

### Regras do fluxo

| Regra | Significado |
|-------|-------------|
| Applications nunca acessam estruturas internas | Consumo apenas por contratos públicos |
| Mentor AI nunca substitui Learning Engine | Pedagogia permanece no Learning Engine |
| Mentor AI nunca substitui Knowledge Layer | Conhecimento permanece na Knowledge Layer |
| Learning Engine nunca modifica conhecimento | Consumo unidirecional da Knowledge Layer |
| Knowledge Layer nunca conhece Learning Engine | Independência de domínio preservada |
| Toda comunicação é contratual | Nenhuma colaboração por estrutura interna |

O fluxo é **conceitual e arquitetural**.  
Não descreve sequência técnica, protocolo, evento nem chamada.

---

## 9. Contratos Públicos da Plataforma

### Princípio

A plataforma colabora **somente** por contratos públicos.  
Contratos públicos são a única superfície legítima entre bounded contexts e entre Applications e a plataforma.

### Mapa consolidado

| Origem | Contrato / capacidade pública | Consumidores típicos |
|--------|-------------------------------|----------------------|
| **Knowledge Layer** | Knowledge Recommendation | Learning Engine, Mentor AI |
| **Knowledge Layer** | Knowledge Intelligence | Learning Engine, Mentor AI |
| **Knowledge Layer** | Consumer Context | Learning Engine, Mentor AI |
| **Learning Engine** | Missão | Mentor AI, Applications |
| **Learning Engine** | Planejamento | Mentor AI, Applications |
| **Learning Engine** | Progresso | Mentor AI, Applications |
| **Learning Engine** | Estratégias pedagógicas | Mentor AI, Applications |
| **Learning Engine** | Revisões / aprendizagem | Mentor AI, Applications |
| **Mentor AI** | Experiência conversacional orquestrada | Applications |

### O que contratos públicos autorizam

- Consumo desacoplado entre módulos.
- Evolução independente dos bounded contexts.
- Múltiplos consumidores sobre as mesmas capacidades.
- Preservação de rastreabilidade e explicabilidade.

### O que contratos públicos não autorizam

- Acesso a estruturas internas.
- Ownership cruzado de responsabilidades.
- Contorno da cadeia canônica de conhecimento.
- Substituição de um bounded context por outro.
- Criação de superfícies privilegiadas que anulem o contrato comum de consumidores.

---

## 10. Direção das Dependências

### Dependência canônica

```
Applications
    depende de
Mentor AI
    depende de
Learning Engine
    depende de
Knowledge Layer
```

### Propriedades da dependência

| Propriedade | Norma |
|-------------|-------|
| **Unidirecional** | O sentido de consumo nunca se inverte |
| **Contratual** | Dependência apenas de contratos públicos |
| **Não invasiva** | Nenhum módulo acessa internos de outro |
| **Não ownership** | Consumir não implica ownership |
| **Estável** | Evolução interna não força reabertura da dependência |

### Proibições de inversão

| Inversão proibida | Motivo |
|-------------------|--------|
| Knowledge Layer → Learning Engine | KL nunca conhece LE |
| Knowledge Layer → Mentor AI | KL nunca conhece Mentor AI |
| Knowledge Layer → Applications | KL não conhece produto |
| Learning Engine → Mentor AI (como dependência de domínio) | LE não depende de conversação para existir |
| Learning Engine → Applications | LE não depende de UI para existir |
| Qualquer módulo → estruturas internas de outro | Fronteira inviolável |

### Leitura consolidada

- A Knowledge Layer é **independente**.
- O Learning Engine **depende** da Knowledge Layer.
- O Mentor AI **depende** do Learning Engine e da Knowledge Layer (via contratos públicos).
- Applications **dependem** da plataforma (via contratos públicos).

---

## 11. Colaboração entre Módulos

### Modelo de colaboração

A colaboração na plataforma é **orquestração por contratos**, não fusão de domínios.

| Colaboração | Natureza | Norma |
|-------------|----------|-------|
| Mentor AI ↔ Learning Engine | Consumo de pedagogia pública | Mentor AI não redefine pedagogia |
| Mentor AI ↔ Knowledge Layer | Consumo de conhecimento público | Mentor AI não ownership conhecimento |
| Learning Engine ↔ Knowledge Layer | Consumo de conhecimento público | LE não modifica conhecimento |
| Applications ↔ Mentor AI | Consumo de experiência conversacional | Applications não reimplementam orquestração |
| Applications ↔ Learning Engine | Consumo de experiência pedagógica | Applications não redefinem estratégia |
| Applications ↔ Knowledge Layer | Indireto / contratual, nunca interno | Sem acesso a estruturas internas |

### Separação congelada de responsabilidades

| Módulo | Responsabilidade exclusiva |
|--------|----------------------------|
| **Knowledge Layer** | Gestão, publicação, recuperação, inteligência e recomendação do conhecimento |
| **Learning Engine** | Estratégia pedagógica, planejamento, missão, progresso, revisões e aprendizagem |
| **Mentor AI** | Experiência conversacional, orquestração e interação inteligente |
| **Applications** | Apresentação e execução da experiência de produto |

### Autoridade em conflito

| Conflito | Autoridade prevalece |
|----------|----------------------|
| Autoridade de conhecimento | Knowledge Layer |
| Autoridade pedagógica | Learning Engine |
| Autoridade conversacional | Mentor AI |
| Autoridade de apresentação de produto | Applications (sem ownership de domínio) |

---

## 12. Princípios de Integração

Estes princípios governam **toda** integração na plataforma.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| INT-1 | **Integração apenas por contratos públicos** | Nenhuma colaboração por estrutura interna |
| INT-2 | **Consumo sem ownership** | Consumir uma capacidade não transfere ownership |
| INT-3 | **Opacidade interna** | Cadeias internas permanecem invisíveis aos consumidores |
| INT-4 | **Rastreabilidade ponta a ponta** | Conhecimento consumido permanece vinculável até Source |
| INT-5 | **Explicabilidade preservada** | Respostas e orientações fundamentadas permanecem compreensíveis |
| INT-6 | **Sem superfícies privilegiadas** | Nenhum consumidor anula o contrato comum |
| INT-7 | **Sem atalhos** | Applications e Mentor AI não contornam Learning Engine ou Knowledge Layer |
| INT-8 | **Evolução sem reabertura mútua** | Integrações novas respeitam contratos existentes |

Violação de qualquer princípio de integração é **erro arquitetural grave**.

---

## 13. Princípios Arquiteturais

Estes princípios são **obrigatórios** para a plataforma.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Bounded contexts independentes** | Cada contexto possui missão, limites e contratos próprios |
| P2 | **Baixo acoplamento** | Módulos não conhecem persistência nem estruturas internas uns dos outros |
| P3 | **Alta coesão** | Tudo que pertence a um domínio permanece nesse domínio |
| P4 | **Responsabilidade única** | Nenhum contexto invade o propósito de outro |
| P5 | **Contratos públicos estáveis** | A colaboração ocorre apenas por superfícies públicas estáveis |
| P6 | **Evolução independente** | Contextos e Applications evoluem sem forçar reabertura mútua |
| P7 | **Rastreabilidade preservada** | Toda fundamentação em conhecimento permanece vinculável até Source |
| P8 | **Explicabilidade preservada** | Toda orquestração inteligente preserva fundamentação compreensível |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 14. Invariantes

| # | Invariante |
|---|------------|
| I1 | A Knowledge Layer **nunca** conhece o Learning Engine. |
| I2 | O Learning Engine **nunca** modifica conhecimento. |
| I3 | O Mentor AI **nunca** substitui capacidades da plataforma. |
| I4 | Applications **nunca** acessam estruturas internas. |
| I5 | Todos os módulos dependem **apenas** de contratos públicos. |
| I6 | A Knowledge Layer **nunca** define missão, progresso, revisão ou estratégia pedagógica. |
| I7 | O Learning Engine **nunca** ownership publicação, recuperação, inteligência ou recomendação de conhecimento. |
| I8 | O Mentor AI **nunca** ownership conhecimento nem pedagogia. |
| I9 | Applications **nunca** ownership Knowledge Layer, Learning Engine ou Mentor AI. |
| I10 | A dependência Applications → Mentor AI → Learning Engine → Knowledge Layer é **unidirecional** e nunca invertida. |
| I11 | Rastreabilidade até Source permanece obrigatória quando há fundamentação em conhecimento. |
| I12 | Explicabilidade permanece obrigatória na orquestração inteligente. |
| I13 | Nenhum bounded context aprovado é alterado por este documento. |
| I14 | Nenhum documento KL-01–KL-06.4, LEA-01, LE-01–LE-06 ou MAI-01 é alterado por este documento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 15. Extensibilidade

### Princípio

A plataforma deve evoluir pela **adição de consumidores, contextos e capacidades públicas**, não pela fusão ou reabertura dos bounded contexts aprovados.

### O que a extensibilidade cobre

| Dimensão | Significado |
|----------|-------------|
| **Novos consumidores** | Novas Applications sobre os mesmos contratos |
| **Novos bounded contexts** | Novos domínios que consomem contratos públicos existentes |
| **Múltiplos modelos de IA** | Troca ou coexistência de infraestrutura sem alterar domínio |
| **Múltiplos motores pedagógicos** | Novos motores como consumidores da mesma Knowledge Layer |
| **Novas interfaces** | Novas formas de apresentação sem reabrir contratos fundamentais |
| **Novas aplicações** | Novas superfícies de produto sem alterar a arquitetura existente |

### O que a extensibilidade não autoriza

- Alterar Knowledge Layer, Learning Engine ou Mentor AI.
- Fundir bounded contexts.
- Criar atalhos para estruturas internas.
- Invertir dependências.
- Substituir contratos públicos estáveis por acoplamento interno.
- Transformar Applications em ownership de domínio.

---

## 16. Preparação para Evolução

A arquitetura da plataforma suporta naturalmente as evoluções abaixo **sem alterar a arquitetura existente**.

| Evolução futura | Como a arquitetura suporta |
|-----------------|----------------------------|
| **Novos consumidores** | Consomem contratos públicos sem reabrir bounded contexts |
| **Novos bounded contexts** | Entram como colaboradores contratuais, não como fusão |
| **Múltiplos modelos de IA** | Modelos permanecem infraestrutura; Mentor AI permanece estável |
| **Múltiplos motores pedagógicos** | Coexistem como consumidores da Knowledge Layer sob contrato comum |
| **Novas interfaces** | Applications e canais novos reutilizam as mesmas capacidades públicas |
| **Novas aplicações** | Entram na camada Applications sem alterar KL, LE ou Mentor AI |
| **Novos concursos / escopos** | Escopo pedagógico e de conhecimento evoluem nos contextos corretos |
| **Personalização avançada** | Permanece no domínio pedagógico / conversacional conforme ownership |
| **Analytics avançado** | Permanece consumidor de sinais públicos |

### Extensões permitidas (documentos posteriores)

- Novos consumidores sob os contratos públicos existentes.
- Novos bounded contexts que respeitem a direção de dependências.
- Refinamento de superfícies de Application.
- Documentos técnicos subordinados a PLA-01 e aos contratos canônicos de cada contexto.

### Extensões proibidas

- Alterar ou reabrir KL-01–KL-06.4, LEA-01, LE-01–LE-06 ou MAI-01.
- Permitir que Applications acessem estruturas internas.
- Permitir que Mentor AI substitua Learning Engine ou Knowledge Layer.
- Permitir que Learning Engine modifique conhecimento.
- Permitir que Knowledge Layer conheça Learning Engine, Mentor AI ou Applications.
- Invertir a dependência canônica da plataforma.
- Transformar este documento em especificação de API, evento, banco, tecnologia ou implementação.

Novas evoluções **respeitam** esta arquitetura.  
Não a **substituem**.  
Não alteram os bounded contexts existentes.

---

## 17. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Visão arquitetural da plataforma Mentor Concursos.
- Bounded contexts aprovados: Knowledge Layer, Learning Engine, Mentor AI.
- Applications previstas: Dashboard, Coach, Study Session, Analytics.
- Responsabilidades essenciais de cada bounded context.
- Contratos públicos como única superfície de colaboração.
- Fluxo conceitual Usuário → Applications → Mentor AI → Learning Engine → Knowledge Layer.
- Direção unidirecional das dependências.
- Princípios de integração INT-1–INT-8.
- Princípios arquiteturais P1–P8.
- Invariantes I1–I14.
- Preparação para novos consumidores, novos contextos, múltiplos modelos de IA, múltiplos motores pedagógicos, novas interfaces e novas aplicações.

### Explicitamente aberto (documentos posteriores)

- Detalhamento interno já pertencente a KL, LEA e MAI.
- Novas Applications.
- Novos bounded contexts futuros.
- APIs, endpoints e schemas.
- Eventos e orquestração técnica.
- Persistência e tecnologias.
- Interfaces de usuário.
- Políticas operacionais finas de produto.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar bounded contexts aprovados;
- alterar KL-01–KL-06.4, LEA-01, LE-01–LE-06 ou MAI-01;
- permitir acesso a estruturas internas por Applications;
- permitir que Mentor AI substitua capacidades da plataforma;
- permitir que Learning Engine modifique conhecimento;
- permitir que Knowledge Layer conheça Learning Engine;
- inverter a dependência canônica;
- quebrar rastreabilidade ou explicabilidade;
- transformar este contrato em especificação de API, evento, banco, tecnologia ou implementação.

---

## 18. Diretriz de Modelagem

Este documento permanece **exclusivamente em nível arquitetural**.

### Explicitamente fora de escopo

- APIs
- Eventos
- Banco de dados
- Tecnologias / fornecedores
- Implementação
- Algoritmos
- Schemas / DTOs / protocolos
- Interfaces de usuário
- Prompts / RAG / LLMs específicos

### O que documentos posteriores devem fazer

Subordinar toda evolução da plataforma a este contrato consolidado — **sem** alterar bounded contexts aprovados, **sem** reabrir documentos canônicos anteriores, e **sem** substituir colaboração contratual por acoplamento interno.

---

## 19. Síntese Canônica

PLA-01 estabelece a **arquitetura oficial da plataforma** Mentor Concursos:

- a plataforma é um conjunto de **bounded contexts independentes** que colaboram por **contratos públicos**;
- a **Knowledge Layer** é responsável por gestão, publicação, recuperação, inteligência e recomendações de conhecimento;
- o **Learning Engine** é responsável por estratégia pedagógica, planejamento, missão, progresso, revisões e aprendizagem;
- o **Mentor AI** é responsável por experiência conversacional, orquestração e interação inteligente;
- **Dashboard**, **Coach**, **Study Session** e **Analytics** são Applications consumidoras previstas;
- Applications **nunca** acessam estruturas internas;
- toda comunicação ocorre através de contratos públicos;
- a dependência canônica é Usuário → Applications → Mentor AI → Learning Engine → Knowledge Layer;
- a Knowledge Layer nunca conhece o Learning Engine;
- o Learning Engine nunca modifica conhecimento;
- o Mentor AI nunca substitui capacidades da plataforma;
- a arquitetura suporta novos consumidores, novos bounded contexts, múltiplos modelos de IA, múltiplos motores pedagógicos, novas interfaces e novas aplicações — sem alterar a arquitetura existente.

```
Usuário
    ↓
Applications                    ← Dashboard · Coach · Study Session · Analytics
    ↓
Mentor AI                       ← experiência conversacional / orquestração
    ↓
Learning Engine                 ← estratégia pedagógica
    ↓
Knowledge Layer                 ← plataforma de conhecimento
```

Separação congelada:

| Módulo | Responsabilidade |
|--------|------------------|
| **Knowledge Layer** | Conhecimento |
| **Learning Engine** | Pedagogia |
| **Mentor AI** | Conversação inteligente |
| **Applications** | Experiência de produto |

Este documento consolida a arquitetura completa da plataforma Mentor Concursos, estabelece a referência mestre de bounded contexts, contratos públicos e dependências, e serve como **principal referência arquitetural da plataforma** — sem substituir e sem alterar nenhuma arquitetura anterior.

---

*Mentor Concursos — Platform · PLA-01 — Platform Architecture*
