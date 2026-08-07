# KL-04.2 — Chunk Domain Architecture

Documento canônico do **contrato arquitetural do Chunk** da Knowledge Layer do Mentor Concursos.

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../architecture/ARCHITECTURE_FREEZE_REVIEW.md`](../architecture/ARCHITECTURE_FREEZE_REVIEW.md) (KL-02B)
- [`../persistence/PERSISTENCE_STRATEGY.md`](../persistence/PERSISTENCE_STRATEGY.md) (KL-03.1)
- [`../persistence/LOGICAL_PERSISTENCE_MODEL.md`](../persistence/LOGICAL_PERSISTENCE_MODEL.md) (KL-03.2)
- [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3)
- [`./INGESTION_PIPELINE_ARCHITECTURE.md`](./INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1)

**Não altera** domínio, Aggregates, ownership, cardinalidades nem entidades.  
**Não modifica** o pipeline de ingestão nem o modelo de persistência.  
**Não descreve** etapa de pipeline, algoritmo de segmentação, APIs, implementação, tecnologias, bancos nem fornecedores.

Define o **papel arquitetural do Chunk** como unidade canônica de conhecimento da Knowledge Layer — referência obrigatória para todo componente que produz, consome ou deriva conhecimento.

Este documento **não** é um contrato de chunking. É o contrato do **conceito Chunk** na arquitetura operacional.

---

## 1. Objetivo

### Missão

Estabelecer o Chunk como o **principal contrato arquitetural da camada operacional** da Knowledge Layer: a menor unidade persistente de conhecimento utilizada por busca, citação, recuperação, inteligência e publicação — sem confundir Chunk com mecanismo de busca, de IA, de indexação ou de publicação.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Um único conceito canônico de Chunk em todos os artefatos posteriores.
2. Rastreabilidade completa Chunk → Version → Document → Source.
3. Independência do Chunk em relação a Search, Intelligence, Index e Publication.
4. Imutabilidade dos Chunks após o Freeze da Version.
5. Derivados que referenciam Chunks sem redefinir o conceito.
6. Reprocessamentos que criam novos Chunks via novas Versions — nunca mutação in-place.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Etapa do pipeline de ingestão | Orquestração pertence a KL-04.1 |
| Especificação de segmentação | Tamanho, overlap, heurísticas e NLP ficam para documentos posteriores |
| Modelo de persistência | Já congelado em KL-03.x |
| Extensão do domínio | Entidades e Aggregates já congelados em KL-02 / KL-02A / KL-02B |
| Contrato de Search, RAG ou Embedding | Esses componentes **consomem** Chunk; não o definem |

### Relação com a Knowledge Layer

```
Source → Document → Version → Chunk   ← cadeia canônica (este documento fecha o elo Chunk)
                                      ↓
                    Embedding / Index / Summary / Graph-view / Citation
                                      ↓
                    Search / Intelligence / Publication / Consumption
```

O Chunk é o ponto em que o conhecimento deixa de ser apenas instantâneo versionado e passa a ser **unidade operacional recuperável e citável** — ainda dentro do canônico, ainda sob ownership de Storage via Aggregate Version.

---

## 2. Propósito Arquitetural do Chunk

O Chunk existe para:

1. **Materializar** uma divisão lógica do conhecimento de uma Version, independentemente do formato de origem.
2. **Preservar** contexto suficiente para interpretação sem exigir o Asset.
3. **Preservar** rastreabilidade completa até a Source.
4. **Servir** como origem comum de Citations e de todos os artefatos derivados.
5. **Servir** como unidade básica de recuperação de conhecimento na Knowledge Layer.
6. **Isolar** o canônico dos mecanismos que o projetam (busca, IA, índice, publicação).

O Chunk **não** existe para:

- representar arquivo, página ou path;
- carregar ranking, score ou política de missão;
- embutir vetores, índices ou resumos como parte de si;
- substituir Document, Version, Concept ou Topic;
- expor Asset a consumidores.

### Posição na verdade canônica

A verdade canônica da Knowledge Layer permanece:

**Source → Document → Version → Chunk**

O Chunk é o **elo final** dessa cadeia. Tudo que estiver abaixo dele é derivado, projeção ou consumo — nunca autoridade sobre o significado do Chunk.

---

## 3. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam os imutáveis de KL-01/KL-02 e a orquestração de KL-04.1.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| C1 | **Unidade canônica de conhecimento** | Chunk é a menor unidade persistente de conhecimento utilizada pela Knowledge Layer. |
| C2 | **Divisão lógica, não física** | Chunk representa divisão lógica do conhecimento, independentemente do formato de origem. |
| C3 | **Rastreabilidade completa** | Todo Chunk preserva caminho até Version, Document e Source. |
| C4 | **Contexto suficiente** | Todo Chunk carrega contexto interpretável sem Asset e sem derivados. |
| C5 | **Independente de Search** | Mecanismos de busca utilizam Chunk; não definem o que Chunk é. |
| C6 | **Independente de Intelligence** | Mecanismos de IA utilizam Chunk; não reescrevem nem redefinem Chunk. |
| C7 | **Independente de indexação** | Índices projetam Chunks; não os substituem. |
| C8 | **Independente de Publication** | Publicação libera consumo de Versions com Chunks; não cria outro conceito de unidade. |
| C9 | **Origem comum dos derivados** | Embedding, Index, Summary, Graph-view e Citation referenciam Chunk; nunca o inverso como verdade. |
| C10 | **Pertence exclusivamente a uma Version** | Nenhum Chunk é compartilhado entre Versions; nenhum Chunk muda de Version. |
| C11 | **Congela com a Version** | Após Freeze (`ready`), Chunks são imutáveis. |
| C12 | **Sem ciclo de vida independente** | Nascimento, ativação, retirada de índices ativos e remoção lógica seguem a Version. |
| C13 | **Append-only sob reprocessamento** | Novas Versions sempre originam novos Chunks; nunca “corrigir” Chunks de Version `ready`. |
| C14 | **Derivados não redefinem Chunk** | Embeddings, índices, grafos, resumos, citações e futuras estruturas derivadas apenas utilizam Chunk como referência canônica. |

---

## 4. Responsabilidades

### O Chunk é responsável por

| Responsabilidade | Escopo |
|------------------|--------|
| Representar unidade persistente de conhecimento | Conteúdo preparado e estável da Version |
| Preservar contexto | Fragmento interpretável sem Asset |
| Preservar rastreabilidade | Vínculo exclusivo à Version (e, por ela, a Document e Source) |
| Servir de origem para Citation | Âncora tipicamente citável do conhecimento usado |
| Servir de origem para artefatos derivados | Embedding, Index, Summary, Graph-view e futuros derivados |
| Servir de unidade básica de recuperação | Item canônico recuperável via Knowledge Services |

### O Chunk não é responsável por

| Fora de escopo | Dono correto |
|----------------|--------------|
| Algoritmos de busca | Search |
| Ranking / relevância | Search |
| Embeddings | Search / Intelligence (derivado) |
| IA / grounding operacional | Intelligence / Consumption (consomem Chunk) |
| Sumarização | Intelligence (Summary derivado) |
| Publicação / cutover | Publication / Storage (Version / Document) |
| Renderização / UI | Produto |
| Mecanismos de recuperação (engines) | Search / Consumption |
| Segmentação / overlap / tokens | Documentos posteriores de processamento |
| Prioridade de estudo / mastery | Learning Engine |
| Substituir Concept ou Topic | Organization / Intelligence |

---

## 5. Limites de Responsabilidade

### Dentro do limite do Chunk

- Identidade estável dentro da Version.
- Conteúdo preparado da unidade.
- Posição lógica no instantâneo da Version (quando o domínio a exige).
- Metadados de fragmento necessários à interpretação e citação.
- Pertencer exclusivamente a uma Version.

### Fora do limite do Chunk

- Decidir elegibilidade de Source.
- Criar ou promover Document / Version.
- Congelar Version (Freeze é ato da Version).
- Gerar ou regenerar derivados.
- Montar Retrieval Context ou Search Result (consomem Chunks).
- Definir Scope, Workspace ou Collection.
- Apontar para Asset ou path físico.

### Fronteira com o Aggregate Version

Chunks são **composição** do Aggregate Version (KL-02 §6.2).  
O limite transacional de preparação e Freeze permanece na Version.  
O Chunk não é Aggregate Root.  
O Chunk não possui ownership independente.

---

## 6. Identidade do Chunk

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Identidade estável do fragmento **dentro de uma Version** |
| **Escopo de unicidade** | Local à Version; nunca identidade global compartilhada entre Versions |
| **Estabilidade** | Após criação na preparação, a identidade não migra para outra Version |
| **Citabilidade** | Citation tipicamente referencia a identidade do Chunk + Version concreta |
| **Não-identidade** | Posição sozinha não substitui identidade; conteúdo sozinho não é identidade; Embedding não é identidade |

Regras:

1. Dois Chunks de Versions distintas nunca são o “mesmo” Chunk, mesmo que o conteúdo textual coincida.
2. Reprocessamento que altera segmentação produz **novas identidades** em **nova Version**.
3. Regeneração de Embedding **não** cria novo Chunk.
4. Cutover de `Document.current_version` **não** altera identidades de Chunks históricos.

---

## 7. Ownership

Ownership operacional herda KL-02 / KL-02A e não é alterado por este documento.

| Papel | Ator |
|-------|------|
| **Owner canônico** | Storage (via Aggregate Version) |
| **Quem cria** | Ingestion (preparação / chunking) sob Storage |
| **Quem modifica** | Ninguém após Version `ready`; antes do Freeze, apenas no ciclo de preparação da mesma Version |
| **Quem consome** | Search, Intelligence, Consumption, geradores via Knowledge Services |
| **Quem arquiva / retira de índices ativos** | Com a Version (Search/Administration conforme estado) |
| **Quem remove** | Com a Version; não removido isoladamente se citado |

Proibições de ownership:

- Search não é dono do Chunk.
- Intelligence não é dono do Chunk.
- Publication não é dono do Chunk.
- Learning Engine não cria, edita nem possui Chunk.
- Derivados não adquirem ownership do Chunk ao referenciá-lo.

---

## 8. Relação com Source

```
Source
  ↓ autoriza / provenance
Document
  ↓
Version
  ↓
Chunk
```

| Regra | Significado |
|-------|-------------|
| Chunk **não** aponta diretamente a Source como ownership | Procedência flui pela cadeia canônica |
| Todo Chunk é rastreável até Source | Via Version → Document → Source |
| Source não contém Chunks | Source é procedência, não composição de conhecimento |
| Indelegibilidade de Source bloqueia novos Chunks | Não invalida Chunks já congelados de Versions históricas citáveis |

O Chunk preserva a garantia arquitetural: **nenhum conhecimento operacional existe sem procedência**.

---

## 9. Relação com Document

| Regra | Significado |
|-------|-------------|
| Chunk pertence a Document **somente via Version** | Nunca composição direta Document → Chunk |
| Document não embute Chunks | Chunks vivem no Aggregate Version |
| Um Document possui N Versions; cada Version possui seus Chunks | Sem compartilhamento entre Versions |
| Soft delete / depreciação do Document | Não autoriza mutação de Chunks; Citations históricas preservam referência |
| `current_version` do Document | Seleciona qual conjunto de Chunks é “atual” para consumo de current — sem reescrever históricos |

Invariante herdada: **1 Chunk ⊂ 1 Version ⊂ 1 Document**.

---

## 10. Relação com Version

Esta é a relação **definitiva** do Chunk.

| Regra absoluta | Enunciado |
|----------------|-----------|
| Pertinência exclusiva | Chunk pertence exclusivamente a uma Version |
| Sem compartilhamento | Chunk nunca é compartilhado entre Versions |
| Sem migração | Chunk nunca muda de Version |
| Freeze | Chunk deixa de sofrer alterações quando a Version é congelada (`ready`) |
| Novas Versions | Sempre originam novos Chunks |
| Ciclo de vida | Chunk não possui ciclo de vida independente da Version |
| Existência | Nenhum Chunk existe sem Version |
| Remoção lógica | Nenhum Chunk pode sobreviver à remoção lógica da Version como unidade órfã consumível |
| Conjunto congelado | Toda Version congelada possui um conjunto imutável de Chunks |

### Antes do Freeze

- Chunks podem ser materializados e ajustados **somente** no âmbito da preparação da Version intermediária.
- Não são superfície de consumo de produto/IA.

### Após o Freeze

- Conjunto de Chunks é imutável.
- Conteúdo, posição e identidade dos Chunks não mudam.
- Qualquer correção exige **nova Version** + **novos Chunks**.

---

## 11. Relação com Citation

| Regra | Significado |
|-------|-------------|
| Citation referencia Version concreta | Obrigatório (KL-02) |
| Citation tipicamente referencia Chunk | Âncora fina do conhecimento usado |
| Toda Citation que aponta Chunk aponta Chunk válido | Pertencente à Version citada |
| Citation nunca aponta Asset | Asset permanece fora da superfície de consumo |
| Citation nunca aponta “current” abstrato | Sempre Version (e tipicamente Chunk) concretos |
| Citation é imutável | Não muta o Chunk; não é alterada quando Version deixa de ser current |
| Chunk é origem, Citation é uso | O sentido da dependência é Chunk → Citation (referência), nunca Citation redefine Chunk |

Citation **não** é derivado de projeção técnica; é artefato de consumo/rastreabilidade. Ainda assim, **depende** do Chunk/Version e **nunca** os modifica.

---

## 12. Relação com Artefatos Derivados

Derivados utilizam Chunk como referência canônica. **Nunca** redefinem o conceito de Chunk.

```
Chunk ──▶ Embedding
Chunk ──▶ Search Index
Chunk ──▶ Summary
Chunk ──▶ Graph View
Chunk ──▶ Citation
```

| Derivado | Relação com Chunk |
|----------|-------------------|
| **Embedding** | Representação semântica derivada de exatamente um Chunk; inexistente sem Chunk |
| **Search Index** | Projeção para recuperação; entradas referenciam Chunks `ready` no Scope |
| **Summary** | Síntese ancorada em Citations → Version/Chunk; não substitui Chunks |
| **Graph View** | Visão relacional que pode referenciar Chunks; nunca aponta Asset; não muta Chunk |
| **Futuros derivados** | Mesma regra: referenciam Chunk; regeneráveis; sem autoridade canônica |

Regras transversais:

1. Derivados **nunca** modificam Chunks.
2. Falha ou atraso em derivados **não** invalida Chunks de Version `ready`.
3. Rebuild de derivado **prefere** regenerar a partir de Chunks intactos.
4. Se Chunks estiverem ausentes ou corrompidos no canônico → **nova Version** (re-ingestão), nunca “consertar” ready.
5. Em conflito de verdade, **Version `ready` + Chunks** vencem Index / Embedding / Summary.

---

## 13. Relação com Search

| Search pode | Search não pode |
|-------------|-----------------|
| Recuperar Chunks `ready` no Scope | Redefinir o que é um Chunk |
| Ordenar / rankear projeções de Chunks | Mutar conteúdo ou identidade de Chunk |
| Manter Index derivado de Chunks | Tratar Index como verdade canônica |
| Expor Search Result com Chunks + metadados | Expor Asset ou path |
| Retirar Chunks de índices ativos quando Version sai de circulação | Apagar Chunk canônico como efeito colateral de reindexação |

Search **depende** de Chunk. Chunk **não depende** de Search.

---

## 14. Relação com Intelligence

| Intelligence pode | Intelligence não pode |
|-------------------|------------------------|
| Consumir Chunks via Services / Retrieval Context | Acessar Asset diretamente |
| Gerar derivados (Embedding, Summary, Relations) a partir de Chunks | Alterar Chunks congelados |
| Usar Chunk como grounding | Inventar unidade alternativa de conhecimento “para a IA” |
| Ligar Concepts/Topics a Chunks via Relation | Substituir Chunk por Concept |

Intelligence **depende** de Chunk. Chunk **não depende** de Intelligence.

---

## 15. Relação com Publication

| Publication pode | Publication não pode |
|------------------|----------------------|
| Liberar consumo de Version `ready` (com seu conjunto de Chunks) | Criar Chunks |
| Registrar trilha de publicação (quando adotada) | Mutar Chunks no cutover |
| Coordenar visibilidade no Scope | Tratar publicação como re-segmentação |
| Deprecar / arquivar visibilidade | Remover Chunks citados no fluxo padrão |

Cutover de `current_version` **não** reescreve Chunks.  
Publication **depende** de Version+Chunks prontos. Chunk **não depende** de Publication para existir no canônico — mas só se torna consumível segundo os critérios de publicação já definidos em KL-04.1.

---

## 16. Ciclo de Vida

O ciclo de vida do Chunk é **subordinado** ao da Version (KL-02A.2).

```
Version em preparação
        ↓
Chunk nascido (materializado na preparação)
        ↓
(opcional) indexado / embutido  ← derivados; não alteram o Chunk
        ↓
ativo (Version ready + Scope)
        ↓
fora dos índices ativos (Version depreciada / supersedida / fora de current)
        ↓
referenciável por Citation histórica
```

| Fase | Estado do Chunk | Consumo |
|------|-----------------|---------|
| Preparação | Existe na Version intermediária | **Não** consumível por produto/IA |
| Freeze | Congelado com a Version `ready` | Elegível conforme Scope e publicação |
| Ativo | Version ready no Scope | Unidade de Search / Citation / Retrieval |
| Fora de índices ativos | Version depreciada / não current | Fora de Search ativa; Citations históricas válidas |
| Remoção lógica da Version | Segue política da Version | Sem existência órfã consumível |

Transições **proibidas**:

- migrar Chunk entre Documents ou Versions;
- editar in-place após Freeze;
- existir sem Version;
- “reabrir” Chunk de Version `ready` para correção;
- ciclo de vida próprio desacoplado da Version.

---

## 17. Rastreabilidade

Todo Chunk deve permitir reconstruir:

```
Chunk
  → Version (obrigatória, exclusiva)
    → Document (obrigatório)
      → Source(s) (obrigatória a procedência elegível do Document)
      → Workspace / Scope (via Document)
```

Garantias:

1. Procedência: de onde veio o conhecimento.
2. Instantâneo: em qual Version é válido.
3. Unidade: qual fragmento foi recuperado ou citado.
4. Auditoria de uso: Citations apontam Version (+ tipicamente Chunk) concretos.
5. Independência de derivados: rastreabilidade não depende de Index ou Embedding.

Sem rastreabilidade até Source, o Chunk viola o contrato da Knowledge Layer.

---

## 18. Invariantes Arquiteturais

Invariantes **obrigatórias** (herdam e operacionalizam KL-02 / KL-02A / KL-03 / KL-04.1):

| # | Invariante |
|---|------------|
| I1 | Todo Chunk pertence exatamente a uma Version. |
| I2 | Nenhuma Version congelada possui conjunto mutável de Chunks. |
| I3 | Nenhum Chunk existe sem Version. |
| I4 | Nenhum Chunk pode sobreviver à remoção lógica da Version como entidade órfã consumível. |
| I5 | Chunks congelados são imutáveis. |
| I6 | Derivados nunca modificam Chunks. |
| I7 | Toda Citation que referencia Chunk referencia um Chunk válido da Version citada. |
| I8 | Todo artefato derivado que ancora conhecimento referencia Chunks (e/ou Versions) válidos. |
| I9 | Chunk nunca é compartilhado entre Versions. |
| I10 | Chunk nunca muda de Version. |
| I11 | Novas Versions sempre originam novos Chunks. |
| I12 | Chunk não possui ciclo de vida independente da Version. |
| I13 | Chunk é a menor unidade persistente de conhecimento utilizada pela Knowledge Layer. |
| I14 | Embedding nunca existe sem Chunk. |
| I15 | Chunk nunca aponta a Asset como superfície de consumo. |

Violação de qualquer invariante acima é **defeito arquitetural**, não detalhe de implementação.

---

## 19. Impacto do Versionamento

| Evento de Version | Efeito sobre Chunks |
|-------------------|---------------------|
| VersionCreated (intermediária) | Espaço para materializar novos Chunks |
| Persistência / preparação | Chunks nascem só nesta Version |
| Freeze (`ready`) | Conjunto de Chunks congela definitivamente |
| Cutover (`current`) | Muda qual conjunto é atual; históricos intactos |
| VersionSuperseded | Chunks da ex-current permanecem citáveis |
| Depreciação | Chunks saem de índices ativos; permanecem referenciáveis |
| Nova revisão / retificação | **Nova Version** + **novos Chunks**; Version anterior intocada |

Consequência arquitetural:

> Versionamento é o único mecanismo legítimo de evolução do conhecimento segmentado.  
> Não existe “editar Chunk publicado”. Existe “publicar nova Version com novos Chunks”.

---

## 20. Comportamento Durante Reprocessamentos

Alinha-se a KL-04.1 (reprocessamento append-only).

| Cenário | Comportamento sobre Chunks | Proibido |
|---------|----------------------------|----------|
| **A — Reexecução de Job falho** (Version ainda não ready) | Pode rematerializar Chunks da Version intermediária sob as regras de preparação | Publicar intermediários; vazar Asset |
| **B — Republicação / re-chunk / re-normalização** | Sempre **nova Version** com **novos Chunks** | Mutar Chunks de Version `ready` |
| **C — Rebuild de derivados** | Regenera Embedding/Index/Summary a partir de Chunks intactos | Reescrever Chunks; tratar rebuild como nova verdade canônica |
| **D — Correção de conteúdo publicado** | Nova Version + novos Chunks + Freeze + cutover controlado | Patch in-place no ready |

Princípios de reprocessamento:

1. Append-only no canônico.
2. Identidades antigas permanecem válidas para Citation.
3. Coincidência de texto entre Versions **não** unifica Chunks.
4. Derivados obsoletos são regenerados ou descartados; Chunks `ready` não.
5. Nenhuma Annotation, Collection membership, Search ou curadoria altera Chunks congelados.

---

## 21. Cadeia Canônica e Sentido das Dependências

### Cadeia canônica (obrigatória)

```
Source
  ↓
Document
  ↓
Version
  ↓
Chunk
```

Esta cadeia constitui o **eixo canônico** da Knowledge Layer.  
Não pode ser invertida, encurtada (Chunk sem Version) nem contornada (Chunk direto de Source/Asset).

### Dependências descendentes (obrigatórias no sentido)

```
Chunk → Embedding
Chunk → Search Index
Chunk → Summary
Chunk → Graph View
Chunk → Citation
Chunk → Search
Chunk → Intelligence
Chunk → Publication
```

Todos os demais componentes **dependem** do Chunk.  
O Chunk **não depende** deles.

O sentido da dependência **nunca** poderá ser invertido:

- Search não define Chunk.
- Intelligence não define Chunk.
- Index não define Chunk.
- Publication não define Chunk.
- Embedding não define Chunk.

---

## 22. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo (documentos posteriores)

- Tamanho de Chunk
- Número de tokens
- Overlap
- Algoritmos de segmentação
- NLP
- IA (como técnica)
- OCR
- Parsing
- Formatos de origem (qualquer formato concreto)
- Heurísticas de segmentação
- Estratégias de recuperação / RAG operacional
- APIs, endpoints, schemas físicos, escolha tecnológica

### O que documentos posteriores devem fazer

| Documento futuro | Como deve usar KL-04.2 |
|------------------|------------------------|
| Detalhe de chunking / processamento | Produz Chunks que obedecem este contrato; não redefine Chunk |
| Embeddings | Derivam de Chunk; nunca sem Chunk |
| Indexação | Projeta Chunks; não os substitui |
| Search (KL-05) | Consome Chunks `ready`; ranking não altera canônico |
| Graph (KL-06) | Relations podem referenciar Chunks; sem mutação |
| Services (KL-07) | Expõem Chunk via contratos públicos sem Asset |
| RAG / recuperação | Retrieval Context monta-se sobre Chunks + Citations |
| Intelligence / Summaries | Ancoram-se em Chunks/Citations |
| Architecture Gate (KL-10) | Verifica adesão a C1–C14 e I1–I15 |

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- criar “micro-chunk”, “passage”, “span” ou equivalente como substituto canônico do Chunk;
- compartilhar Chunk entre Versions;
- permitir mutação de Chunk após Freeze;
- fazer derivado ter autoridade sobre Chunk;
- acoplar identidade de Chunk a modelo de embedding ou engine de busca;
- introduzir ciclo de vida de Chunk independente da Version;
- alterar Aggregates, ownership ou cardinalidades congelados.

---

## 23. Síntese Canônica

O Chunk é o **contrato central da camada operacional** da Knowledge Layer:

- menor unidade persistente de conhecimento;
- composição exclusiva de uma Version;
- imutável após Freeze;
- origem comum de Citations e derivados;
- independente de Search, Intelligence, Index e Publication;
- rastreável até Source pela cadeia canônica.

```
Source → Document → Version → Chunk
                              ↓
              derivados e consumo (nunca o inverso)
```

Este documento é a **referência obrigatória** para processamento, embeddings, indexação, busca, recuperação, RAG, inteligência e consumo de conhecimento — garantindo um único conceito canônico de Chunk, sem alterar o domínio definido entre KL-01 e KL-04.1.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-04.2 — Chunk Domain Architecture*
