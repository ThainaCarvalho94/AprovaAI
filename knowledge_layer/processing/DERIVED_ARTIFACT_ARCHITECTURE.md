# KL-04.3 — Derived Artifact Architecture

Documento canônico do **contrato arquitetural dos Artefatos Derivados** da Knowledge Layer do Mentor Concursos.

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

**Não altera** domínio, Aggregates, ownership, cardinalidades nem entidades canônicas.  
**Não modifica** o pipeline de ingestão nem o modelo de persistência.  
**Não descreve** algoritmos, motores, bancos, modelos, APIs, implementação, tecnologias nem fornecedores.

Define o **papel arquitetural dos Artefatos Derivados** como estruturas produzidas a partir do conhecimento canônico para ampliar capacidades da plataforma — sem jamais substituir ou modificar a fonte de verdade.

Este documento é a **referência obrigatória** para Search, Retrieval, Intelligence, Learning Engine, capacidades de inteligência e qualquer futura projeção derivada da Knowledge Layer.

---

## 1. Objetivo

### Missão

Estabelecer o Artefato Derivado como **contrato transversal** da camada operacional: toda estrutura gerada a partir de Version/Chunk congelados obedece às mesmas regras de dependência, ciclo de vida, rastreabilidade e autoridade — independentemente do tipo concreto (existente ou futuro).

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Separação integral entre conhecimento canônico e conhecimento derivado.
2. Um único sentido de dependência: canônico → derivado (nunca o inverso).
3. Derivados descartáveis, reconstruíveis e sem autoridade sobre a verdade.
4. Falhas em derivados que nunca invalidam Version `ready` nem Chunks.
5. Extensibilidade: novos tipos de derivados sem alteração do domínio canônico.
6. Base obrigatória e uniforme para Search, Retrieval, Intelligence e capacidades futuras.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Etapa do pipeline de ingestão | Orquestração e momento de geração pertencem a KL-04.1 |
| Redefinição de Chunk | Chunk já é contrato canônico em KL-04.2 |
| Modelo de persistência | Já congelado em KL-03.x |
| Extensão do domínio | Entidades e Aggregates já congelados em KL-02 / KL-02A / KL-02B |
| Contrato de Search, Retrieval ou Intelligence | Esses componentes **consomem e produzem** derivados; não redefinem o contrato genérico |
| Especificação técnica de projeção | Algoritmos, motores e espaços semânticos ficam para documentos posteriores |

### Relação com a Knowledge Layer

```
Source → Document → Version → Chunk   ← cadeia canônica (congelada)
                                      ↓
                         Artefato Derivado   ← este documento
                                      ↓
              Search / Retrieval / Intelligence / Publication / Consumption
```

O Artefato Derivado é o ponto em que o conhecimento canônico é **projetado** para capacidades da plataforma — ainda subordinado à Version congelada, ainda sem identidade de negócio própria, ainda sem autoridade sobre a verdade.

---

## 2. Conceito de Artefato Derivado

### Definição

**Artefato Derivado** é qualquer estrutura produzida a partir do conhecimento canônico (Version congelada e seus Chunks) cuja existência serve a acelerar, enriquecer ou habilitar capacidades da plataforma, sem constituir fonte de verdade nem identidade de negócio do conhecimento.

### Natureza

| Aspecto | Contrato |
|---------|----------|
| **Origem** | Sempre a cadeia canônica; tipicamente Version `ready` + Chunk(s) |
| **Autoridade** | Nenhuma sobre o significado do conhecimento |
| **Durabilidade** | Pode persistir operacionalmente; permanece descartável |
| **Identidade de negócio** | Nenhuma — não é Document, Version, Chunk nem Source |
| **Reconstrução** | Sempre possível a partir do canônico intacto |
| **Consistência** | Eventual em relação ao canônico após Freeze |

### O que é artefato derivado

- Embedding
- Search Index
- Summary
- Graph View
- Qualquer futura projeção regenerável subordinada à mesma cadeia

### O que não é artefato derivado (neste contrato)

| Conceito | Por quê |
|----------|---------|
| **Source / Document / Version / Chunk** | Canônicos; fonte de verdade |
| **Citation** | Artefato de consumo e rastreabilidade de uso — não projeção técnica regenerável no mesmo sentido (KL-04.2) |
| **Relation (fato organizacional)** | Fato tipado do domínio de organização; a **Graph View** que a projeta é o derivado |
| **Asset** | Material bruto; fora da superfície de consumo |
| **Search Result / Retrieval Context** | Pacotes efêmeros de consumo; montados sob demanda |
| **Ingestion Job / Publication Record** | Trilha operacional / de publicação — não projeção de conhecimento |

---

## 3. Papel Arquitetural

Artefatos derivados existem para **ampliar capacidades** da plataforma sem competir com a verdade canônica.

Papel arquitetural:

1. **Projeção** — materializar visões otimizadas a partir de Chunks/Versions congelados.
2. **Aceleração** — tornar recuperação e consulta mais eficientes sem alterar o canônico.
3. **Enriquecimento** — habilitar síntese, navegação relacional e sinais semânticos ancorados.
4. **Isolamento** — manter Search, Intelligence e futuras capacidades fora do Aggregate canônico.
5. **Extensibilidade** — permitir novos tipos de projeção sem criar entidades canônicas nem inverter dependências.

Papel que **não** possuem:

- ser segunda verdade do conhecimento;
- versionar o conhecimento;
- publicar conhecimento;
- governar identidade ou procedência;
- substituir Chunk como unidade operacional citável.

---

## 4. Objetivos

1. Acelerar recuperação de conhecimento.
2. Enriquecer consultas sobre o canônico.
3. Apoiar capacidades de busca.
4. Apoiar capacidades de inteligência.
5. Apoiar capacidades de recomendação (quando consumidas pela plataforma a partir da Knowledge Layer).
6. Apoiar futuras capacidades sem exigir mudança do domínio canônico.
7. Preservar rastreabilidade até Source em toda projeção.
8. Garantir que descarte e rebuild nunca impliquem perda de conhecimento.

---

## 5. Princípios Arquiteturais

Estes princípios são **obrigatórios** e herdam KL-01 a KL-04.2 (em especial P5–P8 de KL-04.1 e C9/C14 de KL-04.2).

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| D1 | **Dependência de Version congelada** | Todo artefato derivado depende de uma Version congelada (`ready`); não há derivado de consumo sobre draft/processing. |
| D2 | **Nunca alteram o canônico** | Derivados nunca modificam Source, Document, Version, Chunk nem Aggregates canônicos. |
| D3 | **Descartáveis** | Podem ser apagados, obsoletados ou retirados sem apagar conhecimento. |
| D4 | **Reconstruíveis** | Sempre regeneráveis a partir do canônico intacto. |
| D5 | **Consistência eventual** | Após Freeze, derivados podem completar ou atualizar com atraso sem inventar verdade paralela. |
| D6 | **Falha não invalida canônico** | Falha, atraso ou corrupção de derivado nunca invalida Version `ready` nem Chunks. |
| D7 | **Sem identidade própria de negócio** | Derivado não é identidade do conhecimento; não substitui Document/Version/Chunk. |
| D8 | **Rastreabilidade até Source** | Toda projeção preserva caminho até a cadeia canônica e, por ela, até Source. |
| D9 | **Sem autoridade em conflito** | Em conflito, Version `ready` + Chunks vencem qualquer derivado. |
| D10 | **Extensíveis sem mudar o domínio** | Novos tipos de derivados adicionam projeções; não criam entidades canônicas nem alteram Aggregates. |
| D11 | **Ownership sem captura do canônico** | Quem gera o derivado não adquire ownership de Version/Chunk. |
| D12 | **Subordinados à cadeia canônica** | Nenhum derivado existe fora de Source → Document → Version → Chunk. |

---

## 6. Responsabilidades

### Artefatos derivados são responsáveis por

| Responsabilidade | Escopo |
|------------------|--------|
| Acelerar recuperação | Projeções otimizadas para localizar Chunks/Versions elegíveis |
| Enriquecer consultas | Sinais e visões que ampliam a consulta sem reescrever o canônico |
| Apoiar busca | Indexações e representações consumidas por Search |
| Apoiar inteligência | Sínteses, projeções semânticas e visões relacionais consumidas por Intelligence |
| Apoiar recomendação | Sinais derivados utilizáveis por capacidades de recomendação da plataforma |
| Apoiar futuras capacidades | Qualquer projeção regenerável subordinada a este contrato |
| Preservar âncora canônica | Referência explícita a Version (e, quando aplicável, Chunk) válidos |
| Permitir descarte e rebuild | Ciclo de vida operacional sem impacto no conhecimento |

### Artefatos derivados não são responsáveis por

| Fora de escopo | Dono correto |
|----------------|--------------|
| Preservar conhecimento | Storage (Document / Version / Chunk) |
| Versionamento | Storage (Version) |
| Publicação / cutover | Publication / Storage |
| Auditoria histórica do canônico | Acquisition / Storage / Administration (Jobs, eventos, Citations) |
| Identidade do conhecimento | Document / Version / Chunk |
| Governança de domínio | Domain Governance (KL-02A.3) |
| Procedência | Source |
| Segmentação do conhecimento | Chunk (preparação canônica) |
| Ranking como verdade | Search (política de relevância — nunca canônico) |
| Mastery / progresso do aluno | Learning Engine |

---

## 7. Limites de Responsabilidade

### Dentro do limite do Artefato Derivado

- Existir como projeção de Version `ready` (e Chunks associados).
- Carregar referência rastreável ao canônico.
- Ser gerado, regenerado, obsoletado ou descartado.
- Completar eventualmente após Freeze.
- Servir Search, Intelligence, Retrieval e capacidades futuras.
- Registrar eventos de geração/atualização quando a trilha operacional o exigir.

### Fora do limite do Artefato Derivado

- Criar, editar ou congelar Version.
- Criar ou mutar Chunks.
- Alterar Document, Source ou Asset.
- Definir `current_version`.
- Substituir Citation como trilha de uso.
- Expor Asset ou path físico.
- Atuar como Aggregate Root canônico.
- Bloquear a validade do canônico em caso de falha própria.

### Fronteira com o canônico

O canônico **produz a base**; o derivado **projeta a base**.  
A fronteira é unidirecional. Cruzá-la (derivado escrever canônico) é defeito arquitetural.

---

## 8. Ciclo de Vida

O ciclo de vida do artefato derivado é **operacional e subordinado** à Version — não é ciclo de vida de negócio do conhecimento.

```
Version Freeze (ready)
        ↓
Criação do derivado (após Freeze; etapa 11 do pipeline ou rebuild)
        ↓
Disponível / eventual (pode atrasar sem invalidar canônico)
        ↓
Ativo na superfície elegível (conforme Publication / Scope / política)
        ↓
Invalidação / obsolescência (cutover, depreciação, rebuild, descarte)
        ↓
Reconstrução (a partir do canônico intacto)  — ou descarte definitivo
```

| Fase | Estado do derivado | Efeito no canônico |
|------|--------------------|--------------------|
| Pré-Freeze | **Proibido** como derivado de consumo | Canônico ainda em preparação |
| Criação | Materializado após Freeze | Nenhum |
| Eventual | Pode estar incompleto | Version `ready` permanece válida |
| Ativo | Utilizável por Search/Intelligence conforme política | Nenhum |
| Invalidado / obsoleto | Fora da visão ativa ou marcado para rebuild | Nenhum |
| Reconstruído | Nova materialização / substitui a anterior | Nenhum |
| Descartado | Removido operacionalmente | Conhecimento preservado |

### Transições proibidas

- criar derivado de consumo sobre Version não `ready`;
- mutar Version/Chunk para “ajustar” derivado;
- promover derivado a verdade canônica;
- ciclo de vida de derivado que obrigue mutação do canônico;
- sobreviver como autoridade após remoção lógica da Version de referência.

---

## 9. Momento de Criação

| Regra | Enunciado |
|-------|-----------|
| **Pré-condição** | Version deve estar congelada (`ready`) |
| **Momento canônico no pipeline** | Etapa 11 de KL-04.1 — Geração dos artefatos derivados |
| **Ordem** | Após Freeze; tipicamente após cutover conforme orquestração já definida — nunca antes do Freeze |
| **Âncora** | Criação referencia a Version (e Chunks) já imutáveis |
| **Rebuild** | Criação posterior por regeneração **não** reabre etapas 1–9 do canônico |
| **Intermediários** | Estados incompletos de geração não autorizam consumo além da política de exposição |

Criação de derivado **não** é Freeze.  
Freeze **não** depende de derivado completo.

---

## 10. Momento de Invalidação

Um artefato derivado torna-se inválido, obsoleto ou inelegível para a visão ativa quando:

| Gatilho | Efeito típico no derivado |
|---------|---------------------------|
| Nova Version torna-se `current` (cutover) | Derivados da ex-current saem da visão ativa de current; históricos podem permanecer para trilha |
| Version depreciada / fora de circulação | Retirada de índices/visões ativas |
| Rebuild iniciado | Derivado anterior obsoletado ou substituído |
| Corrupção / inconsistência detectada | Marcado inválido; canônico intacto; rebuild |
| Descarte operacional / evolução de espaço de projeção | Remoção sem perda de conhecimento |
| Remoção lógica da Version de referência | Derivados dessa Version deixam de ser consumíveis como autoridade |

Invalidação de derivado **nunca**:

- invalida Version `ready`;
- apaga Chunks;
- reescreve Citations históricas;
- implica perda de conhecimento canônico.

---

## 11. Momento de Reconstrução

| Regra | Enunciado |
|-------|-----------|
| **Quando** | Espaço de projeção evolui; derivado corrompido/ausente; refresh de política; pós-Freeze incompleto; necessidade operacional |
| **Como** | Regenerar a partir de Version `ready` + Chunks intactos |
| **O que não fazer** | “Consertar” Chunks/Version `ready`; tratar rebuild como nova verdade canônica |
| **Se o canônico estiver ausente/corrompido** | Nova Version via re-ingestão (KL-04.1 cenário D) — nunca patch in-place |
| **Identidade de negócio** | Rebuild não cria novo Document/Version/Chunk |
| **Rastreabilidade** | Reconstrução preserva âncoras à mesma cadeia canônica |

Reconstrução é **repetível** e **não append-only no canônico**: pode substituir ou obsoletar derivados anteriores sem alterar a história canônica.

---

## 12. Relação com Version

Esta é a relação **definitiva de autoridade**.

| Regra absoluta | Enunciado |
|----------------|-----------|
| Dependência obrigatória | Todo artefato derivado referencia exatamente uma Version válida congelada |
| Sem Version intermediária de consumo | Não há derivado de consumo sobre draft/processing |
| Freeze primeiro | Derivados projetam Version já imutável |
| Sem mutação reversa | Derivado nunca modifica Version |
| Cutover | Muda qual conjunto de derivados alimenta a visão current; não reescreve Versions |
| Rebuild sem nova Version | Permitido quando Chunks canônicos não mudaram |
| Nova Version | Exige novos derivados para o novo instantâneo; derivados antigos não migram de significado |

A Version é a **âncora de validade** do derivado.  
O derivado é **projeção** da Version — nunca extensão mutável dela.

---

## 13. Relação com Chunk

| Regra | Significado |
|-------|-------------|
| Chunk é origem operacional típica | A maioria dos derivados ancora-se em Chunk(s) da Version |
| Embedding exige Chunk | Embedding nunca existe sem Chunk (KL-04.2 I14) |
| Index referencia Chunks | Entradas projetam Chunks `ready` no Scope |
| Summary ancora-se em Citations → Version/Chunk | Não substitui Chunks |
| Graph View pode referenciar Chunks | Nunca aponta Asset; não muta Chunk |
| Derivado não redefine Chunk | Mesma regra C14 de KL-04.2 |
| Regeneração de derivado ≠ novo Chunk | Rebuild não cria identidades canônicas |

```
Chunk ──▶ Embedding
Chunk ──▶ Search Index
Chunk ──▶ Summary
Chunk ──▶ Graph View
Chunk ──▶ (futuros derivados)
```

Em conflito de verdade: **Version `ready` + Chunks** vencem qualquer derivado.

---

## 14. Relação com Publication

| Publication pode | Publication não pode |
|------------------|----------------------|
| Liberar consumo de Version `ready` com derivados elegíveis | Tratar derivado como pré-condição de validade do Freeze |
| Exigir derivados mínimos **ou** declarar consistência eventual com bloqueio de exposição (KL-04.1 §10) | Invalidar canônico se derivado falhar |
| Coordenar visibilidade no Scope | Criar ou mutar Chunks/Versions no fluxo de derivados |
| Reagir a IndexUpdated / prontidão derivada na superfície | Fazer Publication Record ser o dono do conhecimento |

Publication **depende** do canônico pronto e, conforme política, da prontidão derivada para exposição.  
Derivados **não dependem** de Publication para existir após Freeze — mas só se tornam consumíveis segundo os critérios de publicação já definidos em KL-04.1.

Cutover **não** é rebuild de derivado; rebuild **não** é cutover.

---

## 15. Rastreabilidade

Todo artefato derivado deve permitir reconstruir:

```
Artefato Derivado
  → Version (obrigatória, congelada)
    → Chunk(s) (quando o tipo ancora em unidades)
      → Document
        → Source(s)
        → Workspace / Scope (via Document)
```

Garantias:

1. **Procedência** — de onde veio o conhecimento projetado.
2. **Instantâneo** — qual Version congela o significado.
3. **Unidade** — qual Chunk (quando aplicável) foi projetado.
4. **Independência** — a rastreabilidade do canônico **não** depende do derivado.
5. **Rebuild** — reconstrução preserva as mesmas âncoras canônicas.

Sem rastreabilidade até Source via a cadeia canônica, o derivado viola o contrato da Knowledge Layer.

---

## 16. Consistência

| Dimensão | Contrato |
|----------|----------|
| **Canônico** | Consistência forte (Aggregate Version; Freeze) |
| **Derivado** | Consistência eventual após Freeze |
| **Autoridade** | Em conflito, canônico vence |
| **Falha** | Derivado incompleto ≠ Version inválida |
| **Exposição** | Política pode exigir derivados mínimos **ou** bloquear superfície até prontidão — sem reabrir Freeze |
| **Nothing is Duplicated** | Derivado não cria segundo current nem segunda verdade do instantâneo |
| **Janela Freeze → derivado** | Atraso é esperado; não é inconsistência de domínio |

Consistência eventual **não** autoriza:

- expor draft/processing;
- inventar Chunk ausente;
- apresentar Index/Embedding/Summary como Document.

---

## 17. Auditoria

| O que auditar | Natureza |
|---------------|----------|
| Geração / atualização / rebuild de derivados | Eventos operacionais (ex.: EmbeddingGenerated, IndexUpdated, GraphUpdated, SummaryGenerated — conceitos de domínio) |
| Falhas de derivado | Registradas **sem** IngestionFailed do canônico já Freeze |
| Descarte / obsolescência | Trilha operacional; sem apagar história canônica |
| Âncora Version/Chunk | Sempre recuperável na auditoria do derivado |

O que a auditoria de derivados **não** substitui:

- trilha de Ingestion Job do canônico;
- imutabilidade de Citation;
- governança de Source/Document/Version.

Falha auditada de derivado dispara **rebuild**, não invalidação do conhecimento.

---

## 18. Ownership

Ownership operacional herda KL-02 / KL-02A e não é alterado por este documento.

| Papel | Ator |
|-------|------|
| **Owner do canônico** | Storage (Document / Version / Chunk) |
| **Quem cria derivados** | Search e/ou Intelligence (conforme tipo), acionados após Freeze |
| **Quem regenera** | Search / Intelligence (rebuild) |
| **Quem descarta / obsoleta** | Search / Intelligence / Administration conforme política operacional |
| **Quem consome** | Search, Intelligence, Consumption, Learning Engine (somente via Knowledge Services) |
| **Quem publica superfície** | Publication (liberação); não dono do conteúdo canônico |

Proibições de ownership:

- Search não se torna dono de Document/Version/Chunk ao indexar.
- Intelligence não se torna dono do canônico ao gerar Summary/Embedding.
- Learning Engine não cria nem possui derivados canônicos da Knowledge Layer como verdade.
- Derivado não adquire identidade de Aggregate Root canônico.
- Consumidores externos nunca acessam derivado contornando Knowledge Services.

Ambiguidades internas aceitáveis (já reconhecidas em KL-02C): Embedding pode ser gerado sob Search ou Intelligence — ambos atrás da porta de Services, ambos sem ownership do canônico.

---

## 19. Dependências Arquiteturais

### Cadeia obrigatória

```
Source
  ↓
Document
  ↓
Version
  ↓
Chunk
  ↓
Artefato Derivado
```

Todos os artefatos derivados dependem da cadeia canônica.  
Nenhum elemento canônico depende de artefatos derivados.

### Sentido das dependências (obrigatório)

```
Chunk → Artefato Derivado
Version → Artefato Derivado
Artefato Derivado → Search (consumo)
Artefato Derivado → Intelligence (consumo)
Artefato Derivado → Retrieval / capacidades futuras (consumo)
```

### Direção que nunca poderá ser invertida

- Derivado não define Version.
- Derivado não define Chunk.
- Derivado não define Document.
- Derivado não define Source.
- Search não redefine o canônico via Index.
- Intelligence não redefine o canônico via Summary/Embedding/Graph View.
- Publication não promove derivado a verdade.

Essa direção é **invariante estrutural** da Knowledge Layer.

---

## 20. Classificação Arquitetural dos Tipos

Os tipos abaixo são **classificações arquiteturais** de derivados — não especificações técnicas.  
A arquitetura admite novos tipos sob o mesmo contrato, **sem alteração do domínio canônico**.

### 20.1 Embedding

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Representação semântica derivada de exatamente um Chunk |
| **Âncora** | Chunk + Version (+ espaço semântico conceitual) |
| **Responsabilidade** | Habilitar recuperação/semelhança semântica |
| **Não é** | Conhecimento; identidade do Chunk; verdade canônica |
| **Ciclo** | Gerado após Freeze; regeneração cria novo Embedding / obsoleta o anterior |
| **Invariante-chave** | Nunca existe sem Chunk |
| **Ownership operacional** | Search / Intelligence |

### 20.2 Search Index

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Visão derivada otimizada para recuperação (lexical, filtrada, estrutural ou equivalente conceitual) |
| **Âncora** | Chunks/Versions `ready` no Scope |
| **Responsabilidade** | Acelerar e organizar recuperação para Search |
| **Não é** | Document; Version; fonte de verdade |
| **Ciclo** | Construído/atualizado após Freeze; rebuild por Scope/Version; retirada quando Version sai de circulação ativa |
| **Invariante-chave** | Não substitui Document/Version; consumidores não acessam Index diretamente |
| **Ownership operacional** | Search |

### 20.3 Summary

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Síntese derivada ancorada em Citations → Version/Chunk |
| **Âncora** | Versions/Chunks via Citations (grounding) |
| **Responsabilidade** | Enriquecer consulta e inteligência com síntese rastreável |
| **Não é** | Document substituto; Version; conhecimento original |
| **Ciclo** | Gerado quando a política inclui síntese; nova síntese/versão derivada — sem mutação silenciosa do grounded publicado |
| **Invariante-chave** | Summary sem Citation não é publicável como grounded; não substitui Document |
| **Ownership operacional** | Intelligence / Consumption (geração); nunca Storage canônico |

### 20.4 Graph View

| Aspecto | Contrato |
|---------|----------|
| **Natureza** | Visão relacional derivada sobre entidades e Relations no Scope |
| **Âncora** | Entidades/Relations do domínio + referências a Versions/Chunks quando aplicável |
| **Responsabilidade** | Apoiar navegação, expansão de contexto e sinais relacionais |
| **Não é** | Rede de arquivos; Asset graph; verdade canônica das Relations fatos |
| **Ciclo** | Atualização contínua/eventual (GraphUpdated); rebuild da visão sem mutar canônico |
| **Invariante-chave** | Nunca aponta Asset; não muta Chunk/Version/Document |
| **Ownership operacional** | Intelligence (visão); Relations fatos permanecem no domínio de organização |

### 20.5 Futuros tipos de artefatos derivados

| Regra de extensão | Enunciado |
|-------------------|-----------|
| **Permitido** | Criar novo tipo de projeção regenerável subordinado a este contrato |
| **Obrigatório** | Dependência de Version congelada; rastreabilidade; descartabilidade; rebuild; sem autoridade canônica |
| **Proibido** | Criar nova entidade canônica; alterar Aggregates; inverter dependências; embutir derivado em Chunk/Version como verdade |
| **Domínio** | Novos tipos **não exigem** alteração do domínio canônico Source/Document/Version/Chunk |

A extensibilidade é propriedade arquitetural: a Knowledge Layer evolui capacidades por **novas projeções**, não por redefinição da verdade.

---

## 21. Invariantes Arquiteturais

Invariantes **obrigatórias** (herdam e operacionalizam KL-02 / KL-03 / KL-04.1 / KL-04.2):

| # | Invariante |
|---|------------|
| I1 | Todo artefato derivado referencia exatamente uma Version válida congelada. |
| I2 | Todo artefato derivado pode ser reconstruído a partir do canônico intacto. |
| I3 | Nenhum artefato derivado modifica Chunks. |
| I4 | Nenhum artefato derivado modifica Versions. |
| I5 | Nenhum artefato derivado modifica Documents. |
| I6 | Nenhum artefato derivado modifica Sources ou Assets. |
| I7 | Descarte de derivados nunca implica perda de conhecimento. |
| I8 | Reconstrução preserva a rastreabilidade até a cadeia canônica / Source. |
| I9 | Falha em derivados nunca invalida Version `ready`. |
| I10 | Nenhum artefato derivado possui identidade própria de negócio do conhecimento. |
| I11 | Em conflito, Version `ready` + Chunks vencem qualquer derivado. |
| I12 | Embedding nunca existe sem Chunk. |
| I13 | Index não substitui Document/Version. |
| I14 | Summary não substitui Document e exige Citations para grounding publicável. |
| I15 | Graph View nunca aponta Asset. |
| I16 | Nenhum elemento canônico depende de artefato derivado. |
| I17 | Derivados de consumo não existem sobre Version não `ready`. |
| I18 | Novos tipos de derivados não alteram o domínio canônico. |

Violação de qualquer invariante acima é **defeito arquitetural**, não detalhe de implementação.

---

## 22. Cadeia Canônica e Separação de Verdades

### Uma verdade canônica

```
Source → Document → Version → Chunk
```

### Projeções derivadas (sem autoridade)

```
Chunk / Version → Artefato Derivado → capacidades (Search, Intelligence, …)
```

### Separação obrigatória

| Camada | Papel | Exemplos |
|--------|-------|----------|
| **Canônica** | Fonte de verdade | Source, Document, Version, Chunk |
| **Derivada** | Projeção regenerável | Embedding, Search Index, Summary, Graph View |
| **Operacional / trilha** | Auditoria e orquestração | Ingestion Job, eventos, Publication Record |
| **Efêmera** | Consumo sob demanda | Search Result, Retrieval Context |

Derivados **nunca** sobem de camada.  
Canônicos **nunca** descem para depender de derivados.

---

## 23. Diretriz de Modelagem

Este documento permanece **totalmente em nível arquitetural**.

### Explicitamente fora de escopo (documentos posteriores)

- Algoritmos de embeddings
- Modelos vetoriais
- Bancos vetoriais
- Motores de busca
- Graph Database
- LLMs
- RAG operacional
- Técnicas de IA
- Ranking / scoring
- APIs, endpoints, schemas físicos
- Implementação, filas, workers, fornecedores

### O que documentos posteriores devem fazer

| Documento futuro | Como deve usar KL-04.3 |
|------------------|------------------------|
| Search (KL-05) | Index/Embedding como derivados sob este contrato; nunca verdade |
| Graph (KL-06) | Graph View como derivado; Relations fatos ≠ visão derivada |
| Services (KL-07) | Expõem capacidades sem vazar derivado como canônico nem Asset |
| Retrieval / RAG | Montam contexto sobre Chunks + Citations; derivados apenas aceleram |
| Intelligence / Summaries | Geram derivados ancorados; sem mutar Version/Chunk |
| Learning Engine | Consome via Services; não possui nem redefine derivados como verdade |
| Architecture Gate (KL-10) | Verifica adesão a D1–D12 e I1–I18 |

### Proibições de evolução indevida

Documentos posteriores **não podem**:

- promover Embedding/Index/Summary/Graph View a fonte de verdade;
- fazer Search ou Intelligence escreverem Version/Chunk;
- criar “micro-verdade” paralela ao canônico;
- exigir alteração de Aggregates para acomodar novo tipo de derivado;
- acoplar identidade de Chunk/Version a motor, modelo ou índice;
- tratar falha de derivado como falha de conhecimento;
- inverter a cadeia Source → Document → Version → Chunk → Derivado.

---

## 24. Síntese Canônica

Artefatos Derivados são o **contrato transversal de projeção** da Knowledge Layer:

- dependem exclusivamente de Version congelada e da cadeia canônica;
- nunca alteram entidades canônicas;
- são descartáveis e reconstruíveis;
- possuem consistência eventual;
- falhas nunca invalidam o conhecimento;
- não possuem identidade própria de negócio;
- preservam rastreabilidade até Source;
- classificam Embedding, Search Index, Summary e Graph View sob as mesmas regras;
- admitem novos tipos sem alteração do domínio.

```
Source → Document → Version → Chunk
                              ↓
                     Artefato Derivado
                              ↓
              Search / Intelligence / capacidades futuras
                     (nunca o inverso)
```

Este documento estabelece o **contrato canônico dos Artefatos Derivados** e é base obrigatória para Search, Retrieval, Intelligence, Learning Engine e futuras capacidades da plataforma — preservando integralmente a separação entre conhecimento canônico e conhecimento derivado, sem alterar o domínio definido entre KL-01 e KL-04.2.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-04.3 — Derived Artifact Architecture*
