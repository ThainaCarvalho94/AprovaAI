# KL-05.1 — Knowledge Search Capability

Documento canônico da **arquitetura da Capability Knowledge Search** da Knowledge Layer do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados nem a Capability de Publication.  
**Não descreve** mecanismos de busca, ranking, embeddings, vetores, motores, bancos, APIs, endpoints, implementação, tecnologias nem fornecedores.

Este documento **inicia oficialmente a fase de Capabilities** da Knowledge Layer.

Todos os documentos produzidos anteriormente (**KL-01 até KL-04.4**) constituem a **fundação arquitetural** da plataforma e estão **congelados**.

Define a **Capability Knowledge Search** como contrato arquitetural de **recuperação de conhecimento**: a capacidade da plataforma de localizar conhecimento publicado utilizando artefatos derivados, preservando rastreabilidade até a cadeia canônica.

Este documento é o **contrato arquitetural** que estabelece uma interface conceitual única para toda recuperação de conhecimento da plataforma — reutilizável por qualquer consumidor.

---

## 1. Objetivo

### Missão

Estabelecer Knowledge Search como a **capability de localização e recuperação** da Knowledge Layer: o ponto em que consumidores descobrem conhecimento já publicado — sem produzir, mutar ou reinterpretar a verdade canônica, e sem acoplar-se à estrutura física da camada.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma única capability conceitual de recuperação para toda a plataforma.
2. Consumo exclusivo de conhecimento **publicado** (KL-04.4).
3. Uso de Artefatos Derivados apenas como **projeção subordinada** (KL-04.3) — nunca como verdade.
4. Resultados que sempre terminam na **cadeia canônica** Chunk → Version → Document → Source.
5. Desacoplamento integral dos consumidores em relação a storage, índices e mecanismos internos.
6. Base obrigatória e uniforme para Retrieval, Intelligence, Learning Engine e futuras capacidades — sem reabrir a fundação congelada.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Mecanismo de busca específico | Full-text, semântica, híbrida e similares ficam para documentos posteriores |
| Contrato de ranking | Relevância operacional e ordenação fina não são esta capability |
| Contrato de indexação | Produção de Index/Embedding pertence a derivados / documentos posteriores |
| Redefinição de Publication | Disponibilidade já fechada em KL-04.4 |
| Redefinição de Derived Artifacts | Contrato genérico já fechado em KL-04.3 |
| Redefinição de Chunk | Unidade canônica já fechada em KL-04.2 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Porta de integração | Knowledge Services (KL-07) expõem; Search localiza e recupera |
| Retrieval Context / RAG | Montagem de contexto para IA é capability posterior (Retrieval) |

### Relação com a Knowledge Layer

```
Pipeline (preparação canônica + derivados)
        ↓
   Publication   (disponibilidade — KL-04.4)
        ↓
 Knowledge Search   ← este documento (localização / recuperação)
        ↓
   Retrieval
        ↓
  Intelligence
        ↓
 Learning Engine / consumidores via Knowledge Services
```

Knowledge Search é **capability de recuperação**.  
Não pertence ao domínio canônico como entidade de verdade.  
Representa um **contrato arquitetural de localização** sobre conhecimento já publicado.

---

## 2. Conceito Arquitetural de Knowledge Search

### Definição

**Knowledge Search** é a capability que **localiza e recupera** conhecimento publicado na Knowledge Layer, utilizando Artefatos Derivados como projeção de aceleração quando existirem, e **sempre** devolvendo referências à cadeia canônica — sem criar, mutar ou invalidar conhecimento.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Localização e recuperação de conhecimento publicado |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma |
| **Autoridade sobre identidade** | Nenhuma |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Meio de aceleração** | Artefatos Derivados subordinados (KL-04.3) |
| **Unidade recuperável canônica** | Chunk (KL-04.2) |
| **Superfície** | Knowledge Services apenas |
| **Produto conceitual** | Search Result (pacote efêmero de consumo) |

### O que Knowledge Search é

- Contrato arquitetural único de **recuperação de conhecimento**.
- Capability **reutilizável** por qualquer consumidor da plataforma.
- Ponte entre **necessidade de descoberta** e **conhecimento publicado**.
- Garantia de que resultados são **rastreáveis** até a cadeia canônica.
- Camada que **desacopla** consumidores da estrutura física e dos mecanismos internos.

### O que Knowledge Search não é

| Conceito | Por quê |
|----------|---------|
| **Full-text / Semantic / Hybrid Search** | Mecanismos; não a capability |
| **Index** | Artefato Derivado; projeção, não a capability |
| **Embedding** | Artefato Derivado; projeção, não a capability |
| **Publication** | Controla disponibilidade; Search consome o publicado |
| **Pipeline** | Prepara conhecimento; Search não prepara |
| **Chunk** | Unidade canônica; Search localiza, não define |
| **Version / Document** | Identidade e instantâneo canônicos; Search referencia |
| **Retrieval** | Monta contexto de consumo; sucede Search |
| **Intelligence** | Enriquece e relaciona; não é localização |
| **Recommendation / personalização** | Pertencem a motores de produto / Learning Engine |
| **Consulta por identidade (get/resolve)** | Não é Search (KL-01 / KL-02) |
| **Knowledge Services** | Porta de integração; expõem Search, não a substituem |

Knowledge Search **não é um mecanismo**.  
É o **contrato** sob o qual qualquer mecanismo futuro opera.

---

## 3. Consumidores

Knowledge Search é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor.

### Consumidores explícitos

| Consumidor | Uso arquitetural de Search |
|------------|----------------------------|
| **Mentor IA** | Localizar conhecimento publicado para grounding e resposta |
| **Learning Engine** | Descobrir material relevante ao plano, missão e revisão |
| **Recommendation Engine** | Obter candidatos de conhecimento; a recomendação em si não é Search |
| **Dashboard** | Expor descoberta e cobertura de conhecimento no Scope |
| **Coach** | Localizar trechos e referências para orientação |
| **Missões** | Recuperar conhecimento alinhado ao objetivo da missão |
| **Flashcards** | Localizar Chunks-fonte para geração e revisão |
| **Questões** | Localizar base canônica para enunciados e gabaritos grounded |
| **Revisões** | Recuperar conhecimento a reforçar no ciclo de estudo |
| **Futuras capacidades** | Qualquer nova capacidade que precise localizar conhecimento publicado |

### Regras de consumo

1. Todo consumidor acessa Search **apenas** via Knowledge Services.
2. Nenhum consumidor acessa Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe resultado fora do **Scope** autorizado.
4. Nenhum consumidor consome conhecimento **não publicado**.
5. A mesma elegibilidade e a mesma cadeia de rastreabilidade valem para todos.

Learning Engine, Mentor IA e produto são **consumidores**.  
Knowledge Search é **capability da Knowledge Layer**, não deles.

---

## 4. Propósito da Capability

Knowledge Search existe para:

1. **Localizar** conhecimento publicado relevante a uma necessidade de descoberta.
2. **Recuperar** referências canônicas (tipicamente Chunks) com metadados de procedência.
3. **Preservar** rastreabilidade completa até Source.
4. **Desacoplar** consumidores da estrutura física da Knowledge Layer.
5. **Unificar** a interface conceitual de recuperação em toda a plataforma.
6. **Respeitar** Publication como pré-condição absoluta de disponibilidade.
7. **Utilizar** Artefatos Derivados apenas como meio subordinado de aceleração.

Knowledge Search **não** existe para:

- produzir conhecimento;
- modificar conhecimento;
- modificar derivados;
- decidir o que estudar;
- personalizar experiência do aluno;
- ranquear pedagogicamente;
- publicar Versions;
- versionar Documents.

---

## 5. Responsabilidades

### Responsabilidades (obrigatórias)

1. **Localizar conhecimento** — descobrir itens elegíveis na superfície publicada do Scope.
2. **Recuperar conhecimento** — devolver referências canônicas utilizáveis pelos consumidores.
3. **Preservar rastreabilidade** — todo resultado deve permitir reconstruir a cadeia até Source.
4. **Fornecer referências canônicas** — resultados apontam a Chunk / Version / Document válidos, nunca a Asset ou a derivado como verdade.
5. **Desacoplar consumidores** — ocultar estrutura física, mecanismos e projeções internas.
6. **Respeitar Publication** — operar exclusivamente sobre conhecimento publicado.
7. **Respeitar Scope** — nunca vazar conhecimento entre Workspaces/Scopes não autorizados.
8. **Materializar Search Result** — pacote efêmero de consumo; não entidade canônica.

### Fora de responsabilidade (proibido atribuir a Search)

| Knowledge Search não é responsável por | Motivo |
|----------------------------------------|--------|
| **Ranking** | Política/algoritmo de ordenação fina; documentos posteriores |
| **IA** | Geração, grounding completo e síntese pertencem a Intelligence / Retrieval / produto |
| **Recomendação** | Recommendation Engine / Learning Engine |
| **Personalização** | Estado do aluno e preferências não são Search |
| **Indexação** | Produção de Index é projeção derivada (KL-04.3); não este contrato |
| **Geração de embeddings** | Produção de Embedding é projeção derivada (KL-04.3); não este contrato |
| **Publicação** | Publication (KL-04.4) |
| **Versionamento** | Storage / Aggregate Document–Version |
| **Chunking** | Pipeline / contrato Chunk (KL-04.1 / KL-04.2) |
| **Mutação canônica** | Nada em Search altera verdade |
| **Exposição de Asset** | Asset nunca é superfície |
| **Consulta por id** | Get/resolve ≠ Search |

Search **localiza e recupera**.  
Tudo o mais permanece fora deste contrato.

---

## 6. Limites

### Limites superiores (o que Search não ultrapassa)

- Não reabre domínio, Aggregates, ownership ou versionamento.
- Não altera persistência lógica ou física.
- Não redefine Pipeline, Chunk, Derived Artifacts ou Publication.
- Não inventa segunda verdade via Index, Embedding ou Search Result.
- Não antecipa disponibilidade (não busca o não publicado).

### Limites inferiores (o que Search exige)

- Publication autorizou a superfície.
- Version referenciada está `ready` (Freeze).
- Chunk referenciado pertence à Version publicada.
- Scope do consumidor autoriza o item.
- Cadeia canônica até Source é reconstruível.

### Fronteiras com capacidades vizinhas

| Vizinho | Fronteira |
|---------|-----------|
| **Publication** | Autoriza *se* pode ser encontrado; Search não autoriza |
| **Derived Artifacts** | Aceleram localização; Search não os promove a verdade |
| **Chunk** | Unidade recuperável; Search não a redefine |
| **Retrieval** | Consome resultados/candidatos de Search para montar contexto |
| **Intelligence** | Pode usar Search; não substitui Search |
| **Knowledge Services** | Expõem Search; não são o contrato de localização |
| **Learning Engine / produto** | Consomem; nunca implementam Search |

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-04.4 (em especial Pub5/I4 de Publication, a separação canônico × derivado de KL-04.3 e o Chunk como unidade citável de KL-04.2).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| S1 | **Search nunca produz conhecimento** | Search Result não cria Document, Version, Chunk nem Source. |
| S2 | **Search nunca modifica conhecimento** | Nenhum resultado altera o canônico. |
| S3 | **Search nunca modifica derivados** | Localização não muta Index, Embedding nem outras projeções. |
| S4 | **Search recupera apenas conhecimento publicado** | Pré-condição absoluta: Publication (KL-04.4). |
| S5 | **Search preserva rastreabilidade completa** | Todo item aponta à cadeia canônica até Source. |
| S6 | **Search permanece independente da tecnologia** | O contrato não depende de motor, algoritmo ou fornecedor. |
| S7 | **Search desacopla consumidores da estrutura física** | Consumidores não veem storage, paths, Assets nem índices brutos. |
| S8 | **Search Result não é verdade** | Pacote efêmero; em conflito, o canônico publicado vence. |
| S9 | **Derivado acelera; Chunk ancora** | Projeções ajudam a achar; a referência canônica é o Chunk. |
| S10 | **Uma capability; muitos consumidores** | Sem superfície divergente por Mentor IA, LE, Coach etc. |
| S11 | **Scope é obrigatório** | Toda localização ocorre sob Workspace/Scope autorizado. |
| S12 | **Asset nunca é resultado** | Search nunca devolve arquivo bruto como conhecimento. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Contratos Arquiteturais

### 8.1 Contrato de entrada (conceitual)

Knowledge Search recebe uma **necessidade de descoberta** no Scope autorizado.  
Não recebe — e não interpreta como autoridade — identidade canônica pura (isso é get/resolve), Asset, path de arquivo ou estado do aluno.

### 8.2 Contrato de saída (conceitual)

Knowledge Search produz **Search Result**: conjunto efêmero de itens recuperados, cada um referenciando conhecimento canônico publicado.

Cada item de resultado **deve** carregar, direta ou indiretamente:

- referência a **Chunk** válido;
- referência a **Version** publicada;
- referência a **Document** válido;
- rastreabilidade até **Source**;
- **Scope** sob o qual foi autorizado.

Search Result **nunca** contém:

- Asset;
- Version `draft` / `processing`;
- conhecimento não publicado;
- Index ou Embedding como “documento”;
- segunda verdade concorrente ao canônico.

### 8.3 Contrato de autoridade

```
Em conflito:
  Canônico publicado (Chunk / Version / Document)
       vence
  qualquer hit de projeção (Index / Embedding / outro derivado)
       vence
  qualquer cache ou Search Result prévio
```

### 8.4 Contrato de superfície

- Consumidores externos **só** via Knowledge Services.
- Search interno **não** autoriza contorno de Publication.
- Auditoria administrativa pode inspecionar trilha **sem** transformar auditoria em superfície de produto/IA.

---

## 9. Fluxo Arquitetural

### Cadeia normativa de recuperação

```
Consumidor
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
| Consumidor → Knowledge Search | Necessidade de descoberta entra pela capability (via Services) |
| Knowledge Search → Publication | Só o publicado é elegível |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Chunk pertence a um instantâneo congelado |
| Version → Document | Instantâneo pertence à identidade de negócio |
| Document → Source | Identidade tem procedência rastreável |

### Por que a recuperação sempre termina na cadeia canônica

1. **Verdade** — apenas Source → Document → Version → Chunk constitui conhecimento canônico.
2. **Citabilidade** — consumidores e Citations ancoram em Chunk/Version, não em derivado.
3. **Imutabilidade** — Version `ready` e seus Chunks não mudam; resultados permanecem interpretáveis.
4. **Procedência** — Source fecha a trilha de confiança e política de uso.
5. **Descartabilidade dos derivados** — Index/Embedding podem ser destruídos e reconstruídos; a recuperação não pode depender deles como destino final.
6. **Consistência entre consumidores** — todos recebem a mesma classe de referência canônica.
7. **Prepared before consumed** — o que se recupera já passou por Pipeline + Freeze + Publication.

Search que termina em derivado, Asset ou estrutura física **viola** o contrato.

Search que não consegue reconstruir até Source **viola** o contrato.

---

## 10. Relação com Publication

```
Publication
    ↓
Knowledge Search  →  consome apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Pré-condição** | Publication autorizou disponibilidade no Scope |
| **Entrada elegível** | Versions/Documents publicados `ready` |
| **Não publicado** | Fora de Search — sem exceção por consumidor |
| **Retirada** | Item removido da superfície deixa de ser recuperável como ativo |
| **Falha de publicação** | Search não inventa nem antecipa consumo |
| **Autoridade** | Search não publica e não republica |

Publication decide **se** o conhecimento pode ser encontrado.  
Search decide **onde** localizá-lo na superfície já autorizada — sem alterar essa autorização.

Herdado de KL-04.4 (I4 / Pub5): **Search consome apenas conhecimento publicado.**

---

## 11. Relação com Derived Artifacts

```
Knowledge Search
    ↓ (utiliza, não possui como verdade)
Derived Artifacts  →  projetam o canônico publicado
    ↓
Chunk / Version
```

| Regra | Contrato |
|-------|----------|
| **Papel** | Aceleração e habilitação de localização |
| **Autoridade** | Nenhuma — derivado nunca vence o canônico |
| **Existência** | Opcional do ponto de vista da verdade; pode ser exigida por política de exposição |
| **Mutação** | Search não cria, não edita e não invalida derivados neste contrato |
| **Rebuild** | Reconstrução de derivado não altera o significado do resultado canônico |
| **Falha** | Derivado falho pode degradar localização; **nunca** corrompe Version/Chunk |

Este documento **não** define tipos concretos de derivados nem como são produzidos.  
Index, Embedding e demais projeções permanecem sob KL-04.3; mecanismos ficam para documentos posteriores.

Search **usa** derivados.  
Search **não é** o contrato de indexação nem de geração de embeddings.

---

## 12. Relação com Chunk

```
Knowledge Search
    ↓
Chunk   ← unidade canônica recuperável e citável
```

| Regra | Contrato |
|-------|----------|
| **Unidade** | Chunk é a âncora típica do item de Search Result |
| **Validade** | Todo Chunk retornado existe e pertence a Version publicada |
| **Imutabilidade** | Search não altera Chunk |
| **Sem Asset** | Chunk já isola o consumidor do material bruto |
| **Citação futura** | Retrieval/Consumption citam a partir do Chunk recuperado |

Chunk **não** é mecanismo de busca.  
Search **não** redefine Chunk.  
Search **localiza** Chunks publicados.

---

## 13. Relação com Version

```
Knowledge Search
    ↓
Chunk → Version publicada (ready / Freeze)
```

| Regra | Contrato |
|-------|----------|
| **Instantâneo** | Todo resultado referencia Version concreta |
| **Estado** | Apenas Version publicada e congelada |
| **Current** | Superfície ativa tipicamente alinha-se ao papel `current` conforme Publication/cutover |
| **Histórico** | Versions superseded podem permanecer citáveis; não reentram como superfície ativa sem Publication |
| **Mutação** | Search nunca versiona e nunca descongela |

Search recupera **sobre** Versions publicadas.  
Search **não** cria Versions.

---

## 14. Relação com Document

```
Knowledge Search
    ↓
Chunk → Version → Document
```

| Regra | Contrato |
|-------|----------|
| **Identidade de negócio** | Document contextualiza o conhecimento recuperado |
| **Validade** | Todo resultado referencia Document válido no Scope |
| **Não substituto** | Search Result não é Document |
| **Metadados** | Filtros conceituais (tipo, collection, subject) operam sem expor Asset |
| **Ownership** | Search não altera ownership nem Aggregate Document |

Document permanece a **identidade**.  
Search apenas a **referencia** via a cadeia publicada.

---

## 15. Relação com Source

A cadeia de recuperação **fecha** em Source:

```
… → Document → Source
```

| Regra | Contrato |
|-------|----------|
| **Procedência** | Todo resultado deve permitir identificar a origem |
| **Confiança / política** | Source carrega restrições que Search não contorna |
| **Sem Source** | Resultado irrecuperável até Source é inválido |

Search não gerencia Sources.  
Search **preserva** a trilha até elas.

---

## 16. Rastreabilidade

Todo resultado de Knowledge Search deve permitir reconstruir:

```
Search Result (item)
  → Chunk
    → Version (publicada, congelada)
      → Document
        → Source(s)
        → Workspace / Scope
  → (eventual) Derived Artifact usado apenas como meio
  → Publication (elegibilidade vigente no momento da recuperação)
```

### Garantias

1. **Procedência** — de onde veio o conhecimento recuperado.
2. **Instantâneo** — qual Version foi localizada.
3. **Unidade** — qual Chunk ancora o item.
4. **Scope** — sob qual visibilidade foi autorizado.
5. **Independência do mecanismo** — a rastreabilidade canônica **não** depende do motor de busca.
6. **Independência do derivado** — a trilha permanece válida se o derivado for descartado.
7. **Pós-consumo** — Citations futuras ligam ao uso sobre a Version/Chunk recuperados.

Sem rastreabilidade até Source via a cadeia canônica, o resultado viola o contrato da Knowledge Layer.

---

## 17. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Execução de Search (quando trilha for adotada) | Necessidade de descoberta no Scope; não o mecanismo |
| Itens retornados | Referências canônicas (Chunk/Version/Document) |
| Itens excluídos por Publication/Scope | Negação de superfície — não erro de verdade |
| Tentativa de localizar não publicado | Não retorna; trilha de negação se houver |
| Conflito derivado × canônico | Canônico vence; incidente de alinhamento de superfície |

### Regras de auditoria

1. Auditoria de Search **não** altera canônico nem derivados.
2. Search Result é **efêmero**; trilha de auditoria, quando existir, é append-only e separada da verdade.
3. Auditoria **não** autoriza consumo de não publicado.
4. Detalhe operacional de logs/métricas fica para documentos posteriores — o contrato exige apenas que a recuperação seja auditável em termos de Scope, Publication e referências canônicas.

---

## 18. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; Chunks imutáveis) — Search não a enfraquece |
| **Publication** | Apenas superfície publicada é pesquisável |
| **Derivados** | Consistência eventual — hits desalinhados cedem ao canônico |
| **Entre consumidores** | Mesma elegibilidade; sem regras especiais por Mentor IA / LE / Coach |
| **Search Result** | Snapshot efêmero; não compete com Version |
| **Scope** | Isolamento obrigatório |
| **Nothing is Duplicated** | Search não cria segundo Document/Version/Chunk |

Consistência de Search **não autoriza**:

- retornar draft/processing “só para um consumidor”;
- tratar Index/Embedding como Document;
- omitir Version/Chunk do resultado;
- divergir regras entre Learning Engine e produto;
- cachear autoridade além da superfície publicada vigente.

---

## 19. Extensibilidade

Knowledge Search deve permanecer extensível **sem** alterar este contrato nem a fundação congelada.

### Extensões permitidas (documentos posteriores)

- Novos mecanismos de localização sob o mesmo contrato.
- Novos tipos de Artefatos Derivados consumidos como aceleração.
- Políticas finas de relevância / ranking **sem** mudar o destino canônico do resultado.
- Novos consumidores da plataforma via Knowledge Services.
- Refinamento de Search Result (metadados, sinais) sem promover resultado a entidade canônica.

### Extensões proibidas

- Criar entidade canônica “Search Document” ou equivalente.
- Fazer derivado ser destino final da recuperação.
- Expor Asset ou storage físico.
- Invertir dependências (Search → Publication, Search → Pipeline como autoridade).
- Especializar o contrato por consumidor (“Search do Coach” ≠ “Search do LE”).
- Acoplar o contrato a tecnologia específica.

Novos mecanismos **implementam** Knowledge Search.  
Não o **substituem**.

---

## 20. Invariantes

| # | Invariante |
|---|------------|
| I1 | Todo resultado referencia **Chunk** válido. |
| I2 | Todo resultado referencia **Version** publicada. |
| I3 | Todo resultado referencia **Document** válido. |
| I4 | Todo resultado pode ser rastreado até a **Source**. |
| I5 | Consumidores **nunca** acessam diretamente estruturas físicas. |
| I6 | Search nunca produz conhecimento canônico. |
| I7 | Search nunca modifica conhecimento canônico. |
| I8 | Search nunca modifica Artefatos Derivados. |
| I9 | Search recupera apenas conhecimento publicado. |
| I10 | Search Result nunca contém Asset. |
| I11 | Search Result nunca é verdade canônica. |
| I12 | Scope é obrigatório em toda localização. |
| I13 | Em conflito, canônico publicado vence qualquer projeção. |
| I14 | Search não publica, não versiona e não faz cutover. |
| I15 | A cadeia de dependência Search → Publication → … → Source nunca é invertida. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 21. Dependências

Dependência explícita e unidirecional:

```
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
| Search → Publication | Sem disponibilidade autorizada, não há recuperação |
| Publication → Derived Artifacts | Superfície pode expor projeções alinhadas ao publicado |
| Derived Artifacts → Chunk | Projeção resolve para unidade canônica |
| Chunk → Version | Unidade pertence ao instantâneo |
| Version → Document | Instantâneo pertence à identidade |
| Document → Source | Identidade tem procedência |

### O sentido dessa dependência nunca poderá ser invertido

Proibições absolutas:

- Publication **não** depende de Search para existir.
- Chunk / Version / Document / Source **não** dependem de Search para serem verdade.
- Derived Artifacts **não** dependem de Search Result para serem válidos como projeção regenerável.
- Consumidores **não** invertem o fluxo acessando Chunk/Index diretamente.
- Search **não** alimenta Pipeline nem redefine Freeze.

Search é **dependente**.  
A cadeia canônica é **independente** de Search.

---

## 22. Mapa de Ownership

Alinhado a KL-02A / KL-04.x (sem alteração):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Localização / recuperação (capability) | Search | LE; Mentor IA; Coach; produto como implementador |
| Search Result (efêmero) | Search via Knowledge Services | Storage como verdade; LE |
| Publication / superfície | Storage / Administration (Publication) | Search como autorizador |
| Chunk / Version / Document / Source | Storage (canônico) | Search |
| Artefatos Derivados (projeção) | Search / Intelligence conforme tipo (KL-04.3) — **produção** fora deste contrato de capability | Search Result como dono do derivado |
| Consumo | Consumption via Knowledge Services | Contorno físico; Index bruto |

Ownership de produção de Index/Embedding permanece o já estabelecido no catálogo de domínio e em KL-04.3; **este** documento não reatribui essa produção a Knowledge Search como responsabilidade da capability de recuperação.

---

## 23. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Knowledge Search como capability arquitetural de localização/recuperação.
- Princípios S1–S12.
- Responsabilidades e limites (incluindo o que Search **não** faz).
- Fluxo Consumidor → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Relação com Publication, Derived Artifacts, Chunk, Version, Document e Source.
- Invariantes I1–I15.
- Dependência unidirecional (nunca invertível).
- Desacoplamento dos consumidores e proibição de acesso físico direto.
- Independência tecnológica do contrato.
- Início formal da fase de Capabilities sobre fundação KL-01–KL-04.4 congelada.

### Explicitamente aberto (documentos posteriores)

- Full Text Search / Semantic Search / Hybrid Search.
- Ranking e políticas de relevância.
- Embeddings, vetores, BM25 e afins.
- Elasticsearch, OpenSearch, pgvector e quaisquer motores.
- Indexação operacional e geração de embeddings.
- APIs, endpoints, schemas de serviço.
- Retrieval Context / RAG como capability dedicada.
- Personalização e recomendação.
- Implementação e tecnologia.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership, versionamento ou persistência;
- alterar Pipeline, Chunk, Derived Artifacts ou Publication;
- fazer Search produzir ou modificar conhecimento;
- fazer Search modificar derivados;
- recuperar conhecimento não publicado;
- terminar recuperação em derivado, Asset ou estrutura física;
- acoplar o contrato a tecnologia específica;
- criar superfície divergente por consumidor;
- inverter Search ← Publication ou Search ← cadeia canônica.

---

## 24. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-05.1 |
|------------------|------------------------|
| Mecanismos de Search (KL-05.x) | Implementam este contrato; não o substituem |
| Retrieval | Consome candidatos/resultados ancorados em Chunk publicado |
| Intelligence | Pode localizar via Search; grounding permanece canônico |
| Services (KL-07) | Expõem Search; nunca retornam Asset/Index bruto |
| Learning Integration (KL-08) | LE só via Services sobre Search/Publication |
| Recommendation / personalização | Consomem Search como fonte de candidatos; não redefine Search |
| Architecture Gate (KL-10) | Verifica S1–S12, I1–I15 e a cadeia de dependências |

---

## 25. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Full Text Search
- Semantic Search
- Hybrid Search
- Embeddings
- Vetores
- BM25
- Elasticsearch
- OpenSearch
- pgvector
- APIs / endpoints
- Implementação
- Tecnologias / fornecedores
- Ranking algorítmico
- Indexação operacional

### O que documentos posteriores devem fazer

Subordinar todo mecanismo de busca, toda projeção de recuperação e todo consumidor a este contrato — **sem** reabrir Publication, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 26. Síntese Canônica

Knowledge Search é a **capability de localização e recuperação** da Knowledge Layer:

- inicia a fase de Capabilities sobre a fundação **congelada** KL-01–KL-04.4;
- sucede Publication e precede Retrieval / Intelligence / Learning Engine;
- **localiza e recupera** conhecimento publicado;
- **nunca** produz nem modifica conhecimento;
- **nunca** modifica derivados;
- utiliza Artefatos Derivados apenas como aceleração subordinada;
- ancora todo resultado em **Chunk → Version → Document → Source**;
- desacopla consumidores da estrutura física e da tecnologia;
- oferece **um** contrato reutilizável a Mentor IA, Learning Engine, Recommendation Engine, Dashboard, Coach, Missões, Flashcards, Questões, Revisões e futuras capacidades.

```
Consumidor
    ↓
Knowledge Search     ← contrato de recuperação (não mecanismo)
    ↓
Publication          ← só o publicado
    ↓
Derived Artifacts    ← aceleração (não verdade)
    ↓
Chunk → Version → Document → Source
                ↑
     cadeia canônica (destino obrigatório de toda recuperação)
```

Este documento estabelece o **contrato arquitetural oficial da Capability Knowledge Search** e é base obrigatória para toda recuperação de conhecimento na plataforma — preservando integralmente a fundação congelada entre KL-01 e KL-04.4.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-05.1 — Knowledge Search Capability*
