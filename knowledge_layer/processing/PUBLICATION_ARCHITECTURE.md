# KL-04.4 — Publication Architecture

Documento canônico da **arquitetura da Capability de Publication** da Knowledge Layer do Mentor Concursos.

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
- [`./INGESTION_PIPELINE_ARCHITECTURE.md`](./INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1)
- [`./CHUNK_DOMAIN_ARCHITECTURE.md`](./CHUNK_DOMAIN_ARCHITECTURE.md) (KL-04.2)
- [`./DERIVED_ARTIFACT_ARCHITECTURE.md`](./DERIVED_ARTIFACT_ARCHITECTURE.md) (KL-04.3)

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** o pipeline de ingestão, o contrato do Chunk nem o contrato dos Artefatos Derivados.  
**Não descreve** workflow, aprovação manual, filas, eventos técnicos, APIs, endpoints, implementação, tecnologias nem fornecedores.

Define a **Capability de Publication** como política arquitetural de **disponibilidade**: a transição entre conhecimento processado e conhecimento consumível pelas demais capacidades da plataforma.

Este documento é o **contrato arquitetural** que estabelece quando uma Version passa a ser considerada consumível — e quando deixa de sê-lo — por Search, Retrieval, Intelligence, Learning Engine e qualquer consumidor via Knowledge Services.

---

## 1. Objetivo

### Missão

Estabelecer Publication como a **capability intermediária de disponibilidade** da Knowledge Layer: o ponto em que conhecimento já preparado (Version congelada, cutover conforme política, derivados elegíveis) torna-se oficialmente disponível para consumo — sem alterar o conteúdo, a identidade ou a história do conhecimento.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Separação integral entre **preparação** (Pipeline / Freeze) e **disponibilidade** (Publication).
2. Consumo exclusivo de conhecimento publicado por Search, Intelligence, Learning Engine e demais consumidores.
3. Publication que controla apenas disponibilidade — nunca verdade, Chunks, Documents ou histórico.
4. Consistência de superfície entre todos os consumidores via Knowledge Services.
5. Rastreabilidade e auditoria da transição para (e fora de) consumo.
6. Base obrigatória e uniforme para KL-05 em diante, sem reabrir a fundação congelada.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Etapa redefinida do pipeline | Orquestração e momento da etapa 12 pertencem a KL-04.1 |
| Redefinição de Freeze | Freeze é fechamento canônico imutável (KL-04.1 etapa 9) |
| Redefinição de Cutover | Cutover é papel `current` no Aggregate Document (KL-04.1 etapa 10) |
| Contrato de derivados | Já fechado em KL-04.3 |
| Extensão do domínio | Entidades e Aggregates congelados em KL-02 / KL-02A / KL-02B |
| Workflow operacional | Aprovações, filas, UI e mecanismos ficam para documentos posteriores |
| Porta de consumo | Knowledge Services (KL-07) expõem; Publication autoriza disponibilidade |

### Relação com a Knowledge Layer

```
Pipeline (preparação canônica + derivados)
        ↓
   Publication   ← este documento (disponibilidade)
        ↓
 Knowledge Search
        ↓
   Retrieval
        ↓
  Intelligence
        ↓
 Learning Engine / consumidores via Knowledge Services
```

Publication é **capability intermediária**.  
Não pertence ao domínio canônico.  
Representa uma **política arquitetural de disponibilidade**.

---

## 2. Conceito Arquitetural de Publicação

### Definição

**Publication** é a capability que declara uma Version (e o Document no papel aplicável) como **elegível à superfície de consumo** no Scope autorizado — após o canônico estar congelado e os critérios de prontidão satisfeitos — sem criar, mutar ou invalidar o conhecimento em si.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Objeto** | Disponibilidade para consumo |
| **Autoridade sobre verdade** | Nenhuma |
| **Autoridade sobre conteúdo** | Nenhuma |
| **Autoridade sobre identidade** | Nenhuma |
| **Pré-condição canônica** | Version `ready` (Freeze) |
| **Pré-condição de papel** | Cutover conforme política (`current` quando exigido) |
| **Pré-condição derivada** | Conforme política de exposição (KL-04.1 §10 / KL-04.3) |
| **Superfície** | Knowledge Services apenas |
| **Trilha** | Eventos de domínio + Publication Record (opcional) |

### O que Publication é

- Política de **quando** o conhecimento pode ser consumido.
- Coordenação de **visibilidade** no Scope.
- Liberação (e retirada) da **superfície de consumo**.
- Garantia de que intermediários **nunca** vazam para produto/IA.
- Trilha auditável da transição de disponibilidade.

### O que Publication não é

| Conceito | Por quê |
|----------|---------|
| **Freeze** | Freeze congela o instantâneo; Publication libera consumo |
| **Cutover** | Cutover promove `current`; Publication autoriza superfície |
| **Version** | Version é o instantâneo canônico; Publication não a cria |
| **Document** | Document é identidade de negócio; Publication não a redefine |
| **Chunk** | Chunk é unidade canônica; Publication não o altera |
| **Artefato Derivado** | Derivado projeta; Publication decide se a projeção é consumível |
| **Publication Record** | Registro opcional de auditoria; **não constitui** publicação |
| **Publication State** | Valor de prontidão do domínio; Publication **coordena** transições de disponibilidade alinhadas a ele — sem inventar novo estado |
| **Search / Index** | Capacidades de recuperação; consomem só o publicado |
| **Knowledge Services** | Porta de integração; expõem o já publicado |

---

## 3. Responsabilidade da Publication

### Responsabilidades (obrigatórias)

1. **Autorizar disponibilidade** — declarar Version elegível à superfície de consumo quando os critérios forem verdadeiros.
2. **Negar disponibilidade** — impedir consumo de draft, processing, parcialmente construído ou falho.
3. **Preservar Scope** — liberar apenas no Workspace/Scope autorizado; sem vazamento.
4. **Coordenar superfície** — alinhar Index ativo e visibilidade de consumo aos itens publicados `ready`.
5. **Retirar disponibilidade** — quando Version/Document deixa de ser consumível (deprecated, deleted, superseded fora da superfície ativa, política administrativa).
6. **Auditar transição** — permitir trilha (eventos; Publication Record quando adotado) sem reescrever histórico.
7. **Manter consistência entre consumidores** — a mesma regra de disponibilidade vale para Search, Intelligence, Learning Engine e produto.

### Fora de responsabilidade (proibido)

| Publication não pode | Motivo |
|----------------------|--------|
| Alterar conhecimento canônico | Viola autoridade de Storage / Version |
| Alterar Chunks | Chunks congelam com a Version |
| Alterar Documents (conteúdo/identidade) | Document é Aggregate canônico |
| Mutar Version `ready` | Freeze é absoluto |
| Criar segunda verdade | Nothing is Duplicated |
| Autorizar consumo de intermediários | Prepared before consumed |
| Expor Asset | Asset nunca é superfície |
| Constituir verdade via Publication Record | Record audita; não autoriza sozinho |
| Invalidar Freeze por falha de derivado | Canônico permanece válido (KL-04.1 / KL-04.3) |
| Reabrir pipeline canônico | Orquestração de preparação ≠ disponibilidade |
| Servir como porta de integração | Consumidores usam Knowledge Services |

---

## 4. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-04.3 (em especial P10–P11 de KL-04.1 e a separação canônico × derivado de KL-04.3).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| Pub1 | **Publication nunca altera conhecimento** | Não reescreve significado, metadados canônicos de verdade nem procedência. |
| Pub2 | **Publication nunca altera Chunks** | Nenhum Chunk é criado, editado ou removido por Publication. |
| Pub3 | **Publication nunca altera Documents** | Não muda identidade, Workspace, Source de vínculo canônico nem cria Document. |
| Pub4 | **Publication controla apenas disponibilidade** | Seu único objeto de autoridade é a elegibilidade à superfície de consumo. |
| Pub5 | **Conhecimento não publicado nunca é consumido** | Search, Intelligence, Learning Engine e produto não consomem o não publicado. |
| Pub6 | **Toda Version publicada encontra-se congelada** | Pré-condição absoluta: Freeze (`ready`) antes de qualquer liberação. |
| Pub7 | **Publication preserva rastreabilidade** | Liberação e retirada deixam trilha até Source → Document → Version. |
| Pub8 | **Publication mantém consistência entre consumidores** | Uma política de disponibilidade; sem superfícies divergentes por consumidor. |
| Pub9 | **Publication não cria verdade** | Libera o que o canônico já estabeleceu; não inventa instantâneo. |
| Pub10 | **Publication não reabre Freeze** | Pós-liberação, a Version permanece imutável. |
| Pub11 | **Publication não depende de mutação histórica** | Histórico é append-only; retirada não apaga Version nem Citations. |
| Pub12 | **Publication Record não constitui publicação** | Quando adotado, registra; critérios de §10 (KL-04.1) e deste contrato constituem. |

---

## 5. Relação com Version

| Dimensão | Contrato |
|----------|----------|
| **Dependência** | Publication **depende** de Version; Version **não depende** de Publication para existir ou congelar |
| **Pré-condição** | Somente Version `ready` pode ser publicada |
| **Efeito sobre Version** | Nenhum sobre conteúdo, Chunks ou imutabilidade |
| **Efeito de Publication** | Version torna-se (ou deixa de ser) **consumível na superfície** |
| **Republicação de conteúdo** | Sempre **nova Version** + Freeze + (cutover/publicação); nunca mutação da publicada |
| **Citabilidade** | Citations apontam Version concreta que passou por Freeze; consumo tipicamente exige publicação vigente no momento do uso |

```
Version draft/processing  →  não publicável
Version ready (Freeze)    →  candidata à Publication
Version publicada         →  consumível (imutável)
Version superseded/deprecated (fora da superfície) → não consumível como ativa
```

Publication **não** é o ato de tornar Version `ready`.  
`ready` é Freeze. Publication é disponibilidade pós-Freeze.

---

## 6. Relação com Freeze

### Diferença essencial

| | **Freeze** | **Publication** |
|--|------------|-----------------|
| **O quê** | Fecha o instantâneo canônico | Libera (ou retira) consumo |
| **Quando** | Etapa 9 do pipeline | Etapa 12 do pipeline (e retiradas posteriores) |
| **Estado** | Version → `ready` | Superfície → consumível / não consumível |
| **Mutabilidade** | Torna Version imutável | Não altera mutabilidade |
| **Autoridade** | Storage / Aggregate Version | Política de disponibilidade (Storage / Administration) |
| **Derivados** | Habilita geração de derivados | Pode exigir derivados mínimos para exposição |
| **Consumo** | Necessário, **insuficiente** sozinho | Necessário para consumo |

### Regras

1. **Freeze antes de Publication** — ordenação crítica e inegociável.
2. Toda Version publicada **já** está congelada (Pub6).
3. Freeze **sem** Publication: Version `ready` pode existir **aguardando** liberação — **sem** vazar para produto/IA.
4. Publication **nunca** substitui Freeze.
5. Falha de Publication **não** desfaz Freeze.
6. Rebuild de derivados **não** é Freeze e **não** é Publication por si só — pode apenas afetar elegibilidade de exposição.

---

## 7. Relação com Cutover e `current_version`

### Cutover ≠ Publication

| | **Cutover** | **Publication** |
|--|-------------|-----------------|
| **O quê** | Atualiza o papel `Document.current_version` | Autoriza superfície de consumo |
| **Aggregate** | Document (ponteiro `current`) | Política transversal de disponibilidade |
| **Invariante** | No máximo uma `current` por Document | Intermediários nunca consumíveis |
| **Pode ocorrer sem o outro?** | Version `ready` pode aguardar cutover | Cutover sem critérios de publicação **não** libera consumo |

### Relação com `current_version`

1. Cutover **só** aponta Version já `ready` (KL-04.1).
2. Consumidores que pedem **current** recebem a Version current **somente se** ela estiver publicada (disponível na superfície).
3. Política pode manter Version `ready` não-current **sem** torná-la superfície ativa — desde que “uma current” permaneça íntegra.
4. Rollback de current = **novo cutover** para Version `ready` anterior válida + realinhamento de Publication/índice — **nunca** edição da Version.
5. Version superseded **deixa de ser current**; deixa de ser consumível como current; Citations históricas **permanecem** válidas.

### Relação entre publicação e cutover

```
Freeze (ready)
    ↓
Cutover (current, conforme política)
    ↓
Derivados (eventuais / mínimos conforme política)
    ↓
Publication (superfície consumível)
```

- Cutover **não** implica Publication automática se critérios de §10 (KL-04.1) / deste contrato falharem.
- Publication **não** promove `current` por si só — cutover é operação distinta do Aggregate Document.
- Ambos podem ser auditados pelo mesmo Publication Record (quando adotado), sem fundir os conceitos.

---

## 8. Relação com Derived Artifacts

Herdado e reforçado a partir de KL-04.3 §14:

| Publication pode | Publication não pode |
|------------------|----------------------|
| Liberar consumo de Version `ready` com derivados elegíveis | Tratar derivado como pré-condição de validade do Freeze |
| Exigir derivados mínimos **ou** bloquear exposição até prontidão eventual | Invalidar canônico se derivado falhar |
| Coordenar visibilidade no Scope | Criar ou mutar Chunks/Versions |
| Reagir à prontidão derivada na superfície | Fazer Publication Record dono do conhecimento |
| Retirar exposição se índice ativo deixar de refletir o publicado | Apagar história canônica |

### Regras

1. Derivados **podem existir** após Freeze **antes** de Publication.
2. Derivados só se tornam **consumíveis** quando Publication autoriza a superfície.
3. Falha de derivado **não** invalida Version `ready`; pode **bloquear** Publication até política satisfeita.
4. Rebuild de derivado **não** republica conhecimento canônico; pode exigir realinhamento da superfície.
5. Publication **não promove** derivado a verdade.

---

## 9. Relação com Search

```
Publication
    ↓
Knowledge Search  →  consome apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Entrada** | Apenas Versions/Documents publicados `ready` no Scope |
| **Index** | Visão ativa reflete itens publicados; não substitui Version |
| **Asset** | Nunca indexado como superfície de produto |
| **Intermediários** | draft/processing **fora** de Search |
| **Falha de publicação** | Search não inventa nem antecipa consumo |
| **Autoridade** | Em conflito, canônico publicado vence qualquer hit de índice |

Search **não publica**. Search **consome** o publicado e mantém projeções (Index/Embedding) subordinadas.

---

## 10. Relação com Intelligence

```
Publication
    ↓
Intelligence  →  consome apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Grounding** | Somente Chunks/Versions publicados (via Services) |
| **Summaries / projeções** | Gerados a partir de Version congelada; consumíveis só se a superfície permitir |
| **Prepared before consumed** | Intelligence não “adianta” draft/processing |
| **Sem Asset** | Nunca lê arquivo bruto como fonte de resposta |
| **Citação** | Aponta Version concreta publicada no momento do uso (Freeze obrigatório) |

Intelligence **não publica**. Intelligence **produz e consome** derivados sob autorização de disponibilidade.

---

## 11. Relação com Learning Engine

```
Publication
    ↓
Knowledge Services
    ↓
Learning Engine  →  consome apenas conhecimento publicado
```

| Regra | Contrato |
|-------|----------|
| **Integração** | Exclusivamente via Knowledge Services |
| **Consumo** | Apenas conhecimento publicado no Scope do aprendiz/contexto |
| **Proibição** | LE não executa pipeline, não Freeze, não cutover, não Publication |
| **Proibição** | LE não acessa Asset, Index bruto ou storage canônico |
| **Mastery / progresso** | Permanecem no LE; não alteram Publication nem Version |

Learning Engine é **consumidor**. Publication é **política da Knowledge Layer**, não do LE.

---

## 12. Quando uma Version pode ser publicada

Uma Version **só** pode ser publicada quando **todos** os critérios abaixo forem verdadeiros (alinhados a KL-04.1 §10, sem alteração):

1. **Source elegível** na origem da Version.
2. **Version `ready`** — Freeze concluído; Chunks canônicos persistidos.
3. **Integridade** aprovada antes do Freeze.
4. **Cutover** conforme política (é `current`, ou política explícita de Version `ready` não-current sem violar “uma current”).
5. **Publication State** do Document compatível com consumo (`ready` quando há current pronta).
6. **Scope/Workspace** definidos; sem vazamento de escopo.
7. **Nenhum Asset** na superfície de Search/Retrieval/IA.
8. **Derivados mínimos** exigidos pela política para o tipo de consumo pretendido **ou** política de consistência eventual com **bloqueio de exposição** até prontidão — nunca expondo draft/processing.
9. **Ingestion Job** (quando aplicável) não contradiz o sucesso canônico; falha bloqueante impede publicação.

### Proibições explícitas de publicação

- Version em `draft` ou `processing`.
- Version parcialmente construída (integridade não aprovada).
- Version sem Freeze.
- Conhecimento cuja Source não é elegível.
- Superfície que incluiria Asset.
- Liberação com dois `current` ou cutover inconsistente.
- “Quase ready” / publicação parcial na superfície de produto/IA.

Publication Record, quando adotado, **registra** a publicação; **não** a constitui.

---

## 13. Quando uma Version deixa de estar publicada

Uma Version **deixa de estar publicada** (retira-se da superfície ativa de consumo) quando ocorrer, conforme política, qualquer um dos casos:

| Caso | Efeito na superfície | Efeito no canônico |
|------|----------------------|--------------------|
| **Cutover** — outra Version torna-se `current` | Anterior deixa de ser consumível como current | Version anterior intacta (`superseded`); Citations válidas |
| **Deprecated** | Removida de índices/ativos de consumo | Soft; história preservada |
| **Deleted** (soft) | Fora de consumo | Trilha mínima histórica preservada |
| **Scope / Workspace** restringido ou suspenso | Indisponível no Scope afetado | Canônico pode permanecer |
| **Política administrativa** de retirada | Superfície fechada | Sem mutação de Version `ready` |
| **Falha de alinhamento de superfície** (ex.: índice ativo não deve expor) | Bloqueio de exposição | Freeze intacto; rebuild/realinhamento |

### Regras de retirada

1. Retirar publicação **não** descongela Version.
2. Retirar publicação **não** apaga Chunks, Citations nem histórico.
3. Retornar à superfície exige **nova autorização de Publication** sobre Version `ready` válida (e cutover se o papel current for necessário) — nunca “editar e republicar in-place”.
4. Version superseded **não** reassume `current` sem cutover controlado + Publication realinhada.
5. Consumidores devem observar a superfície vigente; não cacheiam autoridade além da política de Services.

---

## 14. Impacto sobre Consumidores

### Regra universal

**Nenhum consumidor** — produto, Search interno como capacidade, Intelligence, Learning Engine, Analytics de uso — consome conhecimento **não publicado**.

Todos atravessam **Knowledge Services**, que só expõem o autorizado por Publication no Scope.

### Impactos

| Consumidor | Impacto |
|------------|---------|
| **Search** | Resultados apenas de itens publicados; Index ativo alinhado |
| **Retrieval** | Contextos montados só com Chunks/Versions publicados |
| **Intelligence** | Grounding e sínteses só sobre publicado |
| **Learning Engine** | Materiais e grounding só via Services sobre publicado |
| **Produto / UI** | Consulta e exibição só do disponível no Scope |
| **Citations** | Criadas no consumo sobre Version concreta; sobrevivem a cutover/retirada |
| **Administração / Analytics** | Podem auditar trilha (incl. não publicados) **sem** transformar auditoria em superfície de produto/IA |

### O que consumidores nunca veem

- draft / processing
- Jobs intermediários como conteúdo
- Assets
- Versions parcialmente construídas
- Índices ou embeddings como “documento”
- Publication Record como substituto de Version

---

## 15. Rastreabilidade

Toda transição de Publication deve permitir reconstruir:

```
Publication (liberação | retirada)
  → Document
    → Version (obrigatória, congelada quando publicada)
      → Chunks
        → Source(s)
        → Workspace / Scope
  → (opcional) Publication Record
  → (eventual) superfície ativa / Index alinhado
```

### Garantias

1. **Procedência** — de onde veio o conhecimento liberado.
2. **Instantâneo** — qual Version foi autorizada.
3. **Papel current** — se a liberação coincide com cutover.
4. **Scope** — em qual visibilidade foi liberado.
5. **Independência do Record** — a rastreabilidade canônica **não** depende do Publication Record.
6. **Pós-consumo** — Citations futuras ligam ao uso, ancoradas em Version que passou por Freeze (e foi consumida sob Publication vigente).

Sem rastreabilidade até Source via a cadeia canônica, a liberação viola o contrato da Knowledge Layer.

---

## 16. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Liberação para consumo | Transição de disponibilidade; VersionPublished alinhado à superfície |
| Retirada / depreciação / archived | KnowledgeDeprecated / KnowledgeArchived; remoção de índices ativos |
| Cutover associado | VersionSuperseded; mudança de `current` |
| Publication Record (opcional) | Append-only; cutover e mudanças de Publication State |
| Tentativa de publicar sem critérios | Não libera; trilha de falha / Job conforme pipeline |
| Consistência de superfície | IndexUpdated alinhado ao publicado — sem autoridade canônica |

### Regras de auditoria

1. Trilha é **append-only** — ninguém reescreve registro histórico.
2. Publication Record **não autoriza** consumo sozinho.
3. Auditoria de Publication **não** altera Version, Chunk ou Document.
4. Obrigatoriedade operacional plena do Publication Record permanece aberta a KL-09 (débito consciente KL-02C) — a estrutura e o papel já estão reservados.
5. Falha de Publication **não** gera mutação canônica; apenas nega superfície.

---

## 17. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Freeze; uma `current`) — Publication não a enfraquece |
| **Derivados** | Consistência eventual após Freeze — Publication pode bloquear exposição |
| **Superfície de consumo** | Consistente entre consumidores: só o publicado |
| **Cutover × Publication** | Cutover coerente antes/ juntamente com liberação conforme política; nunca dois currents |
| **Histórico** | Publication nunca altera histórico |
| **Nothing is Duplicated** | Publication não cria segundo current nem segunda verdade |
| **Janela Freeze → Publication** | Version `ready` pode aguardar liberação; **não** é consumível nesse intervalo |
| **Janela derivado incompleto** | Exposição bloqueada se política exigir; canônico intacto |

Consistência de Publication **não autoriza**:

- expor draft/processing “só para um consumidor”;
- liberar Version não `ready`;
- tratar Index/Embedding como Document publicado;
- divergir regras entre Search e Learning Engine.

---

## 18. Políticas Arquiteturais de Publicação

Políticas **arquiteturais** (não operacionais/workflow):

| Política | Enunciado |
|----------|-----------|
| **P-Avail-1** | Disponibilidade é ortogonal à verdade: publicar ≠ criar conhecimento. |
| **P-Avail-2** | Imutabilidade precede disponibilidade: Freeze → (Cutover) → Publication. |
| **P-Avail-3** | Uma superfície: todos os consumidores obedecem à mesma elegibilidade. |
| **P-Avail-4** | Scope é obrigatório em toda liberação e em todo consumo. |
| **P-Avail-5** | Asset nunca entra na superfície, mesmo “publicado” o Document. |
| **P-Avail-6** | Critério dual de derivados (mínimos **ou** bloqueio até prontidão) é permitido; exposição de intermediários **não**. |
| **P-Avail-7** | Retirada preserva história; republicação de conteúdo exige nova Version. |
| **P-Avail-8** | Publication Record é trilha, não gatede verdade. |
| **P-Avail-9** | Falha de Publication não desfaz Freeze nem cutover já consistente. |
| **P-Avail-10** | Prepared before consumed aplica-se integralmente à Publication. |

O critério dual de derivados (P-Avail-6 / C-PL1 do KL-02C) permanece **rastreável** para fechamento fino em KL-05 / KL-07 **sem** alterar este contrato nem a sequência do pipeline.

---

## 19. Invariantes

| # | Invariante |
|---|------------|
| I1 | Nenhuma Version em processamento pode ser publicada. |
| I2 | Nenhuma Version parcialmente construída pode ser publicada. |
| I3 | Toda Version publicada é imutável (`ready` / Freeze). |
| I4 | Search consome apenas conhecimento publicado. |
| I5 | Intelligence consome apenas conhecimento publicado. |
| I6 | Learning Engine consome apenas conhecimento publicado. |
| I7 | Publication nunca altera o histórico. |
| I8 | Publication nunca altera Chunks, Documents nem conteúdo de Version. |
| I9 | Conhecimento não publicado nunca é consumido via Knowledge Services. |
| I10 | Publication Record não constitui, sozinho, autorização de consumo. |
| I11 | Cutover nunca cria dois `current`; Publication não viola essa regra. |
| I12 | Asset nunca é objeto de Publication como superfície. |
| I13 | Retirada de publicação não descongela nem apaga Version. |
| I14 | Derivado falho não invalida Freeze; pode apenas bloquear exposição. |
| I15 | Citations de Version anterior permanecem válidas após cutover/retirada. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 20. Cadeia de Dependências

Dependência explícita e unidirecional:

```
Pipeline
    ↓
Publication
    ↓
Knowledge Search
    ↓
Retrieval
    ↓
Intelligence
    ↓
Learning Engine
```

### Leitura normativa

| Elo | Significado |
|-----|-------------|
| Pipeline → Publication | Só se publica o preparado (Freeze + critérios) |
| Publication → Search | Search não antecede disponibilidade |
| Search → Retrieval | Recuperação opera sobre o pesquisável/publicado |
| Retrieval → Intelligence | Inteligência grounded no recuperado publicado |
| Intelligence → Learning Engine | LE consome capacidades da KL, não as implementa |

### Proibições de ciclo

- Search **não** publica.
- Intelligence **não** publica.
- Learning Engine **não** publica.
- Publication **não** executa preparação canônica (etapas 1–9).
- Publication **não** escreve Aggregates de conteúdo.

Publication é **intermediária**: após Pipeline, antes do consumo.

---

## 21. Mapa de Ownership

Alinhado a KL-02A / KL-04.1 (sem alteração):

| Concern | Owner | Não owner |
|---------|-------|-----------|
| Freeze / Version `ready` | Storage | Publication como mutador; Search; LE |
| Cutover / `current_version` | Storage | Publication como substituto do Aggregate |
| Critérios e liberação de superfície | Storage / Administration (Publication) | Produto como editor; LE |
| Publication Record | Administration / Storage | Produto; LE |
| Index / Embedding ativos na superfície | Search / Intelligence (projeção) | Não donos do canônico |
| Consumo | Consumption via Knowledge Services | Pipeline; Publication como porta |

---

## 22. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Conceito e responsabilidade de Publication como capability de disponibilidade.
- Princípios Pub1–Pub12.
- Diferença Freeze × Cutover × Publication.
- Relação com Version, `current_version`, Derived Artifacts, Search, Intelligence, Learning Engine.
- Critérios de quando publicar e quando retirar.
- Invariantes I1–I15.
- Cadeia Pipeline → Publication → Search → Retrieval → Intelligence → Learning Engine.
- Impacto sobre consumidores e proibição de consumo não publicado.
- Rastreabilidade, auditoria e consistência de superfície.

### Explicitamente aberto (documentos posteriores)

- Workflow humano de aprovação.
- Agendamento operacional de cutover/publicação.
- Filas, workers, mensageria, eventos técnicos.
- APIs, endpoints, schemas de serviço.
- Obrigatoriedade operacional plena do Publication Record (KL-09).
- Política fina por tipo de consumo (IA vs busca vs consulta) no critério dual de derivados (KL-05 / KL-07).
- Implementação e tecnologia.

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar domínio, Aggregates, ownership ou versionamento;
- permitir publicação de draft/processing;
- mutar Version congelada via “republicação”;
- fazer Publication Record autorizar consumo sozinho;
- expor Asset;
- criar superfície divergente por consumidor;
- inverter Pipeline ← Publication ou Search → Publication;
- acoplar Learning Engine à execução de Publication.

---

## 23. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-04.4 |
|------------------|------------------------|
| Search (KL-05) | Consome só publicado; Index reflete superfície autorizada |
| Graph (KL-06) | Visões/Relations expostas só sob Publication + Scope |
| Services (KL-07) | Porta única; nunca retorna não publicado a produto/IA |
| Learning Integration (KL-08) | LE só via Services sobre publicado |
| Governança operacional (KL-09) | Pode tornar Publication Record obrigatório sem nova entidade |
| Architecture Gate (KL-10) | Verifica Pub1–Pub12, I1–I15 e cadeia de dependências |

---

## 24. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo

- Workflow
- Aprovação manual
- Filas / workers
- Eventos técnicos de infraestrutura
- APIs / endpoints
- Tecnologias / fornecedores
- Implementação

### O que documentos posteriores devem fazer

Subordinar Search, Retrieval, Intelligence, Services e Learning Engine a este contrato de disponibilidade — **sem** reabrir Freeze, Chunk, derivados, persistência ou domínio.

---

## 25. Síntese Canônica

Publication é a **capability intermediária de disponibilidade** da Knowledge Layer:

- sucede o Pipeline e precede Search, Retrieval, Intelligence e Learning Engine;
- controla **apenas** quando o conhecimento pode ser consumido;
- **nunca** altera conhecimento, Chunks, Documents ou histórico;
- exige Version **congelada** antes de qualquer liberação;
- distingue-se de Freeze (imutabilidade) e de Cutover (papel `current`);
- torna derivados consumíveis sem promovê-los a verdade;
- garante que conhecimento não publicado **nunca** é consumido;
- preserva rastreabilidade e auditoria append-only;
- mantém uma única superfície consistente entre consumidores.

```
Pipeline → Publication → Search → Retrieval → Intelligence → Learning Engine
                ↑
     política de disponibilidade
     (não domínio; não verdade; não conteúdo)
```

Este documento estabelece o **contrato arquitetural oficial da Capability de Publication** e é base obrigatória para todo consumo de conhecimento na plataforma — preservando integralmente a fundação congelada entre KL-01 e KL-04.3.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-04.4 — Publication Architecture*
