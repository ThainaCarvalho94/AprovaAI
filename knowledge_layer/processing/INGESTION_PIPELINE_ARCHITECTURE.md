# KL-04.1 — Ingestion Pipeline Architecture

Documento canônico da **arquitetura do pipeline de ingestão** da Knowledge Layer do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades nem entidades.  
**Não descreve** implementação, algoritmos, filas, workers, mensageria, eventos técnicos, APIs, endpoints, SQL, DDL, migrations nem qualquer tecnologia ou fornecedor.

Define o **contrato arquitetural de orquestração** pelo qual uma fonte de conhecimento percorre as etapas até tornar-se Document publicado e disponível para consumo.

Este documento é **referência obrigatória** para todos os artefatos posteriores de processamento, chunking, geração de derivados, indexação e publicação.

---

## 1. Objetivo do Pipeline

### Missão

O pipeline de ingestão é a **orquestração canônica** que transforma material bruto associado a uma Source em conhecimento operacional versionado, rastreável e publicável — sem expor Assets a consumidores e sem mutar Versions já congeladas.

### Resultado esperado

Ao concluir com sucesso, o pipeline garante:

1. Source elegível e Auditada como procedência.
2. Document identificado ou criado no Workspace correto.
3. Nova Version preparada com Chunks canônicos persistidos.
4. Version **congelada** (`ready`) e imutável.
5. Cutover controlado de `Document.current_version` (quando aplicável à política de publicação).
6. Artefatos derivados gerados **após** o canônico estável — sem autoridade sobre a verdade.
7. Conhecimento elegível à superfície de consumo via Knowledge Services.
8. Ingestion Job encerrado com trilha completa de auditoria.

### O que o pipeline não é

| Não é | Motivo |
|-------|--------|
| Implementação de serviço, classe ou worker | Etapas são responsabilidades arquiteturais |
| Algoritmo de chunking, embedding ou sumarização | Detalhe posterior; fora deste contrato |
| Mecanismo de busca ou indexação técnica | Capacidade de Search; não redefine o canônico |
| Mutação in-place de conhecimento publicado | Viola Version `ready` imutável |
| Superfície pública de consumo | Consumidores usam Knowledge Services |

### Relação com a Knowledge Layer

```
Source / Asset (entrada)
        ↓
   Ingestion Pipeline  ← este documento (orquestração)
        ↓
Document + Version ready + Chunks (canônico)
        ↓
Derivados (Embedding, Index, Graph-view, Summary…)
        ↓
Publicação / consumo via Knowledge Services
```

O pipeline opera nos bounded contexts **Acquisition** e **Storage**, aciona capacidades de **Search / Intelligence** apenas na geração de derivados, e coordena **Publication / Administration** no cutover e na liberação para consumo — sem inverter ownership definidos em KL-02 / KL-02A.

---

## 2. Princípios Arquiteturais do Pipeline

Estes princípios são **obrigatórios** e herdam os imutáveis de KL-01/KL-02 e a estratégia de KL-03.1.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Determinístico** | Dada a mesma Source elegível, o mesmo Asset e a mesma política de publicação, a sequência lógica de etapas e as transições de estado são previsíveis e repetíveis em significado. |
| P2 | **Rastreável** | Toda execução liga Source → Document → Version → Chunk → Job; Citations futuras apontam Version concreta. |
| P3 | **Auditável** | Ingestion Job, eventos de domínio e (quando adotado) Publication Record formam trilha durável started → succeeded\|failed. |
| P4 | **Nenhuma etapa altera Version congelada** | Após Freeze (`ready`), conteúdo e Chunks da Version são imutáveis. |
| P5 | **Derivados nunca modificam canônico** | Embedding, Index, Graph-view e Summary projetam; não reescrevem Document/Version/Chunk. |
| P6 | **Falha em derivados não invalida canônico** | Version `ready` permanece válida se regeneração de derivados falhar; reconstrói-se o derivado. |
| P7 | **Consistência forte no canônico** | Criação de Version, persistência de Chunks, Freeze e cutover de `current` obedecem limites de Aggregate. |
| P8 | **Consistência eventual nos derivados** | Após Freeze, derivados podem completar com atraso sem inventar verdade paralela. |
| P9 | **Reprocessamento preserva história** | Append-only: nova Version ou novo Job; nunca “corrigir” Version `ready`. |
| P10 | **Intermediários não são consumíveis** | draft/processing e estados do Job nunca são superfície de produto/IA. |
| P11 | **Prepared before consumed** | Nada entra em Search/IA/produto antes do Freeze e dos critérios de publicação deste contrato. |
| P12 | **Independente do modelo operacional** | O contrato permanece válido se a execução for síncrona, assíncrona, distribuída ou baseada em qualquer mecanismo futuro — o significado das etapas não muda. |

---

## 3. Visão da Sequência Canônica

Sequência lógica **obrigatória** do pipeline:

```
 1. Recepção da Source
 2. Registro do Ingestion Job
 3. Validação da Source
 4. Identificação ou criação do Document
 5. Criação da nova Version
 6. Extração do conteúdo
 7. Persistência dos Chunks
 8. Validação da integridade da Version
 9. Freeze da Version
10. Cutover para Document.current_version
11. Geração dos artefatos derivados
12. Publicação
13. Encerramento do Ingestion Job
```

### Classificação por domínio de responsabilidade

| Etapas | Domínio arquitetural | Natureza |
|--------|----------------------|----------|
| 1–5 | **Canônico / Acquisition + Storage** | Estabelecem procedência, identidade e instantâneo |
| 6–8 | **Processamento (preparação canônica)** | Extração → Chunks → integridade — ainda no canônico |
| 9–10 | **Canônico / Storage (fechamento)** | Freeze + cutover — consistência forte |
| 11 | **Geração de derivados** | Search / Intelligence — eventual, descartável |
| 12 | **Publicação** | Liberação para consumo + trilha opcional |
| 13 | **Processamento / Acquisition** | Fechamento do Ingestion Job |

### Obrigatoriedade

| Etapa | Obrigatória? | Nota |
|-------|--------------|------|
| 1–10 | **Sim** para qualquer ingestão que pretenda publicar conhecimento | Sem Freeze não há Version citável; sem cutover controlado não há `current` coerente quando a política exige promoção |
| 11 | **Sim conceitualmente** para conhecimento recuperável por Search/IA | Pode completar eventualmente; falha não desfaz Freeze |
| 12 | **Sim** para disponibilizar consumo | Critérios em §10; Publication Record permanece opcional (KL-02B / KL-09) |
| 13 | **Sim** | Todo Job deve terminar em succeeded ou failed |

### Diagrama de orquestração

```
┌─ CANÔNICO / ACQUISITION ─────────────────────────────────────┐
│  Source recebido → Job registrado → Source validada          │
│  → Document id/criado → Version criada                       │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌─ PROCESSAMENTO (preparação) ─────────────────────────────────┐
│  Extração → Persistência de Chunks → Validação de integridade│
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌─ FECHAMENTO CANÔNICO (Storage) ──────────────────────────────┐
│  Freeze (Version ready) → Cutover (current_version)          │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌─ DERIVADOS (Search / Intelligence) ──────────────────────────┐
│  Embeddings · Indexes · Graph-view · Summaries (quando policy)│
│  Falha aqui NÃO invalida Version ready                       │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌─ PUBLICAÇÃO ─────────────────────────────────────────────────┐
│  Critérios de prontidão · Index ativo · Publication Record*  │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
                     Encerramento do Job
                     (* opcional até KL-09)
```

---

## 4. Relação com o Ingestion Job

### Papel

O **Knowledge Ingestion Job** é a entidade de processo que materializa **uma execução** do pipeline sobre uma Version (e seus Assets/Source associados).

Não é Aggregate de negócio canônico. Não é superfície de consumo. É orquestração interna Acquisition → Storage, com histórico durável para auditoria e reprocessamento (KL-02 §4.19, KL-02A.1 §3.20, KL-03.1).

### Ciclo de vida do Job no pipeline

```
(não iniciado)
      ↓
  started          ← etapa 2 (Registro do Ingestion Job) / IngestionStarted
      ↓
  processing       ← etapas 3–12 em curso
      ↓
  succeeded        ← etapa 13 após conclusão bem-sucedida / DocumentProcessed
   ou
  failed           ← qualquer falha bloqueante antes do Freeze elegível / IngestionFailed
```

### Regras

1. Um Job bem-sucedido corresponde a uma Version que alcançou Freeze (e, quando aplicável, cutover e publicação).
2. `failed → succeeded` **sem** novo ciclo de processamento é transição proibida.
3. Após falha: novo Job sobre a mesma Version ainda não `ready`, **ou** abandono da Version intermediária + nova Version — nunca mutação de Version `ready`.
4. Estados do Job alinham Publication State intermediário; intermediários **não** vazam para produto/IA.
5. Encerramento (etapa 13) é obrigatório: succeeded ou failed com trilha preservada.

---

## 5. Momentos Canônicos do Ciclo

Pontos de decisão que documentos posteriores **não** podem reordenar sem revisão deste canônico.

| Momento | Quando ocorre | Efeito |
|---------|---------------|--------|
| **Criação do Document** | Etapa 4, se não existir Document no Workspace/Source para o material | Identidade lógica nasce em draft/processing; ainda não consumível |
| **Identificação do Document** | Etapa 4, em republicação/atualização | Document existente; nova Version será criada |
| **Criação da Version** | Etapa 5 | Version draft/processing; VersionCreated; não muta Version anterior |
| **Version torna-se Ready** | Etapa 9 (Freeze) | Publication State da Version = `ready`; Chunks congelados; imutabilidade absoluta do instantâneo |
| **Freeze da Version** | Etapa 9 — **é** o ato de tornar Ready | Sinônimo arquitetural de fechamento imutável; pós-condição de DocumentProcessed |
| **Cutover de `current_version`** | Etapa 10 | Document aponta a nova Version `ready` como current; Version anterior superseded (se havia current); uma current por Document |
| **Derivados podem ser gerados** | **A partir da etapa 11**, somente após Freeze | Antes do Freeze: proibido tratar derivados como prontos para consumo; derivados não escrevem canônico |
| **Publication Record pode ser criado** | Etapa 12 (e no cutover da etapa 10, quando a trilha registrar a transição) | Registro opcional de auditoria; não autoriza consumo por si só |
| **Conhecimento publicável / consumível** | Após etapa 12 satisfazer critérios de §10 | Superfície via Knowledge Services; Search só itens `ready` no Scope |

### Ordenação crítica Freeze → Cutover → Derivados → Publicação

1. **Freeze antes de cutover** — `current` só aponta Version já congelada.
2. **Freeze antes de derivados de consumo** — derivados projetam Chunks imutáveis.
3. **Cutover não reescreve a Version** — apenas o papel `current` no Document.
4. **Publicação não cria verdade** — libera o que o canônico já estabeleceu.

---

## 6. Etapas do Pipeline

Para cada etapa: responsabilidade, entradas, saídas, contrato com a etapa seguinte, validação, auditoria e restrições.

---

### Etapa 1 — Recepção da Source

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Admitir a procedência do material no domínio (Source existente ou a registrar) e o Asset associado à entrada. |
| **Domínio** | Canônico / Acquisition |
| **Obrigatória** | Sim |
| **Entradas** | Material de entrada; Workspace; Scope; identidade do ator autorizado |
| **Saídas** | Source referenciável (ativa ou a validar); Asset recebido associado ao fluxo; contexto de Workspace/Scope |
| **Contrato → etapa 2** | Não há Job sem Source/Asset admitidos no fluxo |
| **Validação** | Workspace ativo; Scope definido; Actor autorizado no Workspace |
| **Auditoria** | Início de trilha; SourceRegistered quando Source nova; base para DocumentUploaded |
| **Restrições** | Asset nunca é superfície de consumo; Sem Source elegível não há grounding futuro |

---

### Etapa 2 — Registro do Ingestion Job

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Abrir a execução rastreável do pipeline. |
| **Domínio** | Processamento / Acquisition |
| **Obrigatória** | Sim |
| **Entradas** | Source admitida; Asset; Workspace; intenção de ingestão ou republicação |
| **Saídas** | Ingestion Job em `started`/`processing`; evento IngestionStarted (quando Version já vinculável — ou Job aberto aguardando vínculo na etapa 5) |
| **Contrato → etapa 3** | Toda preparação subsequente ocorre sob um Job identificável |
| **Validação** | Não iniciar Job se Source descontinuada for detectada de imediato (complementa etapa 3) |
| **Auditoria** | Job persiste histórico; Administration pode inspecionar status |
| **Restrições** | Job não libera consumo; Job não substitui Document/Version |

---

### Etapa 3 — Validação da Source

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Garantir procedência elegível (Source ativa, política de uso, confiança) e pré-condições de Ingestion (DocumentValidated conceitual — alias KL-02A.2, sem nova regra). |
| **Domínio** | Canônico / Acquisition |
| **Obrigatória** | Sim |
| **Entradas** | Source; Asset; Workspace; Job |
| **Saídas** | Source validada para Ingestion; autorização de seguir; ou falha bloqueante |
| **Contrato → etapa 4** | Só Documents elegíveis a Citation de IA nascem/avançam com Source válida |
| **Validação** | Source **ativa** (não descontinuada); Asset recebido; Workspace não suspenso/arquivado |
| **Auditoria** | Falha de validação → caminho a IngestionFailed; sucesso habilita criação/identificação do Document |
| **Restrições** | Validação não publica conhecimento; não cria Version `ready` |

---

### Etapa 4 — Identificação ou criação do Document

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Resolver a identidade lógica de negócio: criar Document novo ou identificar Document existente para republicação. |
| **Domínio** | Canônico / Storage via Acquisition |
| **Obrigatória** | Sim |
| **Entradas** | Source validada; Workspace; Scope; metadados de negócio (Title, Document Type…); sinal de novo vs atualização |
| **Saídas** | Document existente ou criado (draft/processing); DocumentUploaded quando criação/início |
| **Contrato → etapa 5** | Version sempre pertence a exatamente um Document já resolvido |
| **Validação** | Document ∈ exatamente um Workspace; ≥1 Source; Scope explícito |
| **Auditoria** | Identidade do Document na trilha do Job |
| **Restrições** | Criação não implica consumo; conteúdo só via Version; não mutar Version `ready` existente |

**Momento de criação do Document:** exclusivamente nesta etapa, e somente quando não há Document a republicar.

---

### Etapa 5 — Criação da nova Version

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Abrir o instantâneo de preparação (draft/processing) ligado ao Document e aos Assets de ingestão. |
| **Domínio** | Canônico / Storage |
| **Obrigatória** | Sim |
| **Entradas** | Document resolvido; Asset(s) de origem; Job |
| **Saídas** | Version nova em draft/processing; VersionCreated; Job vinculado à Version |
| **Contrato → etapa 6** | Extração opera sobre Assets desta Version — nunca sobre Version `ready` anterior |
| **Validação** | Não altera Versions anteriores; ordenação/Version Number coerente no Document |
| **Auditoria** | Version id na trilha; ligação Job ↔ Version |
| **Restrições** | Version intermediária **não consumível**; proibido editar Version `ready` |

**Momento de criação da Version:** exclusivamente nesta etapa (primeira ingestão ou republicação).

---

### Etapa 6 — Extração do conteúdo

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Obter texto/estrutura a partir do Asset (incluindo OCR quando necessário) e produzir conteúdo normalizado **como fato de preparação** — sem elevar Extraction Result / Normalized Content a entidade canônica nova (KL-02B). |
| **Domínio** | Processamento (Acquisition) |
| **Obrigatória** | Sim |
| **Entradas** | Version em processing; Asset(s) |
| **Saídas** | Conteúdo extraído e normalizado pronto para segmentação; OCRCompleted se aplicável; NormalizationCompleted |
| **Contrato → etapa 7** | Chunks só nascem de conteúdo normalizado da Version em preparação |
| **Validação** | Extração concluída o suficiente para chunking; falha → não avançar para Chunks consumíveis |
| **Auditoria** | Etapas de preparação registráveis no Job; falha → IngestionFailed |
| **Restrições** | Não define algoritmo de OCR/normalização; resultado intermediário não é Search Result; Asset permanece interno |

---

### Etapa 7 — Persistência dos Chunks

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Materializar o conjunto canônico de Chunks da Version (unidade citável/recuperável). |
| **Domínio** | Processamento sob Storage (canônico) |
| **Obrigatória** | Sim |
| **Entradas** | Conteúdo normalizado; Version em processing |
| **Saídas** | Chunks persistidos pertencentes **somente** a esta Version; ChunkCreated |
| **Contrato → etapa 8** | Integridade avalia o conjunto completo de Chunks da Version |
| **Validação** | Todo Chunk ⊂ exatamente uma Version ⊂ um Document; posição/metadados mínimos de domínio |
| **Auditoria** | Contagem/conjunto de Chunks auditável no Job |
| **Restrições** | **Não** define algoritmo de chunking; Chunks não migram entre Documents; Embedding ainda não é obrigatório aqui |

---

### Etapa 8 — Validação da integridade da Version

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Verificar que a Version está completa e coerente para Freeze: Chunks presentes, vínculos Asset/Source, invariantes de Aggregate Version. |
| **Domínio** | Processamento / Storage |
| **Obrigatória** | Sim |
| **Entradas** | Version + Chunks + Assets de ingestão + Job |
| **Saídas** | Aprovação para Freeze **ou** falha bloqueante |
| **Contrato → etapa 9** | Freeze só ocorre com integridade aprovada |
| **Validação** | Conjunto de Chunks completo segundo política de preparação; sem Chunk órfão; Hash/Checksum de integridade quando aplicável ao domínio; Publication State ainda intermediário |
| **Auditoria** | Registro de aprovação/rejeição no Job |
| **Restrições** | Validação não publica; não promove `current`; não muta Version `ready` alheia |

---

### Etapa 9 — Freeze da Version

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Congelar o instantâneo: Version → `ready`; Chunks imutáveis daqui em diante. |
| **Domínio** | Canônico / Storage |
| **Obrigatória** | Sim |
| **Entradas** | Version com integridade aprovada |
| **Saídas** | Version `ready` imutável; DocumentProcessed / IngestionCompleted (preparação canônica fechada); base para VersionPublished |
| **Contrato → etapa 10** | Cutover só referencia Version já congelada |
| **Validação** | Pré-condição: etapa 8 aprovada; pós-condição: proibida qualquer edição de Chunks/conteúdo desta Version |
| **Auditoria** | Fato de Freeze na trilha; alinhado a VersionPublished quanto à prontidão do instantâneo |
| **Restrições** | **Nenhuma etapa posterior pode modificar esta Version**; republicação = nova Version |

**Momento em que a Version torna-se Ready:** esta etapa.  
**Momento do Freeze:** esta etapa (Ready ≡ Freeze arquitetural).

---

### Etapa 10 — Cutover para Document.current_version

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Promover o papel `current` do Document para a Version recém-congelada, preservando a Version anterior intacta. |
| **Domínio** | Canônico / Storage |
| **Obrigatória** | Sim quando a política de publicação exige que a nova Version seja current; em fluxos em que a Version `ready` ainda não deve ser current, o cutover permanece operação explícita coordenada — **nunca** implícita por mutação de conteúdo |
| **Entradas** | Document; Version `ready` nova; current anterior (se houver) |
| **Saídas** | No máximo uma `current` por Document; Version anterior superseded (quando aplicável); VersionSuperseded; coordenação VersionPublished quanto ao papel current |
| **Contrato → etapa 11** | Derivados da nova current projetam a Version congelada promovida |
| **Validação** | Invariante: nunca dois currents; cutover interrompido → retomar ou manter current anterior (KL-03.1) |
| **Auditoria** | Trilha de cutover; Publication Record **pode** ser emitido aqui/na publicação |
| **Restrições** | Cutover **não** edita Version; Citations da Version anterior permanecem válidas |

**Momento do Cutover:** esta etapa — atualização do papel `current_version` no Aggregate Document.

---

### Etapa 11 — Geração dos artefatos derivados

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Projetar Embedding, Index, Graph-view, Relations estruturais pós-prontidão e Summaries quando a política de ingestão os incluir — **sempre** a partir do canônico congelado. |
| **Domínio** | Geração de derivados (Search / Intelligence) |
| **Obrigatória** | Sim para capacidades de recuperação que o produto/IA exigem; execução pode ser eventual |
| **Entradas** | Version `ready` + Chunks imutáveis; Semantic Space vigente (conceitual); Relations elegíveis |
| **Saídas** | Embeddings, Indexes, Graph-view atualizados; EmbeddingGenerated / IndexUpdated / GraphUpdated / SummaryGenerated conforme aplicável |
| **Contrato → etapa 12** | Publicação consome a prontidão canônica e a visão derivada elegível — sem tratar derivado como verdade |
| **Validação** | Embedding nunca sem Chunk; Index não substitui Version; Graph nunca aponta Asset |
| **Auditoria** | Eventos de derivado; falhas registradas sem IngestionFailed do canônico já Freeze |
| **Restrições** | **Proibido** modificar Document/Version/Chunk; **não** define algoritmos de embedding/sumarização/indexação; regeneração cria novo derivado ou obsoleta o anterior |

**Momento em que derivados podem ser gerados:** a partir desta etapa, **somente após Freeze**. Regeneração posterior de derivados (rebuild) não reabre etapas 1–9 do canônico.

---

### Etapa 12 — Publicação

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Tornar o conhecimento elegível à superfície de consumo no Scope (Search/consulta/IA via Knowledge Services), registrando a transição de Publication State do Document quando aplicável. |
| **Domínio** | Publicação / Administration + Storage |
| **Obrigatória** | Sim para disponibilizar consumo |
| **Entradas** | Version `ready`; cutover conforme política; derivados mínimos exigidos pela política de publicação (ver §10) |
| **Saídas** | Document/Version em estado consumível no Scope; Index ativo refletindo itens `ready`; Publication Record opcional; conhecimento disponível via Knowledge Services |
| **Contrato → etapa 13** | Job só encerra como succeeded após publicação conforme política **ou** após registro explícito de sucesso canônico com derivados/publicação eventual ainda em curso — desde que intermediários não vazem |
| **Validação** | Critérios de §10; Scope obrigatório; sem Asset na superfície |
| **Auditoria** | Publication Record **pode** ser criado; VersionPublished; IndexUpdated |
| **Restrições** | Publication Record não autoriza consumo sozinho; publicação não muta Version |

**Momento em que Publication Record pode ser criado:** nesta etapa (e, se a política auditar o cutover isoladamente, também na etapa 10). Sempre append-only; ninguém modifica registro histórico.

---

### Etapa 13 — Encerramento do Ingestion Job

| Campo | Definição |
|-------|-----------|
| **Responsabilidade** | Fechar a execução com estado terminal e trilha completa. |
| **Domínio** | Processamento / Acquisition |
| **Obrigatória** | Sim |
| **Entradas** | Resultado das etapas 1–12 (sucesso canônico + política de publicação) **ou** falha bloqueante em qualquer etapa anterior ao sucesso |
| **Saídas** | Job `succeeded` ou `failed`; eventos DocumentProcessed ou IngestionFailed já alinhados |
| **Contrato** | Fim da orquestração desta execução; reprocessamento = novo Job |
| **Validação** | Terminalidade: não permanece `processing` indefinido sem política de observação |
| **Auditoria** | Histórico retido conforme política; não apaga Versions/Citations |
| **Restrições** | `failed→succeeded` sem reprocessar é proibido |

---

## 7. Contratos entre Etapas

### Cadeia de contratos (resumo)

| De → Para | Contrato |
|-----------|----------|
| 1 → 2 | Source/Asset admitidos no Workspace/Scope |
| 2 → 3 | Job identificável aberto |
| 3 → 4 | Source elegível |
| 4 → 5 | Document resolvido |
| 5 → 6 | Version intermediária + Assets de ingestão |
| 6 → 7 | Conteúdo normalizado da Version |
| 7 → 8 | Conjunto de Chunks da Version |
| 8 → 9 | Integridade aprovada |
| 9 → 10 | Version `ready` imutável |
| 10 → 11 | `current` coerente (quando promovida) sobre Version congelada |
| 11 → 12 | Derivados projetados sem autoridade canônica |
| 12 → 13 | Publicação conforme critérios **ou** falha já sinalizada |
| * → failed | Qualquer etapa bloqueante → Job failed; sem Freeze; sem consumo |

### Fronteiras que nunca cruzam o contrato

- Etapa de derivado **não** escreve etapa canônica.
- Etapa de publicação **não** reabre Freeze.
- Cutover **não** reescreve Chunks.
- Consumidor externo **não** participa de nenhuma etapa — só Knowledge Services após publicação.

---

## 8. Pontos de Validação

| Ponto | Etapa | Valida | Falha implica |
|-------|-------|--------|---------------|
| V1 | 1 | Workspace/Scope/ator | Não abre fluxo |
| V2 | 3 | Source ativa e política | IngestionFailed; sem Document consumível |
| V3 | 4 | Ownership Workspace + Source | Não cria Version |
| V4 | 5 | Nova Version sem mutar ready anterior | Abortar Job |
| V5 | 6 | Extração/normalização suficiente | IngestionFailed |
| V6 | 7 | Chunks ⊂ Version; invariantes | IngestionFailed; sem Freeze |
| V7 | 8 | Integridade completa da Version | Bloqueia Freeze |
| V8 | 9 | Pós-Freeze: imutabilidade | Violação = erro arquitetural grave |
| V9 | 10 | Uma current; Version alvo `ready` | Sem cutover parcial com dois currents |
| V10 | 11 | Derivado ligado a Chunk/Version ready | Falha de derivado; canônico intacto |
| V11 | 12 | Critérios de publicação (§10) | Não libera consumo; Job não succeeded de publicação |

Validações são **arquiteturais** (pré/pós-condições). Não especificam regras de qualidade de texto nem thresholds de algoritmo.

---

## 9. Pontos de Auditoria e Rastreabilidade

### Trilha mínima ponta a ponta

```
Source
  → Ingestion Job
    → Document
      → Version
        → Chunks
          → (após Freeze) Derivados
          → (após Publicação) Consumo + Citation
```

### O que deve ser auditável

| Artefato | Papel na auditoria |
|----------|-------------------|
| **Ingestion Job** | Quem/quando/qual Version; started → succeeded\|failed |
| **Domain events** | DocumentUploaded, IngestionStarted, VersionCreated, ChunkCreated, DocumentProcessed, VersionPublished, VersionSuperseded, IndexUpdated, IngestionFailed, etc. (KL-02 / KL-02A.2) |
| **Publication Record** | Opcional; cutover e mudanças de Publication State |
| **Citation** | Após consumo; Version concreta — fora do Job, mas dependente do Freeze |
| **Asset** | Origem física interna; retenção sem quebrar Citations |

### Garantias de rastreabilidade

1. Toda execução bem-sucedida liga Job ↔ Version ↔ Document ↔ Source.
2. Toda Citation futura exige Version que passou por Freeze.
3. Soft delete / depreciação posteriores **não** apagam a referência mínima histórica.
4. Reprocessamento acrescenta Job/Version; não reescreve trilha anterior.

---

## 10. Critérios Arquiteturais de Publicação

Conhecimento só é **publicado** (etapa 12) quando **todos** os critérios abaixo forem verdadeiros:

1. **Source elegível** na origem da Version.
2. **Version `ready`** (Freeze concluído) com Chunks canônicos persistidos.
3. **Integridade** aprovada na etapa 8.
4. **Cutover** realizado conforme política (nova Version é `current`, ou política explícita de publicar Version `ready` não-current sem violar “uma current”).
5. **Publication State** do Document compatível com consumo (`ready` quando há current pronta).
6. **Scope/Workspace** definidos; sem vazamento de escopo.
7. **Nenhum Asset** na superfície de Search/Retrieval/IA.
8. **Derivados mínimos** exigidos pela política de publicação para o tipo de consumo pretendido estão disponíveis **ou** a política declara consistência eventual com bloqueio de exposição até IndexUpdated conceitual (KL-03.1) — nunca expondo draft/processing.
9. **Ingestion Job** não está em estado que contradiga o sucesso canônico (falha bloqueante impede publicação).

Publication Record, quando adotado, **registra** a publicação; **não** a constitui.

---

## 11. Tratamento Arquitetural de Falhas

| Cenário | Comportamento canônico |
|---------|------------------------|
| Falha nas etapas 1–8 | Job → `failed`; Version **não** Freeze; Document permanece não consumível (ou mantém current anterior); IngestionFailed; nenhum derivado de consumo ativo da Version falha |
| Falha no Freeze (9) | Equivale a falha de preparação; Version não `ready` |
| Falha no Cutover (10) | Não deixar dois currents; retomar cutover ou manter current anterior; Version nova pode já estar `ready` sem ser current até cutover concluir |
| Falha em derivados (11) | **Canônico permanece válido**; reconstrói derivados; Search não inventa verdade; Job de derivados/rebuild distinto do reprocessamento canônico |
| Falha na publicação (12) | Não liberar consumo; canônico `ready` pode existir aguardando republicação/liberação; sem vazamento de intermediários |
| Falha após succeeded | Não “reabre” Job terminal; novo Job ou rebuild de derivados |

### Princípio de não-publicação parcial

IngestionFailed e falhas bloqueantes **impedem** VersionPublished consumível. Não existe “quase ready” na superfície de produto/IA.

---

## 12. Idempotência

Idempotência é **conceitual** neste contrato (sem mecanismo técnico).

| Situação | Comportamento esperado |
|----------|------------------------|
| Reexecutar validação (3) sobre os mesmos fatos | Mesmo resultado de elegibilidade |
| Reexecutar Job de derivados sobre Version `ready` | Não duplica verdade canônica; pode substituir/obsoletar derivados |
| Reenviar a mesma ingestão canônica já Freeze | **Não** muta a Version; cria novo Job que detecta estado e encerra sem reescrever, **ou** inicia nova Version se a política de republicação exigir |
| Repetir cutover para o mesmo alvo já current | No-op de significado; preserva uma current |
| Repetir Freeze | Proibido como mutação; Freeze é fato único por Version |

Garantia central: **reexecução não cria verdades canônicas divergentes** para o mesmo instantâneo.

---

## 13. Reprocessamento

### Tipos

| Tipo | Quando | O que se repete | O que nunca se repete sobre o mesmo instantâneo |
|------|--------|-----------------|--------------------------------------------------|
| **A — Recuperação de falha** | Job failed; Version ainda não `ready` | Etapas de processamento necessárias (3–8) sob **novo Job** ou retomada controlada; depois 9–13 | Freeze de Version já `ready` (inexistente neste caso) |
| **B — Republicação de conteúdo** | Material mudou / re-chunk / re-normalização | Etapas 1–13 com **nova Version** (5 em diante obrigatório) | Mutação da Version `ready` anterior |
| **C — Rebuild de derivados** | Novo espaço semântico, Index corrompido, refresh | Etapa 11 (+ 12 se Index afetar superfície) | Etapas 5–9 do canônico se Chunks intactos |
| **D — Rollback de current** | Política de Administration | Cutover (10) para Version `ready` anterior válida + publicação/índice | Edição da Version nova; apagar história |

### Etapas repetíveis vs. imutáveis

| Etapas | Reprocessamento |
|--------|-----------------|
| 1–4 | Repetíveis como resolução de contexto (Document existente na republicação) |
| 5–9 | Repetíveis **somente** criando nova Version (ou retocando Version ainda não Frozen no tipo A) |
| 10 | Repetível como cutover controlado entre Versions `ready` |
| 11–12 | Repetíveis (derivados/publicação de superfície) sem alterar canônico |
| 13 | Sempre novo fechamento por Job |

### O que nunca pode modificar Versions congeladas

Qualquer reprocessamento, rebuild, publicação, Annotation, Collection membership, Search, Summary ou curadoria — **nenhuma** dessas ações altera conteúdo ou Chunks de Version `ready`.

---

## 14. Consistência entre Canônico e Derivados

| Dimensão | Regra |
|----------|-------|
| **Autoridade** | Em conflito, Version `ready` + Chunks vencem Index/Embedding/Summary |
| **Ordem** | Canônico Freeze → derivados → exposição |
| **Falha** | Derivado incompleto ≠ Version inválida |
| **Rebuild** | Preferir regenerar derivado a partir de Chunks; se Chunks ausentes/corrompidos → **nova Version** (re-ingestão), nunca “consertar” ready |
| **Consumo** | Search/Retrieval só itens `ready` autorizados no Scope, refletidos na visão ativa conforme política |
| **Nothing is Duplicated** | Derivados são projeções; não criam segundo current nem segunda verdade do mesmo instantâneo |

---

## 15. Mapa de Ownership no Pipeline

Alinhado a KL-02A (sem alteração):

| Fase | Owner principal | Não owner |
|------|-----------------|-----------|
| Recepção / validação Source / Job | Acquisition | LE, produto, Search |
| Document / Version / Chunks / Freeze / Cutover | Storage | Search, Intelligence (não escrevem canônico) |
| Extração / normalização / preparação | Acquisition (sob Storage para Chunks) | Consumidores |
| Derivados | Search / Intelligence | Não alteram Storage canônico |
| Publicação / Publication Record | Storage / Administration | Produto como editor da trilha |
| Consumo pós-pipeline | Consumption via Knowledge Services | Pipeline |

---

## 16. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Sequência lógica das 13 etapas e sua ordenação crítica.
- Momentos de Document, Version, Ready/Freeze, Cutover, derivados e Publication Record.
- Princípios P1–P12.
- Separação canônico / processamento / derivados / publicação.
- Falhas, idempotência conceitual, reprocessamento e consistência forte vs eventual.
- Critérios arquiteturais de publicação.
- Independência de modelo operacional de execução.

### Explicitamente aberto (documentos posteriores)

- Algoritmos de extração, OCR, normalização, chunking.
- Algoritmos de embedding, sumarização, indexação e ranking.
- Mecanismos de busca.
- Filas, workers, mensageria, eventos técnicos, APIs, endpoints.
- SQL/DDL/migrations e escolha de tecnologia.
- Obrigatoriedade operacional plena do Publication Record (KL-09).
- Detalhe fino de Relation/Document Types (KL-06).

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- alterar o domínio ou criar entidades;
- permitir mutação de Version congelada;
- fazer derivados terem autoridade sobre o canônico;
- expor Asset a consumidores;
- publicar draft/processing;
- introduzir segundo `current` por Document;
- acoplar Learning Engine à implementação do pipeline.

---

## 17. Relação com Documentos Futuros

| Documento futuro | Como deve usar KL-04.1 |
|------------------|------------------------|
| Detalhe de processamento / chunking | Subordina-se às etapas 6–8; não redefine Freeze/Cutover |
| Derivados / embeddings | Subordina-se à etapa 11 e a P5–P8 |
| Search (KL-05) | Consome só pós-publicação; Index é derivado |
| Graph (KL-06) | Relations/Graph-view não apontam Asset; não mutam Version |
| Services (KL-07) | Exposição de status de Job e ingestão sem vazar Asset |
| Integração LE (KL-08) | LE consome Knowledge Services; não executa pipeline |
| Governança operacional (KL-09) | Pode tornar Publication Record obrigatório sem nova entidade |
| Architecture Gate (KL-10) | Verifica aderência a esta sequência e princípios |

---

## 18. Síntese Canônica

O pipeline de ingestão da Knowledge Layer é a **orquestração determinística, rastreável e auditável** que conduz:

**Source → Job → Document → Version → Chunks → Freeze → Cutover → Derivados → Publicação → Job encerrado**

- **Canônico** fecha em Freeze com consistência forte.  
- **Derivados** seguem com consistência eventual e zero autoridade sobre a verdade.  
- **Publicação** libera consumo sem reescrever história.  
- **Reprocessamento** é append-only.  
- **Version congelada** é intocável.

Este documento é o **contrato arquitetural** entre Persistência, Processamento, Busca, Inteligência e Publicação — válido independentemente de qualquer modelo futuro de execução.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-04.1 — Ingestion Pipeline Architecture*
