# KL-05.2 — Knowledge Retrieval Capability

Documento canônico da **arquitetura da Capability Knowledge Retrieval** da Knowledge Layer do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication nem a Capability Knowledge Search.  
**Não descreve** algoritmos de ranking, BM25, busca vetorial, hybrid search, RAG, LLMs, APIs, endpoints, implementação, tecnologias nem fornecedores.

A fundação da Knowledge Layer (**KL-01 até KL-05.1**) encontra-se **congelada** e foi aprovada pelo Architecture Review Board.

Knowledge Search (KL-05.1) já foi definido como a capability responsável por **localizar** conhecimento publicado.

Este documento define a capability responsável por **selecionar** o conjunto de conhecimento que será entregue aos consumidores.

Este documento é o **contrato arquitetural** que estabelece a separação clara entre:

1. **localizar** conhecimento (Knowledge Search);
2. **selecionar** conhecimento (Knowledge Retrieval);
3. **preparar** conhecimento para consumo (Context Assembly — capability posterior).

---

## 1. Objetivo

### Missão

Estabelecer Knowledge Retrieval como a **capability de seleção** da Knowledge Layer: o ponto em que, a partir de candidatos fornecidos por Knowledge Search, a plataforma escolhe o subconjunto de conhecimento adequado ao consumo — sem buscar, sem produzir verdade, sem montar contexto e sem executar IA.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma única capability conceitual de **seleção** para toda a plataforma.
2. Separação integral entre **localizar** (Search), **selecionar** (Retrieval) e **preparar para consumo** (Context Assembly).
3. Consumo exclusivo de conhecimento **publicado** (KL-04.4), localizado via Search (KL-05.1).
4. Resultados selecionados que sempre terminam na **cadeia canônica** Chunk → Version → Document → Source.
5. Desacoplamento dos consumidores em relação às políticas de seleção e à estrutura física.
6. Base obrigatória e uniforme para Context Assembly, Intelligence, Learning Engine e futuras capacidades — sem reabrir a fundação congelada.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de busca | Localização permanece em Knowledge Search (KL-05.1) |
| Contrato de ranking algorítmico | Ordenação fina e mecanismos ficam para documentos posteriores |
| Contrato de montagem de contexto | Context Assembly é capability posterior |
| Contrato de RAG / LLM | Inteligência e síntese não são Retrieval |
| Redefinição de Publication | Disponibilidade já fechada em KL-04.4 |
| Redefinição de Search | Localização já fechada em KL-05.1 |
| Redefinição de Chunk / derivados | Já fechados em KL-04.2 / KL-04.3 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Porta de integração | Knowledge Services (KL-07) expõem; Retrieval seleciona |

### Relação com a Knowledge Layer

```
Pipeline (preparação canônica + derivados)
        ↓
   Publication          (disponibilidade — KL-04.4)
        ↓
 Knowledge Search       (localização — KL-05.1)
        ↓
 Knowledge Retrieval    ← este documento (seleção)
        ↓
 Context Assembly       (preparação para consumo — posterior)
        ↓
  Intelligence / consumidores via Knowledge Services
```

Vista de chamada (consumo):

```
Consumidor
        ↓
 Knowledge Retrieval
        ↓
 Knowledge Search
        ↓
   Publication → … → Source
```

Knowledge Retrieval é **capability de seleção**.  
Não pertence ao domínio canônico como entidade de verdade.  
Representa um **contrato arquitetural de seleção** sobre candidatos já localizados e publicados.

---

## 2. Conceito Arquitetural de Knowledge Retrieval

### Definição

**Knowledge Retrieval** é a capability que **seleciona** o conjunto de conhecimento relevante dentre os candidatos fornecidos por Knowledge Search — aplicando políticas arquiteturais de seleção, preservando rastreabilidade até a cadeia canônica e entregando um subconjunto consistente para consumo — sem criar, mutar, buscar, montar contexto ou executar IA.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Seleção de conhecimento publicado dentre candidatos |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma |
| **Autoridade sobre identidade** | Nenhuma |
| **Autoridade sobre localização** | Nenhuma — Search localiza |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Pré-condição de candidatos** | Knowledge Search (KL-05.1) |
| **Unidade selecionável canônica** | Chunk (KL-04.2) |
| **Superfície** | Knowledge Services apenas |
| **Produto conceitual** | Retrieval Set (pacote efêmero de seleção) |

### O que Knowledge Retrieval é

- Contrato arquitetural único de **seleção de conhecimento**.
- Capability **reutilizável** por qualquer consumidor da plataforma.
- Ponte entre **candidatos localizados** e **conjunto adequado ao consumo**.
- Garantia de que o selecionado permanece **rastreável** até a cadeia canônica.
- Camada que **desacopla** consumidores das políticas de seleção.
- Separação explícita entre localizar, selecionar e preparar contexto.

### O que Knowledge Retrieval não é

| Conceito | Por quê |
|----------|---------|
| **Knowledge Search** | Search localiza candidatos; Retrieval seleciona dentre eles |
| **Context Assembly** | Monta/prepara contexto para consumo; sucede Retrieval |
| **RAG** | Padrão de consumo/IA; não a capability de seleção |
| **Ranking algorítmico** | Mecanismo; não o contrato arquitetural |
| **BM25 / busca vetorial / hybrid** | Mecanismos de localização; pertencem a Search / documentos posteriores |
| **LLM / IA** | Geração e síntese não são seleção |
| **Personalização** | Estado do aluno e preferências não são Retrieval |
| **Publication** | Controla disponibilidade; Retrieval consome o publicado |
| **Pipeline / Chunk / Version** | Preparação e verdade canônica; Retrieval referencia |
| **Index / Embedding** | Derivados; aceleram Search, não constituem seleção |
| **Recommendation** | Recommendation Engine consome candidatos; não redefine Retrieval |
| **Knowledge Services** | Porta de integração; expõem Retrieval, não a substituem |

Knowledge Retrieval **não é um algoritmo**.  
É o **contrato** sob o qual qualquer política futura de seleção opera.

### Separação normativa Search × Retrieval × Context Assembly

| Capability | Verbo canônico | Entrada conceitual | Saída conceitual |
|------------|----------------|--------------------|------------------|
| **Knowledge Search** | Localizar | Necessidade de descoberta | Candidatos (Search Result) |
| **Knowledge Retrieval** | Selecionar | Candidatos + intenção de consumo | Conjunto selecionado (Retrieval Set) |
| **Context Assembly** | Preparar | Conjunto selecionado | Contexto de consumo (posterior) |

Retrieval **recebe** candidatos da Search e **seleciona** o subconjunto adequado para consumo.  
Retrieval **não** localiza.  
Retrieval **não** monta contexto.

---

## 3. Consumidores

Knowledge Retrieval é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor.

### Consumidores explícitos

| Consumidor | Uso arquitetural de Retrieval |
|------------|-------------------------------|
| **Mentor IA** | Selecionar conhecimento publicado adequado ao grounding da interação |
| **Learning Engine** | Selecionar material pertinente ao plano, missão e ciclo de estudo |
| **Recommendation Engine** | Obter conjunto selecionado de conhecimento; a recomendação em si não é Retrieval |
| **Dashboard** | Expor cobertura e seleção consistente no Scope |
| **Coach** | Selecionar trechos e referências para orientação |
| **Flashcards** | Selecionar Chunks-fonte adequados à geração e revisão |
| **Questões** | Selecionar base canônica para enunciados e gabaritos grounded |
| **Revisões** | Selecionar conhecimento a reforçar no ciclo de estudo |
| **Futuras capacidades** | Qualquer nova capacidade que precise de um conjunto selecionado de conhecimento publicado |

### Regras de consumo

1. Todo consumidor acessa Retrieval **apenas** via Knowledge Services.
2. Nenhum consumidor acessa Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe seleção fora do **Scope** autorizado.
4. Nenhum consumidor consome conhecimento **não publicado**.
5. Nenhum consumidor contorna Search para obter candidatos “por fora” da cadeia.
6. A mesma elegibilidade e a mesma cadeia de rastreabilidade valem para todos.

Learning Engine, Mentor IA e produto são **consumidores**.  
Knowledge Retrieval é **capability da Knowledge Layer**, não deles.

---

## 4. Propósito da Capability

Knowledge Retrieval existe para:

1. **Selecionar** conhecimento relevante dentre candidatos fornecidos por Search.
2. **Aplicar** políticas arquiteturais de seleção de forma uniforme.
3. **Preservar** rastreabilidade completa até Source.
4. **Entregar** um conjunto consistente e utilizável pelos consumidores / Context Assembly.
5. **Desacoplar** consumidores das regras e políticas de seleção.
6. **Respeitar** Publication como pré-condição absoluta de disponibilidade.
7. **Respeitar** Search como única capability de localização de candidatos.

Knowledge Retrieval **não** existe para:

- realizar busca;
- produzir conhecimento;
- modificar conhecimento;
- modificar derivados;
- montar contexto;
- executar IA;
- personalizar experiência do aluno;
- ranquear pedagogicamente como produto;
- publicar Versions;
- versionar Documents.

---

## 5. Responsabilidades

### Responsabilidades (obrigatórias)

1. **Selecionar conhecimento** — escolher o subconjunto adequado dentre candidatos localizados.
2. **Aplicar políticas arquiteturais de seleção** — critérios de adequação ao consumo, sem reabrir localização.
3. **Preservar rastreabilidade** — todo item selecionado deve permitir reconstruir a cadeia até Source.
4. **Entregar conhecimento consistente** — apenas referências canônicas publicadas e válidas.
5. **Desacoplar consumidores das regras de seleção** — ocultar políticas, mecanismos e estrutura física.
6. **Respeitar Publication** — operar exclusivamente sobre conhecimento publicado.
7. **Respeitar Search** — obter candidatos apenas via Knowledge Search.
8. **Respeitar Scope** — nunca vazar conhecimento entre Workspaces/Scopes não autorizados.
9. **Materializar Retrieval Set** — pacote efêmero de seleção; não entidade canônica.

### Fora de responsabilidade (proibido atribuir a Retrieval)

| Knowledge Retrieval não é responsável por | Motivo |
|-------------------------------------------|--------|
| **Busca / localização** | Knowledge Search (KL-05.1) |
| **Ranking algorítmico** | Mecanismo; documentos posteriores |
| **IA** | Geração, síntese e grounding completo pertencem a Intelligence / produto |
| **Personalização** | Estado do aluno e preferências não são Retrieval |
| **Montagem de contexto** | Context Assembly (capability posterior) |
| **Geração de embeddings** | Produção de Embedding é projeção derivada (KL-04.3) |
| **Indexação** | Produção de Index é projeção derivada (KL-04.3) |
| **Publicação** | Publication (KL-04.4) |
| **Versionamento** | Storage / Aggregate Document–Version |
| **Chunking** | Pipeline / contrato Chunk (KL-04.1 / KL-04.2) |
| **Mutação canônica** | Nada em Retrieval altera verdade |
| **Exposição de Asset** | Asset nunca é superfície |
| **Consulta por id** | Get/resolve ≠ Retrieval |

Retrieval **seleciona**.  
Tudo o mais permanece fora deste contrato.

---

## 6. Limites

### Limites superiores (o que Retrieval não ultrapassa)

- Não reabre domínio, Aggregates, ownership ou versionamento.
- Não altera persistência lógica ou física.
- Não redefine Pipeline, Chunk, Derived Artifacts, Publication ou Search.
- Não inventa segunda verdade via Retrieval Set.
- Não realiza localização (não substitui Search).
- Não monta contexto (não substitui Context Assembly).
- Não antecipa disponibilidade (não seleciona o não publicado).

### Limites inferiores (o que Retrieval exige)

- Publication autorizou a superfície.
- Search forneceu candidatos elegíveis (Search Result).
- Version referenciada está `ready` (Freeze) e publicada.
- Chunk referenciado pertence à Version publicada.
- Scope do consumidor autoriza o item.
- Cadeia canônica até Source é reconstruível.

### Fronteiras com capacidades vizinhas

| Vizinho | Fronteira |
|---------|-----------|
| **Knowledge Search** | Localiza candidatos; Retrieval seleciona dentre eles |
| **Publication** | Autoriza *se* pode ser consumido; Retrieval não autoriza |
| **Derived Artifacts** | Aceleram localização em Search; Retrieval não os promove a verdade |
| **Chunk** | Unidade selecionável; Retrieval não a redefine |
| **Context Assembly** | Consome o Retrieval Set para preparar contexto |
| **Intelligence** | Pode usar Retrieval; não substitui Retrieval |
| **Knowledge Services** | Expõem Retrieval; não são o contrato de seleção |
| **Learning Engine / produto** | Consomem; nunca implementam Retrieval |

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-05.1 (em especial a separação canônico × derivado, Publication como pré-condição e Search como localização).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| R1 | **Retrieval nunca produz conhecimento** | Retrieval Set não cria Document, Version, Chunk nem Source. |
| R2 | **Retrieval nunca altera conhecimento** | Nenhum item selecionado muta o canônico. |
| R3 | **Retrieval nunca altera derivados** | Seleção não muta Index, Embedding nem outras projeções. |
| R4 | **Retrieval trabalha exclusivamente sobre conhecimento publicado** | Pré-condição absoluta: Publication (KL-04.4). |
| R5 | **Retrieval preserva rastreabilidade** | Todo item aponta à cadeia canônica até Source. |
| R6 | **Retrieval permanece independente da tecnologia** | O contrato não depende de motor, algoritmo ou fornecedor. |
| R7 | **Retrieval desacopla consumidores das políticas de seleção** | Consumidores não embutem regras de seleção nem veem estrutura física. |
| R8 | **Retrieval não realiza busca** | Candidatos vêm de Knowledge Search. |
| R9 | **Retrieval não monta contexto** | Context Assembly sucede Retrieval. |
| R10 | **Retrieval não executa IA** | Seleção ≠ geração, síntese ou LLM. |
| R11 | **Uma capability; muitos consumidores** | Sem superfície divergente por Mentor IA, LE, Coach etc. |
| R12 | **Scope é obrigatório** | Toda seleção ocorre sob Workspace/Scope autorizado. |
| R13 | **Retrieval Set não é verdade** | Pacote efêmero; em conflito, o canônico publicado vence. |
| R14 | **Chunk ancora a seleção** | A referência canônica selecionada é o Chunk (via Version publicada). |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Contratos Arquiteturais

### 8.1 Contrato de entrada (conceitual)

Knowledge Retrieval recebe:

- uma **intenção de consumo** no Scope autorizado;
- **candidatos** provenientes de Knowledge Search (Search Result).

Não recebe — e não interpreta como autoridade — Asset, path de arquivo, Index/Embedding brutos, Version não publicada ou estado do aluno como substituto de candidatura canônica.

Retrieval **não** formula a necessidade de descoberta no lugar de Search.  
Quando o fluxo de chamada parte do consumidor em Retrieval, a localização de candidatos ocorre **via** Knowledge Search, nunca por contorno.

### 8.2 Contrato de saída (conceitual)

Knowledge Retrieval produz **Retrieval Set**: conjunto efêmero de itens selecionados, cada um referenciando conhecimento canônico publicado.

Cada item selecionado **deve** carregar, direta ou indiretamente:

- referência a **Chunk** válido;
- referência a **Version** publicada;
- referência a **Document** válido;
- rastreabilidade até **Source**;
- **Scope** sob o qual foi autorizado;
- procedência de que o item veio de **candidato de Search** elegível.

Retrieval Set **nunca** contém:

- Asset;
- Version `draft` / `processing`;
- conhecimento não publicado;
- Index ou Embedding como “documento”;
- segunda verdade concorrente ao canônico;
- contexto montado para IA (isso é Context Assembly).

### 8.3 Contrato de autoridade

```
Em conflito:
  Canônico publicado (Chunk / Version / Document)
       vence
  qualquer projeção (Index / Embedding / outro derivado)
       vence
  qualquer Search Result / Retrieval Set prévio
```

Retrieval **não** promove candidato a verdade.  
Retrieval **não** autoriza consumo além da superfície publicada.

### 8.4 Contrato de superfície

- Consumidores externos **só** via Knowledge Services.
- Retrieval interno **não** autoriza contorno de Publication nem de Search.
- Auditoria administrativa pode inspecionar trilha **sem** transformar auditoria em superfície de produto/IA.

### 8.5 Contrato de separação com Search

| Quem | Faz | Não faz |
|------|-----|---------|
| **Search** | Localiza candidatos publicados | Seleciona o subconjunto final de consumo |
| **Retrieval** | Seleciona dentre candidatos | Localiza, indexa ou busca |

Search Result é **entrada** (candidatos).  
Retrieval Set é **saída** (selecionados).

### 8.6 Contrato de separação com Context Assembly

| Quem | Faz | Não faz |
|------|-----|---------|
| **Retrieval** | Entrega o conjunto selecionado | Monta prompt, janela de contexto ou pacote de grounding |
| **Context Assembly** | Prepara o selecionado para consumo | Redefine seleção canônica ou publica conhecimento |

---

## 9. Fluxo Arquitetural

### Cadeia normativa de seleção / consumo

```
Consumidor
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
| Consumidor → Knowledge Retrieval | Intenção de consumo entra pela capability de seleção (via Services) |
| Knowledge Retrieval → Knowledge Search | Candidatos são localizados; Retrieval não busca |
| Knowledge Search → Publication | Só o publicado é elegível à candidatura |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Chunk pertence a um instantâneo congelado |
| Version → Document | Instantâneo pertence à identidade de negócio |
| Document → Source | Identidade tem procedência rastreável |

### O papel de Retrieval no fluxo

1. O consumidor solicita conhecimento para consumo.
2. Retrieval obtém **candidatos** via Knowledge Search.
3. Retrieval **seleciona** o subconjunto adequado segundo políticas arquiteturais.
4. O Retrieval Set segue para Context Assembly / consumidores.
5. Em nenhum ponto Retrieval cria, altera ou despublica conhecimento.

### Por que a seleção sempre termina na cadeia canônica

1. **Verdade** — apenas Source → Document → Version → Chunk constitui conhecimento canônico.
2. **Citabilidade** — consumidores e Citations ancoram em Chunk/Version, não em derivado nem em Retrieval Set.
3. **Imutabilidade** — Version `ready` e seus Chunks não mudam; seleções permanecem interpretáveis.
4. **Procedência** — Source fecha a trilha de confiança e política de uso.
5. **Descartabilidade dos derivados** — projeções podem ser reconstruídas; a seleção não pode depender delas como destino final.
6. **Consistência entre consumidores** — todos recebem a mesma classe de referência canônica.
7. **Prepared before consumed** — o selecionado já passou por Pipeline + Freeze + Publication + Search.

Retrieval que termina em derivado, Asset ou estrutura física **viola** o contrato.

Retrieval que seleciona sem candidatura via Search **viola** o contrato.

Retrieval que não consegue reconstruir até Source **viola** o contrato.

---

## 10. Relação com Knowledge Search

```
Knowledge Retrieval
    ↓ (obtém candidatos)
Knowledge Search  →  localiza conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Search** | Única capability de localização de candidatos |
| **Papel de Retrieval** | Seleção dentre candidatos; nunca localização |
| **Entrada** | Search Result (efêmero) |
| **Saída** | Retrieval Set (efêmero) — subconjunto ou conjunto filtrado/adequado |
| **Sem Search** | Não há Retrieval legítimo de descoberta |
| **Autoridade** | Retrieval não redefine Search; Search não seleciona o conjunto final de consumo |
| **Tecnologia** | Mecanismos de busca permanecem sob Search / documentos posteriores |

Knowledge Search **localiza**.  
Knowledge Retrieval **seleciona**.

A linguagem de “recuperação” na plataforma, quando usada de forma ampla, **não** autoriza fundir as duas capabilities: localizar e selecionar permanecem contratos distintos (KL-05.1 e KL-05.2).

---

## 11. Relação com Publication

```
Publication
    ↓
Knowledge Search
    ↓
Knowledge Retrieval  →  seleciona apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Pré-condição** | Publication autorizou disponibilidade no Scope |
| **Entrada elegível** | Apenas candidatos cuja Version/Document estejam publicados `ready` |
| **Não publicado** | Fora de Retrieval — sem exceção por consumidor |
| **Retirada** | Item removido da superfície deixa de ser selecionável como ativo |
| **Falha de publicação** | Retrieval não inventa nem antecipa consumo |
| **Autoridade** | Retrieval não publica e não republica |

Publication decide **se** o conhecimento pode ser consumido.  
Search decide **quais candidatos** existem na superfície.  
Retrieval decide **qual subconjunto** segue para consumo — sem alterar a autorização.

Herdado de KL-04.4 e KL-05.1: **só o publicado entra em seleção.**

---

## 12. Relação com Chunk

```
Knowledge Retrieval
    ↓
Chunk   ← unidade canônica selecionável e citável
```

| Regra | Contrato |
|-------|----------|
| **Unidade** | Chunk é a âncora típica do item do Retrieval Set |
| **Validade** | Todo Chunk selecionado existe e pertence a Version publicada |
| **Imutabilidade** | Retrieval não altera Chunk |
| **Sem Asset** | Chunk já isola o consumidor do material bruto |
| **Citação futura** | Context Assembly / Consumption citam a partir do Chunk selecionado |

Chunk **não** é política de seleção.  
Retrieval **não** redefine Chunk.  
Retrieval **seleciona** Chunks publicados dentre candidatos de Search.

---

## 13. Relação com Version

```
Knowledge Retrieval
    ↓
Chunk → Version publicada (ready / Freeze)
```

| Regra | Contrato |
|-------|----------|
| **Instantâneo** | Todo item selecionado referencia Version concreta |
| **Estado** | Apenas Version publicada e congelada |
| **Current** | Superfície ativa tipicamente alinha-se ao papel `current` conforme Publication/cutover |
| **Histórico** | Versions superseded podem permanecer citáveis; não reentram como superfície ativa sem Publication |
| **Mutação** | Retrieval nunca versiona e nunca descongela |

Retrieval seleciona **sobre** Versions publicadas.  
Retrieval **não** cria Versions.

---

## 14. Relação com Derived Artifacts

```
Knowledge Search
    ↓ (pode utilizar)
Derived Artifacts  →  projetam o canônico publicado
    ↓
Chunk / Version
    ↑
Knowledge Retrieval  →  seleciona referências canônicas, não derivados como verdade
```

| Regra | Contrato |
|-------|----------|
| **Papel dos derivados** | Aceleram localização em Search |
| **Papel em Retrieval** | Nenhum como verdade; seleção ancora em Chunk/Version |
| **Autoridade** | Derivado nunca vence o canônico |
| **Mutação** | Retrieval não cria, não edita e não invalida derivados |
| **Falha** | Derivado falho pode degradar candidatura via Search; **nunca** corrompe seleção canônica já válida |

Retrieval **não** indexa.  
Retrieval **não** gera embeddings.  
Retrieval **seleciona** sobre o canônico publicado.

---

## 15. Relação com Context Assembly

```
Knowledge Retrieval
    ↓
Context Assembly   ← capability posterior (preparação para consumo)
```

| Regra | Contrato |
|-------|----------|
| **Entrada de Assembly** | Retrieval Set (conjunto selecionado) |
| **Papel de Retrieval** | Selecionar o que pode seguir |
| **Papel de Assembly** | Preparar o selecionado para consumo (contexto) |
| **Proibição** | Retrieval não monta contexto; Assembly não redefine seleção como busca |
| **IA** | Nem Retrieval nem este documento definem LLM/RAG |

Context Assembly **sucede** Retrieval.  
Retrieval **precede** e alimenta Context Assembly.  
Fundir seleção e montagem de contexto **viola** a separação KL-05.2.

---

## 16. Relação com Document e Source

A cadeia de seleção **fecha** como em Search:

```
… → Chunk → Version → Document → Source
```

| Regra | Contrato |
|-------|----------|
| **Document** | Identidade de negócio contextualiza o conhecimento selecionado |
| **Source** | Todo item deve permitir identificar a origem |
| **Confiança / política** | Source carrega restrições que Retrieval não contorna |
| **Sem Source** | Item irrecuperável até Source é inválido |
| **Ownership** | Retrieval não altera ownership nem Aggregate Document |

Retrieval não gerencia Documents nem Sources.  
Retrieval **preserva** a trilha até eles.

---

## 17. Rastreabilidade

Todo item de Knowledge Retrieval deve permitir reconstruir:

```
Retrieval Set (item)
  → (candidato originário em) Search Result
    → Chunk
      → Version (publicada, congelada)
        → Document
          → Source(s)
          → Workspace / Scope
    → (eventual) Derived Artifact usado apenas como meio em Search
    → Publication (elegibilidade vigente no momento da seleção)
```

### Garantias

1. **Procedência** — de onde veio o conhecimento selecionado.
2. **Candidatura** — que o item passou por Search como candidato elegível.
3. **Instantâneo** — qual Version foi selecionada.
4. **Unidade** — qual Chunk ancora o item.
5. **Scope** — sob qual visibilidade foi autorizado.
6. **Independência do mecanismo** — a rastreabilidade canônica **não** depende de algoritmo de seleção.
7. **Independência do derivado** — a trilha permanece válida se o derivado for descartado.
8. **Pós-consumo** — Citations futuras ligam ao uso sobre a Version/Chunk selecionados.

Sem rastreabilidade até Source via a cadeia canônica, a seleção viola o contrato da Knowledge Layer.

---

## 18. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Execução de Retrieval (quando trilha for adotada) | Intenção de consumo no Scope; não o algoritmo |
| Candidatos considerados | Referências canônicas provenientes de Search |
| Itens selecionados | Chunk/Version/Document do Retrieval Set |
| Itens excluídos por política de seleção | Negação de adequação — não erro de verdade |
| Itens excluídos por Publication/Scope | Negação de superfície — não erro de verdade |
| Tentativa de selecionar não publicado | Não retorna; trilha de negação se houver |

### Regras de auditoria

1. Auditoria de Retrieval **não** altera canônico nem derivados.
2. Retrieval Set é **efêmero**; trilha de auditoria, quando existir, é append-only e separada da verdade.
3. Auditoria **não** autoriza consumo de não publicado.
4. Auditoria **não** autoriza seleção sem candidatura via Search.
5. Detalhe operacional de logs/métricas fica para documentos posteriores — o contrato exige apenas que a seleção seja auditável em termos de Scope, Publication, Search e referências canônicas.

---

## 19. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; Chunks imutáveis) — Retrieval não a enfraquece |
| **Publication** | Apenas superfície publicada é selecionável |
| **Search** | Apenas candidatos localizados por Search entram em seleção de descoberta |
| **Derivados** | Consistência eventual — projeções desalinhadas cedem ao canônico |
| **Entre consumidores** | Mesma elegibilidade; sem regras especiais por Mentor IA / LE / Coach |
| **Retrieval Set** | Snapshot efêmero; não compete com Version |
| **Scope** | Isolamento obrigatório |
| **Nothing is Duplicated** | Retrieval não cria segundo Document/Version/Chunk |

Consistência de Retrieval **não autoriza**:

- selecionar draft/processing “só para um consumidor”;
- tratar Index/Embedding como Document;
- omitir Version/Chunk do conjunto selecionado;
- localizar candidatos sem Search;
- montar contexto dentro de Retrieval;
- divergir regras entre Learning Engine e produto;
- cachear autoridade além da superfície publicada vigente.

---

## 20. Extensibilidade

Knowledge Retrieval deve permanecer extensível **sem** alterar este contrato nem a fundação congelada (incluindo KL-05.1).

### Extensões permitidas (documentos posteriores)

- Novas políticas de seleção sob o mesmo contrato.
- Sinais auxiliares de adequação **sem** mudar o destino canônico do item.
- Novos consumidores da plataforma via Knowledge Services.
- Refinamento de Retrieval Set (metadados, limites de cardinalidade) sem promover o set a entidade canônica.
- Context Assembly e capacidades de IA que **consomem** Retrieval Set.

### Extensões proibidas

- Criar entidade canônica “Retrieval Document” ou equivalente.
- Fazer derivado ser destino final da seleção.
- Expor Asset ou storage físico.
- Fundir Retrieval com Search (localização).
- Fundir Retrieval com Context Assembly (montagem de contexto).
- Invertir dependências (Retrieval → Publication como autoridade; Retrieval → Pipeline).
- Especializar o contrato por consumidor (“Retrieval do Coach” ≠ “Retrieval do LE”).
- Acoplar o contrato a tecnologia específica (BM25, vetores, LLM, RAG).

Novas políticas **implementam** Knowledge Retrieval.  
Não o **substituem**.

---

## 21. Invariantes

| # | Invariante |
|---|------------|
| I1 | Todo conhecimento recuperado/selecionado referencia **Chunk** válido. |
| I2 | Toda recuperação/seleção referencia **Version** publicada. |
| I3 | Toda seleção referencia **Document** válido. |
| I4 | Toda recuperação/seleção preserva rastreabilidade até a **Source**. |
| I5 | Consumidores **nunca** acessam diretamente estruturas físicas. |
| I6 | Retrieval nunca modifica conhecimento. |
| I7 | Retrieval nunca produz conhecimento canônico. |
| I8 | Retrieval nunca modifica Artefatos Derivados. |
| I9 | Retrieval trabalha exclusivamente sobre conhecimento publicado. |
| I10 | Retrieval nunca realiza busca; candidatos vêm de Knowledge Search. |
| I11 | Retrieval nunca monta contexto (Context Assembly é posterior). |
| I12 | Retrieval nunca executa IA. |
| I13 | Retrieval Set nunca contém Asset. |
| I14 | Retrieval Set nunca é verdade canônica. |
| I15 | Scope é obrigatório em toda seleção. |
| I16 | Em conflito, canônico publicado vence qualquer projeção. |
| I17 | Retrieval não publica, não versiona e não faz cutover. |
| I18 | A cadeia Consumidor → Retrieval → Search → Publication → … → Source nunca é invertida. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 22. Dependências

Dependência explícita e unidirecional:

```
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
| Retrieval → Search | Sem candidatos localizados, não há seleção de descoberta |
| Search → Publication | Sem disponibilidade autorizada, não há candidatura |
| Publication → Derived Artifacts | Superfície pode expor projeções alinhadas ao publicado |
| Derived Artifacts → Chunk | Projeção resolve para unidade canônica |
| Chunk → Version | Unidade pertence ao instantâneo |
| Version → Document | Instantâneo pertence à identidade |
| Document → Source | Identidade tem procedência |

### O sentido dessa dependência nunca poderá ser invertido

Proibições absolutas:

- Search **não** depende de Retrieval para localizar.
- Publication **não** depende de Retrieval para existir.
- Chunk / Version / Document / Source **não** dependem de Retrieval para serem verdade.
- Derived Artifacts **não** dependem de Retrieval Set para serem válidos como projeção regenerável.
- Consumidores **não** invertem o fluxo acessando Chunk/Index diretamente.
- Retrieval **não** alimenta Pipeline nem redefine Freeze.
- Context Assembly **depende** de Retrieval; Retrieval **não** depende de Context Assembly.

Retrieval é **dependente**.  
A cadeia canônica e Search são **independentes** de Retrieval.

---

## 23. Mapa de Ownership

Alinhado a KL-02A / KL-04.x / KL-05.1 (sem alteração de ownership canônico):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Seleção (capability) | Retrieval | LE; Mentor IA; Coach; produto como implementador |
| Retrieval Set (efêmero) | Retrieval via Knowledge Services | Storage como verdade; LE |
| Localização / candidatos | Search (KL-05.1) | Retrieval como buscador |
| Publication / superfície | Storage / Administration (Publication) | Retrieval como autorizador |
| Chunk / Version / Document / Source | Storage (canônico) | Retrieval |
| Artefatos Derivados (projeção) | Conforme KL-04.3 — **produção** fora deste contrato | Retrieval Set como dono do derivado |
| Montagem de contexto | Context Assembly (posterior) | Retrieval |
| Consumo | Consumption via Knowledge Services | Contorno físico; Index bruto |

Este documento **não** reatribui produção de Index/Embedding nem localização a Knowledge Retrieval.

---

## 24. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Knowledge Retrieval como capability arquitetural de **seleção**.
- Separação Search (localizar) × Retrieval (selecionar) × Context Assembly (preparar).
- Princípios R1–R14.
- Responsabilidades e limites (incluindo o que Retrieval **não** faz).
- Fluxo Consumidor → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Relação com Search, Publication, Chunk, Version, Derived Artifacts e Context Assembly.
- Invariantes I1–I18.
- Dependência unidirecional (nunca invertível).
- Desacoplamento dos consumidores das políticas de seleção.
- Independência tecnológica do contrato.

### Explicitamente aberto (documentos posteriores)

- Políticas finas e algoritmos de seleção / ranking.
- BM25, busca vetorial, hybrid search e mecanismos de Search.
- RAG, LLMs e grounding operacional.
- Context Assembly como capability dedicada.
- Personalização e recomendação.
- APIs, endpoints, schemas de serviço.
- Implementação e tecnologia.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership, versionamento ou persistência;
- alterar Pipeline, Chunk, Derived Artifacts, Publication ou Search;
- fazer Retrieval produzir ou modificar conhecimento;
- fazer Retrieval modificar derivados;
- fazer Retrieval realizar busca;
- fazer Retrieval montar contexto;
- fazer Retrieval executar IA;
- selecionar conhecimento não publicado;
- terminar seleção em derivado, Asset ou estrutura física;
- acoplar o contrato a tecnologia específica;
- criar superfície divergente por consumidor;
- inverter Retrieval ← Search, Retrieval ← Publication ou Retrieval ← cadeia canônica.

---

## 25. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-05.2 |
|------------------|------------------------|
| Políticas / mecanismos de seleção | Implementam este contrato; não o substituem |
| Context Assembly | Consome Retrieval Set; não funde com Retrieval |
| Intelligence / RAG / LLM | Consomem seleção/contexto; não redefinem Retrieval |
| Services (KL-07) | Expõem Retrieval; nunca retornam Asset/Index bruto |
| Learning Integration (KL-08) | LE só via Services sobre Retrieval/Search/Publication |
| Recommendation / personalização | Consomem Retrieval como fonte de conjunto selecionado; não redefine Retrieval |
| Architecture Gate (KL-10) | Verifica R1–R14, I1–I18 e a cadeia de dependências |

---

## 26. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Algoritmos de ranking
- BM25
- Busca vetorial
- Hybrid search
- RAG
- LLMs
- Embeddings / vetores
- Indexação operacional
- APIs / endpoints
- Implementação
- Tecnologias / fornecedores
- Personalização

### O que documentos posteriores devem fazer

Subordinar toda política de seleção, toda montagem de contexto e todo consumidor a este contrato — **sem** reabrir Search, Publication, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 27. Síntese Canônica

Knowledge Retrieval é a **capability de seleção** da Knowledge Layer:

- sucede Knowledge Search (KL-05.1) e precede Context Assembly;
- **seleciona** conhecimento relevante dentre candidatos localizados;
- **nunca** realiza busca;
- **nunca** produz nem altera conhecimento;
- **nunca** altera derivados;
- **nunca** monta contexto;
- **nunca** executa IA;
- trabalha exclusivamente sobre conhecimento **publicado**;
- ancora toda seleção em **Chunk → Version → Document → Source**;
- preserva rastreabilidade e desacopla consumidores das políticas de seleção;
- oferece **um** contrato reutilizável a Mentor IA, Learning Engine, Recommendation Engine, Dashboard, Coach, Flashcards, Questões, Revisões e futuras capacidades.

```
Consumidor
    ↓
Knowledge Retrieval   ← seleciona (não busca; não monta contexto)
    ↓
Knowledge Search      ← localiza candidatos
    ↓
Publication           ← só o publicado
    ↓
Derived Artifacts     ← aceleração em Search (não verdade)
    ↓
Chunk → Version → Document → Source
                ↑
     cadeia canônica (destino obrigatório de toda seleção)
```

Separação congelada:

| Capability | Responsabilidade |
|------------|------------------|
| **Search** | Localizar conhecimento |
| **Retrieval** | Selecionar conhecimento |
| **Context Assembly** | Preparar conhecimento para consumo |

Este documento estabelece o **contrato arquitetural oficial da Capability Knowledge Retrieval** e é base obrigatória para toda seleção de conhecimento na plataforma — preservando integralmente os contratos definidos entre KL-01 e KL-05.1.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-05.2 — Knowledge Retrieval Capability*
