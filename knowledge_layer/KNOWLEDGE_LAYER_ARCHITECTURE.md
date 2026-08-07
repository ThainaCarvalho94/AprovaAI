# Knowledge Layer — Architecture (KL-01)

Documento canônico da arquitetura conceitual da Knowledge Layer do Mentor Concursos.

Define visão, responsabilidades, limites, componentes, fluxos, consumidores e princípios.  
Não descreve implementação, SQL, APIs concretas nem algoritmos internos.

Documento paralelo de referência: [`learning_engine/LEARNING_ENGINE_ARCHITECTURE.md`](../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md).

---

## 1. Visão Geral

### Propósito

A Knowledge Layer é a **plataforma central de conhecimento** do Mentor Concursos.

Ela existe para armazenar, organizar, relacionar, versionar e disponibilizar todo o conhecimento consumido pelo sistema — de forma estruturada, rastreável e reutilizável.

Não é um repositório de arquivos.  
Não é um upload de PDFs.  
É a camada que transforma material bruto em **conhecimento operacional** para o Mentor.

### Posição na arquitetura do Mentor

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRODUTO                                  │
│  Missão · Plano · Coach · Questões · Mapa Mental · Flashcards   │
│  Resumos · Busca · Analytics · Administração                     │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
┌───────────────────────────┐     ┌───────────────────────────────┐
│     LEARNING ENGINE       │     │       KNOWLEDGE LAYER         │
│  Cérebro de aprendizagem  │────▶│  Plataforma de conhecimento   │
│  Missão, prep, revisão,   │ usa │  Fontes, docs, chunks,        │
│  coach, métricas,         │     │  embeddings, grafo, busca,    │
│  contextos de IA          │     │  citações, versionamento      │
└───────────────────────────┘     └───────────────────────────────┘
```

| Camada | Papel |
|--------|--------|
| **Learning Engine** | Decide *o que estudar*, *quando*, *em que ordem* e *com que prioridade* |
| **Knowledge Layer** | Define *o que existe para estudar*, *de onde veio*, *como se relaciona* e *como é recuperado* |

O Learning Engine é o cérebro de **aprendizagem**.  
A Knowledge Layer é a memória estruturada de **conhecimento**.

### Problemas que resolve

1. **Fragmentação** — conteúdo oficial, pessoal e compartilhado hoje vivem em silos sem contrato único.
2. **Acesso direto a arquivos** — consumidores e IA tendem a ler blobs/PDF em vez de conhecimento preparado.
3. **Falta de rastreabilidade** — respostas e materiais gerados sem citação de origem.
4. **Duplicação** — o mesmo conteúdo reprocessado por módulo (questões, resumos, flashcards, coach).
5. **Ausência de versionamento** — edição de material sem histórico claro de validade.
6. **Busca frágil** — recuperação limitada a metadados ou texto bruto, sem camada semântica unificada.
7. **Escalabilidade limitada** — ingestão ad hoc não escala para milhares de documentos e milhões de fragmentos.
8. **Acoplamento** — Learning Engine e módulos de produto misturam domínio de conteúdo com domínio de aprendizado.

### Por que existir separadamente do Learning Engine

| Critério | Learning Engine | Knowledge Layer |
|----------|-----------------|-----------------|
| Dominio | Progresso, prioridade, missão, revisão | Fontes, documentos, relações, busca |
| Tempo | Estado mutável do aluno | Conhecimento versionado e reutilizável |
| Unidade | Snapshot / Mentor Slice | Documento / Chunk / Topic / Citation |
| Consumidores | UI de aprendizado e coach | LE + todos os geradores de conteúdo |
| Evolução | Algoritmos pedagógicos | Pipelines de ingestão e recuperação |

Separar as camadas evita:

- misturar “quanto o aluno sabe” com “o que o sistema sabe”;
- acoplar recomendações a formatos de arquivo;
- forçar cada feature a reinventar ingestão, OCR, chunking e busca.

**Princípio de fronteira:** o Learning Engine **consome** a Knowledge Layer; nunca a implementa.

### Runtime module (PR-KL-01)

A implementação runtime vive sob o namespace **`knowledge_layer/**`**, com superfície pública única **`@/knowledge_layer`**.

| Namespace | Não confundir com |
|-----------|-------------------|
| `knowledge_layer/**` (KL Runtime) | `services/knowledge.service` (Contest) |
| `@/knowledge_layer` | `repositories/knowledge.repository` (Contest) |
| Knowledge Services (futuro, PR-KL-06) | `learning_engine/internal/knowledge.port` (adapter Contest do LE) |

Documentação de ownership e Boundary Freeze: [`README.md`](./README.md).  
Roadmap de implementação: [`../implementation/kl_sprint_1/KL_IMPLEMENTATION_01_EPIC_PLAN.md`](../implementation/kl_sprint_1/KL_IMPLEMENTATION_01_EPIC_PLAN.md).

Este documento (KL-01) permanece o canônico **conceitual** — o skeleton runtime não altera princípios, componentes nem contratos aqui definidos.

---

## 2. Objetivos

| # | Objetivo | Descrição |
|---|----------|-----------|
| 1 | **Centralizar conhecimento** | Uma única plataforma para todo material relevante ao Mentor |
| 2 | **Reutilização** | O mesmo conhecimento alimenta missão, coach, questões, flashcards, mapas e resumos |
| 3 | **Busca inteligente** | Recuperação lexical, semântica e híbrida sobre conhecimento preparado |
| 4 | **Geração de IA com grounding** | Toda geração grounded em chunks, tópicos e citações — nunca em arquivos crus |
| 5 | **Rastreabilidade** | Toda unidade de conhecimento aponta para origem e contexto |
| 6 | **Versionamento** | Evolução controlada de documentos e ativos sem quebrar consumidores |
| 7 | **Relacionamento** | Grafo explícito entre documentos, tópicos, chunks e coleções |
| 8 | **Escalabilidade** | Suportar milhares de docs, milhões de chunks/embeddings, múltiplos concursos e usuários |
| 9 | **Multitenancy de conhecimento** | Oficiais, pessoais e compartilhados com políticas claras de escopo |
| 10 | **Desacoplamento** | Consumidores usam serviços; pipelines internos são opacos |
| 11 | **Qualidade operacional** | Normalização, deduplicação e indexação como parte do contrato da camada |
| 12 | **Auditoria** | Histórico de ingestão, atualização, exclusão e republicação |

---

## 3. Princípios Arquiteturais

### Everything is Knowledge

Qualquer material que o Mentor precise entender ou reutilizar — edital, apostila, PDF, lei, anotação, resumo oficial, vídeo transcript, tabela, imagem com texto — entra na camada como **conhecimento**, não como “arquivo solto”.

Arquivos são apenas a forma de entrada. O produto final da camada é conhecimento operacional.

### Everything has Source

Toda unidade de conhecimento possui origem rastreável: quem publicou, de onde veio, qual concurso/escopo, qual tipo de fonte e qual confiança.

Sem fonte, o conhecimento não é elegível para grounding de IA nem para citação em produto.

### Everything is Versioned

Documentos e ativos evoluem por versão. Consumidores referenciam versões estáveis ou “current” via contrato da camada — nunca mutam conteúdo publicado in-place sem trilha.

Isso permite republicação segura, rollback e comparação.

### Everything is Relational

Conhecimento não é uma lista plana. Documentos, tópicos, chunks e coleções se relacionam (contém, referencia, contradiz, atualiza, equivalente a, pré-requisito de, etc.).

O grafo é cidadão de primeira classe da arquitetura.

### Everything is Searchable

Se existe na Knowledge Layer, deve ser recuperável: por metadados, texto, similaridade semântica, relações e filtros de escopo (concurso, matéria, usuário, coleção, tipo).

### Nothing is Duplicated

Deduplicação conceitual: a mesma fonte/conteúdo não deve gerar múltiplas verdades divergentes sem necessidade. Cópias físicas de pipeline (cache, índices) são derivadas — a verdade canônica permanece única.

### IA never accesses files directly

Modelos de IA **nunca** leem PDFs, blobs ou paths de storage diretamente.

IA consome apenas:

- chunks preparados;
- contextos montados por serviços;
- citações e metadados;
- resultados de busca/grafo.

### All consumers use Knowledge Services

Nenhum módulo de produto, Learning Engine incluso, acessa storage, OCR, embeddings ou índices diretamente.

A fronteira pública da Knowledge Layer é o conjunto de **Knowledge Services**.

### Knowledge is scoped

Todo conhecimento tem escopo: oficial da plataforma, pessoal do usuário, compartilhado em coleção, ou ligado a concurso/matéria.

Escopo é filtro obrigatório em busca, consulta e geração.

### Prepared before consumed

Nada é “disponível para IA/produto” antes de atravessar o pipeline mínimo: extração → normalização → chunking → indexação (e embeddings quando aplicável).

Estados intermediários existem, mas não são superfície de consumo.

---

## 4. Modelo Conceitual

Conceitos da arquitetura — **sem** modelagem de banco.

### Knowledge Source

Origem do conhecimento.  
Exemplos conceituais: editora, órgão, usuário, importação oficial, URL autorizada, curadoria Mentor.

Carrega identidade, tipo, confiabilidade e política de uso.

### Knowledge Document

Unidade lógica de documento na camada (ex.: “Apostila Direito Admin — Cap. 3”, “Edital XYZ”, “Anotações do usuário sobre Licitações”).

O documento é a entidade de negócio; o arquivo bruto é apenas um ativo associado.

### Knowledge Asset

Representação física ou binária associada a um documento: PDF, imagem, áudio, texto bruto, página renderizada.

Assets alimentam extração; não são a interface de consumo do produto.

### Knowledge Chunk

Unidade atômica de conhecimento recuperável — fragmento semântico estável, com texto normalizado, posição no documento, metadados e ligação à versão.

É a unidade principal para busca, grounding e citação.

### Knowledge Collection

Agrupamento intencional de documentos/ativos (ex.: “Material oficial Concurso X”, “Biblioteca pessoal”, “Pacote compartilhado Turma Y”).

Coleções definem escopo de publicação e permissões conceituais.

### Knowledge Version

Instantâneo versionado de um documento (ou de um ativo derivado).  
Permite evolução sem invalidar citações históricas.

### Knowledge Citation

Referência explícita a um chunk/documento/versão usada em uma resposta, flashcard, resumo, missão ou saída de IA.

É o contrato de rastreabilidade entre geração e origem.

### Knowledge Topic

Conceito temático alinhável à taxonomia do Mentor (matéria, assunto, subassunto, objetivo) ou tópico emergente extraído do conteúdo.

Tópicos conectam conhecimento bruto à estrutura pedagógica já existente no produto.

### Knowledge Relation

Aresta tipada entre entidades (documento↔documento, chunk↔tópico, documento↔coleção, tópico↔tópico, etc.).

Forma a base do Knowledge Graph.

### Knowledge Index

Visão otimizada para recuperação (lexical, filtrada, estrutural).  
Derivada do conhecimento preparado; não substitui a verdade canônica.

### Knowledge Embedding

Representação vetorial de um chunk (ou outra unidade indexável) para busca semântica e agrupamento.

Sempre ligada a uma versão de chunk e a um modelo/espaço vetorial conceitual.

### Knowledge Graph

Visão relacional do conjunto de entidades e relações da camada.

Serve navegação, expansão de contexto, desambiguação e descoberta.

### Knowledge Service

Contrato público da camada: ingestão, consulta, busca, citação, versionamento, administração.

Único ponto de integração para consumidores.

### Conceitos auxiliares

| Conceito | Papel |
|----------|--------|
| **Ingestion Job** | Execução do pipeline sobre uma fonte/documento |
| **Extraction Result** | Texto e estrutura obtidos de um asset |
| **Normalized Content** | Conteúdo limpo, canônico, pronto para chunking |
| **Publication State** | Draft / processing / ready / deprecated / deleted |
| **Knowledge Scope** | Oficial / pessoal / compartilhado (+ concurso/usuário) |
| **Retrieval Context** | Pacote montado para IA ou feature (chunks + citações + metadados) |

---

## 5. Grandes Componentes

```
                    ┌──────────────────────┐
                    │   Administration     │
                    └──────────┬───────────┘
                               │
┌──────────┐  ┌──────────┐  ┌──▼────────┐  ┌──────────────┐
│ Sources  │─▶│  Assets  │─▶│ Documents │─▶│  Extraction  │
└──────────┘  └──────────┘  └───────────┘  └──────┬───────┘
                                                   │
                                              ┌────▼────┐
                                              │   OCR   │
                                              └────┬────┘
                                                   │
                                         ┌─────────▼─────────┐
                                         │   Normalization   │
                                         └─────────┬─────────┘
                                                   │
                                         ┌─────────▼─────────┐
                                         │   Chunk Engine    │
                                         └─────────┬─────────┘
                              ┌────────────────────┼────────────────────┐
                              ▼                    ▼                    ▼
                    ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
                    │ Embedding Engine│  │ Knowledge Graph │  │  Search Engine  │
                    └────────┬────────┘  └────────┬────────┘  └────────┬────────┘
                             └────────────────────┼────────────────────┘
                                                  ▼
                                    ┌─────────────────────────┐
                                    │   Knowledge Services    │◀── Consumidores
                                    └─────────────────────────┘
```

### Sources

Cadastro e governança de origens.  
Define identidade, tipo, confiança e regras de ingestão.

### Assets

Gestão do material bruto (binários e derivados físicos).  
Responsável pelo ciclo de vida do arquivo, não pelo significado pedagógico.

### Documents

Modelo lógico de documentos: metadados, escopo, coleções, estado de publicação, vínculo com versões.

### Extraction

Extrai texto e estrutura de assets (páginas, seções, tabelas, legendas).  
Produz resultado de extração, não conhecimento final.

### OCR

Especialização da extração para conteúdo visual/escaneado.  
Alimenta o mesmo pipeline; não é caminho paralelo de consumo.

### Normalization

Limpa, padroniza e canoniciza o conteúdo extraído (encoding, ruído, headings, dedupe superficial, estrutura).  
Pré-condição do Chunk Engine.

### Chunk Engine

Segmenta conteúdo normalizado em chunks semânticos estáveis, com metadados de posição e tópico quando possível.

### Embedding Engine

Gera e mantém embeddings dos chunks (e unidades correlatas).  
Isola escolha de modelo e reindexação vetorial do restante da camada.

### Knowledge Graph

Mantém e consulta relações entre entidades.  
Expande contexto além da similaridade vetorial pura.

### Search Engine

Recuperação unificada: lexical + semântica + filtros de escopo + sinais de grafo.  
Produz rankings e conjuntos candidatos para serviços.

### Knowledge Services

Fachada pública da camada.  
Orquestra consulta, busca, montagem de contexto, citação, versionamento e status de ingestão.

### Administration

Operação humana e curadoria: publicar, reprocessar, deprecar, auditar, gerir coleções oficiais, inspecionar falhas de pipeline.

---

## 6. Fluxos Arquiteturais

### 6.1 Fluxo de Ingestão (Upload → Disponível para IA)

```
Upload / Importação
        ↓
Source + Asset registrados
        ↓
Document (versão draft / processing)
        ↓
Extraction (+ OCR se necessário)
        ↓
Normalization
        ↓
Chunking
        ↓
Embeddings
        ↓
Relações (tópicos, coleções, referências)
        ↓
Indexação (Search + Graph)
        ↓
Publication State = ready
        ↓
Disponível via Knowledge Services (IA e produto)
```

Regras:

- estados intermediários **não** são consumíveis por IA/produto;
- falha em qualquer etapa mantém o documento fora de `ready`;
- republicação gera nova versão, não sobrescreve silenciosamente a anterior.

### 6.2 Fluxo de Busca

```
Consumidor
        ↓
Knowledge Service (search)
        ↓
Filtros de escopo (concurso, usuário, coleção, tipo, estado)
        ↓
Search Engine (lexical ∪ semântico ∪ sinais de grafo)
        ↓
Ranking / re-ranking conceitual
        ↓
Chunks + metadados + citações candidatas
        ↓
Resposta de busca (nunca arquivos brutos)
```

### 6.3 Fluxo de Consulta

```
Consumidor solicita conhecimento por identidade
(documento / versão / tópico / coleção / citation id)
        ↓
Knowledge Service (get / resolve)
        ↓
Resolução de versão (específica ou current)
        ↓
Retorno estruturado (documento, chunks, relações)
```

Consulta ≠ busca: consulta resolve identidade; busca descobre relevância.

### 6.4 Fluxo de Atualização

```
Nova revisão do material
        ↓
Novo Asset e/ou patch documental
        ↓
Nova Knowledge Version
        ↓
Reprocessamento do pipeline (extração → indexação)
        ↓
Troca controlada de “current”
        ↓
Citações antigas permanecem ligadas à versão histórica
```

### 6.5 Fluxo de Versionamento

```
Documento Vn (current)
        ↓
Edição / reimportação
        ↓
Documento Vn+1 (processing → ready)
        ↓
Política de cutover (imediato ou agendado)
        ↓
Consumidores que pedem current passam a Vn+1
        ↓
Consumidores com citation em Vn continuam válidos
```

### 6.6 Fluxo de Exclusão

```
Pedido de exclusão / depreciação
        ↓
Validação de escopo e permissão conceitual
        ↓
Estado → deprecated ou deleted (soft)
        ↓
Remoção dos índices de recuperação ativos
        ↓
Assets podem ser purged conforme política
        ↓
Citações históricas preservam referência mínima (não quebram auditoria)
```

Exclusão hard imediata de tudo que já foi citado **não** é o fluxo padrão.

### 6.7 Fluxo de Recuperação para IA (Retrieval Context)

```
Pedido de contexto (feature + escopo + pergunta/tarefa)
        ↓
Knowledge Service monta Retrieval Context
        ↓
Busca + expansão via grafo + filtros
        ↓
Seleção de chunks
        ↓
Anexação de Citations
        ↓
Entrega ao consumidor (Coach / LE / geradores)
        ↓
IA gera com grounding obrigatório
```

---

## 7. Consumidores

**Regra universal:** nenhum consumidor acessa arquivos, storage, OCR ou índices diretamente. Todos usam Knowledge Services.

| Consumidor | Como usa a Knowledge Layer |
|------------|----------------------------|
| **Learning Engine** | Obtém conhecimento elegível para missão, preparação e contextos; não armazena documentos |
| **Coach** | Pede Retrieval Context + citações para orientar o aluno com grounding |
| **Missões** | Associa atividades a tópicos/documentos/chunks relevantes do dia |
| **Questões** | Usa trechos e tópicos como base para geração, revisão e explicação |
| **Mapa Mental** | Navega tópicos e relações do grafo alinhados à taxonomia pedagógica |
| **Flashcards** | Gera e ancora cards em chunks/citações versionadas |
| **Resumos** | Sintetiza a partir de chunks selecionados, com trilha de origem |
| **Busca (produto)** | UI de busca consome Search Service, não storage |
| **Analytics** | Mede cobertura, uso, lacunas e qualidade de recuperação — sem reprocessar arquivos |
| **IA (providers)** | Recebe apenas contextos montados; proibido path de arquivo |
| **Administração** | Curadoria, republicação, auditoria e operação do pipeline |

### Fronteira com o Learning Engine

```
Learning Engine                         Knowledge Layer
────────────────                        ───────────────
“O aluno precisa revisar X”      ←──    “Existe conhecimento Y sobre X”
“Missão do dia é Z”              ←──    “Chunks/citações para Z”
AiLearningContext (aprendizado)  +      Retrieval Context (conhecimento)
```

O contexto de IA do produto é a **composição** de:

1. sinal de aprendizado (Learning Engine);
2. conhecimento grounded (Knowledge Layer).

Nenhum dos dois substitui o outro.

---

## 8. Limites da Camada

### Pertence à Knowledge Layer

- registro de fontes e assets;
- ciclo de vida de documentos e versões;
- extração, OCR, normalização, chunking;
- embeddings e índices de busca;
- grafo de relações e tópicos de conhecimento;
- citações e retrieval contexts;
- políticas de escopo (oficial / pessoal / compartilhado);
- serviços públicos de conhecimento;
- administração e auditoria de conteúdo.

### NÃO pertence à Knowledge Layer

- cálculo de prioridade, mastery, missão do dia;
- preparation index e learning metrics;
- agenda de revisões e coach pedagógico;
- sessão de estudos (timer, etapas, lifecycle);
- UX de dashboard / missão / prática;
- algoritmos de recomendação do Learning Engine;
- autenticação/autorização de conta (apenas consome identidade/escopo);
- billing, notificações, gamificação.

### Continua responsabilidade do Learning Engine

| Responsabilidade | Dono |
|------------------|------|
| Missão do Dia | Learning Engine |
| Plano / recomendações | Learning Engine |
| Coach (estratégia pedagógica) | Learning Engine |
| Métricas de aprendizado | Learning Engine |
| Contextos de aprendizado para IA | Learning Engine |
| Orquestração do que estudar agora | Learning Engine |

A Knowledge Layer responde **com o quê estudar / citar / recuperar**.  
O Learning Engine responde **por que e quando**.

### Nota sobre o “knowledge” atual do produto

Hoje existem chaves/repositórios de árvore pedagógica (`knowledgeKeys`: assuntos, subassuntos, objetivos) e conteúdo oficial de subassunto.  
Isso é **taxonomia / conteúdo pedagógico estruturado**, não a Knowledge Layer completa deste épico.

A Knowledge Layer **absorve e generaliza** a ideia de conhecimento operacional (documentos, chunks, busca, grafo, citações), podendo no futuro integrar ou coexistir com a taxonomia de matérias — sem confundir os dois conceitos neste documento.

---

## 9. Escalabilidade

A arquitetura é desenhada para crescer em volume e em diversidade de escopo.

### Volume

| Dimensão | Abordagem conceitual |
|----------|----------------------|
| Milhares de documentos | Pipeline assíncrono por documento/versão; estados explícitos |
| Milhões de chunks | Chunk como unidade indexável independente; partição por escopo |
| Milhões de embeddings | Embedding Engine isolado; reindexação por versão/modelo |
| Múltiplos concursos | Escopo de concurso como eixo primário de filtro e partição lógica |
| Múltiplos usuários | Conhecimento pessoal isolado por escopo de usuário |

### Diversidade de conhecimento

| Tipo | Características |
|------|-----------------|
| **Oficial** | Curado, alta confiança, coleções da plataforma, republicação controlada |
| **Pessoal** | Privado ao usuário, ingestão própria, não vaza para outros escopos |
| **Compartilhado** | Coleções com política de acesso; visível só dentro do escopo autorizado |

### Propriedades que permitem escala

1. **Separação hot/cold** — assets brutos ≠ índices quentes de recuperação.
2. **Processamento incremental** — só a versão nova reprocessa.
3. **Consumo via serviços** — permite cache, filas e rate limits sem mudar consumidores.
4. **Índices derivados** — Search/Graph/Embeddings escalam independentemente da verdade canônica.
5. **Escopo obrigatório** — evita varredura global em toda consulta.
6. **Prontidão explícita** — só `ready` entra em recuperação de produto/IA.

---

## 10. Diferenciais Competitivos

Ganhos arquiteturais para o Mentor Concursos (sem comparação com empresas):

1. **Grounding real** — IA e features falam a partir de conhecimento citado, não de “achismo” sobre PDFs.
2. **Uma memória, muitos produtos** — missão, coach, questões, flashcards e resumos compartilham a mesma base.
3. **Rastreabilidade de ponta a ponta** — do upload à citação na resposta do coach.
4. **Evolução segura de material** — versionamento sem quebrar histórico de estudo.
5. **Busca como capacidade de plataforma** — não como feature isolada de um módulo.
6. **Grafo pedagógico + documental** — navegação e recuperação além de keyword matching.
7. **Escopos claros** — oficial, pessoal e compartilhado no mesmo desenho.
8. **Desacoplamento sustentável** — Learning Engine evolui pedagogia; Knowledge Layer evolui conhecimento.
9. **Operação profissional de conteúdo** — ingestão, reprocessamento e auditoria como cidadania de arquitetura.
10. **Base para escala de catálogo** — múltiplos concursos e bibliotecas sem reescrever cada feature.

---

## 11. Roadmap de Documentos Arquiteturais

Sequência proposta para o Épico 4 — Knowledge Layer:

| ID | Documento | Objetivo |
|----|-----------|----------|
| **KL-01** | **Documento de Arquitetura da Knowledge Layer** | Visão, limites, componentes, fluxos, princípios *(este documento)* |
| **KL-02** | Modelo de Domínio | Entidades, invariantes, estados, relações conceituais aprofundadas |
| **KL-03** | Modelagem do Banco | Persistência, índices, políticas de retenção *(ainda sem código de app)* |
| **KL-04** | Pipeline de Ingestão | Extração, OCR, normalização, chunking, jobs, falhas, idempotência |
| **KL-05** | Search Architecture | Lexical, semântico, híbrido, ranking, filtros de escopo |
| **KL-06** | Knowledge Graph | Tipos de relação, expansão de contexto, alinhamento a tópicos |
| **KL-07** | Serviços | Contratos públicos da Knowledge Layer (sem implementação) |
| **KL-08** | Integração com Learning Engine | Composição AiLearningContext + Retrieval Context; ownership |
| **KL-09** | API Pública | Superfície estável para módulos e futuras extensões (mobile etc.) |
| **KL-10** | Architecture Gate | Checklist de consolidação oficial da Knowledge Layer |

### Critério de avanço

Nenhum documento posterior altera os princípios de KL-01 sem revisão explícita deste canônico.

Em especial, permanecem imutáveis até gate:

- IA não acessa arquivos diretamente;
- consumidores só usam Knowledge Services;
- Learning Engine não implementa a Knowledge Layer;
- versionamento e citação são obrigatórios para grounding.

---

## Architecture Gate (adiado para KL-10)

A Knowledge Layer estará **oficialmente consolidada** quando KL-10 confirmar:

- [ ] Fronteira clara vs Learning Engine documentada e respeitada
- [ ] Modelo de domínio e persistência alinhados a este canônico
- [ ] Pipeline de ingestão com estados e republicação versionada
- [ ] Search + Graph + Embeddings como capacidades da camada
- [ ] Serviços públicos únicos para todos os consumidores
- [ ] Integração LE ↔ KL definida (contextos compostos)
- [ ] Nenhum consumidor acessando arquivos/storage diretamente
- [ ] Escopos oficial / pessoal / compartilhado operacionais

KL-01 estabelece a base; KL-10 fecha o épico arquitetural.

---

*Mentor Concursos — Épico 4 · Knowledge Layer · KL-01*
```
