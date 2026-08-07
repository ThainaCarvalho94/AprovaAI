# KL-05.3 — Knowledge Context Assembly Capability

Documento canônico da **arquitetura da Capability Knowledge Context Assembly** da Knowledge Layer do Mentor Concursos.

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
- [`./KNOWLEDGE_SEARCH_CAPABILITY.md`](./KNOWLEDGE_SEARCH_CAPABILITY.md) (KL-05.1)
- [`./KNOWLEDGE_RETRIEVAL_CAPABILITY.md`](./KNOWLEDGE_RETRIEVAL_CAPABILITY.md) (KL-05.2)

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication, a Capability Knowledge Search nem a Capability Knowledge Retrieval.  
**Não descreve** prompts, LLMs, RAG, algoritmos de contexto, limites de tokens, APIs, endpoints, formatos de serialização, implementação, tecnologias nem fornecedores.

A fundação da Knowledge Layer (**KL-01 até KL-05.2**) encontra-se **congelada** e foi aprovada pelo Architecture Review Board.

Knowledge Search (KL-05.1) já foi definido como a capability responsável por **localizar** conhecimento publicado.

Knowledge Retrieval (KL-05.2) já foi definido como a capability responsável por **selecionar** o conjunto de conhecimento que será entregue aos consumidores.

Este documento define a capability responsável por **organizar** o conhecimento recuperado em um contexto estruturado para consumo.

Este documento é o **contrato arquitetural** que estabelece a separação clara entre:

1. **localizar** conhecimento (Knowledge Search);
2. **selecionar** conhecimento (Knowledge Retrieval);
3. **organizar** conhecimento para consumo (Knowledge Context Assembly).

---

## 1. Objetivo

### Missão

Estabelecer Knowledge Context Assembly como a **capability de organização** da Knowledge Layer: o ponto em que, a partir do conjunto selecionado por Knowledge Retrieval, a plataforma estrutura um contexto coerente adequado a um consumidor específico — sem buscar, sem selecionar, sem produzir verdade, sem alterar conhecimento e sem executar IA.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma única capability conceitual de **organização de contexto** para toda a plataforma.
2. Separação integral entre **localizar** (Search), **selecionar** (Retrieval) e **organizar para consumo** (Context Assembly).
3. Consumo exclusivo de conhecimento **publicado** (KL-04.4), localizado via Search (KL-05.1) e selecionado via Retrieval (KL-05.2).
4. Contextos que sempre preservam a **cadeia canônica** Chunk → Version → Document → Source.
5. Desacoplamento dos consumidores em relação à estrutura interna da Knowledge Layer.
6. Base obrigatória e uniforme para Intelligence, Learning Engine, produto e futuras capacidades — sem reabrir a fundação congelada.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de busca | Localização permanece em Knowledge Search (KL-05.1) |
| Contrato de seleção | Seleção permanece em Knowledge Retrieval (KL-05.2) |
| Contrato de ranking | Ordenação fina permanece fora desta capability |
| Contrato de prompts / LLM / RAG | Inteligência e síntese não são Context Assembly |
| Contrato de limites de tokens | Detalhe operacional; documentos posteriores |
| Redefinição de Publication | Disponibilidade já fechada em KL-04.4 |
| Redefinição de Search | Localização já fechada em KL-05.1 |
| Redefinição de Retrieval | Seleção já fechada em KL-05.2 |
| Redefinição de Chunk / derivados | Já fechados em KL-04.2 / KL-04.3 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Porta de integração | Knowledge Services (KL-07) expõem; Context Assembly organiza |

### Relação com a Knowledge Layer

```
Pipeline (preparação canônica + derivados)
        ↓
   Publication               (disponibilidade — KL-04.4)
        ↓
 Knowledge Search            (localização — KL-05.1)
        ↓
 Knowledge Retrieval         (seleção — KL-05.2)
        ↓
 Knowledge Context Assembly  ← este documento (organização)
        ↓
  Intelligence / consumidores via Knowledge Services
```

Vista de chamada (consumo):

```
Consumidor
        ↓
 Knowledge Context Assembly
        ↓
 Knowledge Retrieval
        ↓
 Knowledge Search
        ↓
   Publication → … → Source
```

Knowledge Context Assembly é **capability de organização**.  
Não pertence ao domínio canônico como entidade de verdade.  
Representa um **contrato arquitetural de organização** sobre conhecimento já recuperado (selecionado) e publicado.

---

## 2. Conceito Arquitetural de Knowledge Context Assembly

### Definição

**Knowledge Context Assembly** é a capability que **organiza** o conjunto de conhecimentos recuperados por Knowledge Retrieval em um **contexto estruturado e coerente** para um consumidor específico — preservando referências canônicas e rastreabilidade completa — sem criar, mutar, buscar, selecionar, publicar ou executar IA.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Organização de conhecimento recuperado em contexto de consumo |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma — não altera texto nem significado canônico |
| **Autoridade sobre identidade** | Nenhuma |
| **Autoridade sobre localização** | Nenhuma — Search localiza |
| **Autoridade sobre seleção** | Nenhuma — Retrieval seleciona |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Pré-condição de candidatos** | Knowledge Search (KL-05.1) |
| **Pré-condição de conjunto** | Knowledge Retrieval (KL-05.2) |
| **Unidade referenciada canônica** | Chunk (KL-04.2) |
| **Superfície** | Knowledge Services apenas |
| **Produto conceitual** | Assembled Context (pacote efêmero de organização) |

### O que Knowledge Context Assembly é

- Contrato arquitetural único de **organização de contexto**.
- Capability **reutilizável** por qualquer consumidor da plataforma.
- Ponte entre **conjunto selecionado** e **contexto utilizável pelo consumidor**.
- Garantia de que o contexto permanece **rastreável** até a cadeia canônica.
- Camada que **desacopla** consumidores da estrutura interna da Knowledge Layer.
- Separação explícita entre localizar, selecionar e organizar.

### O que Knowledge Context Assembly não é

| Conceito | Por quê |
|----------|---------|
| **Knowledge Search** | Search localiza candidatos; Context Assembly organiza o já recuperado |
| **Knowledge Retrieval** | Retrieval seleciona o conjunto; Context Assembly organiza esse conjunto |
| **RAG** | Padrão de consumo/IA; não a capability de organização |
| **Prompt engineering** | Mecanismo de produto/IA; fora deste contrato |
| **LLM / IA** | Geração e síntese não são organização |
| **Personalização** | Estado do aluno e preferências não são Context Assembly |
| **Recommendation** | Recommendation Engine consome contexto; não redefine Assembly |
| **Publication** | Controla disponibilidade; Assembly consome o publicado |
| **Pipeline / Chunk / Version** | Preparação e verdade canônica; Assembly referencia |
| **Index / Embedding** | Derivados; aceleram Search, não constituem contexto canônico |
| **Knowledge Services** | Porta de integração; expõem Assembly, não a substituem |

Knowledge Context Assembly **não é um algoritmo de contexto**.  
É o **contrato** sob o qual qualquer organização futura de contexto opera.

### Separação normativa Search × Retrieval × Context Assembly

| Capability | Verbo canônico | Entrada conceitual | Saída conceitual |
|------------|----------------|--------------------|------------------|
| **Knowledge Search** | Localizar | Necessidade de descoberta | Candidatos (Search Result) |
| **Knowledge Retrieval** | Selecionar | Candidatos + intenção de consumo | Conjunto selecionado (Retrieval Set) |
| **Context Assembly** | Organizar | Conjunto selecionado + necessidade do consumidor | Contexto de consumo (Assembled Context) |

Context Assembly **recebe** o Retrieval Set e **organiza** o contexto adequado ao consumidor.  
Context Assembly **não** localiza.  
Context Assembly **não** seleciona.  
Context Assembly **não** altera a origem do conhecimento.

---

## 3. Consumidores

Knowledge Context Assembly é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor. A **organização** adapta-se à necessidade do consumidor; a **capability** permanece única.

### Consumidores explícitos

| Consumidor | Uso arquitetural de Context Assembly |
|------------|--------------------------------------|
| **Learning Engine** | Organizar contexto pertinente ao plano, missão e ciclo de estudo |
| **Mentor IA** | Organizar contexto estruturado para grounding da interação |
| **Recommendation Engine** | Organizar contexto de conhecimento para alimentar recomendação; a recomendação em si não é Assembly |
| **Dashboard** | Organizar visão coerente de cobertura e conhecimento no Scope |
| **Coach** | Organizar trechos e referências para orientação |
| **Missões** | Organizar contexto canônico associado à missão |
| **Flashcards** | Organizar Chunks-fonte em contexto adequado à geração e revisão |
| **Questões** | Organizar base canônica para enunciados e gabaritos grounded |
| **Revisões** | Organizar conhecimento a reforçar no ciclo de estudo |
| **Mapas Mentais** | Organizar referências canônicas em contexto estruturado para mapas |
| **Futuras capacidades** | Qualquer nova capacidade que precise de contexto organizado a partir de conhecimento publicado |

### Regras de consumo

1. Todo consumidor acessa Context Assembly **apenas** via Knowledge Services.
2. Nenhum consumidor acessa Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe contexto fora do **Scope** autorizado.
4. Nenhum consumidor consome conhecimento **não publicado**.
5. Nenhum consumidor contorna Retrieval para montar contexto “por fora” da cadeia.
6. Nenhum consumidor contorna Search para obter candidatos fora da cadeia.
7. A mesma rastreabilidade e a mesma cadeia canônica valem para todos.
8. Consumidores **nunca** acessam diretamente estruturas internas da Knowledge Layer.

Learning Engine, Mentor IA e produto são **consumidores**.  
Knowledge Context Assembly é **capability da Knowledge Layer**, não deles.

---

## 4. Propósito da Capability

Knowledge Context Assembly existe para:

1. **Organizar** conhecimento recuperado em contexto coerente.
2. **Estruturar** contexto de acordo com a necessidade do consumidor.
3. **Preservar** referências canônicas e rastreabilidade completa até Source.
4. **Desacoplar** consumidores da estrutura interna da Knowledge Layer.
5. **Respeitar** Retrieval como única capability de seleção do conjunto.
6. **Respeitar** Search como única capability de localização de candidatos.
7. **Respeitar** Publication como pré-condição absoluta de disponibilidade.

Knowledge Context Assembly **não** existe para:

- realizar busca;
- selecionar conhecimento;
- ranquear candidatos;
- produzir conhecimento;
- modificar conhecimento;
- alterar Chunks;
- alterar Versions;
- executar IA;
- personalizar experiência do aluno;
- recomendar conteúdo como produto;
- publicar Versions;
- versionar Documents;
- gerar conhecimento.

---

## 5. Responsabilidades

### Responsabilidades (obrigatórias)

1. **Organizar conhecimento recuperado** — transformar o Retrieval Set em contexto estruturado.
2. **Estruturar contexto para consumo** — adequar a organização à necessidade do consumidor, sem alterar o canônico.
3. **Preservar referências canônicas** — todo item do contexto aponta a Chunk / Version / Document / Source.
4. **Preservar rastreabilidade** — toda informação do contexto permite reconstruir a cadeia até Source.
5. **Desacoplar consumidores da estrutura interna** — ocultar storage, índices, derivados e mecanismos.
6. **Respeitar Retrieval** — obter o conjunto apenas via Knowledge Retrieval.
7. **Respeitar Publication** — operar exclusivamente sobre conhecimento publicado.
8. **Respeitar Scope** — nunca vazar conhecimento entre Workspaces/Scopes não autorizados.
9. **Materializar Assembled Context** — pacote efêmero de organização; não entidade canônica.

### Fora de responsabilidade (proibido atribuir a Context Assembly)

| Knowledge Context Assembly não é responsável por | Motivo |
|--------------------------------------------------|--------|
| **Busca / localização** | Knowledge Search (KL-05.1) |
| **Seleção** | Knowledge Retrieval (KL-05.2) |
| **Ranking** | Mecanismo; documentos posteriores / Search–Retrieval |
| **IA** | Geração, síntese e grounding completo pertencem a Intelligence / produto |
| **Recomendação** | Recommendation Engine consome; não é Assembly |
| **Personalização** | Estado do aluno e preferências não são Assembly |
| **Publicação** | Publication (KL-04.4) |
| **Versionamento** | Storage / Aggregate Document–Version |
| **Chunking** | Pipeline / contrato Chunk (KL-04.1 / KL-04.2) |
| **Geração de conhecimento** | Pipeline / domínio canônico |
| **Mutação canônica** | Nada em Assembly altera verdade |
| **Exposição de Asset** | Asset nunca é superfície |
| **Consulta por id** | Get/resolve ≠ Context Assembly |

Context Assembly **organiza**.  
Tudo o mais permanece fora deste contrato.

---

## 6. Limites

### Limites superiores (o que Context Assembly não ultrapassa)

- Não reabre domínio, Aggregates, ownership ou versionamento.
- Não altera persistência lógica ou física.
- Não redefine Pipeline, Chunk, Derived Artifacts, Publication, Search ou Retrieval.
- Não inventa segunda verdade via Assembled Context.
- Não realiza localização (não substitui Search).
- Não realiza seleção (não substitui Retrieval).
- Não antecipa disponibilidade (não organiza o não publicado).
- Não executa IA nem define prompts.
- Não altera origem, conteúdo ou identidade do conhecimento.

### Limites inferiores (o que Context Assembly exige)

- Publication autorizou a superfície.
- Search forneceu candidatos elegíveis (Search Result).
- Retrieval forneceu o conjunto selecionado (Retrieval Set).
- Version referenciada está `ready` (Freeze) e publicada.
- Chunk referenciado pertence à Version publicada.
- Scope do consumidor autoriza o item.
- Cadeia canônica até Source é reconstruível.

### Fronteiras com capacidades vizinhas

| Vizinho | Fronteira |
|---------|-----------|
| **Knowledge Retrieval** | Seleciona o conjunto; Assembly organiza o selecionado |
| **Knowledge Search** | Localiza candidatos; Assembly não busca |
| **Publication** | Autoriza *se* pode ser consumido; Assembly não autoriza |
| **Derived Artifacts** | Aceleram localização em Search; Assembly não os promove a verdade |
| **Chunk** | Unidade referenciada no contexto; Assembly não a redefine |
| **Version** | Instantâneo referenciado; Assembly não a altera |
| **Intelligence** | Pode usar Assembled Context; não substitui Assembly |
| **Knowledge Services** | Expõem Assembly; não são o contrato de organização |
| **Learning Engine / produto** | Consomem; nunca implementam Context Assembly |

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-05.2 (em especial a separação canônico × derivado, Publication como pré-condição, Search como localização e Retrieval como seleção).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| A1 | **Context Assembly nunca cria conhecimento** | Assembled Context não cria Document, Version, Chunk nem Source. |
| A2 | **Context Assembly nunca modifica conhecimento** | Nenhum item organizado muta o canônico. |
| A3 | **Context Assembly nunca altera Chunks** | Organização não edita, funde nem reescreve Chunk. |
| A4 | **Context Assembly nunca altera Versions** | Organização não versiona, não descongela e não faz cutover. |
| A5 | **Context Assembly preserva rastreabilidade completa** | Todo item aponta à cadeia canônica até Source. |
| A6 | **Context Assembly organiza segundo a necessidade do consumidor** | A estrutura do contexto adapta-se ao consumidor; a verdade não. |
| A7 | **Context Assembly permanece independente de tecnologias e algoritmos** | O contrato não depende de motor, prompt, LLM, token limit ou fornecedor. |
| A8 | **Context Assembly não realiza busca** | Candidatos vêm de Knowledge Search (via Retrieval). |
| A9 | **Context Assembly não realiza seleção** | O conjunto vem de Knowledge Retrieval. |
| A10 | **Context Assembly não executa IA** | Organização ≠ geração, síntese ou LLM. |
| A11 | **Uma capability; muitos consumidores** | Sem superfície divergente por Mentor IA, LE, Coach etc. |
| A12 | **Scope é obrigatório** | Toda organização ocorre sob Workspace/Scope autorizado. |
| A13 | **Assembled Context não é verdade** | Pacote efêmero; em conflito, o canônico publicado vence. |
| A14 | **Chunk ancora o contexto** | Referências canônicas no contexto apontam a Chunk (via Version publicada). |
| A15 | **Origem preservada** | Organização não modifica a procedência nem a cadeia de rastreabilidade. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Contratos Arquiteturais

### 8.1 Contrato de entrada (conceitual)

Knowledge Context Assembly recebe:

- uma **necessidade de consumo** no Scope autorizado (perfil do consumidor / intenção de uso);
- um **Retrieval Set** proveniente de Knowledge Retrieval.

Não recebe — e não interpreta como autoridade — Asset, path de arquivo, Index/Embedding brutos, Version não publicada, estado do aluno como substituto de referências canônicas, nem candidatos que não passaram por Retrieval.

Context Assembly **não** formula a necessidade de descoberta no lugar de Search.  
Context Assembly **não** seleciona o conjunto no lugar de Retrieval.  
Quando o fluxo de chamada parte do consumidor em Context Assembly, a seleção ocorre **via** Knowledge Retrieval e a localização **via** Knowledge Search — nunca por contorno.

### 8.2 Contrato de saída (conceitual)

Knowledge Context Assembly produz **Assembled Context**: pacote efêmero e estruturado de conhecimento organizado para consumo, cada referência apontando a conhecimento canônico publicado.

Cada referência no contexto **deve** carregar, direta ou indiretamente:

- referência a **Chunk** válido;
- referência a **Version** publicada;
- referência a **Document** válido;
- rastreabilidade até **Source**;
- **Scope** sob o qual foi autorizado;
- procedência de que o item veio de **Retrieval Set** (e, antes, de candidato de Search elegível).

Assembled Context **nunca** contém:

- Asset;
- Version `draft` / `processing`;
- conhecimento não publicado;
- Index ou Embedding como “documento”;
- segunda verdade concorrente ao canônico;
- conhecimento criado ou reescrito pela Assembly;
- resultado de execução de IA como substituto do canônico.

### 8.3 Contrato de autoridade

```
Em conflito:
  Canônico publicado (Chunk / Version / Document)
       vence
  qualquer projeção (Index / Embedding / outro derivado)
       vence
  qualquer Search Result / Retrieval Set / Assembled Context prévio
```

Context Assembly **não** promove organização a verdade.  
Context Assembly **não** autoriza consumo além da superfície publicada.  
Context Assembly **não** redefine seleção nem candidatura.

### 8.4 Contrato de superfície

- Consumidores externos **só** via Knowledge Services.
- Context Assembly interno **não** autoriza contorno de Publication, Search ou Retrieval.
- Auditoria administrativa pode inspecionar trilha **sem** transformar auditoria em superfície de produto/IA.

### 8.5 Contrato de separação com Retrieval

| Quem | Faz | Não faz |
|------|-----|---------|
| **Retrieval** | Seleciona o conjunto adequado ao consumo | Organiza o contexto estruturado para o consumidor |
| **Context Assembly** | Organiza o selecionado em contexto coerente | Seleciona, localiza ou publica conhecimento |

Retrieval Set é **entrada** (selecionados).  
Assembled Context é **saída** (contexto organizado).

### 8.6 Contrato de separação com Search

| Quem | Faz | Não faz |
|------|-----|---------|
| **Search** | Localiza candidatos publicados | Organiza contexto de consumo |
| **Context Assembly** | Organiza conhecimento já recuperado | Localiza, indexa ou busca |

### 8.7 Contrato de preservação da origem

Context Assembly organiza o conhecimento recuperado **sem modificar sua origem**.  
A cadeia de rastreabilidade permanece íntegra do Assembled Context até Source.  
Nenhuma organização pode ocultar, substituir ou reescrever a procedência canônica.

---

## 9. Fluxo Arquitetural

### Cadeia normativa de organização / consumo

```
Consumidor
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
| Consumidor → Knowledge Context Assembly | Necessidade de consumo entra pela capability de organização (via Services) |
| Knowledge Context Assembly → Knowledge Retrieval | Conjunto selecionado é obtido; Assembly não seleciona |
| Knowledge Retrieval → Knowledge Search | Candidatos são localizados; Retrieval não busca |
| Knowledge Search → Publication | Só o publicado é elegível à candidatura |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Chunk pertence a um instantâneo congelado |
| Version → Document | Instantâneo pertence à identidade de negócio |
| Document → Source | Identidade tem procedência rastreável |

### O papel de Context Assembly no fluxo

1. O consumidor solicita contexto organizado para consumo.
2. Context Assembly obtém o **conjunto selecionado** via Knowledge Retrieval.
3. Retrieval, por sua vez, obtém **candidatos** via Knowledge Search.
4. Context Assembly **organiza** o conhecimento recuperado em Assembled Context, segundo a necessidade do consumidor.
5. Em nenhum ponto Context Assembly cria, altera, despublica ou reescreve conhecimento.
6. Em nenhum ponto a origem do conhecimento é modificada; a rastreabilidade permanece completa.

### Por que a organização sempre preserva a cadeia canônica

1. **Verdade** — apenas Source → Document → Version → Chunk constitui conhecimento canônico.
2. **Citabilidade** — consumidores e Citations ancoram em Chunk/Version, não em Assembled Context como verdade.
3. **Imutabilidade** — Version `ready` e seus Chunks não mudam; contextos permanecem interpretáveis.
4. **Procedência** — Source fecha a trilha de confiança e política de uso.
5. **Descartabilidade dos derivados** — projeções podem ser reconstruídas; o contexto não pode depender delas como destino final.
6. **Consistência entre consumidores** — todos recebem a mesma classe de referência canônica.
7. **Prepared before consumed** — o organizado já passou por Pipeline + Freeze + Publication + Search + Retrieval.

Context Assembly que termina em derivado, Asset ou estrutura física **viola** o contrato.

Context Assembly que organiza sem Retrieval Set **viola** o contrato.

Context Assembly que não consegue reconstruir até Source **viola** o contrato.

Context Assembly que modifica a origem do conhecimento **viola** o contrato.

---

## 10. Relação com Knowledge Retrieval

```
Knowledge Context Assembly
    ↓ (obtém conjunto selecionado)
Knowledge Retrieval  →  seleciona conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Retrieval** | Única capability de seleção do conjunto |
| **Papel de Assembly** | Organização do selecionado; nunca seleção |
| **Entrada** | Retrieval Set (efêmero) |
| **Saída** | Assembled Context (efêmero) — contexto estruturado para consumo |
| **Sem Retrieval** | Não há Context Assembly legítimo de descoberta/consumo |
| **Autoridade** | Assembly não redefine Retrieval; Retrieval não organiza o contexto final |
| **Tecnologia** | Mecanismos de organização permanecem em documentos posteriores |

Knowledge Retrieval **seleciona**.  
Knowledge Context Assembly **organiza**.

Fundir seleção e organização de contexto **viola** a separação KL-05.2 / KL-05.3.

---

## 11. Relação com Knowledge Search

```
Knowledge Context Assembly
    ↓
Knowledge Retrieval
    ↓
Knowledge Search  →  localiza conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Search** | Única capability de localização de candidatos |
| **Papel de Assembly** | Organização; nunca localização |
| **Indireção** | Assembly depende de Search **via** Retrieval |
| **Sem Search** | Não há candidatura legítima a organizar |
| **Autoridade** | Assembly não redefine Search |

Knowledge Search **localiza**.  
Knowledge Retrieval **seleciona**.  
Knowledge Context Assembly **organiza**.

---

## 12. Relação com Publication

```
Publication
    ↓
Knowledge Search
    ↓
Knowledge Retrieval
    ↓
Knowledge Context Assembly  →  organiza apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Pré-condição** | Publication autorizou disponibilidade no Scope |
| **Entrada elegível** | Apenas itens cuja Version/Document estejam publicados `ready` |
| **Não publicado** | Fora de Assembly — sem exceção por consumidor |
| **Retirada** | Item removido da superfície deixa de integrar contexto ativo |
| **Falha de publicação** | Assembly não inventa nem antecipa consumo |
| **Autoridade** | Assembly não publica e não republica |

Publication decide **se** o conhecimento pode ser consumido.  
Search decide **quais candidatos** existem na superfície.  
Retrieval decide **qual subconjunto** segue.  
Context Assembly decide **como organizar** esse subconjunto para o consumidor — sem alterar a autorização.

Herdado de KL-04.4, KL-05.1 e KL-05.2: **só o publicado entra em contexto.**

---

## 13. Relação com Chunk

```
Knowledge Context Assembly
    ↓
Chunk   ← unidade canônica referenciada e citável no contexto
```

| Regra | Contrato |
|-------|----------|
| **Unidade** | Chunk é a âncora típica das referências do Assembled Context |
| **Validade** | Todo Chunk no contexto existe e pertence a Version publicada |
| **Imutabilidade** | Context Assembly **nunca** altera Chunk |
| **Sem Asset** | Chunk já isola o consumidor do material bruto |
| **Citação** | Consumption / Citations citam a partir do Chunk referenciado no contexto |

Chunk **não** é política de organização.  
Context Assembly **não** redefine Chunk.  
Context Assembly **organiza** referências a Chunks publicados provenientes do Retrieval Set.

---

## 14. Relação com Version

```
Knowledge Context Assembly
    ↓
Chunk → Version publicada (ready / Freeze)
```

| Regra | Contrato |
|-------|----------|
| **Instantâneo** | Toda referência no contexto aponta a Version concreta |
| **Estado** | Apenas Version publicada e congelada |
| **Current** | Superfície ativa tipicamente alinha-se ao papel `current` conforme Publication/cutover |
| **Histórico** | Versions superseded podem permanecer citáveis; não reentram como superfície ativa sem Publication |
| **Mutação** | Context Assembly **nunca** altera Versions; nunca versiona e nunca descongela |

Context Assembly organiza **sobre** Versions publicadas.  
Context Assembly **não** cria Versions.  
Context Assembly **não** altera Versions.

---

## 15. Relação com Derived Artifacts

```
Knowledge Search
    ↓ (pode utilizar)
Derived Artifacts  →  projetam o canônico publicado
    ↓
Chunk / Version
    ↑
Knowledge Context Assembly  →  organiza referências canônicas, não derivados como verdade
```

| Regra | Contrato |
|-------|----------|
| **Papel dos derivados** | Aceleram localização em Search |
| **Papel em Assembly** | Nenhum como verdade; contexto ancora em Chunk/Version |
| **Autoridade** | Derivado nunca vence o canônico |
| **Mutação** | Assembly não cria, não edita e não invalida derivados |
| **Falha** | Derivado falho pode degradar candidatura via Search; **nunca** corrompe contexto canônico já válido |

Context Assembly **não** indexa.  
Context Assembly **não** gera embeddings.  
Context Assembly **organiza** sobre o canônico publicado recuperado.

---

## 16. Relação com Document e Source

A cadeia de organização **fecha** como em Search e Retrieval:

```
… → Chunk → Version → Document → Source
```

| Regra | Contrato |
|-------|----------|
| **Document** | Identidade de negócio contextualiza o conhecimento organizado |
| **Source** | Todo item deve permitir identificar a origem |
| **Confiança / política** | Source carrega restrições que Assembly não contorna |
| **Sem Source** | Item irrecuperável até Source é inválido |
| **Ownership** | Assembly não altera ownership nem Aggregate Document |
| **Origem** | Organização nunca modifica a procedência |

Context Assembly não gerencia Documents nem Sources.  
Context Assembly **preserva** a trilha até eles.

---

## 17. Rastreabilidade

Todo item de Knowledge Context Assembly deve permitir reconstruir:

```
Assembled Context (referência)
  → (item originário em) Retrieval Set
    → (candidato originário em) Search Result
      → Chunk
        → Version (publicada, congelada)
          → Document
            → Source(s)
            → Workspace / Scope
      → (eventual) Derived Artifact usado apenas como meio em Search
      → Publication (elegibilidade vigente no momento da organização)
```

### Garantias

1. **Procedência** — de onde veio o conhecimento organizado.
2. **Seleção** — que o item passou por Retrieval como item selecionado.
3. **Candidatura** — que o item passou por Search como candidato elegível.
4. **Instantâneo** — qual Version foi referenciada.
5. **Unidade** — qual Chunk ancora a referência.
6. **Scope** — sob qual visibilidade foi autorizado.
7. **Independência do mecanismo** — a rastreabilidade canônica **não** depende de algoritmo de organização.
8. **Independência do derivado** — a trilha permanece válida se o derivado for descartado.
9. **Pós-consumo** — Citations futuras ligam ao uso sobre a Version/Chunk referenciados.
10. **Origem intacta** — a organização não altera nem oculta a cadeia até Source.

Sem rastreabilidade até Source via a cadeia canônica, a organização viola o contrato da Knowledge Layer.

---

## 18. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Execução de Context Assembly (quando trilha for adotada) | Necessidade de consumo no Scope; não o algoritmo |
| Retrieval Set de entrada | Referências canônicas provenientes de Retrieval |
| Referências incluídas no Assembled Context | Chunk/Version/Document organizados |
| Estruturação aplicada | Organização para o consumidor — não mutação de verdade |
| Itens excluídos por Scope/Publication | Negação de superfície — não erro de verdade |
| Tentativa de organizar não publicado | Não retorna; trilha de negação se houver |

### Regras de auditoria

1. Auditoria de Context Assembly **não** altera canônico nem derivados.
2. Assembled Context é **efêmero**; trilha de auditoria, quando existir, é append-only e separada da verdade.
3. Auditoria **não** autoriza consumo de não publicado.
4. Auditoria **não** autoriza organização sem Retrieval Set.
5. Detalhe operacional de logs/métricas fica para documentos posteriores — o contrato exige apenas que a organização seja auditável em termos de Scope, Publication, Retrieval, Search e referências canônicas.

---

## 19. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; Chunks imutáveis) — Assembly não a enfraquece |
| **Publication** | Apenas superfície publicada é organizável |
| **Retrieval** | Apenas itens selecionados por Retrieval entram no contexto de descoberta/consumo |
| **Search** | Apenas candidatos localizados por Search alimentam Retrieval e, indiretamente, Assembly |
| **Derivados** | Consistência eventual — projeções desalinhadas cedem ao canônico |
| **Entre consumidores** | Mesma elegibilidade canônica; organização adapta estrutura, não a verdade |
| **Assembled Context** | Snapshot efêmero; não compete com Version |
| **Scope** | Isolamento obrigatório |
| **Nothing is Duplicated** | Assembly não cria segundo Document/Version/Chunk |

Consistência de Context Assembly **não autoriza**:

- organizar draft/processing “só para um consumidor”;
- tratar Index/Embedding como Document;
- omitir Version/Chunk do contexto;
- selecionar ou localizar dentro de Assembly;
- alterar Chunks ou Versions;
- executar IA dentro de Assembly;
- divergir regras de elegibilidade entre Learning Engine e produto;
- cachear autoridade além da superfície publicada vigente;
- modificar a origem do conhecimento.

---

## 20. Extensibilidade

Knowledge Context Assembly deve permanecer extensível **sem** alterar este contrato nem a fundação congelada (incluindo KL-05.1 e KL-05.2).

### Extensões permitidas (documentos posteriores)

- Novas formas de estruturação de contexto sob o mesmo contrato.
- Metadados de organização **sem** mudar o destino canônico das referências.
- Novos consumidores da plataforma via Knowledge Services.
- Refinamento de Assembled Context (estrutura, agrupamentos conceituais) sem promover o pacote a entidade canônica.
- Capacidades de IA que **consomem** Assembled Context.

### Extensões proibidas

- Criar entidade canônica “Context Document” ou equivalente.
- Fazer derivado ser destino final do contexto.
- Expor Asset ou storage físico.
- Fundir Assembly com Search (localização).
- Fundir Assembly com Retrieval (seleção).
- Fundir Assembly com IA (execução de LLM/RAG neste contrato).
- Invertir dependências (Assembly → Publication como autoridade; Assembly → Pipeline).
- Especializar o contrato por consumidor (“Assembly do Coach” ≠ “Assembly do LE”) como capabilities distintas.
- Acoplar o contrato a tecnologia específica (prompts, tokens, LLM, RAG, serialização).
- Permitir que Assembly crie ou modifique conhecimento.

Novas formas de organização **implementam** Knowledge Context Assembly.  
Não o **substituem**.

---

## 21. Invariantes

| # | Invariante |
|---|------------|
| I1 | Todo contexto referencia apenas conhecimento **publicado**. |
| I2 | Todo contexto preserva referências aos **Chunks**. |
| I3 | Toda informação do contexto permanece rastreável até a **Source**. |
| I4 | Consumidores **nunca** acessam diretamente estruturas internas. |
| I5 | Context Assembly **nunca** modifica conhecimento. |
| I6 | Context Assembly nunca cria conhecimento canônico. |
| I7 | Context Assembly nunca altera Chunks. |
| I8 | Context Assembly nunca altera Versions. |
| I9 | Context Assembly nunca realiza busca; candidatos vêm de Knowledge Search. |
| I10 | Context Assembly nunca realiza seleção; o conjunto vem de Knowledge Retrieval. |
| I11 | Context Assembly nunca executa IA. |
| I12 | Assembled Context nunca contém Asset. |
| I13 | Assembled Context nunca é verdade canônica. |
| I14 | Scope é obrigatório em toda organização. |
| I15 | Em conflito, canônico publicado vence qualquer projeção. |
| I16 | Context Assembly não publica, não versiona e não faz cutover. |
| I17 | Toda referência no contexto aponta a Version publicada e Document válido. |
| I18 | A cadeia Consumidor → Context Assembly → Retrieval → Search → Publication → … → Source nunca é invertida. |
| I19 | Context Assembly nunca modifica a origem do conhecimento. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 22. Dependências

Dependência explícita e unidirecional:

```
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
| Assembly → Retrieval | Sem conjunto selecionado, não há organização legítima de consumo |
| Retrieval → Search | Sem candidatos localizados, não há seleção de descoberta |
| Search → Publication | Sem disponibilidade autorizada, não há candidatura |
| Publication → Derived Artifacts | Superfície pode expor projeções alinhadas ao publicado |
| Derived Artifacts → Chunk | Projeção resolve para unidade canônica |
| Chunk → Version | Unidade pertence ao instantâneo |
| Version → Document | Instantâneo pertence à identidade |
| Document → Source | Identidade tem procedência |

### O sentido dessa dependência nunca poderá ser invertido

Proibições absolutas:

- Retrieval **não** depende de Context Assembly para selecionar.
- Search **não** depende de Context Assembly para localizar.
- Publication **não** depende de Context Assembly para existir.
- Chunk / Version / Document / Source **não** dependem de Assembled Context para serem verdade.
- Derived Artifacts **não** dependem de Assembled Context para serem válidos como projeção regenerável.
- Consumidores **não** invertem o fluxo acessando Chunk/Index diretamente.
- Context Assembly **não** alimenta Pipeline nem redefine Freeze.
- Context Assembly **depende** de Retrieval; Retrieval **não** depende de Context Assembly.

Context Assembly é **dependente**.  
A cadeia canônica, Search e Retrieval são **independentes** de Context Assembly.

---

## 23. Mapa de Ownership

Alinhado a KL-02A / KL-04.x / KL-05.1 / KL-05.2 (sem alteração de ownership canônico):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Organização de contexto (capability) | Context Assembly | LE; Mentor IA; Coach; produto como implementador |
| Assembled Context (efêmero) | Context Assembly via Knowledge Services | Storage como verdade; LE |
| Seleção / Retrieval Set | Retrieval (KL-05.2) | Assembly como seletor |
| Localização / candidatos | Search (KL-05.1) | Assembly como buscador |
| Publication / superfície | Storage / Administration (Publication) | Assembly como autorizador |
| Chunk / Version / Document / Source | Storage (canônico) | Assembly |
| Artefatos Derivados (projeção) | Conforme KL-04.3 — **produção** fora deste contrato | Assembled Context como dono do derivado |
| Consumo | Consumption via Knowledge Services | Contorno físico; Index bruto |
| IA / síntese | Intelligence / produto | Context Assembly |

Este documento **não** reatribui produção de Index/Embedding, localização ou seleção a Knowledge Context Assembly.

---

## 24. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Knowledge Context Assembly como capability arquitetural de **organização**.
- Separação Search (localizar) × Retrieval (selecionar) × Context Assembly (organizar).
- Princípios A1–A15.
- Responsabilidades e limites (incluindo o que Assembly **não** faz).
- Fluxo Consumidor → Context Assembly → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Relação com Retrieval, Search, Publication, Chunk, Version, Derived Artifacts, Document e Source.
- Invariantes I1–I19.
- Dependência unidirecional (nunca invertível).
- Desacoplamento dos consumidores da estrutura interna da Knowledge Layer.
- Preservação integral da rastreabilidade e da origem.
- Independência tecnológica do contrato.

### Explicitamente aberto (documentos posteriores)

- Algoritmos e políticas finas de organização de contexto.
- Prompts, LLMs, RAG e grounding operacional.
- Limites de tokens e janelas de contexto.
- APIs, endpoints, schemas de serviço.
- Formatos de serialização.
- Personalização e recomendação.
- Implementação e tecnologia.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership, versionamento ou persistência;
- alterar Pipeline, Chunk, Derived Artifacts, Publication, Search ou Retrieval;
- fazer Context Assembly produzir ou modificar conhecimento;
- fazer Context Assembly alterar Chunks ou Versions;
- fazer Context Assembly realizar busca;
- fazer Context Assembly realizar seleção;
- fazer Context Assembly executar IA;
- organizar conhecimento não publicado;
- terminar organização em derivado, Asset ou estrutura física;
- acoplar o contrato a tecnologia específica;
- criar superfície divergente por consumidor como capabilities distintas;
- inverter Assembly ← Retrieval, Assembly ← Search, Assembly ← Publication ou Assembly ← cadeia canônica;
- modificar a origem do conhecimento sob o pretexto de organização.

---

## 25. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-05.3 |
|------------------|------------------------|
| Políticas / mecanismos de organização | Implementam este contrato; não o substituem |
| Intelligence / RAG / LLM | Consomem Assembled Context; não redefinem Assembly |
| Services (KL-07) | Expõem Context Assembly; nunca retornam Asset/Index bruto |
| Learning Integration (KL-08) | LE só via Services sobre Assembly/Retrieval/Search/Publication |
| Recommendation / personalização | Consomem Assembled Context / Retrieval Set; não redefinem Assembly |
| Architecture Gate (KL-10) | Verifica A1–A15, I1–I19 e a cadeia de dependências |

---

## 26. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Prompts
- LLMs
- RAG
- Algoritmos de contexto
- Limites de tokens
- Janelas de contexto operacionais
- APIs / endpoints
- Formatos de serialização
- Implementação
- Tecnologias / fornecedores
- Personalização
- Ranking algorítmico

### O que documentos posteriores devem fazer

Subordinar toda política de organização de contexto e todo consumidor a este contrato — **sem** reabrir Retrieval, Search, Publication, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 27. Síntese Canônica

Knowledge Context Assembly é a **capability de organização** da Knowledge Layer:

- sucede Knowledge Retrieval (KL-05.2) e Knowledge Search (KL-05.1);
- **organiza** conhecimento recuperado em contexto estruturado para consumo;
- **nunca** cria conhecimento;
- **nunca** modifica conhecimento;
- **nunca** altera Chunks;
- **nunca** altera Versions;
- **nunca** realiza busca;
- **nunca** realiza seleção;
- **nunca** executa IA;
- trabalha exclusivamente sobre conhecimento **publicado**;
- ancora todo contexto em **Chunk → Version → Document → Source**;
- preserva rastreabilidade completa e a origem do conhecimento;
- desacopla consumidores da estrutura interna da Knowledge Layer;
- oferece **um** contrato reutilizável a Learning Engine, Mentor IA, Recommendation Engine, Dashboard, Coach, Missões, Flashcards, Questões, Revisões, Mapas Mentais e futuras capacidades.

```
Consumidor
    ↓
Knowledge Context Assembly  ← organiza (não busca; não seleciona; não altera)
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
     cadeia canônica (destino obrigatório de toda organização)
```

Separação congelada:

| Capability | Responsabilidade |
|------------|------------------|
| **Search** | Localizar conhecimento |
| **Retrieval** | Selecionar conhecimento |
| **Context Assembly** | Organizar conhecimento para consumo |

Este documento estabelece o **contrato arquitetural oficial da Capability Knowledge Context Assembly** e é base obrigatória para toda organização de conhecimento recuperado na plataforma — preservando integralmente a separação entre recuperação, organização e utilização do conhecimento, e os contratos definidos entre KL-01 e KL-05.2.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-05.3 — Knowledge Context Assembly Capability*
