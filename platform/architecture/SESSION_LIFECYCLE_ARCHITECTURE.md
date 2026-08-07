# PLA-02 — Session Lifecycle Architecture

Documento canônico da **arquitetura do ciclo de vida da sessão** da plataforma Mentor Concursos.

Continua e respeita como canônicos:

- [`PLATFORM_ARCHITECTURE.md`](./PLATFORM_ARCHITECTURE.md) (PLA-01)
- Documentos da Knowledge Layer **até KL-06.4**
- Documentos do Learning Engine **LEA-01** e **LE-01 até LE-06**
- Documento do Mentor AI **MAI-01**

**Este documento NÃO altera** nenhum bounded context existente.  
**Não redefine** Knowledge Layer, Learning Engine nem Mentor AI.  
**Não descreve** código, hooks, APIs de autenticação, tecnologias de cache, schemas, endpoints nem qualquer implementação.

A arquitetura da plataforma reconhece os bounded contexts Knowledge Layer, Learning Engine e Mentor AI. Além destes, a plataforma opera com identidade autenticada e múltiplas classes de estado de aplicação (caches de consulta, persistência local, persistência de sessão, holders de estado em memória e artefatos temporários). Uma auditoria arquitetural identificou que o ciclo de vida da sessão ainda não possuía arquitetura formal — com riscos de logout encerrar apenas autenticação enquanto caches, snapshots, drafts e estados em memória permanecem vivos.

Este documento é a **referência obrigatória** para toda implementação futura relacionada a autenticação, cache, invalidação e isolamento entre usuários.

PLA-02 **define** o ciclo de vida da sessão.  
PLA-02 **não altera** bounded contexts.  
PLA-02 **não implementa**.

---

## 1. Objetivo

### Missão

Definir um modelo arquitetural único para gerenciamento de sessão da plataforma Mentor Concursos — estabelecendo como a plataforma cria, mantém, invalida e encerra estados personalizados do usuário.

### Resultado esperado

Ao aderir a este contrato, a arquitetura garante:

1. Ciclo de vida de sessão único, explícito e obrigatório.
2. Separação estável entre autenticação e sessão.
3. Ownership claro de cada classe de estado personalizado.
4. Invalidação global coordenada exclusivamente pelo Session Lifecycle.
5. Isolamento estrito entre usuários.
6. Fail closed na ausência de identidade válida.
7. Base arquitetural para qualquer implementação futura de login, logout, cache, drafts, snapshots e reinicialização da aplicação.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Alteração de Knowledge Layer, Learning Engine ou Mentor AI | Bounded contexts permanecem intactos |
| Substituição de PLA-01 | PLA-01 permanece canônico; PLA-02 o complementa |
| Contrato pedagógico ou de conhecimento | Pertence aos bounded contexts respectivos |
| Especificação de APIs, hooks ou componentes | Implementação; fora de escopo |
| Definição de tecnologias ou provedores | Infraestrutura; fora de escopo |
| Política de produto de UX de login | Superfície de produto; fora de escopo arquitetural |

### Relação com documentos anteriores

| Documento | Relação com PLA-02 |
|-----------|-------------------|
| **PLA-01** | Permanece canônico; PLA-02 adiciona o ciclo de vida da sessão sem reabrir a consolidação da plataforma |
| **KL-01–KL-06.4** | Permanecem canônicos; Knowledge Layer continua responsável apenas por conhecimento |
| **LEA-01 / LE-01–LE-06** | Permanecem canônicos; Learning Engine continua responsável apenas por pedagogia |
| **MAI-01** | Permanece canônico; Mentor AI continua responsável apenas por interação |

---

## 2. Escopo

Este documento define:

| Dimensão | Conteúdo |
|----------|----------|
| **Ciclo de vida da sessão** | Criação, manutenção, invalidação e encerramento |
| **Responsabilidades** | Authentication, Session Lifecycle e bounded contexts |
| **Limites** | O que cada responsabilidade pode e não pode fazer |
| **Ownership** | Propriedade exclusiva de cada classe de estado |
| **Invalidação** | Operação única de Session Reset e suas etapas |
| **Isolamento** | Particionamento obrigatório por usuário |
| **Integração autenticação ↔ aplicação** | Fronteira entre identidade e estado da aplicação |

### Fora de escopo

- Código, hooks, classes, módulos ou frameworks.
- APIs de autenticação ou de armazenamento.
- Algoritmos de cache, TTL, serialização ou sincronização.
- Schemas, DTOs, protocolos ou eventos técnicos.
- Interfaces de usuário e fluxos visuais de login.
- Políticas internas dos bounded contexts Knowledge Layer, Learning Engine e Mentor AI.

---

## 3. Problema Arquitetural

### Situação atual reconhecida

A plataforma possui bounded contexts estáveis e mecanismos de identidade. Contudo, o encerramento de autenticação não era suficiente para garantir o encerramento da sessão de aplicação.

### Riscos identificados

| Risco | Consequência arquitetural |
|-------|---------------------------|
| Logout encerra apenas autenticação | Identidade termina; estado personalizado permanece |
| Caches permanecem vivos | Dados de um usuário podem ser lidos por outro |
| Snapshots permanecem vivos | Visões temporárias vazam entre sessões |
| Drafts permanecem vivos | Conteúdo em elaboração sobrevive ao logout |
| Estados em memória permanecem vivos | Holders de aplicação reutilizam contexto anterior |

### Decisão

A plataforma passa a tratar **sessão** como responsabilidade arquitetural distinta de **autenticação**. Logout de identidade dispara Session Reset; Session Reset é a única operação autorizada a invalidar globalmente o estado personalizado.

---

## 4. Conceitos Fundamentais

| Conceito | Definição arquitetural |
|----------|------------------------|
| **Authentication** | Capacidade responsável por identidade, login, logout e renovação de credenciais |
| **Session** | Conjunto de estados personalizados pertencentes a exatamente um usuário autenticado |
| **Session Lifecycle** | Responsabilidade arquitetural que cria, mantém, invalida e encerra a Session |
| **Session Reset** | Operação arquitetural única que limpa todo estado personalizado e reinicializa a aplicação para ausência de sessão |
| **Estado personalizado** | Qualquer dado, cache, draft, snapshot ou holder cujo significado depende de um usuário específico |
| **userId** | Identidade canônica do usuário dono da sessão; única chave de particionamento de estado personalizado |
| **contestId** | Identificador de escopo de concurso/contexto de estudo; **nunca** substitui `userId` para ownership de sessão |
| **Fail closed** | Na ausência de `userId` válido, estado personalizado não é armazenado, reutilizado nem compartilhado |

### Distinção crítica

```
Authentication  ≠  Session
     │                  │
     │                  │
 identidade        estado da aplicação
 login / logout    caches / drafts / snapshots
 refresh           memória / persistência local
```

Autenticação responde: **quem é o usuário?**  
Sessão responde: **qual estado personalizado está vivo para esse usuário?**

---

## 5. Princípios Arquiteturais

Estes princípios são **obrigatórios**.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| P1 | **Sessão mono-usuário** | Toda sessão pertence a exatamente um usuário. |
| P2 | **Nada personalizado sobrevive ao logout** | Nenhum estado personalizado pode permanecer vivo após o encerramento da sessão. |
| P3 | **Particionamento por userId** | Caches personalizados são obrigatoriamente particionados por `userId`. |
| P4 | **contestId não é identidade** | `contestId` nunca substitui `userId` como chave de ownership ou particionamento de sessão. |
| P5 | **Fail closed sem userId** | Ausência de `userId` válido impede qualquer cache ou armazenamento personalizado. |
| P6 | **Autenticação ≠ Sessão** | Autenticação e Session Lifecycle são responsabilidades distintas e não substituíveis. |
| P7 | **Invalidação única** | Session Lifecycle é o único responsável pela invalidação global de estado personalizado. |
| P8 | **Ownership exclusivo** | Cada componente é proprietário exclusivo do seu estado; limpeza cruzada é proibida. |
| P9 | **Login sem herança** | Login nunca reutiliza estado de usuário anterior. |
| P10 | **Chaves personalizadas explícitas** | Caches nunca utilizam chaves genéricas para dados personalizados. |

---

## 6. Responsabilidades

### 6.1 Authentication

Responsável por:

| Responsabilidade | Descrição |
|------------------|-----------|
| **Identidade** | Estabelecer e representar o usuário autenticado |
| **Login** | Criar vínculo de identidade válido |
| **Logout** | Encerrar o vínculo de identidade |
| **Refresh de credencial** | Renovar a validade da identidade sem redefinir a sessão por si só |

Authentication **não** é responsável por:

- limpar caches da aplicação;
- remover drafts ou snapshots;
- reinicializar holders de estado;
- orquestrar Session Reset internamente como dono de estado alheio.

Authentication **dispara** o encerramento de sessão ao logout; Session Lifecycle **executa** o Session Reset.

### 6.2 Session Lifecycle

Responsável por:

| Responsabilidade | Descrição |
|------------------|-----------|
| **Estado do usuário** | Criar e manter a sessão associada a um `userId` |
| **Invalidação de caches** | Coordenar a limpeza de caches personalizados |
| **Limpeza de memória** | Encerrar estados em memória personalizados |
| **Limpeza de armazenamento local** | Remover persistências personalizadas de cliente |
| **Reinicialização da aplicação** | Devolver a aplicação ao estado sem sessão |
| **Isolamento entre usuários** | Garantir que nenhum estado personalizado atravesse fronteiras de usuário |

Session Lifecycle **não** é responsável por:

- conhecimento (Knowledge Layer);
- pedagogia (Learning Engine);
- interação conversacional (Mentor AI);
- emissão ou validação de credenciais (Authentication).

### 6.3 Learning Engine

Responsável **apenas** por conhecimento pedagógico.

Não assume ownership do ciclo de vida da sessão.  
Não realiza invalidação global.  
Pode expor pontos de limpeza do **próprio** estado quando invocados pelo Session Lifecycle.

### 6.4 Knowledge Layer

Responsável **apenas** por conhecimento.

Não assume ownership do ciclo de vida da sessão.  
Não realiza invalidação global de estado de aplicação.  
Não armazena sessão de usuário da plataforma.

### 6.5 Mentor AI

Responsável **apenas** pela interação.

Não assume ownership do ciclo de vida da sessão.  
Não realiza invalidação global.  
Pode expor pontos de limpeza do **próprio** estado interativo quando invocados pelo Session Lifecycle.

### 6.6 Mapa de responsabilidades

```
┌─────────────────────────────────────────────────────────────────┐
│                      AUTHENTICATION                              │
│           identidade · login · logout · refresh                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │ dispara encerramento / criação
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SESSION LIFECYCLE                             │
│  estado do usuário · invalidação · limpeza · isolamento          │
│                    Session Reset (único)                         │
└───────────────┬─────────────────┬─────────────────┬─────────────┘
                │                 │                 │
                ▼                 ▼                 ▼
        Learning Engine    Knowledge Layer     Mentor AI
        (pedagogia)         (conhecimento)     (interação)
```

---

## 7. Ciclo de Vida da Sessão

### 7.1 Estados conceituais

| Estado | Significado |
|--------|-------------|
| **Sessão inexistente** | Não há `userId` de sessão; nenhum estado personalizado pode existir |
| **Sessão criada** | `userId` válido associado; sessão autorizada a carregar estado |
| **Sessão ativa** | Estado personalizado carregado e em uso normal |
| **Sessão em reset** | Session Reset em execução; estado personalizado sendo eliminado |
| **Sessão encerrada** | Reset concluído; aplicação retorna a sessão inexistente |

### 7.2 Fluxo canônico

```
Aplicação inicia
        ↓
Sessão inexistente
        ↓
Login
        ↓
Sessão criada
        ↓
Carregamento de estado
        ↓
Uso normal
        ↓
Logout
        ↓
Session Reset
        ↓
Caches limpos
        ↓
Estado limpo
        ↓
Tela de Login
```

### 7.3 Leitura do fluxo

| Transição | Quem conduz | Efeito |
|-----------|-------------|--------|
| Aplicação inicia → Sessão inexistente | Plataforma | Nenhum estado personalizado autorizado |
| Login → Sessão criada | Authentication + Session Lifecycle | Identidade válida estabelece sessão de exatamente um usuário |
| Sessão criada → Carregamento de estado | Session Lifecycle / donos de estado | Estados personalizados carregados sob `userId` |
| Uso normal | Applications e bounded contexts | Operação sob isolamento do usuário corrente |
| Logout → Session Reset | Authentication dispara; Session Lifecycle executa | Encerramento completo do estado personalizado |
| Session Reset → Tela de Login | Session Lifecycle | Aplicação reinicializada; sessão inexistente |

### 7.4 Regras de transição

1. Não existe uso normal sem sessão criada.
2. Não existe sessão criada sem `userId` válido.
3. Logout sempre provoca Session Reset antes de qualquer novo login.
4. Session Reset sempre termina em sessão inexistente.
5. Nenhum atalho pode pular o Session Reset após logout.

---

## 8. Session Reset

### 8.1 Natureza

Session Reset é uma **operação arquitetural única**.

Não é um conjunto opcional de limpezas locais.  
Não é responsabilidade de Authentication.  
Não é responsabilidade de um bounded context individual.  
É a única operação autorizada a invalidar globalmente o estado personalizado da plataforma.

### 8.2 Ordem obrigatória

A operação deve executar, **nesta ordem**:

| # | Etapa | Efeito arquitetural |
|---|-------|---------------------|
| 1 | Invalidar camada de consulta / cache de consultas da aplicação | Elimina resultados personalizados em cache de consulta |
| 2 | Limpar caches do Learning Engine | Elimina estado pedagógico em cache pertencente ao usuário |
| 3 | Limpar caches auxiliares | Elimina caches secundários personalizados |
| 4 | Limpar persistência local personalizada | Elimina dados personalizados duráveis no cliente |
| 5 | Limpar persistência de sessão personalizada | Elimina dados personalizados de escopo de sessão no cliente |
| 6 | Limpar estados persistentes da aplicação | Elimina holders de estado que sobrevivem a navegações |
| 7 | Remover drafts | Elimina rascunhos personalizados |
| 8 | Remover snapshots | Elimina instantâneos personalizados |
| 9 | Remover estados temporários | Elimina qualquer residual transitório personalizado |

### 8.3 Pós-condições do Session Reset

Após a conclusão bem-sucedida:

1. Não existe cache personalizado vivo.
2. Não existe draft personalizado vivo.
3. Não existe snapshot personalizado vivo.
4. Não existe estado em memória personalizado vivo.
5. Não existe persistência local personalizada viva.
6. A aplicação encontra-se em sessão inexistente.
7. A superfície de autenticação é o único destino válido até novo login.

### 8.4 Proibições do Session Reset

- Executar parcialmente e declarar sucesso.
- Preservar “otimizações” personalizadas entre usuários.
- Delegar limpeza global a um bounded context.
- Permitir que um componente limpe estado de outro fora desta orquestração.
- Reutilizar qualquer residual do usuário anterior no próximo login.

---

## 9. Fail Closed

### Regra

Dados personalizados **nunca** podem ser armazenados sem `userId` válido.

### Na ausência de userId

| Ação | Obrigação |
|------|-----------|
| Armazenar | **Proibido** |
| Reutilizar | **Proibido** |
| Compartilhar | **Proibido** |
| Particionar por contestId | **Proibido** como substituto |
| Usar chave genérica | **Proibido** para dados personalizados |

### Leitura operacional

```
userId válido?
      │
      ├── sim → armazenamento / cache personalizado permitido (particionado)
      │
      └── não → fail closed
                não armazenar
                não reutilizar
                não compartilhar
```

Fail closed é **padrão obrigatório**, não otimização opcional.

---

## 10. Isolamento e Particionamento

### 10.1 Chave canônica

A única chave de particionamento de estado personalizado é `userId`.

### 10.2 Papel do contestId

| Identificador | Papel legítimo | Papel ilegítimo |
|---------------|----------------|-----------------|
| **userId** | Dono da sessão e do estado personalizado | — |
| **contestId** | Escopo pedagógico / de concurso dentro da sessão do usuário | Substituir `userId`; particionar sessão; sobreviver a logout |

`contestId` pode qualificar dados **dentro** do espaço do usuário.  
`contestId` **nunca** autentica, **nunca** isola usuários e **nunca** autoriza cache personalizado na ausência de `userId`.

### 10.3 Classes de estado sujeitas a isolamento

| Classe | Exemplo conceitual | Regra |
|--------|--------------------|-------|
| Cache de consultas | Resultados personalizados em cache de aplicação | Particionado por `userId`; limpo no Reset |
| Caches do Learning Engine | Estado pedagógico em cache | Particionado por `userId`; limpo no Reset |
| Caches auxiliares | Caches secundários personalizados | Particionados por `userId`; limpos no Reset |
| Persistência local | Preferências / resíduos personalizados duráveis | Personalizado ⇒ `userId`; limpo no Reset |
| Persistência de sessão | Residuais de escopo de sessão | Personalizado ⇒ `userId`; limpo no Reset |
| Holders de estado | Estado de aplicação em memória | Personalizado ⇒ sessão corrente; limpo no Reset |
| Drafts | Rascunhos do usuário | Pertencem ao `userId`; removidos no Reset |
| Snapshots | Instantâneos personalizados | Pertencem ao `userId`; removidos no Reset |
| Estados temporários | Residuais transitórios | Pertencem ao `userId`; removidos no Reset |

### 10.4 Isolamento entre usuários

Troca de usuário exige:

1. Logout do usuário anterior (ou equivalente arquitetural de encerramento).
2. Session Reset completo.
3. Login do novo usuário.
4. Criação de nova sessão.
5. Carregamento de estado exclusivamente do novo `userId`.

Qualquer reutilização de residual entre usuários é violação arquitetural.

---

## 11. Ownership

### 11.1 Regra geral

Cada componente é **proprietário exclusivo** do seu estado.

Nenhum componente pode limpar estados pertencentes a outro componente.  
Toda limpeza global deve ocorrer **através do Session Lifecycle**.

### 11.2 Matriz de ownership

| Estado / capacidade | Owner | Quem pode limpar |
|---------------------|-------|------------------|
| Credenciais / identidade | Authentication | Authentication (identidade); Session Lifecycle não emite credenciais |
| Orquestração de Session Reset | Session Lifecycle | Session Lifecycle exclusivamente |
| Caches pedagógicos | Learning Engine | Learning Engine, sob invocação do Session Lifecycle |
| Estado de conhecimento em cache de aplicação | Owner do cache de aplicação | Owner respectivo, sob invocação do Session Lifecycle |
| Estado interativo temporário | Mentor AI / Application owner | Owner respectivo, sob invocação do Session Lifecycle |
| Drafts / snapshots / temporários | Owner que os criou | Owner respectivo, sob invocação do Session Lifecycle |

### 11.3 Modelo de limpeza

```
Session Lifecycle
      │
      │  solicita limpeza ao owner
      ▼
Owner do estado
      │
      │  limpa exclusivamente o próprio estado
      ▼
Confirmação de limpeza
```

Session Lifecycle **coordena**.  
Owners **executam** a limpeza do que lhes pertence.  
Nenhum owner limpa o estado de outro owner.

---

## 12. Integração entre Autenticação e Aplicação

### 12.1 Fronteira

| Momento | Authentication | Session Lifecycle |
|---------|----------------|-------------------|
| Login bem-sucedido | Estabelece identidade (`userId`) | Cria sessão e autoriza carregamento de estado |
| Uso autenticado | Mantém / renova identidade | Mantém isolamento e validade da sessão |
| Logout | Encerra identidade | Executa Session Reset completo |
| Refresh de credencial | Renova validade da identidade | Não implica reutilização de estado de outro usuário; não substitui Reset |

### 12.2 Contrato de integração

1. Login sem Session Lifecycle é incompleto.
2. Logout sem Session Reset é incompleto.
3. Refresh de credencial não autoriza preservação de estado de outro usuário.
4. Applications e bounded contexts consomem a sessão; não a orquestram globalmente.
5. A aplicação só carrega estado personalizado após sessão criada com `userId` válido.

### 12.3 Diagrama de integração

```
┌──────────────┐     login / logout / refresh      ┌────────────────────┐
│ Authentication│ ───────────────────────────────► │ Session Lifecycle  │
└──────────────┘     identidade (userId)           └─────────┬──────────┘
                                                             │
                                                             │ Session Reset
                                                             │ / criação
                                                             ▼
                                              ┌──────────────────────────┐
                                              │ Estados personalizados   │
                                              │ (caches, drafts,         │
                                              │  snapshots, memória,     │
                                              │  persistências)          │
                                              └──────────────────────────┘
```

---

## 13. Limites

### Session Lifecycle pode

- Criar e encerrar sessão.
- Exigir `userId` para qualquer estado personalizado.
- Orquestrar Session Reset.
- Exigir particionamento por `userId`.
- Recusar operação personalizada em fail closed.

### Session Lifecycle não pode

- Alterar contratos da Knowledge Layer, Learning Engine ou Mentor AI.
- Substituir Authentication.
- Decidir pedagogia, conhecimento ou interação.
- Permitir limpeza cruzada entre owners.
- Autorizar cache personalizado sem `userId`.

### Authentication pode

- Gerir identidade, login, logout e refresh.

### Authentication não pode

- Ser tratado como suficiente para limpeza de estado da aplicação.
- Preservar ou autorizar residual personalizado após logout.

### Bounded contexts podem

- Possuir e limpar seu próprio estado quando solicitados pelo Session Lifecycle.

### Bounded contexts não podem

- Realizar invalidação global da plataforma.
- Assumir ownership do ciclo de vida da sessão.
- Usar `contestId` como substituto de `userId`.

---

## 14. Invariantes

Os invariantes abaixo são **não negociáveis**.

| # | Invariante |
|---|------------|
| I1 | Logout nunca preserva estado personalizado. |
| I2 | Login nunca reutiliza estado de usuário anterior. |
| I3 | Caches nunca utilizam chaves genéricas para dados personalizados. |
| I4 | Session Lifecycle é o único responsável pela invalidação global. |
| I5 | Toda sessão pertence a exatamente um `userId`. |
| I6 | Ausência de `userId` válido impede armazenamento personalizado (fail closed). |
| I7 | `contestId` nunca substitui `userId`. |
| I8 | Nenhum componente limpa estado de outro componente fora do Session Lifecycle. |
| I9 | Session Reset é atômico em significado: parcial não conta como sucesso. |
| I10 | Após Session Reset, a aplicação está em sessão inexistente. |
| I11 | Autenticação e sessão permanecem responsabilidades distintas. |
| I12 | Nenhum bounded context existente é alterado por este documento. |

Violação de qualquer invariante é defeito arquitetural, não detalhe de implementação.

---

## 15. O que Este Documento Congela e o que Deixa Aberto

### Congelado (contrato)

- Existência e missão do Session Lifecycle.
- Separação Authentication ≠ Session.
- Fluxo canônico de ciclo de vida da sessão.
- Session Reset como operação arquitetural única e ordenada.
- Fail closed sem `userId`.
- Particionamento obrigatório por `userId`.
- Proibição de `contestId` como substituto de identidade.
- Ownership exclusivo e limpeza apenas via Session Lifecycle.
- Princípios P1–P10.
- Invariantes I1–I12.
- Não alteração dos bounded contexts Knowledge Layer, Learning Engine e Mentor AI.

### Explicitamente aberto (documentos / implementações posteriores)

- Mecanismos concretos de autenticação.
- Mecanismos concretos de cache e persistência.
- APIs, hooks, módulos e componentes.
- Estratégias de sincronização e reconciliação.
- Políticas finas de UX de login / logout.
- Detalhes internos já pertencentes a KL, LEA e MAI.

### Proibições de evolução indevida

Documentos e implementações posteriores **não podem**:

- preservar estado personalizado após logout;
- reutilizar estado entre usuários no login;
- usar chaves genéricas para dados personalizados;
- substituir `userId` por `contestId`;
- armazenar dados personalizados sem `userId`;
- permitir limpeza cruzada entre componentes;
- deslocar invalidação global para fora do Session Lifecycle;
- alterar bounded contexts aprovados;
- transformar este contrato em especificação de código, API ou tecnologia.

---

## 16. Diretriz de Modelagem

Este documento permanece **exclusivamente em nível arquitetural**.

### Explicitamente fora de escopo

- Código
- Hooks
- Frameworks de UI ou de dados
- APIs de autenticação ou de provedores
- Implementação
- Algoritmos
- Schemas / DTOs / protocolos
- Escolhas de biblioteca ou fornecedor

### O que documentos e implementações posteriores devem fazer

Subordinar autenticação, cache, invalidação, drafts, snapshots, persistência local e isolamento entre usuários a este contrato — **sem** alterar bounded contexts, **sem** confundir autenticação com sessão, e **sem** permitir que estado personalizado sobreviva ao logout.

---

## 17. Síntese Canônica

PLA-02 estabelece a **arquitetura oficial do ciclo de vida da sessão** da plataforma Mentor Concursos:

- **Authentication** gerencia identidade, login, logout e refresh;
- **Session Lifecycle** gerencia estado do usuário, invalidação, limpeza, reinicialização e isolamento;
- **Learning Engine**, **Knowledge Layer** e **Mentor AI** permanecem responsáveis apenas por pedagogia, conhecimento e interação, respectivamente;
- toda sessão pertence a exatamente um `userId`;
- nenhum estado personalizado sobrevive ao logout;
- caches personalizados são particionados por `userId`;
- `contestId` nunca substitui `userId`;
- ausência de `userId` implica fail closed;
- Session Reset é a operação arquitetural única de encerramento de estado personalizado;
- Session Lifecycle é o único responsável pela invalidação global.

```
Aplicação inicia
        ↓
Sessão inexistente
        ↓
Login → Sessão criada → Carregamento de estado → Uso normal
        ↓
Logout → Session Reset → Caches limpos → Estado limpo → Tela de Login
```

Este documento é a **referência arquitetural oficial** do ciclo de vida da sessão da plataforma Mentor Concursos e deve orientar toda implementação futura relacionada a autenticação, cache, invalidação e isolamento entre usuários — sem alterar nenhum bounded context existente.

---

*Mentor Concursos — Platform · PLA-02 — Session Lifecycle Architecture*
