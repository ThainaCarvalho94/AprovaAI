# KL-06.2 — Knowledge Recommendation Capability

Documento canônico da **arquitetura da Capability Knowledge Recommendation** da Knowledge Layer do Mentor Concursos.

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
- [`./KNOWLEDGE_INTELLIGENCE_CAPABILITY.md`](./KNOWLEDGE_INTELLIGENCE_CAPABILITY.md) (KL-06.1)

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk, o contrato dos Artefatos Derivados, a Capability de Publication, Knowledge Search, Knowledge Retrieval, Knowledge Context Assembly nem Knowledge Intelligence.  
**Não descreve** algoritmos de recomendação, modelos de machine learning, LLMs, prompts, APIs, endpoints, implementação, tecnologias nem fornecedores.

A arquitetura da Knowledge Layer encontra-se **aprovada até KL-06.1**.  
A fundação (**KL-01 até KL-05.3**) permanece **congelada**.  
Knowledge Intelligence (KL-06.1) já foi definida como a capability responsável por **interpretar** conhecimento organizado e produzir **sinais arquiteturais reutilizáveis**.

Este documento sucede KL-06.1 e define a capability responsável por **transformar esses sinais em recomendações** consistentes, explicáveis e reutilizáveis pelos consumidores da plataforma.

Este documento é o **contrato arquitetural** que estabelece a separação clara entre:

1. **localizar** conhecimento (Knowledge Search);
2. **selecionar** conhecimento (Knowledge Retrieval);
3. **organizar** conhecimento para consumo (Knowledge Context Assembly);
4. **interpretar** conhecimento organizado (Knowledge Intelligence);
5. **recomendar** a partir de interpretações (Knowledge Recommendation).

Knowledge Recommendation **pertence à Knowledge Layer**.  
Não pertence ao Learning Engine.  
Não pertence ao Mentor IA.  
Não pertence ao Dashboard.  
Permanece **independente** de qualquer consumidor específico.

---

## 1. Objetivo

### Missão

Estabelecer Knowledge Recommendation como a **capability de recomendação** da Knowledge Layer: o serviço arquitetural comum que converte sinais produzidos pela Knowledge Intelligence em recomendações consistentes, explicáveis e reutilizáveis — sem localizar, sem selecionar, sem organizar contexto, sem interpretar conhecimento bruto, sem modificar o canônico e sem definir algoritmos específicos de recomendação.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Uma única capability conceitual de **recomendação arquitetural** para toda a plataforma.
2. Separação integral entre **localizar**, **selecionar**, **organizar**, **interpretar** e **recomendar**.
3. Consumo exclusivo de **sinais** produzidos pela Knowledge Intelligence (KL-06.1), que por sua vez só opera sobre conhecimento organizado e publicado.
4. Recomendações que sempre preservam **explicabilidade** e a **cadeia canônica** até Source.
5. Desacoplamento dos consumidores em relação às políticas internas de recomendação e à estrutura interna da Knowledge Layer.
6. Base obrigatória e uniforme para Learning Engine, Mentor IA, Dashboard, Coach, Planejamento de Estudos, Missões, Revisão Espaçada, Flashcards, Analytics e futuras capabilities — sem reabrir KL-01–KL-06.1.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Contrato de busca | Localização permanece em Knowledge Search (KL-05.1) |
| Contrato de seleção | Seleção permanece em Knowledge Retrieval (KL-05.2) |
| Contrato de organização de contexto | Organização permanece em Knowledge Context Assembly (KL-05.3) |
| Contrato de interpretação | Interpretação permanece em Knowledge Intelligence (KL-06.1) |
| Contrato de algoritmos de recomendação | Políticas e algoritmos ficam para documentos posteriores |
| Contrato de LLM / ML / prompts | Mecanismos ficam para documentos posteriores |
| Contrato do Learning Engine | LE é consumidor; regras pedagógicas não são Recommendation |
| Contrato do Mentor IA / Dashboard / Coach | São consumidores; não ownership da capability |
| Redefinição de Publication | Disponibilidade já fechada em KL-04.4 |
| Redefinição de Search / Retrieval / Assembly / Intelligence | Já fechados em KL-05.1–KL-05.3 e KL-06.1 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Porta de integração | Knowledge Services (KL-07) expõem; Recommendation recomenda |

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
 Knowledge Intelligence        (interpretação — KL-06.1)
        ↓
 Knowledge Recommendation      ← este documento (recomendação)
        ↓
  Consumidores via Knowledge Services
```

Vista de chamada (consumo):

```
Consumidor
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
   Publication → … → Source
```

Knowledge Recommendation é **capability de recomendação**.  
Não pertence ao domínio canônico como entidade de verdade.  
Não pertence ao Learning Engine, Mentor IA nem Dashboard.  
Representa um **contrato arquitetural comum** que transforma interpretações da Knowledge Intelligence em recomendações reutilizáveis.

---

## 2. Conceito Arquitetural de Knowledge Recommendation

### Definição

**Knowledge Recommendation** é a capability que **converte** sinais, insights e decisões produzidos pela Knowledge Intelligence em **recomendações consistentes, explicáveis e reutilizáveis** — preservando explicabilidade e rastreabilidade completa até a cadeia canônica — sem criar, mutar, localizar, selecionar, organizar, interpretar conhecimento bruto, publicar ou definir algoritmos específicos de recomendação.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Transformação de sinais de Intelligence em recomendações reutilizáveis |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma — não altera texto nem significado canônico |
| **Autoridade sobre identidade** | Nenhuma |
| **Autoridade sobre localização** | Nenhuma — Search localiza |
| **Autoridade sobre seleção** | Nenhuma — Retrieval seleciona |
| **Autoridade sobre organização** | Nenhuma — Context Assembly organiza |
| **Autoridade sobre interpretação** | Nenhuma — Intelligence interpreta |
| **Pré-condição de disponibilidade** | Publication (KL-04.4) |
| **Pré-condição de candidatos** | Knowledge Search (KL-05.1) |
| **Pré-condição de conjunto** | Knowledge Retrieval (KL-05.2) |
| **Pré-condição de contexto** | Knowledge Context Assembly (KL-05.3) |
| **Pré-condição de sinais** | Knowledge Intelligence (KL-06.1) |
| **Unidade canônica de origem** | Chunk (via Intelligence Outcome → Assembled Context; nunca acesso direto) |
| **Superfície** | Knowledge Services apenas |
| **Produto conceitual** | Recommendation Outcome (pacote efêmero de recomendações) |

### O que Knowledge Recommendation é

- Contrato arquitetural único de **recomendação** sobre sinais de Intelligence.
- Capability **reutilizável** por qualquer consumidor da plataforma.
- Serviço arquitetural **comum** — não exclusivo do Learning Engine, Mentor IA, Dashboard ou Coach.
- Ponte entre **interpretações acionáveis** e **recomendações reutilizáveis**.
- Garantia de que toda recomendação permanece **explicável** e **rastreável** até a origem.
- Camada que **desacopla** consumidores das políticas de recomendação e da estrutura interna da Knowledge Layer.
- Separação explícita entre gestão de conhecimento, inteligência, recomendação e consumidores finais.

### O que Knowledge Recommendation não é

| Conceito | Por quê |
|----------|---------|
| **Knowledge Search** | Search localiza candidatos; Recommendation não busca |
| **Knowledge Retrieval** | Retrieval seleciona o conjunto; Recommendation não seleciona |
| **Knowledge Context Assembly** | Assembly organiza contexto; Recommendation não organiza |
| **Knowledge Intelligence** | Intelligence interpreta e produz sinais; Recommendation converte sinais em recomendações |
| **Learning Engine** | LE consome recomendações e aplica regras pedagógicas; não é Recommendation |
| **Mentor IA** | Consumidor de recomendações; não ownership da capability |
| **Dashboard** | Consumidor de recomendações; não ownership da capability |
| **Algoritmo de recomendação** | Mecanismo; fora deste contrato |
| **LLM / modelo de ML** | Motor probabilístico; fora deste contrato |
| **Prompt engineering** | Mecanismo de produto/IA; documentos posteriores |
| **Publication** | Controla disponibilidade; Recommendation consome o publicado via a cadeia |
| **Pipeline / Chunk / Version** | Preparação e verdade canônica; Recommendation nunca os acessa diretamente |
| **Index / Embedding** | Derivados; aceleram Search, não constituem recomendação canônica |
| **Knowledge Services** | Porta de integração; expõem Recommendation, não a substituem |

Knowledge Recommendation **não define algoritmos**.  
Knowledge Recommendation **não é um motor de ranking**.  
É o **contrato** sob o qual qualquer recomendação futura baseada em sinais da Knowledge Intelligence opera.

### Separação normativa Search × Retrieval × Assembly × Intelligence × Recommendation

| Capability | Verbo canônico | Entrada conceitual | Saída conceitual |
|------------|----------------|--------------------|------------------|
| **Knowledge Search** | Localizar | Necessidade de descoberta | Candidatos (Search Result) |
| **Knowledge Retrieval** | Selecionar | Candidatos + intenção de consumo | Conjunto selecionado (Retrieval Set) |
| **Context Assembly** | Organizar | Conjunto selecionado + necessidade do consumidor | Contexto de consumo (Assembled Context) |
| **Knowledge Intelligence** | Interpretar | Assembled Context + intenção de interpretação | Sinais / insights / decisões (Intelligence Outcome) |
| **Knowledge Recommendation** | Recomendar | Intelligence Outcome + intenção de recomendação | Recomendações reutilizáveis (Recommendation Outcome) |

Knowledge Recommendation **recebe** Intelligence Outcome e **produz** recomendações.  
Knowledge Recommendation **não** localiza.  
Knowledge Recommendation **não** seleciona.  
Knowledge Recommendation **não** organiza contexto.  
Knowledge Recommendation **não** interpreta conhecimento bruto.  
Knowledge Recommendation **não** altera a origem do conhecimento.

---

## 3. Consumidores

Knowledge Recommendation é **reutilizável** por qualquer consumidor da plataforma. O contrato é o mesmo para todos; não há superfície divergente por consumidor. A **recomendação** adapta-se à intenção do consumidor; a **capability** permanece única.

### Consumidores explícitos

| Consumidor | Uso arquitetural de Knowledge Recommendation |
|------------|----------------------------------------------|
| **Learning Engine** | Consumir recomendações para apoiar ciclos de aprendizagem; regras pedagógicas permanecem no LE |
| **Mentor IA** | Consumir recomendações grounded para orientar interação; grounding canônico permanece na cadeia publicada |
| **Dashboard** | Consumir recomendações de cobertura, lacunas e próximos passos no Scope |
| **Coach** | Consumir recomendações para orientar o aluno sem acoplar ao canônico |
| **Planejamento de Estudos** | Consumir recomendações de priorização e sequência a partir de sinais de Intelligence |
| **Missões** | Consumir recomendações associadas ao conhecimento da missão |
| **Revisão Espaçada** | Consumir recomendações de reforço baseadas em conhecimento publicado |
| **Flashcards** | Consumir recomendações de material a revisar ou reforçar |
| **Analytics** | Consumir recomendações agregáveis sem acessar Chunk/Version diretamente |
| **Futuras capabilities** | Qualquer especialização que precise transformar sinais de Intelligence em recomendações reutilizáveis |

### Regras de consumo

1. Todo consumidor acessa Knowledge Recommendation **apenas** via Knowledge Services.
2. Nenhum consumidor acessa Chunk, Version, Document, Source, Index, Embedding, storage canônico ou Asset diretamente.
3. Nenhum consumidor recebe recomendação fora do **Scope** autorizado.
4. Nenhum consumidor consome recomendação sobre conhecimento **não publicado**.
5. Nenhum consumidor contorna Knowledge Intelligence para recomendar “por fora” da cadeia.
6. Nenhum consumidor contorna Context Assembly, Retrieval, Search ou Publication.
7. A mesma rastreabilidade, explicabilidade e cadeia canônica valem para todos.
8. Consumidores **nunca** acessam diretamente estruturas internas da Knowledge Layer.
9. Learning Engine, Mentor IA, Dashboard e demais consumidores **não** são owners de Knowledge Recommendation.
10. Consumidores aplicam suas próprias regras de produto **sobre** Recommendation Outcomes — sem redefinir a capability.

Learning Engine, Mentor IA, Dashboard e produto **consomem** Recommendation.  
Knowledge Recommendation é **capability da Knowledge Layer**, não deles.

---

## 4. Propósito da Capability

Knowledge Recommendation existe para:

1. **Transformar** sinais de Intelligence em recomendações.
2. **Produzir** recomendações reutilizáveis sob um contrato único.
3. **Preservar** rastreabilidade completa até Source.
4. **Preservar** explicabilidade de toda recomendação.
5. **Desacoplar** consumidores das políticas de recomendação.
6. **Desacoplar** consumidores da estrutura interna da Knowledge Layer.
7. **Respeitar** Knowledge Intelligence como única fonte legítima de sinais.
8. **Respeitar** Context Assembly, Retrieval, Search e Publication como elos inferiores da cadeia.
9. **Manter** independência de algoritmos e tecnologias específicas.

Knowledge Recommendation **não** existe para:

- localizar conhecimento;
- recuperar conhecimento;
- selecionar conhecimento;
- organizar contexto;
- interpretar conhecimento bruto;
- modificar conhecimento;
- publicar conhecimento;
- gerar embeddings;
- definir algoritmos de recomendação;
- implementar regras específicas do Learning Engine;
- implementar comportamentos do Mentor IA;
- personalizar experiência do aluno como ownership;
- versionar Documents;
- alterar Chunks ou Versions;
- produzir verdade canônica.

---

## 5. Responsabilidades

### Responsabilidades (obrigatórias)

1. **Transformar sinais em recomendações** — converter Intelligence Outcome em Recommendation Outcome.
2. **Produzir recomendações reutilizáveis** — saídas consumíveis por múltiplos consumidores sob o mesmo contrato.
3. **Preservar rastreabilidade** — toda recomendação permite reconstruir a cadeia até Source.
4. **Preservar explicabilidade** — toda recomendação deve declarar, direta ou indiretamente, *por que* se fundamenta nos sinais e no conhecimento de origem.
5. **Desacoplar consumidores das políticas de recomendação** — ocultar políticas internas e mecanismos; expor apenas o contrato.
6. **Desacoplar consumidores da estrutura interna** — ocultar storage, índices, derivados e cadeia operacional.
7. **Respeitar Knowledge Intelligence** — obter sinais apenas via Knowledge Intelligence.
8. **Respeitar Publication** — operar exclusivamente sobre conhecimento publicado (via a cadeia).
9. **Respeitar Scope** — nunca vazar recomendações entre Workspaces/Scopes não autorizados.
10. **Materializar Recommendation Outcome** — pacote efêmero de recomendações; não entidade canônica.

### Fora de responsabilidade (proibido atribuir a Knowledge Recommendation)

| Knowledge Recommendation não é responsável por | Motivo |
|------------------------------------------------|--------|
| **Busca / localização** | Knowledge Search (KL-05.1) |
| **Recuperação / seleção** | Knowledge Retrieval (KL-05.2) |
| **Organização de contexto** | Knowledge Context Assembly (KL-05.3) |
| **Interpretação de conhecimento bruto / organizado** | Knowledge Intelligence (KL-06.1) |
| **Publicação** | Publication (KL-04.4) |
| **Versionamento** | Storage / Aggregate Document–Version |
| **Chunking** | Pipeline / contrato Chunk (KL-04.1 / KL-04.2) |
| **Geração de embeddings** | Derived Artifacts (KL-04.3) |
| **Definição de algoritmos de recomendação** | Mecanismo; documentos posteriores |
| **Regras específicas do Learning Engine** | Learning Engine é consumidor |
| **Comportamentos do Mentor IA** | Mentor IA é consumidor |
| **Comportamentos do Dashboard / Coach** | São consumidores |
| **Personalização como ownership** | Estado do aluno e preferências não são Recommendation |
| **Mutação canônica** | Nada em Recommendation altera verdade |
| **Exposição de Asset** | Asset nunca é superfície |
| **Acesso direto a Chunk / Version / Document** | Contorno proibido; só via cadeia Intelligence → Assembly |

Knowledge Recommendation **recomenda a partir de sinais**.  
Tudo o mais permanece fora deste contrato.

---

## 6. Limites

### Limites superiores (o que Knowledge Recommendation não ultrapassa)

- Não reabre domínio, Aggregates, ownership ou versionamento.
- Não altera persistência lógica ou física.
- Não redefine Pipeline, Chunk, Derived Artifacts, Publication, Search, Retrieval, Context Assembly ou Intelligence.
- Não inventa segunda verdade via Recommendation Outcome.
- Não realiza localização (não substitui Search).
- Não realiza seleção (não substitui Retrieval).
- Não realiza organização (não substitui Context Assembly).
- Não realiza interpretação de conhecimento (não substitui Intelligence).
- Não antecipa disponibilidade (não recomenda o não publicado).
- Não acessa diretamente Chunk, Version ou Document.
- Não define algoritmos de recomendação neste contrato.
- Não altera origem, conteúdo ou identidade do conhecimento.
- Não incorpora regras exclusivas do Learning Engine, Mentor IA ou Dashboard.

### Limites inferiores (o que Knowledge Recommendation exige)

- Publication autorizou a superfície.
- Search forneceu candidatos elegíveis.
- Retrieval forneceu o conjunto selecionado.
- Context Assembly forneceu Assembled Context.
- Knowledge Intelligence forneceu Intelligence Outcome.
- Version referenciada (via cadeia) está `ready` (Freeze) e publicada.
- Scope do consumidor autoriza a recomendação.
- Cadeia canônica até Source é reconstruível a partir das referências do Outcome / Assembled Context.
- Toda recomendação permanece explicável em relação aos sinais e ao conhecimento de origem.

### Fronteiras com capacidades vizinhas

| Vizinho | Fronteira |
|---------|-----------|
| **Knowledge Intelligence** | Interpreta e produz sinais; Recommendation converte sinais em recomendações |
| **Knowledge Context Assembly** | Organiza contexto; Recommendation não organiza |
| **Knowledge Retrieval** | Seleciona o conjunto; Recommendation não seleciona |
| **Knowledge Search** | Localiza candidatos; Recommendation não busca |
| **Publication** | Autoriza *se* pode ser consumido; Recommendation não autoriza |
| **Derived Artifacts** | Aceleram localização em Search; Recommendation não os promove a verdade |
| **Chunk / Version / Document** | Âncoras canônicas via cadeia; Recommendation nunca as acessa diretamente |
| **Learning Engine** | Consome recomendações; aplica regras pedagógicas; não redefine Recommendation |
| **Mentor IA / Dashboard / Coach** | Consomem; nunca implementam Knowledge Recommendation como ownership |
| **Knowledge Services** | Expõem Recommendation; não são o contrato de recomendação |

---

## 7. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-06.1 e o parecer KL-05A (em especial a separação canônico × derivado, Publication como pré-condição, Context Assembly como organização e Intelligence como interpretação).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| R1 | **Recommendation nunca modifica conhecimento** | Nenhuma recomendação muta Source, Document, Version ou Chunk. |
| R2 | **Recommendation nunca executa busca** | Localização permanece em Knowledge Search. |
| R3 | **Recommendation nunca seleciona conhecimento** | Seleção permanece em Knowledge Retrieval. |
| R4 | **Recommendation nunca organiza contexto** | Organização permanece em Knowledge Context Assembly. |
| R5 | **Recommendation consome apenas sinais da Knowledge Intelligence** | Entrada legítima é Intelligence Outcome; nunca Assembled Context, Chunk ou derivados diretos. |
| R6 | **Recommendation preserva explicabilidade** | Toda recomendação declara fundamento nos sinais e no conhecimento de origem. |
| R7 | **Recommendation permanece independente de algoritmos específicos** | O contrato não depende de ranking, ML, LLM, prompt ou fornecedor. |
| R8 | **Recommendation preserva integralmente a rastreabilidade** | Toda saída reconstruível até Source via Intelligence → Assembly → … → Source. |
| R9 | **Recommendation não interpreta conhecimento bruto** | Interpretação é exclusiva de Knowledge Intelligence. |
| R10 | **Recommendation não pertence ao Learning Engine, Mentor IA nem Dashboard** | São consumidores; Recommendation é capability comum da Knowledge Layer. |
| R11 | **Uma capability; muitos consumidores** | Sem superfície divergente por LE, Mentor IA, Coach, Analytics etc. |
| R12 | **Scope é obrigatório** | Toda recomendação ocorre sob Workspace/Scope autorizado. |
| R13 | **Recommendation Outcome não é verdade** | Pacote efêmero; em conflito, o canônico publicado vence. |
| R14 | **Consumidores permanecem desacoplados da estrutura interna** | Recommendation oculta a cadeia; consumidores não a reimplementam. |
| R15 | **Consumidores permanecem desacoplados das políticas de recomendação** | Políticas internas não vazam como contrato de produto. |
| R16 | **Determinismo arquitetural** | O contrato é determinístico; mecanismos probabilísticos posteriores não o alteram. |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 8. Contratos Arquiteturais

### 8.1 Contrato de entrada (conceitual)

Knowledge Recommendation recebe:

- uma **intenção de recomendação** no Scope autorizado (perfil do consumidor / tipo de recomendação desejada);
- um **Intelligence Outcome** proveniente de Knowledge Intelligence.

Não recebe — e não interpreta como autoridade — Asset, path de arquivo, Index/Embedding brutos, Version não publicada, Chunk/Version/Document acessados diretamente, Assembled Context como substituto de Intelligence Outcome, estado do aluno como substituto de referências canônicas, nem sinais que não passaram por Knowledge Intelligence.

Knowledge Recommendation **não** formula a necessidade de descoberta no lugar de Search.  
Knowledge Recommendation **não** seleciona o conjunto no lugar de Retrieval.  
Knowledge Recommendation **não** organiza o contexto no lugar de Context Assembly.  
Knowledge Recommendation **não** interpreta o Assembled Context no lugar de Intelligence.  
Quando o fluxo de chamada parte do consumidor em Knowledge Recommendation, a interpretação ocorre **via** Intelligence, a organização **via** Context Assembly, a seleção **via** Retrieval e a localização **via** Search — nunca por contorno.

### 8.2 Contrato de saída (conceitual)

Knowledge Recommendation produz **Recommendation Outcome**: pacote efêmero de recomendações reutilizáveis — cada elemento vinculável a sinais de Intelligence e, por eles, a conhecimento canônico publicado.

Cada elemento do Outcome **deve** carregar, direta ou indiretamente:

- referência ao **Intelligence Outcome** (ou elementos dele) que fundamentam a recomendação;
- vínculo explicável ao conhecimento de origem (cadeia até Chunk / Version / Document / Source, via Intelligence → Assembly);
- **Scope** sob o qual foi autorizado;
- procedência de que a recomendação opera sobre conhecimento **publicado**.

Recommendation Outcome **nunca** contém:

- Asset;
- Version `draft` / `processing`;
- conhecimento não publicado;
- Index ou Embedding como “documento”;
- segunda verdade concorrente ao canônico;
- conhecimento criado ou reescrito pela Recommendation;
- acesso direto a Chunk/Version/Document como superfície;
- regras de negócio exclusivas do Learning Engine, Mentor IA ou Dashboard como verdade da Knowledge Layer;
- algoritmos ou scores internos como superfície obrigatória do contrato.

### 8.3 Contrato de autoridade

```
Em conflito:
  Canônico publicado (Chunk / Version / Document)
       vence
  qualquer projeção (Index / Embedding / outro derivado)
       vence
  qualquer Search Result / Retrieval Set / Assembled Context /
  Intelligence Outcome / Recommendation Outcome prévio
```

Knowledge Recommendation **não** promove recomendação a verdade.  
Knowledge Recommendation **não** autoriza consumo além da superfície publicada.  
Knowledge Recommendation **não** redefine interpretação, organização, seleção nem candidatura.

### 8.4 Contrato de superfície

- Consumidores externos **só** via Knowledge Services.
- Knowledge Recommendation interno **não** autoriza contorno de Publication, Search, Retrieval, Context Assembly ou Intelligence.
- Auditoria administrativa pode inspecionar trilha **sem** transformar auditoria em superfície de produto/IA.

### 8.5 Contrato de separação com Knowledge Intelligence

| Quem | Faz | Não faz |
|------|-----|---------|
| **Knowledge Intelligence** | Interpreta Assembled Context em sinais / insights / decisões | Recomenda como produto arquitetural |
| **Knowledge Recommendation** | Converte Intelligence Outcome em recomendações reutilizáveis | Interpreta conhecimento bruto ou organizado; localiza; seleciona; organiza |

Intelligence Outcome é **entrada** (sinais / interpretações).  
Recommendation Outcome é **saída** (recomendações reutilizáveis).

### 8.6 Contrato de separação com Context Assembly

| Quem | Faz | Não faz |
|------|-----|---------|
| **Context Assembly** | Organiza o selecionado em contexto coerente | Interpreta, produz sinais ou recomenda |
| **Knowledge Recommendation** | Recomenda a partir de sinais de Intelligence | Organiza, seleciona, localiza ou interpreta contexto |

Recommendation **não** consome Assembled Context diretamente.  
Recommendation consome **apenas** Intelligence Outcome.

### 8.7 Contrato de separação com consumidores

| Quem | Faz | Não faz |
|------|-----|---------|
| **Knowledge Recommendation** | Produz recomendações reutilizáveis, explicáveis e rastreáveis | Implementa regras pedagógicas do LE ou UX de Mentor IA / Dashboard |
| **Learning Engine / Mentor IA / Dashboard / etc.** | Consomem Outcomes e aplicam suas regras | Contornam Intelligence ou acessam canônico diretamente |

### 8.8 Contrato de explicabilidade

Toda recomendação produzida por Knowledge Recommendation deve ser:

1. **Explicável** — é possível declarar o fundamento nos sinais de Intelligence e no conhecimento de origem.
2. **Vinculável** — aponta ao Intelligence Outcome e, por ele, à cadeia canônica até Source.
3. **Auditável** — a trilha de recomendação não oculta a procedência.
4. **Não autoritária sobre a verdade** — a explicação não substitui o canônico.

Recomendação sem vínculo explicável aos sinais e ao conhecimento publicado **viola** o contrato.

### 8.9 Contrato de preservação da origem

Knowledge Recommendation recomenda **sem modificar a origem** do conhecimento.  
A cadeia de rastreabilidade permanece íntegra do Recommendation Outcome até Source.  
Nenhuma recomendação pode ocultar, substituir ou reescrever a procedência canônica.

---

## 9. Fluxo Arquitetural

### Cadeia normativa de recomendação / consumo

```
Consumidor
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
| Consumidor → Knowledge Recommendation | Intenção de recomendação entra pela capability de Recommendation (via Services) |
| Knowledge Recommendation → Knowledge Intelligence | Sinais / interpretações são obtidos; Recommendation não interpreta |
| Knowledge Intelligence → Knowledge Context Assembly | Contexto organizado é obtido; Intelligence não organiza |
| Knowledge Context Assembly → Knowledge Retrieval | Conjunto selecionado é obtido; Assembly não seleciona |
| Knowledge Retrieval → Knowledge Search | Candidatos são localizados; Retrieval não busca |
| Knowledge Search → Publication | Só o publicado é elegível à candidatura |
| Publication → Derived Artifacts | Superfície autorizada pode ser acelerada por projeções |
| Derived Artifacts → Chunk | Toda projeção resolve para unidade canônica |
| Chunk → Version | Chunk pertence a um instantâneo congelado |
| Version → Document | Instantâneo pertence à identidade de negócio |
| Document → Source | Identidade tem procedência rastreável |

### O papel de Knowledge Recommendation no fluxo

1. O consumidor solicita recomendações baseadas em conhecimento.
2. Knowledge Recommendation obtém **sinais / interpretações** exclusivamente via Knowledge Intelligence.
3. Knowledge Intelligence, por sua vez, obtém contexto via Context Assembly; Assembly obtém conjunto via Retrieval; Retrieval obtém candidatos via Search.
4. Knowledge Recommendation **converte** o Intelligence Outcome em Recommendation Outcome.
5. Em nenhum ponto Knowledge Recommendation cria, altera, despublica ou reescreve conhecimento.
6. Em nenhum ponto Knowledge Recommendation acessa diretamente Chunk, Version ou Document.
7. Em nenhum ponto Knowledge Recommendation executa busca, seleção, organização ou interpretação bruta.
8. Em nenhum ponto a origem do conhecimento é modificada; rastreabilidade e explicabilidade permanecem completas.
9. Recommendation utiliza interpretações produzidas pela Intelligence para gerar recomendações, **preservando integralmente** a rastreabilidade até o conhecimento de origem.

### Por que a recomendação nunca altera a cadeia canônica

1. **Verdade** — apenas Source → Document → Version → Chunk constitui conhecimento canônico.
2. **Citabilidade** — consumidores e Citations ancoram em Chunk/Version, não em Recommendation Outcome como verdade.
3. **Imutabilidade** — Version `ready` e seus Chunks não mudam; recomendações permanecem fundamentáveis.
4. **Procedência** — Source fecha a trilha de confiança e política de uso.
5. **Descartabilidade dos derivados e Outcomes** — projeções e Outcomes podem ser regenerados; o canônico não depende deles.
6. **Consistência entre consumidores** — todos recebem a mesma classe de referência via a cadeia Intelligence → Assembly.
7. **Prepared before consumed** — o recomendado já passou por Pipeline + Freeze + Publication + Search + Retrieval + Assembly + Intelligence.
8. **Separação de fases** — gestão de conhecimento, inteligência, recomendação e consumidores finais permanecem distintos.

Knowledge Recommendation que termina em derivado, Asset ou estrutura física **viola** o contrato.

Knowledge Recommendation que recomenda sem Intelligence Outcome **viola** o contrato.

Knowledge Recommendation que acessa Chunk/Version/Document diretamente **viola** o contrato.

Knowledge Recommendation que não consegue vincular a saída à origem **viola** o contrato.

Knowledge Recommendation que modifica a origem do conhecimento **viola** o contrato.

---

## 10. Relação com Knowledge Intelligence

```
Knowledge Recommendation
    ↓ (obtém sinais / interpretações)
Knowledge Intelligence  →  interpreta conhecimento organizado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Intelligence** | Única capability de interpretação; produz sinais / insights / decisões |
| **Papel de Recommendation** | Conversão de sinais em recomendações; nunca interpretação bruta |
| **Entrada** | Intelligence Outcome (efêmero) |
| **Saída** | Recommendation Outcome (efêmero) — recomendações reutilizáveis |
| **Sem Intelligence** | Não há Knowledge Recommendation legítima |
| **Autoridade** | Recommendation não redefine Intelligence; Intelligence não recomenda como este contrato |
| **Acesso ao canônico** | Recommendation **nunca** contorna Intelligence para Assembled Context / Chunk / Version / Document |
| **Tecnologia** | Algoritmos e mecanismos de recomendação permanecem em documentos posteriores |

Knowledge Intelligence **interpreta**.  
Knowledge Recommendation **recomenda**.

Fundir interpretação e recomendação **viola** a separação KL-06.1 / KL-06.2.

Este documento **realiza** a especialização prevista em KL-06.1 (“Recommendation Capability”) sem alterar o contrato de Intelligence.

---

## 11. Relação com Knowledge Context Assembly

```
Knowledge Recommendation
    ↓
Knowledge Intelligence
    ↓ (obtém contexto organizado)
Knowledge Context Assembly  →  organiza conhecimento recuperado
```

| Regra | Contrato |
|-------|----------|
| **Papel de Context Assembly** | Única capability de organização de contexto |
| **Papel de Recommendation** | Recomendação a partir de sinais; nunca organização |
| **Acesso** | Recommendation **não** consome Assembled Context diretamente |
| **Cadeia** | Recommendation → Intelligence → Context Assembly |
| **Sem Assembly** | Não há Intelligence legítima; portanto não há Recommendation legítima |
| **Autoridade** | Recommendation não redefine Assembly; Assembly não recomenda |
| **Acesso ao canônico** | Recommendation **nunca** contorna Assembly para Chunk/Version/Document |

Knowledge Context Assembly **organiza**.  
Knowledge Intelligence **interpreta**.  
Knowledge Recommendation **recomenda**.

Recommendation permanece **um nível acima** de Context Assembly, mediada integralmente por Intelligence.

---

## 12. Relação com Publication

```
Publication
    ↓
Knowledge Search
    ↓
Knowledge Retrieval
    ↓
Knowledge Context Assembly
    ↓
Knowledge Intelligence
    ↓
Knowledge Recommendation  →  recomenda apenas sobre conhecimento publicado (via a cadeia)
```

| Regra | Contrato |
|-------|----------|
| **Pré-condição** | Publication autorizou disponibilidade no Scope |
| **Entrada elegível** | Apenas Intelligence Outcomes cujos fundamentos estejam publicados `ready` |
| **Não publicado** | Fora de Recommendation — sem exceção por consumidor |
| **Retirada** | Item removido da superfície deixa de fundamentar Outcomes ativos |
| **Falha de publicação** | Recommendation não inventa nem antecipa consumo |
| **Autoridade** | Recommendation não publica e não republica |

Publication decide **se** o conhecimento pode ser consumido.  
Search decide **quais candidatos** existem na superfície.  
Retrieval decide **qual subconjunto** segue.  
Context Assembly decide **como organizar** esse subconjunto.  
Knowledge Intelligence decide **como interpretar** o contexto organizado.  
Knowledge Recommendation decide **como recomendar** a partir dos sinais — sem alterar autorização, recuperação nem interpretação.

Herdado de KL-04.4, KL-05.1–KL-05.3 e KL-06.1: **só o publicado fundamenta recomendação.**

---

## 13. Relação com Consumidores

```
Consumidor (LE / Mentor IA / Dashboard / Coach / …)
    ↓ (via Knowledge Services)
Knowledge Recommendation
    ↓
Knowledge Intelligence → … → Source
```

| Regra | Contrato |
|-------|----------|
| **Papel do consumidor** | Solicita recomendações e aplica regras próprias sobre o Outcome |
| **Papel de Recommendation** | Produz recomendações reutilizáveis, explicáveis e rastreáveis |
| **Desacoplamento estrutural** | Consumidor não conhece Chunk, Version, Document, Source nem derivados |
| **Desacoplamento de políticas** | Consumidor não conhece algoritmos nem políticas internas de recomendação |
| **Sem superfície divergente** | Mesmo contrato para todos os consumidores |
| **Learning Engine** | Consumidor privilegiado em volume, **não** owner da capability |
| **Mentor IA / Dashboard / Coach** | Consomem recomendações grounded; não contornam Intelligence |
| **Planejamento / Missões / Revisão / Flashcards** | Consomem recomendações sob o mesmo contrato |
| **Analytics** | Consome recomendações agregáveis; auditoria ≠ superfície de mutação |

Consumidores **nunca** implementam Knowledge Recommendation.  
Consumidores **nunca** acessam a cadeia canônica diretamente.  
Knowledge Recommendation **nunca** incorpora ownership pedagógico ou de produto.

---

## 14. Rastreabilidade

Todo elemento de Knowledge Recommendation deve permitir reconstruir:

```
Recommendation Outcome (elemento)
  → (fundamento em) Intelligence Outcome
    → (fundamento em) Assembled Context
      → (item originário em) Retrieval Set
        → (candidato originário em) Search Result
          → Chunk
            → Version (publicada, congelada)
              → Document
                → Source(s)
                → Workspace / Scope
          → (eventual) Derived Artifact usado apenas como meio em Search
          → Publication (elegibilidade vigente no momento da recomendação)
```

### Garantias

1. **Procedência** — de onde veio o conhecimento que fundamenta a recomendação.
2. **Interpretação** — que a recomendação se baseia em sinais de Knowledge Intelligence.
3. **Organização** — que o item passou por Context Assembly.
4. **Seleção** — que o item passou por Retrieval.
5. **Candidatura** — que o item passou por Search.
6. **Instantâneo** — qual Version fundamenta a recomendação (via a cadeia).
7. **Unidade** — qual Chunk ancora a referência (via a cadeia).
8. **Scope** — sob qual visibilidade foi autorizado.
9. **Independência do mecanismo** — a rastreabilidade canônica **não** depende de algoritmo de recomendação.
10. **Independência do derivado** — a trilha permanece válida se o derivado for descartado.
11. **Pós-consumo** — Citations futuras ligam ao uso sobre a Version/Chunk referenciados, não ao Recommendation Outcome como verdade.
12. **Origem intacta** — a recomendação não altera nem oculta a cadeia até Source.

Sem rastreabilidade até Source via Intelligence Outcome e a cadeia canônica, a recomendação viola o contrato da Knowledge Layer.

---

## 15. Explicabilidade

Explicabilidade é **obrigatória** e distinta da mera rastreabilidade:

| Dimensão | Exige |
|----------|-------|
| **Rastreabilidade** | Reconstruir *de onde* veio o conhecimento |
| **Explicabilidade** | Declarar *por que* a recomendação se fundamenta nos sinais e nesse conhecimento |

### Regras

1. Toda recomendação deve ser **vinculável** a elementos do Intelligence Outcome.
2. Toda recomendação deve permanecer **explicável** sem recorrer a estruturas internas ocultas ao consumidor.
3. Explicabilidade **não** autoriza expor Asset, Index bruto, storage físico ou algoritmos internos.
4. Explicabilidade **não** promove Recommendation Outcome a verdade canônica.
5. Consumidores podem enriquecer a apresentação da explicação; **não** podem romper o vínculo com sinais e origem.
6. Mecanismos probabilísticos usados *após* este contrato (documentos posteriores) **não** dispensam o vínculo explicável ao conhecimento publicado.

Recomendação inexplicável ou sem vínculo aos sinais e ao conhecimento de origem é **inválida** neste contrato.

---

## 16. Relação com Derived Artifacts, Chunk, Version, Document e Source

Knowledge Recommendation **não** possui relação direta de acesso com estes elos. A relação é **indireta e obrigatória** via Intelligence → Context Assembly:

```
Knowledge Recommendation
    ↓
Knowledge Intelligence
    ↓
Knowledge Context Assembly
    ↓
… → Chunk → Version → Document → Source
```

| Regra | Contrato |
|-------|----------|
| **Acesso direto** | Proibido a Chunk, Version, Document, Source e Derived Artifacts |
| **Chunk** | Âncora canônica via cadeia; Recommendation não o redefine nem o altera |
| **Version** | Instantâneo publicado referenciado via cadeia; Recommendation nunca versiona |
| **Document / Source** | Identidade e procedência preservadas via trilha; Recommendation não as gerencia |
| **Derived Artifacts** | Permanecem aceleração de Search; nunca verdade nem entrada direta de Recommendation |
| **Mutação** | Recommendation não cria, não edita e não invalida canônico nem derivados |
| **Autoridade** | Em conflito, canônico publicado vence Outcome e qualquer projeção |

Knowledge Recommendation recomenda **sobre** o canônico publicado **através** de Intelligence Outcome.  
Knowledge Recommendation **nunca** contorna a cadeia.

---

## 17. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Execução de Knowledge Recommendation (quando trilha for adotada) | Intenção de recomendação no Scope; não o algoritmo |
| Intelligence Outcome de entrada | Sinais / insights / decisões provenientes de Intelligence |
| Elementos do Recommendation Outcome | Recomendações produzidas |
| Vínculos de explicabilidade | Fundamento nos sinais e no conhecimento de origem |
| Itens excluídos por Scope/Publication | Negação de superfície — não erro de verdade |
| Tentativa de recomendar sem Intelligence / não publicado | Não retorna; trilha de negação se houver |
| Tentativa de acesso direto a Chunk/Version/Document | Violação; deve ser bloqueada e auditável |

### Regras de auditoria

1. Auditoria de Knowledge Recommendation **não** altera canônico nem derivados.
2. Recommendation Outcome é **efêmero**; trilha de auditoria, quando existir, é append-only e separada da verdade.
3. Auditoria **não** autoriza recomendação de não publicado.
4. Auditoria **não** autoriza recomendação sem Intelligence Outcome.
5. Detalhe operacional de logs/métricas fica para documentos posteriores — o contrato exige apenas que a recomendação seja auditável em termos de Scope, Publication, Intelligence, explicabilidade e referências canônicas.

---

## 18. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; Chunks imutáveis) — Recommendation não a enfraquece |
| **Publication** | Apenas superfície publicada fundamenta recomendação |
| **Knowledge Intelligence** | Apenas Intelligence Outcome é entrada legítima |
| **Context Assembly / Retrieval / Search** | Cadeia inferior intacta; Recommendation não a interfere |
| **Derivados** | Consistência eventual — projeções desalinhadas cedem ao canônico |
| **Entre consumidores** | Mesma elegibilidade canônica; recomendação adapta intenção, não a verdade |
| **Recommendation Outcome** | Snapshot efêmero; não compete com Version |
| **Scope** | Isolamento obrigatório |
| **Nothing is Duplicated** | Recommendation não cria segundo Document/Version/Chunk |
| **Determinismo arquitetural** | O contrato é estável; mecanismos probabilísticos posteriores não o redefinem |

Consistência de Knowledge Recommendation **não autoriza**:

- recomendar draft/processing “só para um consumidor”;
- tratar Index/Embedding como Document;
- acessar Chunk/Version/Document diretamente;
- interpretar, organizar, selecionar ou localizar dentro de Recommendation;
- alterar Chunks ou Versions;
- definir algoritmos de recomendação *como definição deste contrato*;
- incorporar regras exclusivas do Learning Engine, Mentor IA ou Dashboard;
- divergir regras de elegibilidade entre consumidores;
- cachear autoridade além da superfície publicada vigente;
- modificar a origem do conhecimento;
- produzir Outcome sem explicabilidade vinculável;
- consumir Assembled Context sem passar por Intelligence.

---

## 19. Extensibilidade e Preparação para Evolução

Knowledge Recommendation deve permanecer extensível **sem** alterar este contrato nem os contratos aprovados até KL-06.1.

### Especializações naturais (documentos posteriores)

Esta capability suporta naturalmente, **sem** reabrir contratos anteriores:

| Especialização futura | Relação com KL-06.2 |
|-----------------------|---------------------|
| **Recomendações adaptativas** | Especializam políticas sobre Outcomes; não alteram o contrato |
| **Recomendações personalizadas** | Aplicam estado do aluno *sobre* Outcomes; não redefinem Recommendation |
| **Recomendações baseadas em objetivos** | Especializam intenção de recomendação; não alteram a cadeia |
| **Recomendações para IA** | Consomem Outcomes para grounding de assistentes; não contornam Intelligence |
| **Recomendações para planejamento de estudos** | Especialização de consumidor; LE/Planejamento permanecem consumidores |
| **Outras capacidades de recomendação** | Implementam ou consomem este contrato; não o substituem |

Essas especializações **não devem alterar** o contrato arquitetural definido neste documento.

### Extensões permitidas (documentos posteriores)

- Novos tipos de recomendações sob o mesmo contrato.
- Metadados de explicabilidade **sem** mudar o destino canônico das referências.
- Novos consumidores da plataforma via Knowledge Services.
- Refinamento de Recommendation Outcome sem promover o pacote a entidade canônica.
- Algoritmos e mecanismos que **implementam** recomendação *sob* este contrato (sem redefine-lo).

### Extensões proibidas

- Criar entidade canônica “Recommendation Document” ou equivalente.
- Fazer derivado ser destino final da recomendação.
- Expor Asset ou storage físico.
- Acessar Chunk, Version ou Document diretamente.
- Consumir Assembled Context sem Knowledge Intelligence.
- Fundir Recommendation com Search, Retrieval, Context Assembly ou Intelligence.
- Fundir Recommendation com Learning Engine, Mentor IA ou Dashboard como ownership.
- Invertir dependências (Recommendation → Intelligence como autoridade invertida; Recommendation → Pipeline).
- Especializar o contrato por consumidor (“Recommendation do Coach” ≠ “Recommendation do LE”) como capabilities distintas que quebram o contrato comum.
- Acoplar o contrato a algoritmo, ML, LLM, prompt ou fornecedor específico.
- Permitir que Recommendation crie ou modifique conhecimento.
- Produzir recomendações sem explicabilidade vinculável à origem.

Novas especializações **implementam ou consomem** Knowledge Recommendation.  
Não a **substituem**.  
Não alteram os contratos definidos entre KL-01 e KL-06.1.

---

## 20. Invariantes

| # | Invariante |
|---|------------|
| I1 | Toda recomendação referencia conhecimento **publicado**. |
| I2 | Toda recomendação permanece rastreável até a **Source**. |
| I3 | Recomendações **nunca** alteram conhecimento. |
| I4 | Consumidores continuam **desacoplados** da estrutura interna da Knowledge Layer. |
| I5 | A capability permanece **independente** de tecnologias e implementações. |
| I6 | Knowledge Recommendation consome **exclusivamente** sinais da Knowledge Intelligence. |
| I7 | Knowledge Recommendation **nunca** acessa diretamente Chunk, Version ou Document. |
| I8 | Knowledge Recommendation nunca cria conhecimento canônico. |
| I9 | Knowledge Recommendation nunca modifica conhecimento canônico. |
| I10 | Knowledge Recommendation nunca realiza busca; candidatos vêm de Knowledge Search. |
| I11 | Knowledge Recommendation nunca realiza seleção; o conjunto vem de Knowledge Retrieval. |
| I12 | Knowledge Recommendation nunca organiza contexto; o contexto vem de Context Assembly. |
| I13 | Knowledge Recommendation nunca interpreta conhecimento bruto; interpretações vêm de Intelligence. |
| I14 | Knowledge Recommendation nunca publica, versiona ou faz cutover. |
| I15 | Knowledge Recommendation nunca gera embeddings neste contrato. |
| I16 | Knowledge Recommendation não define algoritmos de recomendação *como definição deste contrato*. |
| I17 | Knowledge Recommendation não implementa regras específicas do Learning Engine. |
| I18 | Knowledge Recommendation não implementa comportamentos do Mentor IA nem do Dashboard. |
| I19 | Toda recomendação é **explicável** e **vinculável** aos sinais e ao conhecimento de origem. |
| I20 | Recommendation Outcome nunca contém Asset. |
| I21 | Recommendation Outcome nunca é verdade canônica. |
| I22 | Scope é obrigatório em toda recomendação. |
| I23 | Em conflito, canônico publicado vence qualquer projeção ou Outcome. |
| I24 | A cadeia Consumidor → Recommendation → Intelligence → Context Assembly → Retrieval → Search → Publication → … → Source nunca é invertida. |
| I25 | Knowledge Recommendation nunca interfere na recuperação nem na interpretação do conhecimento. |
| I26 | Consumidores permanecem desacoplados das políticas internas de recomendação. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 21. Dependências

Dependência explícita e unidirecional:

```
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

### Leitura normativa

| Elo | Significado |
|-----|-------------|
| Recommendation → Intelligence | Sem sinais interpretados, não há recomendação legítima |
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

- Knowledge Intelligence **não** depende de Knowledge Recommendation para interpretar.
- Context Assembly **não** depende de Knowledge Recommendation para organizar.
- Retrieval **não** depende de Knowledge Recommendation para selecionar.
- Search **não** depende de Knowledge Recommendation para localizar.
- Publication **não** depende de Knowledge Recommendation para existir.
- Chunk / Version / Document / Source **não** dependem de Recommendation Outcome para serem verdade.
- Derived Artifacts **não** dependem de Recommendation Outcome para serem válidos como projeção regenerável.
- Consumidores **não** invertem o fluxo acessando Chunk/Index/Intelligence internos diretamente.
- Knowledge Recommendation **não** alimenta Pipeline nem redefine Freeze.
- Knowledge Recommendation **depende** de Knowledge Intelligence; Knowledge Intelligence **não** depende de Knowledge Recommendation.
- Knowledge Recommendation **não** interfere na recuperação (Search / Retrieval / Assembly) nem na interpretação (Intelligence).

Knowledge Recommendation é **dependente**.  
A cadeia canônica, Publication, Search, Retrieval, Context Assembly e Knowledge Intelligence são **independentes** de Knowledge Recommendation.

---

## 22. Mapa de Ownership

Alinhado a KL-02A / KL-04.x / KL-05.x / KL-06.1 (sem alteração de ownership canônico):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Recomendação a partir de sinais (capability) | Knowledge Recommendation | LE; Mentor IA; Dashboard; Coach; Analytics como implementador |
| Recommendation Outcome (efêmero) | Knowledge Recommendation via Knowledge Services | Storage como verdade; LE |
| Interpretação / Intelligence Outcome | Knowledge Intelligence (KL-06.1) | Recommendation como intérprete |
| Organização / Assembled Context | Context Assembly (KL-05.3) | Recommendation como organizador |
| Seleção / Retrieval Set | Retrieval (KL-05.2) | Recommendation como seletor |
| Localização / candidatos | Search (KL-05.1) | Recommendation como buscador |
| Publication / superfície | Storage / Administration (Publication) | Recommendation como autorizador |
| Chunk / Version / Document / Source | Storage (canônico) | Recommendation |
| Artefatos Derivados (projeção) | Conforme KL-04.3 — **produção** fora deste contrato | Outcome como dono do derivado |
| Consumo | Consumption via Knowledge Services | Contorno físico; Index bruto; Chunk direto |
| Regras pedagógicas | Learning Engine | Knowledge Recommendation |
| Comportamentos de Mentor IA / Dashboard / Coach | Respectivos consumidores | Knowledge Recommendation |
| Algoritmos de recomendação | Documentos posteriores / produto | Este contrato como motor de algoritmo |

Este documento **não** reatribui produção de Index/Embedding, localização, seleção, organização, interpretação ou publicação a Knowledge Recommendation.

---

## 23. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Knowledge Recommendation como capability arquitetural de **recomendação**.
- Separação Search (localizar) × Retrieval (selecionar) × Context Assembly (organizar) × Intelligence (interpretar) × Recommendation (recomendar).
- Princípios R1–R16.
- Responsabilidades e limites (incluindo o que Recommendation **não** faz).
- Fluxo Consumidor → Recommendation → Intelligence → Context Assembly → Retrieval → Search → Publication → Derived Artifacts → Chunk → Version → Document → Source.
- Relação com Knowledge Intelligence, Context Assembly, Publication e consumidores.
- Rastreabilidade e explicabilidade obrigatórias.
- Invariantes I1–I26.
- Dependência unidirecional (nunca invertível).
- Desacoplamento dos consumidores da estrutura interna e das políticas de recomendação.
- Independência tecnológica e algorítmica do contrato.
- Pertencimento à Knowledge Layer — não ao LE, Mentor IA ou Dashboard.
- Preparação para especializações futuras sem reabrir KL-01–KL-06.1.

### Explicitamente aberto (documentos posteriores)

- Algoritmos de recomendação.
- Modelos de machine learning.
- LLMs e prompts.
- Políticas finas de ranking e scoring.
- Recomendações adaptativas, personalizadas, baseadas em objetivos, para IA e para planejamento.
- APIs, endpoints, schemas de serviço.
- Implementação e tecnologia.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership, versionamento ou persistência;
- alterar Pipeline, Chunk, Derived Artifacts, Publication, Search, Retrieval, Context Assembly ou Intelligence;
- fazer Knowledge Recommendation produzir ou modificar conhecimento;
- fazer Knowledge Recommendation acessar Chunk, Version ou Document diretamente;
- fazer Knowledge Recommendation realizar busca, seleção, organização ou interpretação bruta;
- fazer Knowledge Recommendation publicar ou versionar;
- fazer Knowledge Recommendation gerar embeddings neste contrato;
- fazer Knowledge Recommendation consumir Assembled Context sem Intelligence;
- acoplar o contrato a algoritmo, ML, LLM, prompt ou fornecedor específico;
- fundir Recommendation com Learning Engine, Mentor IA ou Dashboard como ownership;
- criar superfície divergente por consumidor que quebre o contrato comum;
- inverter Recommendation ← Intelligence ou Recommendation ← cadeia canônica;
- produzir recomendações sem explicabilidade vinculável à origem;
- modificar a origem do conhecimento sob o pretexto de recomendação;
- interferir na recuperação ou na interpretação do conhecimento.

---

## 24. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-06.2 |
|------------------|------------------------|
| Algoritmos de recomendação | Implementam recomendação *sob* este contrato; não o substituem |
| Mecanismos de IA (LLM / ML / prompts) | Podem implementar especializações *sob* este contrato; não o redefinem |
| Recomendações adaptativas / personalizadas / por objetivos | Especializam intenção e políticas; não alteram a cadeia nem o contrato |
| Learning Engine Integration (KL-08) | LE só via Services; regras pedagógicas fora deste contrato |
| AI Assistants / Mentor IA | Consomem Recommendation Outcomes; nunca contornam Intelligence |
| Analytics / Personalization | Consomem recomendações; não reabrem fundação |
| Services (KL-07) | Expõem Recommendation; nunca retornam Asset/Index/Chunk bruto |
| Architecture Gate (KL-10) | Verifica R1–R16, I1–I26 e a cadeia de dependências |

---

## 25. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Algoritmos de recomendação
- Modelos de machine learning
- LLMs
- Prompts
- APIs / endpoints
- Implementação
- Tecnologias / fornecedores
- Políticas finas de ranking / scoring
- Personalização operacional
- Estado do aluno como parte do contrato canônico

### O que documentos posteriores devem fazer

Subordinar toda política de recomendação, todo algoritmo e todo consumidor a este contrato — **sem** reabrir Knowledge Intelligence, Context Assembly, Retrieval, Search, Publication, Derived Artifacts, Chunk, Pipeline, persistência ou domínio.

---

## 26. Síntese Canônica

Knowledge Recommendation é a **capability de recomendação** da Knowledge Layer:

- sucede Knowledge Intelligence (KL-06.1);
- **transforma** sinais produzidos pela Intelligence em recomendações reutilizáveis;
- **consome exclusivamente** Intelligence Outcome;
- **nunca** acessa diretamente Chunk, Version ou Document;
- **nunca** modifica conhecimento canônico;
- **nunca** localiza, seleciona, organiza ou interpreta conhecimento bruto;
- **nunca** publica, versiona ou gera embeddings;
- **não define algoritmos** e **não pertence** ao Learning Engine, Mentor IA nem Dashboard;
- preserva **explicabilidade** e **rastreabilidade** completas até Source;
- permanece **independente** de tecnologias e implementações;
- desacopla consumidores da estrutura interna e das políticas de recomendação;
- oferece **um** contrato reutilizável a Learning Engine, Mentor IA, Dashboard, Coach, Planejamento de Estudos, Missões, Revisão Espaçada, Flashcards, Analytics e futuras capabilities;
- prepara especializações futuras sem alterar os contratos KL-01–KL-06.1.

```
Consumidor
    ↓
Knowledge Recommendation    ← recomenda (não busca; não seleciona; não organiza; não interpreta; não altera)
    ↓
Knowledge Intelligence      ← interpreta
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
     cadeia canônica (fundamento obrigatório de toda recomendação — via Intelligence → Assembly)
```

Separação congelada:

| Capability | Responsabilidade |
|------------|------------------|
| **Search** | Localizar conhecimento |
| **Retrieval** | Selecionar conhecimento |
| **Context Assembly** | Organizar conhecimento para consumo |
| **Knowledge Intelligence** | Interpretar conhecimento organizado |
| **Knowledge Recommendation** | Transformar interpretações em recomendações reutilizáveis |

Este documento estabelece o **contrato arquitetural oficial da Capability Knowledge Recommendation** e é base obrigatória para toda transformação de interpretações da Knowledge Intelligence em recomendações reutilizáveis, explicáveis e rastreáveis — preservando integralmente a fundação arquitetural da Knowledge Layer e mantendo completa separação entre **gestão de conhecimento**, **inteligência**, **recomendação** e **consumidores finais**.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-06.2 — Knowledge Recommendation Capability*
