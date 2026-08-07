# KL-06.1 — Knowledge Intelligence Capability

Documento canônico da **arquitetura da Capability Knowledge Intelligence** da Knowledge Layer do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication, Knowledge Search, Knowledge Retrieval nem Knowledge Context Assembly.  
**Não descreve** LLMs, RAG, prompts, agentes, modelos de machine learning, algoritmos de recomendação, APIs, endpoints, implementação, tecnologias nem fornecedores.

A fundação da Knowledge Layer (**KL-01 até KL-05.3**) encontra-se **congelada** e foi aprovada pelo Architecture Review Board.  
A auditoria **KL-05A** concluiu que a arquitetura de consumo está **Aprovada com Recomendações** e **autorizada a evoluir** para a camada de Intelligence.

Este documento **inicia oficialmente** a fase **Knowledge Intelligence** da Knowledge Layer.

Knowledge Context Assembly (KL-05.3) já foi definido como a capability responsável por **organizar** conhecimento recuperado em contexto estruturado para consumo.

Este documento define a capability responsável por **interpretar** conhecimento organizado e produzir **sinais, insights e decisões reutilizáveis** pelos consumidores da plataforma.

Este documento é o **contrato arquitetural** que estabelece a separação clara entre:

1. **localizar** conhecimento (Knowledge Search);
2. **selecionar** conhecimento (Knowledge Retrieval);
3. **organizar** conhecimento para consumo (Knowledge Context Assembly);
4. **interpretar** conhecimento organizado (Knowledge Intelligence).

---

## 1. Objetivo

### Missão

Estabelecer Knowledge Intelligence como a **capability de interpretação** da Knowledge Layer: o serviço arquitetural comum que transforma conhecimento organizado (Assembled Context) em informação acionável — sinais, insights e decisões reutilizáveis — sem localizar, sem selecionar, sem organizar contexto, sem modificar o canônico e sem executar modelos específicos de IA.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma única capability conceitual de **interpretação arquitetural** para toda a plataforma.
2. Separação integral entre **localizar**, **selecionar**, **organizar** e **interpretar**.
3. Consumo exclusivo de conhecimento **organizado** via Knowledge Context Assembly (KL-05.3), que por sua vez só opera sobre conhecimento **publicado**.
4. Saídas que sempre preservam **explicabilidade** e a **cadeia canônica** até Source.
5. Desacoplamento dos consumidores em relação à estrutura interna da Knowledge Layer.
6. Base obrigatória e uniforme para Learning Engine, Recommendation Engine, Mentor IA, Analytics e futuras especializações — sem reabrir a fundação congelada.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de busca | Localização permanece em Knowledge Search (KL-05.1) |
| Contrato de seleção | Seleção permanece em Knowledge Retrieval (KL-05.2) |
| Contrato de organização de contexto | Organização permanece em Knowledge Context Assembly (KL-05.3) |
| Contrato de LLM / RAG / prompts | Mecanismos de IA ficam para documentos posteriores |
| Contrato do Learning Engine | LE é consumidor; regras de negócio pedagógicas não são Intelligence |
| Redefinição de Publication | Disponibilidade já fechada em KL-04.4 |
| Redefinição de Search / Retrieval / Assembly | Já fechados em KL-05.1–KL-05.3 |
| Redefinição de Chunk / derivados | Já fechados em KL-04.2 / KL-04.3 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Porta de integração | Knowledge Services (KL-07) expõem; Intelligence interpreta |

### Relação com a Knowledge Layer

```
Pipeline (preparação canônica + derivados)
        ↓
   Publication                 (disponibilidade — KL-04.4)
        ↓
 Knowledge Search              (localização — KL-05.1)
        ↓
 Knowledge Retrieval           (seleção — KL-05.2)
        ↓
 Knowledge Context Assembly    (organização — KL-05.3)
        ↓
 Knowledge Intelligence        ← este documento (interpretação)
        ↓
  Consumidores via Knowledge Services
```

Vista de chamada (consumo):

```
Consumidor
        ↓
 Knowledge Intelligence
        ↓
 Knowledge Context Assembly
        ↓
 Knowledge Retrieval
        ↓
 Knowledge Search
        ↓
   Publication → … → Source
```

Knowledge Intelligence é **capability de interpretação**.  
Não pertence ao domínio canônico como entidade de verdade.  
Não pertence ao Learning Engine.  
Representa um **contrato arquitetural comum** que transforma conhecimento organizado em informação acionável.

---

## 2. Conceito Arquitetural de Knowledge Intelligence

### Definição

**Knowledge Intelligence** é a capability que **interpreta** o conhecimento organizado por Knowledge Context Assembly e produz **sinais arquiteturais, insights e decisões reutilizáveis** — preservando explicabilidade e rastreabilidade completa até a cadeia canônica — sem criar, mutar, localizar, selecionar, organizar, publicar ou executar modelos específicos de IA.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Interpretação de conhecimento organizado em informação acionável |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma — não altera texto nem significado canônico |
| **Autoridade sobre identidade** | Nenhuma |
| **Autoridade sobre localização** | Nenhuma — Search localiza |
| **Autoridade sobre seleção** | Nenhuma — Retrieval seleciona |
| **Autoridade sobre organização** | Nenhuma — Context Assembly organiza |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Pré-condição de candidatos** | Knowledge Search (KL-05.1) |
| **Pré-condição de conjunto** | Knowledge Retrieval (KL-05.2) |
| **Pré-condição de contexto** | Knowledge Context Assembly (KL-05.3) |
| **Unidade canônica de origem** | Chunk (via Assembled Context; nunca acesso direto) |
| **Superfície** | Knowledge Services apenas |
| **Produto conceitual** | Intelligence Outcome (pacote efêmero de interpretação) |

### O que Knowledge Intelligence é

- Contrato arquitetural único de **interpretação** sobre conhecimento organizado.
- Capability **reutilizável** por qualquer consumidor da plataforma.
- Serviço arquitetural **comum** — não exclusivo do Learning Engine, Mentor IA ou Analytics.
- Ponte entre **contexto organizado** e **informação acionável**.
- Garantia de que toda saída permanece **explicável** e **rastreável** até a origem.
- Camada que **desacopla** consumidores da estrutura interna da Knowledge Layer.
- Separação explícita entre gestão de conhecimento, inteligência e consumidores finais.

### O que Knowledge Intelligence não é

| Conceito | Por quê |
|----------|---------|
| **Knowledge Search** | Search localiza candidatos; Intelligence interpreta o já organizado |
| **Knowledge Retrieval** | Retrieval seleciona o conjunto; Intelligence não seleciona |
| **Knowledge Context Assembly** | Assembly organiza contexto; Intelligence interpreta esse contexto |
| **Learning Engine** | LE consome sinais e aplica regras pedagógicas; não é Intelligence |
| **RAG** | Padrão de consumo/IA; não a capability de interpretação |
| **LLM / modelo de IA** | Motor probabilístico; fora deste contrato |
| **Prompt engineering** | Mecanismo de produto/IA; documentos posteriores |
| **Agente autônomo** | Orquestração de produto; não redefine Intelligence |
| **Recommendation Engine** | Consome sinais; a recomendação de produto não é Intelligence |
| **Publication** | Controla disponibilidade; Intelligence consome o publicado via Assembly |
| **Pipeline / Chunk / Version** | Preparação e verdade canônica; Intelligence nunca os acessa diretamente |
| **Index / Embedding** | Derivados; aceleram Search, não constituem interpretação canônica |
| **Knowledge Services** | Porta de integração; expõem Intelligence, não a substituem |

Knowledge Intelligence **não executa IA por si só**.  
Knowledge Intelligence **não é um algoritmo**.  
É o **contrato** sob o qual qualquer interpretação futura de conhecimento organizado opera.

### Separação normativa Search × Retrieval × Context Assembly × Intelligence

| Capability | Verbo canônico | Entrada conceitual | Saída conceitual |
|------------|----------------|--------------------|------------------|
| **Knowledge Search** | Localizar | Necessidade de descoberta | Candidatos (Search Result) |
| **Knowledge Retrieval** | Selecionar | Candidatos + intenção de consumo | Conjunto selecionado (Retrieval Set) |
| **Context Assembly** | Organizar | Conjunto selecionado + necessidade do consumidor | Contexto de consumo (Assembled Context) |
| **Knowledge Intelligence** | Interpretar | Assembled Context + intenção de interpretação | Sinais / insights / decisões (Intelligence Outcome) |

Knowledge Intelligence **recebe** Assembled Context e **produz** interpretações acionáveis.  
Knowledge Intelligence **não** localiza.  
Knowledge Intelligence **não** seleciona.  
Knowledge Intelligence **não** organiza contexto.  
Knowledge Intelligence **não** altera a origem do conhecimento.

---

## 3. Consumidores

Knowledge Intelligence é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor. A **interpretação** adapta-se à intenção do consumidor; a **capability** permanece única.

### Consumidores explícitos

| Consumidor | Uso arquitetural de Knowledge Intelligence |
|------------|--------------------------------------------|
| **Learning Engine** | Consumir sinais e insights para apoiar ciclos de aprendizagem; regras pedagógicas permanecem no LE |
| **Recommendation Engine** | Consumir interpretações acionáveis como base para recomendação; a recomendação em si não é Intelligence |
| **Mentor IA** | Consumir insights grounded para orientar interação; grounding canônico permanece na cadeia publicada |
| **Dashboard** | Consumir sinais de cobertura, lacunas e estado do conhecimento no Scope |
| **Coach** | Consumir interpretações para orientar o aluno sem acoplar ao canônico |
| **Missões** | Consumir sinais associados ao conhecimento da missão |
| **Planejamento de Estudos** | Consumir insights de priorização e cobertura a partir do conhecimento organizado |
| **Revisão Espaçada** | Consumir sinais de reforço baseados em conhecimento publicado |
| **Analytics** | Consumir interpretações agregáveis sem acessar Chunk/Version diretamente |
| **Futuras capabilities** | Qualquer especialização que precise transformar conhecimento organizado em informação acionável |

### Regras de consumo

1. Todo consumidor acessa Knowledge Intelligence **apenas** via Knowledge Services.
2. Nenhum consumidor acessa Chunk, Version, Document, Source, Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe interpretação fora do **Scope** autorizado.
4. Nenhum consumidor consome interpretação sobre conhecimento **não publicado**.
5. Nenhum consumidor contorna Context Assembly para interpretar “por fora” da cadeia.
6. Nenhum consumidor contorna Retrieval, Search ou Publication.
7. A mesma rastreabilidade, explicabilidade e cadeia canônica valem para todos.
8. Consumidores **nunca** acessam diretamente estruturas internas da Knowledge Layer.
9. Learning Engine, Recommendation Engine e Mentor IA são **consumidores** — não owners de Knowledge Intelligence.

Learning Engine, Mentor IA e produto **consomem** Intelligence.  
Knowledge Intelligence é **capability da Knowledge Layer**, não deles.

---

## 4. Propósito da Capability

Knowledge Intelligence existe para:

1. **Interpretar** conhecimento organizado.
2. **Produzir** sinais arquiteturais reutilizáveis.
3. **Gerar** insights baseados em conhecimento publicado e organizado.
4. **Apoiar** decisões de consumidores sem incorporar regras de negócio exclusivas deles.
5. **Preservar** explicabilidade de toda saída.
6. **Preservar** rastreabilidade completa até Source.
7. **Desacoplar** consumidores da estrutura interna da Knowledge Layer.
8. **Respeitar** Context Assembly como única fonte de contexto organizado.
9. **Respeitar** Retrieval, Search e Publication como elos inferiores da cadeia.

Knowledge Intelligence **não** existe para:

- localizar conhecimento;
- selecionar conhecimento;
- organizar contexto;
- modificar conhecimento;
- publicar conhecimento;
- gerar embeddings;
- executar modelos específicos de IA;
- implementar regras de negócio do Learning Engine;
- recomendar como produto;
- personalizar experiência do aluno como ownership;
- versionar Documents;
- alterar Chunks ou Versions;
- produzir verdade canônica.

---

## 5. Responsabilidades

### Responsabilidades (obrigatórias)

1. **Interpretar conhecimento organizado** — transformar Assembled Context em informação acionável.
2. **Produzir sinais arquiteturais reutilizáveis** — saídas consumíveis por múltiplos consumidores sob o mesmo contrato.
3. **Gerar insights baseados em conhecimento** — interpretações ancoradas exclusivamente em conhecimento publicado e organizado.
4. **Apoiar decisões de consumidores** — entregar decisões explicáveis sem assumir ownership pedagógico ou de produto.
5. **Preservar explicabilidade** — toda saída deve declarar, direta ou indiretamente, *por que* se fundamenta no conhecimento de origem.
6. **Preservar rastreabilidade** — toda saída permite reconstruir a cadeia até Source.
7. **Desacoplar consumidores da estrutura interna** — ocultar storage, índices, derivados e mecanismos.
8. **Respeitar Context Assembly** — obter contexto apenas via Knowledge Context Assembly.
9. **Respeitar Publication** — operar exclusivamente sobre conhecimento publicado (via a cadeia).
10. **Respeitar Scope** — nunca vazar interpretação entre Workspaces/Scopes não autorizados.
11. **Materializar Intelligence Outcome** — pacote efêmero de interpretação; não entidade canônica.

### Fora de responsabilidade (proibido atribuir a Knowledge Intelligence)

| Knowledge Intelligence não é responsável por | Motivo |
|----------------------------------------------|--------|
| **Busca / localização** | Knowledge Search (KL-05.1) |
| **Seleção** | Knowledge Retrieval (KL-05.2) |
| **Organização de contexto** | Knowledge Context Assembly (KL-05.3) |
| **Publicação** | Publication (KL-04.4) |
| **Versionamento** | Storage / Aggregate Document–Version |
| **Chunking** | Pipeline / contrato Chunk (KL-04.1 / KL-04.2) |
| **Geração de embeddings** | Derived Artifacts (KL-04.3) |
| **Execução de modelos específicos de IA** | Mecanismo; documentos posteriores / produto |
| **Regras de negócio do Learning Engine** | Learning Engine é consumidor |
| **Recomendação de produto** | Recommendation Engine consome; não é Intelligence |
| **Personalização como ownership** | Estado do aluno e preferências não são Intelligence |
| **Mutação canônica** | Nada em Intelligence altera verdade |
| **Exposição de Asset** | Asset nunca é superfície |
| **Acesso direto a Chunk / Version / Document** | Contorno proibido; só via Assembled Context |

Knowledge Intelligence **interpreta**.  
Tudo o mais permanece fora deste contrato.

---

## 6. Limites

### Limites superiores (o que Knowledge Intelligence não ultrapassa)

- Não reabre domínio, Aggregates, ownership ou versionamento.
- Não altera persistência lógica ou física.
- Não redefine Pipeline, Chunk, Derived Artifacts, Publication, Search, Retrieval ou Context Assembly.
- Não inventa segunda verdade via Intelligence Outcome.
- Não realiza localização (não substitui Search).
- Não realiza seleção (não substitui Retrieval).
- Não realiza organização (não substitui Context Assembly).
- Não antecipa disponibilidade (não interpreta o não publicado).
- Não acessa diretamente Chunk, Version ou Document.
- Não executa modelos específicos de IA neste contrato.
- Não altera origem, conteúdo ou identidade do conhecimento.
- Não incorpora regras exclusivas do Learning Engine.

### Limites inferiores (o que Knowledge Intelligence exige)

- Publication autorizou a superfície.
- Search forneceu candidatos elegíveis.
- Retrieval forneceu o conjunto selecionado.
- Context Assembly forneceu Assembled Context.
- Version referenciada (via contexto) está `ready` (Freeze) e publicada.
- Scope do consumidor autoriza a interpretação.
- Cadeia canônica até Source é reconstruível a partir das referências do Assembled Context.
- Toda saída permanece explicável em relação ao conhecimento de origem.

### Fronteiras com capacidades vizinhas

| Vizinho | Fronteira |
|---------|-----------|
| **Knowledge Context Assembly** | Organiza contexto; Intelligence interpreta o organizado |
| **Knowledge Retrieval** | Seleciona o conjunto; Intelligence não seleciona |
| **Knowledge Search** | Localiza candidatos; Intelligence não busca |
| **Publication** | Autoriza *se* pode ser consumido; Intelligence não autoriza |
| **Derived Artifacts** | Aceleram localização em Search; Intelligence não os promove a verdade |
| **Chunk / Version / Document** | Âncoras canônicas via Assembled Context; Intelligence nunca as acessa diretamente |
| **Learning Engine** | Consome sinais; aplica regras pedagógicas; não redefine Intelligence |
| **Recommendation Engine** | Consome interpretações; não redefine Intelligence |
| **Knowledge Services** | Expõem Intelligence; não são o contrato de interpretação |
| **Produto / Mentor IA / Coach** | Consomem; nunca implementam Knowledge Intelligence como ownership |

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-05.3 e o parecer KL-05A (em especial a separação canônico × derivado, Publication como pré-condição, e Context Assembly como organização).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| K1 | **Intelligence consome exclusivamente Context Assembly** | Entrada legítima é Assembled Context; nunca Chunk/Version/Document diretos. |
| K2 | **Intelligence nunca acessa diretamente Chunk, Version ou Document** | Contorno da cadeia de consumo é erro arquitetural grave. |
| K3 | **Intelligence nunca modifica conhecimento canônico** | Nenhuma interpretação muta Source, Document, Version ou Chunk. |
| K4 | **Intelligence preserva integralmente a rastreabilidade** | Toda saída reconstruível até Source via Assembled Context. |
| K5 | **Intelligence permanece independente de tecnologias e modelos de IA** | O contrato não depende de LLM, RAG, prompt, agente ou fornecedor. |
| K6 | **Toda decisão é explicável e vinculável ao conhecimento de origem** | Sem âncora no Assembled Context / cadeia canônica, a saída é inválida. |
| K7 | **Intelligence não localiza, não seleciona e não organiza** | Verbos exclusivos de Search, Retrieval e Context Assembly. |
| K8 | **Intelligence não executa IA por si só** | Não é motor de modelo; é capability de interpretação arquitetural. |
| K9 | **Intelligence não pertence ao Learning Engine** | LE é consumidor; Intelligence é capability comum da Knowledge Layer. |
| K10 | **Uma capability; muitos consumidores** | Sem superfície divergente por Mentor IA, LE, Coach, Analytics etc. |
| K11 | **Scope é obrigatório** | Toda interpretação ocorre sob Workspace/Scope autorizado. |
| K12 | **Intelligence Outcome não é verdade** | Pacote efêmero; em conflito, o canônico publicado vence. |
| K13 | **Nenhuma decisão modifica o conhecimento de origem** | Interpretação é projeção semântica, não mutação. |
| K14 | **Consumidores permanecem desacoplados da estrutura interna** | Intelligence oculta a cadeia; consumidores não a reimplementam. |
| K15 | **Determinismo arquitetural** | O contrato é determinístico; consumidores podem usar modelos probabilísticos *depois*, sem alterar este contrato. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Contratos Arquiteturais

### 8.1 Contrato de entrada (conceitual)

Knowledge Intelligence recebe:

- uma **intenção de interpretação** no Scope autorizado (perfil do consumidor / tipo de sinal ou decisão desejada);
- um **Assembled Context** proveniente de Knowledge Context Assembly.

Não recebe — e não interpreta como autoridade — Asset, path de arquivo, Index/Embedding brutos, Version não publicada, Chunk/Version/Document acessados diretamente, estado do aluno como substituto de referências canônicas, nem contexto que não passou por Context Assembly.

Knowledge Intelligence **não** formula a necessidade de descoberta no lugar de Search.  
Knowledge Intelligence **não** seleciona o conjunto no lugar de Retrieval.  
Knowledge Intelligence **não** organiza o contexto no lugar de Context Assembly.  
Quando o fluxo de chamada parte do consumidor em Knowledge Intelligence, a organização ocorre **via** Context Assembly, a seleção **via** Retrieval e a localização **via** Search — nunca por contorno.

### 8.2 Contrato de saída (conceitual)

Knowledge Intelligence produz **Intelligence Outcome**: pacote efêmero de interpretação — sinais, insights e/ou decisões reutilizáveis — cada elemento vinculável a conhecimento canônico publicado via Assembled Context.

Cada elemento do Outcome **deve** carregar, direta ou indiretamente:

- referência ao **Assembled Context** (ou itens dele) que fundamentam a interpretação;
- vínculo explicável ao conhecimento de origem (cadeia até Chunk / Version / Document / Source, via Assembly);
- **Scope** sob o qual foi autorizado;
- procedência de que a interpretação opera sobre conhecimento **publicado**.

Intelligence Outcome **nunca** contém:

- Asset;
- Version `draft` / `processing`;
- conhecimento não publicado;
- Index ou Embedding como “documento”;
- segunda verdade concorrente ao canônico;
- conhecimento criado ou reescrito pela Intelligence;
- acesso direto a Chunk/Version/Document como superfície;
- regras de negócio exclusivas do Learning Engine como verdade da Knowledge Layer.

### 8.3 Contrato de autoridade

```
Em conflito:
  Canônico publicado (Chunk / Version / Document)
       vence
  qualquer projeção (Index / Embedding / outro derivado)
       vence
  qualquer Search Result / Retrieval Set / Assembled Context / Intelligence Outcome prévio
```

Knowledge Intelligence **não** promove interpretação a verdade.  
Knowledge Intelligence **não** autoriza consumo além da superfície publicada.  
Knowledge Intelligence **não** redefine organização, seleção nem candidatura.

### 8.4 Contrato de superfície

- Consumidores externos **só** via Knowledge Services.
- Knowledge Intelligence interno **não** autoriza contorno de Publication, Search, Retrieval ou Context Assembly.
- Auditoria administrativa pode inspecionar trilha **sem** transformar auditoria em superfície de produto/IA.

### 8.5 Contrato de separação com Context Assembly

| Quem | Faz | Não faz |
|------|-----|---------|
| **Context Assembly** | Organiza o selecionado em contexto coerente | Interpreta, produz sinais ou decide por consumidores |
| **Knowledge Intelligence** | Interpreta o Assembled Context em informação acionável | Organiza, seleciona, localiza ou publica conhecimento |

Assembled Context é **entrada** (contexto organizado).  
Intelligence Outcome é **saída** (interpretação acionável).

### 8.6 Contrato de separação com consumidores

| Quem | Faz | Não faz |
|------|-----|---------|
| **Knowledge Intelligence** | Produz sinais/insights/decisões reutilizáveis e explicáveis | Implementa regras pedagógicas do LE ou UX de produto |
| **Learning Engine / Recommendation / Mentor IA / etc.** | Consomem Outcomes e aplicam suas regras | Contornam Assembly ou acessam canônico diretamente |

### 8.7 Contrato de explicabilidade

Toda decisão, sinal ou insight produzido por Knowledge Intelligence deve ser:

1. **Explicável** — é possível declarar o fundamento no conhecimento organizado de origem.
2. **Vinculável** — aponta ao Assembled Context e, por ele, à cadeia canônica até Source.
3. **Auditável** — a trilha de interpretação não oculta a procedência.
4. **Não autoritária sobre a verdade** — a explicação não substitui o canônico.

Saída sem vínculo explicável ao conhecimento publicado e organizado **viola** o contrato.

### 8.8 Contrato de preservação da origem

Knowledge Intelligence interpreta o conhecimento organizado **sem modificar sua origem**.  
A cadeia de rastreabilidade permanece íntegra do Intelligence Outcome até Source.  
Nenhuma interpretação pode ocultar, substituir ou reescrever a procedência canônica.

---

## 9. Fluxo Arquitetural

### Cadeia normativa de interpretação / consumo

```
Consumidor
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
| Consumidor → Knowledge Intelligence | Intenção de interpretação entra pela capability de Intelligence (via Services) |
| Knowledge Intelligence → Knowledge Context Assembly | Contexto organizado é obtido; Intelligence não organiza |
| Knowledge Context Assembly → Knowledge Retrieval | Conjunto selecionado é obtido; Assembly não seleciona |
| Knowledge Retrieval → Knowledge Search | Candidatos são localizados; Retrieval não busca |
| Knowledge Search → Publication | Só o publicado é elegível à candidatura |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Chunk pertence a um instantâneo congelado |
| Version → Document | Instantâneo pertence à identidade de negócio |
| Document → Source | Identidade tem procedência rastreável |

### O papel de Knowledge Intelligence no fluxo

1. O consumidor solicita interpretação, sinal ou decisão baseada em conhecimento.
2. Knowledge Intelligence obtém o **contexto organizado** exclusivamente via Knowledge Context Assembly.
3. Context Assembly, por sua vez, obtém o conjunto via Retrieval; Retrieval obtém candidatos via Search.
4. Knowledge Intelligence **interpreta** o Assembled Context e produz Intelligence Outcome.
5. Em nenhum ponto Knowledge Intelligence cria, altera, despublica ou reescreve conhecimento.
6. Em nenhum ponto Knowledge Intelligence acessa diretamente Chunk, Version ou Document.
7. Em nenhum ponto a origem do conhecimento é modificada; rastreabilidade e explicabilidade permanecem completas.
8. Knowledge Intelligence **nunca** interfere na recuperação do conhecimento (Search / Retrieval / Assembly).

### Por que a interpretação nunca altera a cadeia canônica

1. **Verdade** — apenas Source → Document → Version → Chunk constitui conhecimento canônico.
2. **Citabilidade** — consumidores e Citations ancoram em Chunk/Version, não em Intelligence Outcome como verdade.
3. **Imutabilidade** — Version `ready` e seus Chunks não mudam; interpretações permanecem fundamentáveis.
4. **Procedência** — Source fecha a trilha de confiança e política de uso.
5. **Descartabilidade dos derivados e Outcomes** — projeções e Outcomes podem ser regenerados; o canônico não depende deles.
6. **Consistência entre consumidores** — todos recebem a mesma classe de referência via Assembled Context.
7. **Prepared before consumed** — o interpretado já passou por Pipeline + Freeze + Publication + Search + Retrieval + Assembly.
8. **Separação de fases** — gestão de conhecimento, inteligência e consumidores finais permanecem distintos.

Knowledge Intelligence que termina em derivado, Asset ou estrutura física **viola** o contrato.

Knowledge Intelligence que interpreta sem Assembled Context **viola** o contrato.

Knowledge Intelligence que acessa Chunk/Version/Document diretamente **viola** o contrato.

Knowledge Intelligence que não consegue vincular a saída à origem **viola** o contrato.

Knowledge Intelligence que modifica a origem do conhecimento **viola** o contrato.

---

## 10. Relação com Knowledge Context Assembly

```
Knowledge Intelligence
    ↓ (obtém contexto organizado)
Knowledge Context Assembly  →  organiza conhecimento recuperado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Context Assembly** | Única capability de organização de contexto |
| **Papel de Intelligence** | Interpretação do organizado; nunca organização |
| **Entrada** | Assembled Context (efêmero) |
| **Saída** | Intelligence Outcome (efêmero) — sinais / insights / decisões |
| **Sem Assembly** | Não há Knowledge Intelligence legítima de interpretação |
| **Autoridade** | Intelligence não redefine Assembly; Assembly não interpreta |
| **Acesso ao canônico** | Intelligence **nunca** contorna Assembly para Chunk/Version/Document |
| **Tecnologia** | Mecanismos de interpretação permanecem em documentos posteriores |

Knowledge Context Assembly **organiza**.  
Knowledge Intelligence **interpreta**.

Fundir organização e interpretação **viola** a separação KL-05.3 / KL-06.1.

---

## 11. Relação com Publication

```
Publication
    ↓
Knowledge Search
    ↓
Knowledge Retrieval
    ↓
Knowledge Context Assembly
    ↓
Knowledge Intelligence  →  interpreta apenas conhecimento publicado (via Assembly)
```

| Regra | Contrato |
|-------|----------|
| **Pré-condição** | Publication autorizou disponibilidade no Scope |
| **Entrada elegível** | Apenas Assembled Context cujos itens estejam publicados `ready` |
| **Não publicado** | Fora de Intelligence — sem exceção por consumidor |
| **Retirada** | Item removido da superfície deixa de fundamentar Outcomes ativos |
| **Falha de publicação** | Intelligence não inventa nem antecipa consumo |
| **Autoridade** | Intelligence não publica e não republica |

Publication decide **se** o conhecimento pode ser consumido.  
Search decide **quais candidatos** existem na superfície.  
Retrieval decide **qual subconjunto** segue.  
Context Assembly decide **como organizar** esse subconjunto.  
Knowledge Intelligence decide **como interpretar** o contexto organizado — sem alterar a autorização nem a recuperação.

Herdado de KL-04.4 e KL-05.1–KL-05.3: **só o publicado fundamenta interpretação.**

---

## 12. Relação com Consumidores

```
Consumidor (LE / Recommendation / Mentor IA / Dashboard / Coach / …)
    ↓ (via Knowledge Services)
Knowledge Intelligence
    ↓
Knowledge Context Assembly → … → Source
```

| Regra | Contrato |
|-------|----------|
| **Papel do consumidor** | Solicita interpretação e aplica regras próprias sobre o Outcome |
| **Papel de Intelligence** | Produz sinais/insights/decisões reutilizáveis e explicáveis |
| **Desacoplamento** | Consumidor não conhece Chunk, Version, Document, Source nem derivados |
| **Sem superfície divergente** | Mesmo contrato para todos os consumidores |
| **Learning Engine** | Consumidor privilegiado em volume, **não** owner da capability |
| **Recommendation Engine** | Consome Outcomes; não redefine Intelligence |
| **Mentor IA / Coach** | Consomem insights grounded; não contornam Assembly |
| **Analytics** | Consome interpretações agregáveis; auditoria ≠ superfície de mutação |

Consumidores **nunca** implementam Knowledge Intelligence.  
Consumidores **nunca** acessam a cadeia canônica diretamente.  
Knowledge Intelligence **nunca** incorpora ownership pedagógico ou de produto.

---

## 13. Rastreabilidade

Todo elemento de Knowledge Intelligence deve permitir reconstruir:

```
Intelligence Outcome (elemento)
  → (fundamento em) Assembled Context
    → (item originário em) Retrieval Set
      → (candidato originário em) Search Result
        → Chunk
          → Version (publicada, congelada)
            → Document
              → Source(s)
              → Workspace / Scope
        → (eventual) Derived Artifact usado apenas como meio em Search
        → Publication (elegibilidade vigente no momento da interpretação)
```

### Garantias

1. **Procedência** — de onde veio o conhecimento interpretado.
2. **Organização** — que o item passou por Context Assembly.
3. **Seleção** — que o item passou por Retrieval.
4. **Candidatura** — que o item passou por Search.
5. **Instantâneo** — qual Version fundamenta a interpretação (via Assembly).
6. **Unidade** — qual Chunk ancora a referência (via Assembly).
7. **Scope** — sob qual visibilidade foi autorizado.
8. **Independência do mecanismo** — a rastreabilidade canônica **não** depende de modelo de IA.
9. **Independência do derivado** — a trilha permanece válida se o derivado for descartado.
10. **Pós-consumo** — Citations futuras ligam ao uso sobre a Version/Chunk referenciados, não ao Outcome como verdade.
11. **Origem intacta** — a interpretação não altera nem oculta a cadeia até Source.

Sem rastreabilidade até Source via Assembled Context e a cadeia canônica, a interpretação viola o contrato da Knowledge Layer.

---

## 14. Explicabilidade

Explicabilidade é **obrigatória** e distinta da mera rastreabilidade:

| Dimensão | Exige |
|----------|-------|
| **Rastreabilidade** | Reconstruir *de onde* veio o conhecimento |
| **Explicabilidade** | Declarar *por que* a interpretação se fundamenta nesse conhecimento |

### Regras

1. Todo sinal, insight ou decisão deve ser **vinculável** a itens do Assembled Context.
2. Toda decisão deve permanecer **explicável** sem recorrer a estruturas internas ocultas ao consumidor.
3. Explicabilidade **não** autoriza expor Asset, Index bruto ou storage físico.
4. Explicabilidade **não** promove Intelligence Outcome a verdade canônica.
5. Consumidores podem enriquecer a apresentação da explicação; **não** podem romper o vínculo com a origem.
6. Modelos probabilísticos usados *após* este contrato (documentos posteriores) **não** dispensam o vínculo explicável ao conhecimento publicado.

Saída inexplicável ou sem vínculo ao conhecimento de origem é **inválida** neste contrato.

---

## 15. Relação com Derived Artifacts, Chunk, Version, Document e Source

Knowledge Intelligence **não** possui relação direta de acesso com estes elos. A relação é **indireta e obrigatória** via Context Assembly:

```
Knowledge Intelligence
    ↓
Knowledge Context Assembly
    ↓
… → Chunk → Version → Document → Source
```

| Regra | Contrato |
|-------|----------|
| **Acesso direto** | Proibido a Chunk, Version, Document, Source e Derived Artifacts |
| **Chunk** | Âncora canônica via Assembled Context; Intelligence não o redefine nem o altera |
| **Version** | Instantâneo publicado referenciado via Assembly; Intelligence nunca versiona |
| **Document / Source** | Identidade e procedência preservadas via trilha; Intelligence não as gerencia |
| **Derived Artifacts** | Permanecem aceleração de Search; nunca verdade nem entrada direta de Intelligence |
| **Mutação** | Intelligence não cria, não edita e não invalida canônico nem derivados |
| **Autoridade** | Em conflito, canônico publicado vence Outcome e qualquer projeção |

Knowledge Intelligence interpreta **sobre** o canônico publicado **através** do Assembled Context.  
Knowledge Intelligence **nunca** contorna a cadeia.

---

## 16. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Execução de Knowledge Intelligence (quando trilha for adotada) | Intenção de interpretação no Scope; não o modelo de IA |
| Assembled Context de entrada | Referências canônicas provenientes de Assembly |
| Elementos do Intelligence Outcome | Sinais/insights/decisões produzidos |
| Vínculos de explicabilidade | Fundamento no conhecimento de origem |
| Itens excluídos por Scope/Publication | Negação de superfície — não erro de verdade |
| Tentativa de interpretar sem Assembly / não publicado | Não retorna; trilha de negação se houver |
| Tentativa de acesso direto a Chunk/Version/Document | Violação; deve ser bloqueada e auditável |

### Regras de auditoria

1. Auditoria de Knowledge Intelligence **não** altera canônico nem derivados.
2. Intelligence Outcome é **efêmero**; trilha de auditoria, quando existir, é append-only e separada da verdade.
3. Auditoria **não** autoriza interpretação de não publicado.
4. Auditoria **não** autoriza interpretação sem Assembled Context.
5. Detalhe operacional de logs/métricas fica para documentos posteriores — o contrato exige apenas que a interpretação seja auditável em termos de Scope, Publication, Assembly, explicabilidade e referências canônicas.

---

## 17. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; Chunks imutáveis) — Intelligence não a enfraquece |
| **Publication** | Apenas superfície publicada fundamenta interpretação |
| **Context Assembly** | Apenas Assembled Context é entrada legítima |
| **Retrieval / Search** | Cadeia inferior intacta; Intelligence não a interfere |
| **Derivados** | Consistência eventual — projeções desalinhadas cedem ao canônico |
| **Entre consumidores** | Mesma elegibilidade canônica; interpretação adapta intenção, não a verdade |
| **Intelligence Outcome** | Snapshot efêmero; não compete com Version |
| **Scope** | Isolamento obrigatório |
| **Nothing is Duplicated** | Intelligence não cria segundo Document/Version/Chunk |
| **Determinismo arquitetural** | O contrato é estável; mecanismos probabilísticos posteriores não o redefinem |

Consistência de Knowledge Intelligence **não autoriza**:

- interpretar draft/processing “só para um consumidor”;
- tratar Index/Embedding como Document;
- acessar Chunk/Version/Document diretamente;
- organizar, selecionar ou localizar dentro de Intelligence;
- alterar Chunks ou Versions;
- executar modelos específicos de IA *como definição deste contrato*;
- incorporar regras exclusivas do Learning Engine;
- divergir regras de elegibilidade entre consumidores;
- cachear autoridade além da superfície publicada vigente;
- modificar a origem do conhecimento;
- produzir Outcome sem explicabilidade vinculável.

---

## 18. Extensibilidade e Preparação para Evolução

Knowledge Intelligence deve permanecer extensível **sem** alterar este contrato nem a fundação congelada (KL-01–KL-05.3).

### Especializações naturais (documentos posteriores)

Esta capability deve suportar naturalmente, **sem** reabrir contratos anteriores:

| Especialização futura | Relação com KL-06.1 |
|-----------------------|---------------------|
| **Recommendation Capability** | Consome / especializa sinais; não altera Intelligence |
| **Learning Intelligence** | Especialização pedagógica sobre Outcomes; LE permanece consumidor |
| **AI Assistants** | Consomem Outcomes e Assembled Context; não contornam a cadeia |
| **Analytics** | Consome interpretações agregáveis sob o mesmo contrato |
| **Personalization** | Aplica estado do aluno *sobre* Outcomes; não redefine Intelligence |
| **Outras capacidades inteligentes** | Implementam ou consomem este contrato; não o substituem |

### Extensões permitidas (documentos posteriores)

- Novos tipos de sinais, insights ou decisões sob o mesmo contrato.
- Metadados de explicabilidade **sem** mudar o destino canônico das referências.
- Novos consumidores da plataforma via Knowledge Services.
- Refinamento de Intelligence Outcome sem promover o pacote a entidade canônica.
- Mecanismos de IA que **implementam** interpretação *sob* este contrato (sem redefine-lo).

### Extensões proibidas

- Criar entidade canônica “Intelligence Document” ou equivalente.
- Fazer derivado ser destino final da interpretação.
- Expor Asset ou storage físico.
- Acessar Chunk, Version ou Document diretamente.
- Fundir Intelligence com Search, Retrieval ou Context Assembly.
- Fundir Intelligence com Learning Engine como ownership único.
- Invertir dependências (Intelligence → Publication como autoridade; Intelligence → Pipeline).
- Especializar o contrato por consumidor (“Intelligence do Coach” ≠ “Intelligence do LE”) como capabilities distintas que quebram o contrato comum.
- Acoplar o contrato a tecnologia específica (LLM, RAG, prompt, agente, ML, fornecedor).
- Permitir que Intelligence crie ou modifique conhecimento.
- Produzir decisões sem explicabilidade vinculável à origem.

Novas especializações **implementam ou consomem** Knowledge Intelligence.  
Não a **substituem**.  
Não alteram os contratos definidos entre KL-01 e KL-05.3.

---

## 19. Invariantes

| # | Invariante |
|---|------------|
| I1 | Toda saída referencia conhecimento **publicado**. |
| I2 | Toda saída permanece rastreável até a **Source**. |
| I3 | Nenhuma decisão modifica o conhecimento de origem. |
| I4 | Consumidores continuam **desacoplados** da estrutura interna da Knowledge Layer. |
| I5 | A capability permanece **determinística do ponto de vista arquitetural**, ainda que consumidores utilizem modelos probabilísticos posteriormente. |
| I6 | Knowledge Intelligence consome **exclusivamente** Knowledge Context Assembly. |
| I7 | Knowledge Intelligence **nunca** acessa diretamente Chunk, Version ou Document. |
| I8 | Knowledge Intelligence nunca cria conhecimento canônico. |
| I9 | Knowledge Intelligence nunca modifica conhecimento canônico. |
| I10 | Knowledge Intelligence nunca realiza busca; candidatos vêm de Knowledge Search. |
| I11 | Knowledge Intelligence nunca realiza seleção; o conjunto vem de Knowledge Retrieval. |
| I12 | Knowledge Intelligence nunca organiza contexto; o contexto vem de Context Assembly. |
| I13 | Knowledge Intelligence nunca publica, versiona ou faz cutover. |
| I14 | Knowledge Intelligence nunca gera embeddings neste contrato. |
| I15 | Knowledge Intelligence não executa modelos específicos de IA *como definição deste contrato*. |
| I16 | Knowledge Intelligence não implementa regras de negócio do Learning Engine. |
| I17 | Toda decisão / sinal / insight é **explicável** e **vinculável** ao conhecimento de origem. |
| I18 | Intelligence Outcome nunca contém Asset. |
| I19 | Intelligence Outcome nunca é verdade canônica. |
| I20 | Scope é obrigatório em toda interpretação. |
| I21 | Em conflito, canônico publicado vence qualquer projeção ou Outcome. |
| I22 | A cadeia Consumidor → Intelligence → Context Assembly → Retrieval → Search → Publication → … → Source nunca é invertida. |
| I23 | Knowledge Intelligence nunca interfere na recuperação do conhecimento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 20. Dependências

Dependência explícita e unidirecional:

```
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

### Leitura normativa

| Elo | Significado |
|-----|-------------|
| Intelligence → Context Assembly | Sem contexto organizado, não há interpretação legítima |
| Assembly → Retrieval | Sem conjunto selecionado, não há organização legítima |
| Retrieval → Search | Sem candidatos localizados, não há seleção de descoberta |
| Search → Publication | Sem disponibilidade autorizada, não há candidatura |
| Publication → Derived Artifacts | Superfície pode expor projeções alinhadas ao publicado |
| Derived Artifacts → Chunk | Projeção resolve para unidade canônica |
| Chunk → Version | Unidade pertence ao instantâneo |
| Version → Document | Instantâneo pertence à identidade |
| Document → Source | Identidade tem procedência |

### O sentido dessa dependência nunca poderá ser invertido

Proibições absolutas:

- Context Assembly **não** depende de Knowledge Intelligence para organizar.
- Retrieval **não** depende de Knowledge Intelligence para selecionar.
- Search **não** depende de Knowledge Intelligence para localizar.
- Publication **não** depende de Knowledge Intelligence para existir.
- Chunk / Version / Document / Source **não** dependem de Intelligence Outcome para serem verdade.
- Derived Artifacts **não** dependem de Intelligence Outcome para serem válidos como projeção regenerável.
- Consumidores **não** invertem o fluxo acessando Chunk/Index/Assembly internos diretamente.
- Knowledge Intelligence **não** alimenta Pipeline nem redefine Freeze.
- Knowledge Intelligence **depende** de Context Assembly; Context Assembly **não** depende de Knowledge Intelligence.
- Knowledge Intelligence **não** interfere na recuperação (Search / Retrieval / Assembly).

Knowledge Intelligence é **dependente**.  
A cadeia canônica, Publication, Search, Retrieval e Context Assembly são **independentes** de Knowledge Intelligence.

---

## 21. Mapa de Ownership

Alinhado a KL-02A / KL-04.x / KL-05.x (sem alteração de ownership canônico):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Interpretação / sinais / insights (capability) | Knowledge Intelligence | LE; Mentor IA; Coach; Recommendation; Analytics como implementador |
| Intelligence Outcome (efêmero) | Knowledge Intelligence via Knowledge Services | Storage como verdade; LE |
| Organização / Assembled Context | Context Assembly (KL-05.3) | Intelligence como organizador |
| Seleção / Retrieval Set | Retrieval (KL-05.2) | Intelligence como seletor |
| Localização / candidatos | Search (KL-05.1) | Intelligence como buscador |
| Publication / superfície | Storage / Administration (Publication) | Intelligence como autorizador |
| Chunk / Version / Document / Source | Storage (canônico) | Intelligence |
| Artefatos Derivados (projeção) | Conforme KL-04.3 — **produção** fora deste contrato | Outcome como dono do derivado |
| Consumo | Consumption via Knowledge Services | Contorno físico; Index bruto; Chunk direto |
| Regras pedagógicas | Learning Engine | Knowledge Intelligence |
| Recomendação de produto | Recommendation Engine | Knowledge Intelligence |
| Execução de modelos de IA | Documentos posteriores / produto | Este contrato como motor de modelo |

Este documento **não** reatribui produção de Index/Embedding, localização, seleção, organização ou publicação a Knowledge Intelligence.

---

## 22. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Knowledge Intelligence como capability arquitetural de **interpretação**.
- Início oficial da fase Knowledge Intelligence.
- Separação Search (localizar) × Retrieval (selecionar) × Context Assembly (organizar) × Intelligence (interpretar).
- Princípios K1–K15.
- Responsabilidades e limites (incluindo o que Intelligence **não** faz).
- Fluxo Consumidor → Intelligence → Context Assembly → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Relação com Context Assembly, Publication e consumidores.
- Rastreabilidade e explicabilidade obrigatórias.
- Invariantes I1–I23.
- Dependência unidirecional (nunca invertível).
- Desacoplamento dos consumidores da estrutura interna da Knowledge Layer.
- Independência tecnológica do contrato.
- Preparação para especializações futuras sem reabrir KL-01–KL-05.3.

### Explicitamente aberto (documentos posteriores)

- LLMs, RAG, prompts e agentes.
- Modelos de machine learning.
- Algoritmos de recomendação.
- Políticas finas de geração de sinais e insights.
- APIs, endpoints, schemas de serviço.
- Implementação e tecnologia.
- Especializações (Recommendation Capability, Learning Intelligence, AI Assistants, Analytics, Personalization).

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership, versionamento ou persistência;
- alterar Pipeline, Chunk, Derived Artifacts, Publication, Search, Retrieval ou Context Assembly;
- fazer Knowledge Intelligence produzir ou modificar conhecimento;
- fazer Knowledge Intelligence acessar Chunk, Version ou Document diretamente;
- fazer Knowledge Intelligence realizar busca, seleção ou organização;
- fazer Knowledge Intelligence publicar ou versionar;
- fazer Knowledge Intelligence gerar embeddings neste contrato;
- acoplar o contrato a LLM, RAG, prompt, agente ou fornecedor específico;
- fundir Intelligence com Learning Engine como ownership;
- criar superfície divergente por consumidor que quebre o contrato comum;
- inverter Intelligence ← Context Assembly ou Intelligence ← cadeia canônica;
- produzir decisões sem explicabilidade vinculável à origem;
- modificar a origem do conhecimento sob o pretexto de interpretação;
- interferir na recuperação do conhecimento.

---

## 23. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-06.1 |
|------------------|------------------------|
| Mecanismos de IA (LLM / RAG / prompts) | Implementam interpretação *sob* este contrato; não o substituem |
| Recommendation Capability | Consome Outcomes / especializa sinais; não redefine Intelligence |
| Learning Intelligence / LE Integration (KL-08) | LE só via Services; regras pedagógicas fora deste contrato |
| AI Assistants | Consomem Outcomes e Assembled Context; nunca contornam Assembly |
| Analytics / Personalization | Consomem interpretações; não reabrem fundação |
| Services (KL-07) | Expõem Intelligence; nunca retornam Asset/Index/Chunk bruto |
| Architecture Gate (KL-10) | Verifica K1–K15, I1–I23 e a cadeia de dependências |

---

## 24. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- LLMs
- RAG
- Prompts
- Agentes
- Modelos de machine learning
- Algoritmos de recomendação
- APIs / endpoints
- Implementação
- Tecnologias / fornecedores
- Políticas finas de scoring de sinais
- Personalização operacional

### O que documentos posteriores devem fazer

Subordinar toda política de interpretação, todo mecanismo de IA e todo consumidor a este contrato — **sem** reabrir Context Assembly, Retrieval, Search, Publication, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 25. Síntese Canônica

Knowledge Intelligence é a **capability de interpretação** da Knowledge Layer:

- inicia oficialmente a fase Knowledge Intelligence após a aprovação KL-05A;
- sucede Knowledge Context Assembly (KL-05.3);
- **interpreta** conhecimento organizado em sinais, insights e decisões reutilizáveis;
- **consome exclusivamente** Assembled Context;
- **nunca** acessa diretamente Chunk, Version ou Document;
- **nunca** modifica conhecimento canônico;
- **nunca** localiza, seleciona ou organiza;
- **nunca** publica, versiona ou gera embeddings;
- **não executa IA por si só** e **não pertence** ao Learning Engine;
- preserva **explicabilidade** e **rastreabilidade** completas até Source;
- permanece **independente** de tecnologias e modelos de IA;
- desacopla consumidores da estrutura interna da Knowledge Layer;
- oferece **um** contrato reutilizável a Learning Engine, Recommendation Engine, Mentor IA, Dashboard, Coach, Missões, Planejamento de Estudos, Revisão Espaçada, Analytics e futuras capabilities;
- prepara especializações futuras sem alterar os contratos KL-01–KL-05.3.

```
Consumidor
    ↓
Knowledge Intelligence      ← interpreta (não busca; não seleciona; não organiza; não altera)
    ↓
Knowledge Context Assembly  ← organiza
    ↓
Knowledge Retrieval         ← seleciona
    ↓
Knowledge Search            ← localiza candidatos
    ↓
Publication                 ← só o publicado
    ↓
Derived Artifacts           ← aceleração em Search (não verdade)
    ↓
Chunk → Version → Document → Source
                ↑
     cadeia canônica (fundamento obrigatório de toda interpretação — via Assembly)
```

Separação congelada:

| Capability | Responsabilidade |
|------------|------------------|
| **Search** | Localizar conhecimento |
| **Retrieval** | Selecionar conhecimento |
| **Context Assembly** | Organizar conhecimento para consumo |
| **Knowledge Intelligence** | Interpretar conhecimento organizado |

Este documento estabelece o **contrato arquitetural oficial da Capability Knowledge Intelligence** e é base obrigatória para toda transformação de conhecimento organizado em sinais e interpretações reutilizáveis — preservando integralmente a fundação arquitetural da Knowledge Layer e mantendo completa separação entre **gestão de conhecimento**, **inteligência** e **consumidores finais**.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-06.1 — Knowledge Intelligence Capability*
