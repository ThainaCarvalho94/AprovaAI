# Knowledge Layer — Persistence Strategy (KL-03.1)

Documento canônico da **estratégia arquitetural de persistência** da Knowledge Layer do Mentor Concursos.

Inicia oficialmente a **Fase de Persistência** (Épico 4 · Knowledge Layer).

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../architecture/ARCHITECTURE_FREEZE_REVIEW.md`](../architecture/ARCHITECTURE_FREEZE_REVIEW.md) (KL-02B)

**Não altera** nenhum documento anterior.  
**Não descreve** SQL, tabelas, schemas, APIs, pipelines técnicos nem escolha de infraestrutura.  
Define **apenas** princípios e regras de o que persiste, o que deriva, o que se reconstrói e como a verdade canônica se preserva.

---

## 1. Objetivo

### Missão da camada de persistência

A persistência da Knowledge Layer existe para **preservar a verdade canônica do conhecimento operacional** — versionada, escopada, rastreável e recuperável — sem transformar derivados, caches ou resultados efêmeros em fonte da verdade.

Sua missão é:

1. **Durabilizar** a cadeia Source → Document → Version → Chunk (e entidades de organização/consumo que possuem identidade de domínio).
2. **Separar** o que é canônico do que é derivado, temporário ou reconstruível.
3. **Garantir** que republicação, falha, reprocessamento e exclusão não corrompam Citations nem inventem verdades paralelas.
4. **Permitir** regeneração de Embeddings, Indexes, Graph-views e Summaries sem redefinir o Document.
5. **Servir** o domínio — nunca ditá-lo.

### Relação com a Knowledge Layer

A Knowledge Layer transforma material bruto em conhecimento preparado. A persistência é o **meio de continuidade** dessa memória estruturada: o que sobrevive a reinícios, reprocessamentos e evolução de capacidades de busca/grafo.

Persistência **não** é a Knowledge Layer.  
É a estratégia pela qual o domínio Storage (e satélites) mantém estado durável alinhado aos Aggregates, Publication States e eventos congelados em KL-02 / KL-02B.

### Relação com o domínio

| Domínio decide | Persistência obedece |
|----------------|----------------------|
| O que é entidade vs derivado | O que deve ser durável vs descartável |
| Version `ready` imutável | Nunca sobrescrever instantâneo publicado |
| Citation imutável e versionada | Preservar referência mínima histórica |
| Index/Embedding não são canônicos | Podem ser apagados e regenerados |
| Consumidores só usam Knowledge Services | Persistência nunca é superfície pública |
| Soft delete padrão | Hard delete não é fluxo operacional normal |

**Princípio de fronteira:** a modelagem futura de armazenamento (próximos documentos de persistência) **segue** Aggregates e invariantes; não cria entidades de domínio novas e não inverte a cadeia canônica.

---

## 2. Princípios da Persistência

### Canonical Data First

Persiste-se primeiro e com máxima integridade o que constitui a verdade oficial do conhecimento: Source, Document, Version, Chunk (e metadados/estado necessários à identidade, escopo e procedência).

Derivados só existem *depois* e *em função* do canônico. Em conflito entre Index e Version, a Version vence.

### Persistence follows Domain

A unidade de persistência segue Aggregates, ownership e ciclos de vida do domínio — não conveniência de feature, UI ou Learning Engine.

Referências entre Aggregates são por **identidade**. Estrutura interna de um Aggregate não vaza como verdade compartilhada.

### Derived Data is Disposable

Embedding, Index, Graph-view, Search Result, Retrieval Context e Summaries regeneráveis são **descartáveis**.

Descartar um derivado **não** apaga conhecimento. Apagar Version/Chunk **sim** — e só sob política extrema, nunca como fluxo padrão quando há Citation.

### Immutable Versions

Toda Version `ready` é um instantâneo **imutável** na persistência.

Atualização = nova Version + reprocessamento + cutover de `current`.  
Nunca mutação in-place de conteúdo publicado.

### Single Source of Truth

Para cada fato de conhecimento consumível existe **uma** verdade canônica na cadeia Source → Document → Version → Chunk.

Cópias físicas de pipeline, caches e índices são projeções. Múltiplos “currents” ou verdades divergentes sem necessidade violam *Nothing is Duplicated*.

### Event Friendly

A persistência deve poder registrar (ou refletir) fatos de domínio: VersionPublished, VersionSuperseded, CitationCreated, IndexUpdated, IngestionFailed, KnowledgeDeprecated, etc.

Eventos não substituem a verdade canônica; **acompanham** mudanças de estado e sustentam auditoria, reprocessamento e integração futura (KL-08).

### Rebuildable State

Qualquer estado que possa ser recalculado a partir de Version/Chunks `ready` (e Relations persistidas, quando aplicável) deve ser tratado como **reconstruível**.

Reconstrução é operação de primeira classe — não gambiarra de recuperação.

### Traceable Knowledge

Tudo que entra em grounding/geração deixa trilha durável via **Citation** (Version concreta; tipicamente Chunk).

Soft delete e depreciação **não** apagam a referência mínima histórica. Persistência prioriza rastreabilidade sobre limpeza agressiva.

### Append-only whenever possible

Preferir **acrescentar** (nova Version, novo Asset, novo Embedding, nova Citation, novo Publication Record) a sobrescrever.

Mutação in-place é excepcional e restrita a metadados de Document, memberships de Collection, Annotations no Scope e estados de processo (Publication State / Ingestion Job) — nunca ao conteúdo de Version `ready` nem a Citation.

---

## 3. Classificação dos Dados

| Categoria | Definição | Exemplos | Motivo |
|-----------|-----------|----------|--------|
| **Dados Canônicos** | Verdade oficial do conhecimento; identidade e conteúdo preparado duráveis | Source, Document, Version `ready`, Chunk, Workspace, Asset (como origem física associada), Relation tipada, Collection (memberships), Subject/Topic/Concept, Citation | Sem eles o domínio perde procedência, identidade, instantâneo ou citabilidade |
| **Dados Derivados** | Projetados a partir do canônico; não definem o que “é” o conhecimento | Embedding, Index, Graph-view, Summary | Regeneráveis; consistência eventual aceitável após `ready` |
| **Dados Temporários** | Existem durante preparação ou operação; não são superfície de consumo | Estados intermediários de Ingestion Job; resultados de extração/normalização enquanto o job corre | Intermediários nunca são consumíveis por produto/IA |
| **Dados Reconstruíveis** | Subconjunto dos derivados (e alguns índices de processo) que podem ser refeitos a partir do canônico | Embeddings, Indexes, Graph-view a partir de Relations, Summaries a partir de Chunks+Citations | Permite evolução de espaço semântico/ranking sem reescrever Document |
| **Dados Efêmeros** | Snapshots de uso; vida curta; opcionalmente auditáveis | Search Result, Retrieval Context | São pacotes de consumo, não memória canônica |
| **Dados Arquiváveis** | Saem do consumo ativo mas permanecem para auditoria/histórico | Document/Version deprecated, Collection arquivada, Publication Record, Citations históricas, Assets retidos até purge | Soft delete padrão; Citations e trilha de publicação sobrevivem |

### O que nunca é persistido como verdade de produto

- Paths, blobs ou Assets como unidade de consumo.
- Mastery, prioridade, missão ou métricas do Learning Engine.
- Resultados de Search/Retrieval como substituto de Document/Version.
- Embeddings/Indexes como “o conhecimento”.

### O que nunca precisa ser verdade durável obrigatória

- Search Result completo de cada consulta (salvo política de analytics/auditoria).
- Retrieval Context após consumo (salvo amostra auditável).
- Vetores/índices de uma Version depreciada removida da superfície ativa (desde que regeneráveis se a Version histórica ainda existir).

---

## 4. Fonte da Verdade

### Verdade oficial

A verdade canônica do conhecimento consumível é a cadeia:

```
Source
  ↓
Document
  ↓
Version          ← instantâneo imutável quando ready; current é papel
  ↓
Chunk            ← unidade citável / recuperável
  ↓
Derived Objects  ← Embedding, Index, Graph-view, Summary, Search Result, Retrieval Context
```

| Nível | Papel na verdade |
|-------|------------------|
| **Source** | Procedência e elegibilidade de grounding |
| **Document** | Identidade lógica de negócio; Workspace; ponteiro de `current`; Publication State do documento |
| **Version** | Conteúdo preparado congelado; base de Citation e de Chunks |
| **Chunk** | Fragmento semântico estável da Version |
| **Derived Objects** | Projeções para recuperação, síntese e consumo — **nunca** fonte da verdade |

### Quem nunca é fonte da verdade

| Entidade / capacidade | Por quê |
|----------------------|---------|
| **Embedding** | Derivado de Chunk; regenerável |
| **Index** | Visão de recuperação |
| **Graph** (visão) | Projeção de Relations; não possui Document |
| **Summary** | Síntese ancorada; não substitui Document |
| **Search Result** | Snapshot de ranking |
| **Retrieval Context** | Pacote efêmero de consumo |
| **Annotation** | Enriquecimento humano; não muta Version |
| **Asset** | Física de entrada; nunca superfície de consumo |
| **Ingestion Job** | Orquestração de processo |
| **Knowledge Service** | Porta, não store |
| Artefatos de produto (Flashcard, Missão, Coach) | Consumidores externos |

### Hierarquia de autoridade em conflito

1. Version `ready` + seus Chunks vencem qualquer Index/Embedding divergente.  
2. Citation aponta Version/Chunk concretos — não “current”.  
3. `current` é **papel** do Document sobre uma Version; cutover não reescreve a Version anterior.  
4. Collection/Subject/Topic organizam e filtram; não duplicam conteúdo canônico.  
5. Em merge (KnowledgeMerged), a entidade canônica prevalece; Citations históricas de Chunks preservam-se.

### Fronteira Document ↔ Version (observação do Freeze)

KL-02B autoriza estabilizar em persistência a fronteira transacional Document/Version **sem** alterar invariantes:

- **Document** persiste identidade, Source, Workspace, metadados e referência de `current`.
- **Version** persiste o instantâneo de preparação (Chunks, Assets de ingestão, Publication State da versão).
- Promover `ready` / cutover de `current` é transição coordenada no Aggregate Document, com Version já congelada.
- Graph, Collection e Annotation **permanecem fora** do root de preparação (evita Version “god aggregate”).

---

## 5. Persistência por Entidade

Legenda: **P** = Persistir? · **R** = Reconstruível? · **V** = Depende de versionamento? · **S** = Depende de Source? · **D** = Pode ser descartada? · **G** = Pode ser regenerada?

| Entidade | P | Motivo | R | V | S | D | G |
|----------|---|--------|---|---|---|---|---|
| **Document** | **Sim** | Identidade canônica de negócio; ownership; `current`; estado | Não como um todo | Sim (evolui por Versions) | **Sim** (obrigatória) | Soft/arquivo; não hard padrão | Não — republica via nova Version |
| **Version** | **Sim** | Instantâneo citável; verdade do conteúdo preparado | Não (é a base) | **É** o versionamento | Indireto (via Document) | Soft/deprecate; hard só extremo | Não — cria-se outra Version |
| **Chunk** | **Sim** | Unidade canônica recuperável/citável da Version | Não (salvo re-chunk = nova Version) | **Sim** (composto da Version) | Indireto | Com Version; se citado, preserva ref. mínima | Só em nova Version |
| **Embedding** | Sim (como derivado) | Necessário à Search semântica operacional | **Sim** | Sim (via Chunk/Version) | Não diretamente | **Sim** | **Sim** |
| **Index** | Sim (como derivado) | Visão quente de recuperação | **Sim** | Sim (itens `ready`) | Não diretamente | **Sim** (por Scope/Version) | **Sim** |
| **Graph** | Visão: não como blob canônico; **Relations**: sim | Graph é projeção; Relations são fatos tipados | Visão: **Sim**; Relations: não (são fatos) | Relations podem referenciar Versions/Docs | Não | Visão pode reindexar; Relation invalida/recria | Visão: **Sim** |
| **Summary** | Sim (derivado versionável) | Síntese grounded reutilizável; não canônico | **Sim** (a partir de Chunks+Citations) | Sim (ancora Versions) | Indireto | **Sim** (arquivo/curadoria) | **Sim** (nova síntese) |
| **Citation** | **Sim** | Trilha imutável de grounding/auditoria | Não | **Sim** (Version concreta) | Metadados de procedência | Não no fluxo padrão | Não — cria-se outra Citation |
| **Annotation** | **Sim** | Enriquecimento humano com ownership/Scope | Não | Refere alvo versionado/id | Não | **Sim** (autor/Admin) | Não (conteúdo humano) |
| **Collection** | **Sim** | Memberships e propósito; não copia canônico | Não | Memberships podem fixar Version ou Document | Não | Arquivo; não deleta membros | Não |
| **Retrieval Context** | **Não** (padrão); auditoria opcional | Pacote efêmero de consumo | N/A | Usa Versions `ready` | Scope/Source indiretos | **Sim** — descarte natural | Remonta-se sob demanda |
| **Search Result** | **Não** (padrão); analytics opcional | Snapshot de ranking | N/A | Sobre itens versionados | Filtros de Scope | **Sim** | Nova Search regenera |
| **Ingestion Job** | **Sim** (histórico de processo) | Orquestração, falha, reprocessamento, auditoria | Parcial (estado final importa) | Por Version | **Sim** (pré-condição) | Retenção de jobs | Novo job após falha/republicação |

### Entidades de suporte à cadeia (obrigatórias na estratégia, mesmo fora da lista mínima do enunciado)

| Entidade | Persistir? | Nota estratégica |
|----------|------------|------------------|
| **Workspace** | Sim | Fronteira de posse; eixo de partição lógica |
| **Source** | Sim | Sem Source não há grounding |
| **Asset** | Sim (interno) | Origem física da Version; nunca superfície; purge sob política sem quebrar Citations |
| **Subject / Topic / Concept / Relation** | Sim | Organização; Relation é fato; Graph-view é derivado |
| **Publication Record** | Opcional (KL-02B/KL-09) | Auditoria de cutover/Publication State; não autoriza consumo |

### Regras condensadas

- **Persiste como canônico:** Document, Version, Chunk (+ Source/Workspace/Asset interno).  
- **Persiste como derivado descartável:** Embedding, Index, Summary, Graph-view.  
- **Persiste como trilha:** Citation, Ingestion Job, Publication Record (se adotado).  
- **Não persiste como verdade:** Search Result, Retrieval Context (salvo auditoria).  
- **Nunca persiste como consumo:** Asset exposto a produto/IA.

---

## 6. Consistência

### Como garantir consistência

1. **Consistência forte no canônico:** criar/promover Version, congelar Chunks, cutover de `current` e transição de Publication State respeitam limites de Aggregate (Document / Version de preparação).
2. **Consistência eventual nos derivados:** após VersionPublished, Embeddings/Indexes/Graph-view podem completar com atraso; Search só expõe itens `ready` já refletidos na visão ativa — ou bloqueia exposição até IndexUpdated conceitual.
3. **Uma `current` por Document:** invariante de escrita; cutover é operação única e event-friendly (VersionPublished + VersionSuperseded).
4. **Referência por identidade:** Citation, Collection e Relation não embutem cópias do conteúdo canônico.
5. **Scope obrigatório** em qualquer materialização destinada a Search/consumo — inclusive projeções derivadas.

### Como evitar perda de informação

- Preferir soft delete / deprecated / archived a hard delete.
- Citation imutável com **referência mínima** (Version/Chunk ids + Excerpt quando aplicável) sobrevive a depreciação.
- Asset pode ser purged por retenção **somente** se Citations e Version/Chunks necessários à auditoria permanecerem.
- Append-only em Versions e Citations; não “corrigir história”.
- IngestionFailed mantém Document fora de `ready` — não publica parcial.

### Como tratar falhas

| Falha | Comportamento de persistência |
|-------|-------------------------------|
| Etapa de Ingestion falha | Job = failed; Version não `ready`; nenhum derivado de consumo ativo; evento IngestionFailed |
| Index/Embedding falha após `ready` | Canônico permanece; derivado incompleto; reconstrução; Search não inventa verdade |
| Cutover interrompido | Não deixar dois currents; retomar cutover ou manter current anterior até conclusão |
| Reprocessamento parcial | Nunca sobrescrever Version `ready`; sempre nova Version ou novo job sobre draft/processing |

### Como garantir rastreabilidade

- Toda geração grounded persiste **CitationCreated**.
- Publication/cutover podem persistir Publication Record (quando adotado).
- Ingestion Job preserva histórico started → succeeded|failed.
- Domain events (ou seu equivalente durável de auditoria) acompanham mudanças materiais.

### Como lidar com reprocessamentos

1. **Republicação de conteúdo** → nova Version + novo pipeline + cutover (não mutate).  
2. **Regeneração de derivados** (novo Semantic Space, rebuild de Index, refresh de Graph-view) → não cria Version nova se Chunks canônicos não mudaram.  
3. **Re-chunking / re-normalização** → implica nova Version (conteúdo preparado mudou).  
4. **Idempotência conceitual:** reexecutar job de derivados sobre a mesma Version não duplica verdade canônica; pode substituir/obsoletar derivados antigos.

---

## 7. Estratégia de Atualização

Sem implementação — apenas política arquitetural.

### Atualização

Metadados de Document, memberships de Collection e Annotations podem atualizar-se no próprio ciclo de vida.  
**Conteúdo consumível** só atualiza via **nova Version**.

### Versionamento

```
Vn current (ready)
    → VersionCreated (Vn+1 draft/processing)
    → preparação completa
    → VersionPublished (Vn+1 ready)
    → cutover: Vn+1 current; Vn superseded
    → IndexUpdated / derivados da nova Version
```

Citations de Vn permanecem válidas.

### Reprocessamento

- Falha: novo Ingestion Job sobre a Version ainda não `ready`, ou abandono + nova Version.  
- Sucesso já `ready`: não reprocessa “por cima”; ou regenera só derivados, ou cria Version nova se o canônico muda.

### Arquivamento

KnowledgeDeprecated / KnowledgeArchived: remove da Search ativa; preserva canônico e Citations; Assets seguem retenção.

### Soft delete

Fluxo padrão de remoção de Document/conhecimento: estado `deleted` (soft) + fora de índices ativos + trilha preservada.

### Hard delete

Somente política extrema (compliance, purge total autorizado). **Proibido** como padrão quando há Citation. Se ocorrer, a estratégia exige avaliação explícita de impacto em auditoria — não é operação silenciosa.

### Recuperação

- Derivados: rebuild a partir de Version/Chunks.  
- Soft-deleted: restauração conceitual de estado + reindexação; não “desmutar” Version.  
- Version superseded: consumidores de `current` já estão em Vn+1; histórico permanece consultável por id/Citation.

### Rollback conceitual

Rollback **não** edita Vn+1.  
Rollback = cutover controlado de `current` de volta a Version `ready` anterior ainda válida (ou republicação equivalente), com eventos VersionPublished/VersionSuperseded e IndexUpdated.  
História permanece append-only.

---

## 8. Estratégia de Reconstrução

| Alvo | Como reconstruir | Quando |
|------|------------------|--------|
| **Embeddings** | A partir de Chunks da Version no Semantic Space vigente; Embedding antigo → obsoleto; cria-se novo | Novo espaço semântico; corrupção/perda de derivados; VersionPublished sem embedding completo; política de refresh |
| **Indexes** | Reprojetar Chunks/Documents `ready` autorizados no Scope; remover depreciados | VersionPublished, KnowledgeDeprecated/Archived, rebuild operacional, inconsistência Index↔canônico |
| **Graph** (visão) | Recomputar caminhos a partir de Relations ativas no Scope | RelationCreated/invalidação, KnowledgeMerged, GraphUpdated atrasado, rebuild |
| **Summaries** | Regenerar síntese a partir de Chunks selecionados + novas Citations; Summary antigo → superseded | Curadoria, mudança de seleção, regeneração de produto Resumos; **não** substitui Document |
| **Search Results** | Não se “restaura”; nova SearchExecuted | Sempre sob demanda |
| **Retrieval Context** | Remontar via Knowledge Service (Search + Graph + Citations) | Sempre sob demanda; nunca reabrir pacote emitido como mutável |

### Princípios de rebuild

1. Rebuild **nunca** altera Version `ready` nem Citation.  
2. Rebuild **não** exige Asset se Chunks canônicos existem (Asset é para re-ingestão).  
3. Se Chunks estão ausentes/corrompidos, o caminho correto é **nova Version** (re-ingestão), não “consertar” a antiga.  
4. Durante rebuild, estados intermediários de derivados não autorizam consumo além do que o canônico `ready` e a política de Index já permitem.  
5. Eventos EmbeddingGenerated / IndexUpdated / GraphUpdated / SummaryGenerated documentam o rebuild.

---

## 9. Auditoria

### Consistência com o domínio (KL-02 / KL-02A)

| Verificação | Resultado |
|-------------|-----------|
| Cadeia Source → Document → Version → Chunk como verdade | Preservada |
| Version `ready` imutável / Citation imutável | Preservadas na estratégia de escrita |
| Embedding/Index/Summary como derivados | Explicitamente descartáveis e regeneráveis |
| Search Result / Retrieval Context efêmeros | Não são verdade durável padrão |
| Soft delete e referência mínima de Citation | Alinhados |
| Intermediários não consumíveis | Ingestion Job / draft/processing fora de superfície |
| LE / mastery fora da persistência KL | Confirmado |

### Consistência com a governança (KL-02A.3)

| Verificação | Resultado |
|-------------|-----------|
| Ownership Storage vs Search/Intelligence vs Consumption | Respeitado (canônico vs derivado vs trilha/consumo) |
| Anti-patterns (IA/Assets, Index canônico, Version overwrite) | Explicitamente rejeitados |
| Decision Log D-02, D-03, D-04, D-09 | Materializados como princípios de persistência |
| Checklist §6 (domínio não conhece storage paths; derivados ≠ verdade) | Estratégia não introduz paths/tecnologia; mantém separação |

### Consistência com Architecture Freeze (KL-02B)

| Observação do Freeze | Tratamento neste documento |
|----------------------|----------------------------|
| Fronteira Document ↔ Version | Seção 4 — Document identidade/`current`; Version instantâneo; Graph/Collection fora do root de preparação |
| Relation/Document Types extensíveis | Sem rigidificar tipos; Relations como fatos tipados persistíveis |
| Publication Record opcional | Classificado como arquivável/auditoria opcional |
| DocumentValidated não vira regra nova | Não elevado a entidade persistida obrigatória |
| Compliance checklist como oráculo | Seção 9 + princípios |

### Dependências indevidas e acoplamentos

| Risco | Status |
|-------|--------|
| Persistência ditando entidades de domínio | **Evitar** — Persistence follows Domain |
| Learning Engine lendo store canônico | **Proibido** — só Knowledge Services |
| Search como dono de Document | **Proibido** — Search só derivados |
| Version acumulando Graph/Collection/Annotation | **Proibido** — observado no Freeze |
| Tecnologia específica no modelo | **Ausente** neste documento (por mandato) |

Nenhuma decisão canônica anterior foi revertida. Nenhuma entidade de domínio nova foi criada.

---

## 10. Impacto

| Pergunta | Resposta |
|----------|----------|
| **Todos os documentos anteriores permanecem válidos?** | **Sim.** KL-01, KL-02, KL-02A.*, KL-02B permanecem canônicos e inalterados. |
| **Foi necessário alterar alguma decisão?** | **Não.** Este documento apenas **opera operacionaliza em estratégia de persistência** decisões já congeladas (imutabilidade, derivados descartáveis, soft delete, cadeia canônica, porta única). |
| **Existe pendência antes da modelagem de persistência?** | **Pendências conscientes, não bloqueantes:** (1) detalhar limites transacionais Document/Version no próximo artefato de modelagem; (2) políticas finas de retenção/purge de Asset (alinhar KL-09); (3) obrigatoriedade operacional de Publication Record; (4) catálogo fino de Relation/Document Types (KL-06) sem rigidificar schema prematuro. Nenhuma exige reabrir o Domain Freeze. |

### Posição no roadmap

```
KL-02B Architecture Freeze Review
    ↓
KL-03.1 Persistence Strategy   ← este documento
    ↓
KL-03.x Modelagem de persistência (ainda sem SQL de app / sem tecnologias neste mandato)
    ↓
KL-04 Pipeline · KL-05 Search · … · KL-10 Gate
```

### Síntese normativa

| Pergunta-chave | Resposta oficial |
|----------------|------------------|
| O que é persistido? | Canônicos (Source/Document/Version/Chunk + organização/trilha); derivados operacionais; jobs/auditoria |
| O que nunca é persistido (como verdade)? | Assets como consumo; mastery/LE; Index/Embedding/Summary como canônico; Search Result/Retrieval Context como memória oficial |
| O que é derivado? | Embedding, Index, Graph-view, Summary |
| O que pode ser reconstruído? | Todos os derivados acima; Search Result e Retrieval Context sob demanda |
| O que é verdade canônica? | Source → Document → Version → Chunk |
| Como garantir rastreabilidade? | Citation imutável + soft delete + eventos/Publication Record |
| Como preservar consistência? | Forte no canônico; eventual nos derivados; append-only em Versions; uma `current`; rebuild sem mutar `ready` |

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-03.1 — Persistence Strategy*
)
