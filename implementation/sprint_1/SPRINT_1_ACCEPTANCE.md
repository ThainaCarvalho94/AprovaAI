# Sprint 1 — Session Lifecycle Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint 1 — Session Lifecycle Acceptance Criteria |
| **Tipo** | Critérios formais de aceite |
| **Sprint** | Sprint 1 |
| **Status** | Vigente para validação de integração |
| **Arquiteturas de referência** | PLA-01 Platform Architecture · PLA-02 Session Lifecycle · GOV-01 Architecture Governance |
| **Plano técnico de referência** | Implementation Plan — Session Lifecycle |
| **Bloqueadores de origem** | AV-01 |

---

## Objetivo da Sprint

O objetivo da Sprint 1 é garantir **isolamento completo entre usuários** da aplicação.

Ao encerrar a sprint, a plataforma deve assegurar que:

- nenhum estado personalizado de um usuário possa ser observado, reutilizado ou compartilhado por outro usuário;
- o encerramento de sessão elimine todo residual personalizado;
- a ausência de identidade válida impeça qualquer operação personalizada (fail closed);
- o ciclo de vida da sessão esteja conforme PLA-02.

Este documento define os critérios formais de aceite utilizados para decidir se a implementação da Sprint 1 poderá ser integrada à branch principal.

Este documento **não** define implementação, **não** altera arquitetura e **não** introduz novos contratos além dos já aprovados.

---

## Escopo

A Sprint 1 contempla exclusivamente:

| Item | Descrição |
|------|-----------|
| **snapshotCache fail closed** | Cache de snapshots personalizados opera apenas com identidade válida; chaves genéricas são recusadas |
| **Guided Session isolada por userId** | Sessão guiada pertence exclusivamente ao usuário autenticado e nunca é compartilhada |
| **Session Reset** | Operação arquitetural única de limpeza completa do estado personalizado |
| **Session Lifecycle** | Ciclo de vida da sessão conforme PLA-02, incluindo criação, uso e encerramento |

---

## Fora do Escopo

Permanecem para próximas sprints e **não** fazem parte deste aceite:

| Item | Motivo |
|------|--------|
| Mentor AI runtime | Fora do escopo da Sprint 1 |
| Knowledge Layer runtime | Fora do escopo da Sprint 1 |
| Consumer Context | Fora do escopo da Sprint 1 |
| Learning Engine redesign | Fora do escopo da Sprint 1 |
| Novas funcionalidades de produto | A sprint não introduz capacidades novas além do isolamento e ciclo de vida da sessão |
| Alterações de contratos de bounded contexts | Congelados pelas arquiteturas aprovadas |
| Redesenho de autenticação | Authentication permanece distinta; apenas dispara o encerramento de sessão |

---

## Critérios de Aceitação

| ID | Critério | Como validar | Resultado esperado | Prioridade |
|----|----------|--------------|--------------------|------------|
| **AC-01** | Logout executa Session Reset completo. | Autenticar um usuário, produzir estado personalizado observável e executar logout. Verificar se todas as etapas do Session Reset foram concluídas antes de qualquer novo login. | Após logout, a aplicação encontra-se em sessão inexistente e não resta estado personalizado vivo. | Crítica |
| **AC-02** | QueryClient permanece vazio após logout. | Antes do logout, garantir presença de resultados personalizados no cache de consultas. Executar logout e inspecionar o cache de consultas. | O cache de consultas está vazio; nenhum resultado personalizado sobrevive ao logout. | Crítica |
| **AC-03** | snapshotCache não aceita chaves genéricas. | Tentar registrar ou recuperar snapshot personalizado usando chave sem particionamento por usuário. | A operação é recusada; nenhum snapshot personalizado é armazenado ou reutilizado sob chave genérica. | Crítica |
| **AC-04** | Ausência de userId implica fail closed. | Em condição sem identidade válida, tentar armazenar, reutilizar ou compartilhar qualquer estado personalizado. | Nenhuma operação personalizada é admitida; armazenamento, reutilização e compartilhamento são bloqueados. | Crítica |
| **AC-05** | Guided Session nunca é compartilhada entre usuários. | Autenticar usuário A, iniciar Guided Session, encerrar sessão, autenticar usuário B e inspecionar a Guided Session disponível. | Usuário B não observa, herda ou continua qualquer Guided Session do usuário A. | Crítica |
| **AC-06** | Draft inválido é descartado automaticamente. | Apresentar draft personalizado inválido (sem dono válido, inconsistente com a sessão corrente ou residual pós-reset). | O draft inválido é descartado automaticamente; não permanece disponível para uso. | Alta |
| **AC-07** | performSessionReset é idempotente. | Executar Session Reset com estado personalizado presente; em seguida, executá-lo novamente sem novo estado personalizado. | Ambas as execuções concluem com sucesso sem efeito colateral indevido; o estado permanece em sessão inexistente após a segunda execução. | Alta |
| **AC-08** | Novo login inicia sessão completamente limpa. | Encerrar sessão do usuário A com Session Reset, autenticar usuário B e inspecionar caches, drafts, snapshots e estados temporários. | A sessão de B inicia sem qualquer residual de A; apenas estado pertencente a B pode ser carregado. | Crítica |
| **AC-09** | Nenhum estado personalizado sobrevive ao logout. | Produzir, sob um usuário autenticado, estado personalizado nas classes sujeitas a isolamento (consultas, caches auxiliares, drafts, snapshots, persistências personalizadas, estados temporários). Executar logout. | Nenhuma das classes de estado personalizado permanece viva após o logout. | Crítica |
| **AC-10** | Todos os owners limpam apenas seus próprios estados. | Durante Session Reset, observar a participação de cada owner na limpeza. | Cada owner limpa exclusivamente o estado que lhe pertence; não há limpeza cruzada; a orquestração global permanece com o Session Lifecycle. | Alta |

### Regra de aprovação dos critérios

- Todos os critérios de prioridade **Crítica** devem ser aprovados sem exceção.
- Todos os critérios de prioridade **Alta** devem ser aprovados sem exceção.
- Falha em qualquer AC-01–AC-10 impede o merge da Sprint 1.

---

## Testes Obrigatórios

Os testes abaixo são obrigatórios para o aceite da Sprint 1. Cada teste deve ser executado e registrado com resultado aprovado ou reprovado.

### Testes Unitários

#### UT-01 — Recusa de chave genérica no snapshotCache

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Garantir que snapshotCache rejeita chaves genéricas para dados personalizados. |
| **Pré-condições** | Ambiente de teste do snapshotCache disponível; nenhuma sessão personalizada válida requerida para o caso de recusa. |
| **Passos** | 1. Solicitar armazenamento personalizado com chave genérica. 2. Solicitar leitura personalizada com chave genérica. 3. Registrar o resultado de ambas as operações. |
| **Resultado esperado** | Ambas as operações são recusadas; nenhum dado personalizado é persistido ou retornado. |

#### UT-02 — Fail closed na ausência de userId

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Garantir que ausência de userId válido bloqueia armazenamento e reutilização personalizados. |
| **Pré-condições** | Condição sem userId válido. |
| **Passos** | 1. Tentar armazenar estado personalizado. 2. Tentar reutilizar estado personalizado pré-existente residual. 3. Tentar compartilhar estado personalizado. |
| **Resultado esperado** | Todas as tentativas falham de forma fechada; nenhum estado personalizado é admitido. |

#### UT-03 — Descarte automático de draft inválido

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Garantir que draft inválido não permanece utilizável. |
| **Pré-condições** | Draft inválido disponível para avaliação (sem dono válido ou inconsistente com a sessão). |
| **Passos** | 1. Apresentar o draft inválido ao mecanismo responsável. 2. Verificar se o draft permanece disponível. |
| **Resultado esperado** | O draft é descartado automaticamente e não pode ser consumido. |

#### UT-04 — Idempotência do Session Reset

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Garantir que a execução repetida do Session Reset é segura e conclusiva. |
| **Pré-condições** | Estado personalizado presente na primeira execução; estado já limpo na segunda. |
| **Passos** | 1. Executar Session Reset. 2. Verificar pós-condições de sessão inexistente. 3. Executar Session Reset novamente. 4. Verificar pós-condições novamente. |
| **Resultado esperado** | Ambas as execuções concluem com sucesso; o estado permanece limpo; não há erro decorrente da repetição. |

#### UT-05 — Owner limpa apenas o próprio estado

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Garantir que cada owner remove exclusivamente o estado sob sua responsabilidade. |
| **Pré-condições** | Pelo menos dois owners com estado personalizado distinto. |
| **Passos** | 1. Solicitar limpeza a um owner específico via orquestração do Session Lifecycle. 2. Inspecionar o estado de todos os owners. |
| **Resultado esperado** | Somente o estado do owner solicitado é limpo; demais owners permanecem intactos até serem solicitados. |

---

### Testes de Integração

#### IT-01 — Logout dispara Session Reset completo

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar que logout provoca Session Reset completo antes de qualquer novo login. |
| **Pré-condições** | Usuário autenticado com estado personalizado em múltiplas classes (consultas, drafts, snapshots, estados temporários). |
| **Passos** | 1. Confirmar presença do estado personalizado. 2. Executar logout. 3. Verificar conclusão do Session Reset. 4. Verificar destino em sessão inexistente. |
| **Resultado esperado** | Session Reset completo ocorre; sessão inexistente; superfície de autenticação é o único destino válido. |

#### IT-02 — Cache de consultas vazio após logout

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar AC-02 no fluxo integrado de logout. |
| **Pré-condições** | Cache de consultas populado com resultados personalizados do usuário autenticado. |
| **Passos** | 1. Confirmar cache populado. 2. Executar logout. 3. Inspecionar cache de consultas. |
| **Resultado esperado** | Cache de consultas vazio; nenhum residual personalizado. |

#### IT-03 — Isolamento da Guided Session entre usuários

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar que Guided Session não é compartilhada entre usuários. |
| **Pré-condições** | Dois usuários distintos (A e B) disponíveis para autenticação sequencial. |
| **Passos** | 1. Autenticar A e iniciar Guided Session. 2. Executar logout (com Session Reset). 3. Autenticar B. 4. Inspecionar Guided Session disponível para B. |
| **Resultado esperado** | B não herda Guided Session de A; sessão de B inicia isolada. |

#### IT-04 — Novo login inicia sessão limpa

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar que login após reset não reutiliza residual do usuário anterior. |
| **Pré-condições** | Usuário A com estado personalizado; capacidade de autenticar usuário B após logout. |
| **Passos** | 1. Produzir estado personalizado sob A. 2. Logout. 3. Login de B. 4. Inspecionar caches, drafts, snapshots e estados temporários. |
| **Resultado esperado** | Sessão de B completamente limpa em relação a A; apenas estado de B pode existir. |

#### IT-05 — Nenhum estado personalizado sobrevive ao logout

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar cobertura completa das classes de estado personalizado no encerramento. |
| **Pré-condições** | Estado personalizado presente em todas as classes sujeitas a isolamento previstas na sprint. |
| **Passos** | 1. Popular cada classe de estado personalizado. 2. Executar logout. 3. Verificar cada classe individualmente. |
| **Resultado esperado** | Todas as classes estão limpas; sessão inexistente. |

#### IT-06 — Orquestração respeita ownership

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Validar que Session Lifecycle coordena e owners executam apenas a própria limpeza. |
| **Pré-condições** | Fluxo integrado de Session Reset com múltiplos owners participantes. |
| **Passos** | 1. Disparar Session Reset via logout. 2. Observar ordem e responsabilidade de limpeza. 3. Verificar ausência de limpeza cruzada. |
| **Resultado esperado** | Orquestração centralizada no Session Lifecycle; cada owner limpa somente o próprio estado; pós-condições de reset atendidas. |

---

### Testes de Regressão

#### RT-01 — Login sem residual entre trocas de usuário

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Impedir regressão de vazamento de estado entre trocas sucessivas de usuário. |
| **Pré-condições** | Capacidade de autenticar ao menos dois usuários em sequência. |
| **Passos** | 1. Login A → produzir estado → logout. 2. Login B → produzir estado → logout. 3. Login A novamente. 4. Inspecionar se algum residual de B está presente. |
| **Resultado esperado** | Em nenhuma troca há residual do usuário anterior; cada login inicia limpo. |

#### RT-02 — contestId não substitui userId

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Impedir regressão em que escopo pedagógico seja usado como substituto de isolamento de usuário. |
| **Pré-condições** | Condição sem userId válido e com identificador de concurso disponível. |
| **Passos** | 1. Tentar autorizar estado personalizado usando apenas identificador de concurso. 2. Verificar se armazenamento ou reutilização ocorre. |
| **Resultado esperado** | Operação recusada; fail closed mantido; identificador de concurso não autentica nem isola usuários. |

#### RT-03 — Reset parcial não conta como sucesso

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Impedir regressão em que limpeza incompleta seja tratada como Session Reset bem-sucedido. |
| **Pré-condições** | Cenário controlado em que ao menos uma etapa obrigatória do Session Reset falha ou é omitida. |
| **Passos** | 1. Provocar falha ou omissão de uma etapa obrigatória. 2. Avaliar o resultado declarado do Session Reset. 3. Verificar se estado personalizado residual permanece. |
| **Resultado esperado** | Session Reset não é declarado bem-sucedido; residual personalizado não é aceito como estado válido de pós-reset. |

#### RT-04 — Autenticação não dispensa Session Reset

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Impedir regressão em que encerramento de identidade seja tratado como suficiente sem limpeza de estado. |
| **Pré-condições** | Usuário autenticado com estado personalizado. |
| **Passos** | 1. Encerrar identidade (logout). 2. Verificar se Session Reset foi executado. 3. Inspecionar estado personalizado. |
| **Resultado esperado** | Logout sem Session Reset é considerado incompleto; na prática validada, o estado personalizado não sobrevive. |

#### RT-05 — Invariantes de isolamento preservados

| Campo | Conteúdo |
|-------|----------|
| **Objetivo** | Reconfirmar os invariantes de isolamento relevantes à Sprint 1 após a implementação. |
| **Pré-condições** | Suite de regressão da sprint disponível; implementação candidata ao merge. |
| **Passos** | 1. Executar a bateria de regressão de isolamento. 2. Confrontar resultados com os invariantes de PLA-02 aplicáveis à sprint. |
| **Resultado esperado** | Nenhum invariante de isolamento é violado; nenhuma regressão arquitetural é identificada. |

---

## Revalidação Arquitetural

Ao final da Sprint 1, deverão ser executadas novamente **apenas** as etapas da AV-01 relacionadas ao Session Lifecycle:

| Etapa AV-01 | Foco da revalidação |
|-------------|---------------------|
| **Etapa 8** | Session Reset — operação única, ordem obrigatória, pós-condições e proibições |
| **Etapa 11** | Ownership — Session Lifecycle coordena; owners limpam apenas o próprio estado |
| **Etapa 12** | Integração Autenticação ↔ Session Lifecycle — logout dispara reset; login inicia sessão limpa |

### Critérios para aprovação da revalidação

A revalidação é **aprovada** somente se, em todas as três etapas:

1. Não houver vazamento de estado personalizado entre usuários.
2. Fail closed for preservado na ausência de userId válido.
3. Session Reset for a única via de invalidação global do estado personalizado.
4. Ownership for respeitado (sem limpeza cruzada).
5. Logout sem Session Reset for tratado como incompleto / inexistente na implementação validada.
6. Novo login não reutilizar residual do usuário anterior.
7. Nenhuma regressão arquitetural for identificada em relação a PLA-01, PLA-02 e GOV-01.

A reprovação de qualquer uma das etapas 8, 11 ou 12 **bloqueia** o merge da Sprint 1.

---

## Critérios para Merge

A Sprint 1 somente poderá ser integrada à branch principal quando **todas** as condições abaixo forem verdadeiras:

1. Todos os testes obrigatórios (unitários, integração e regressão) passaram.
2. Todos os critérios de aceite AC-01–AC-10 foram atendidos.
3. AV-01 — etapas 8, 11 e 12 — foram revalidadas e aprovadas.
4. Nenhuma regressão arquitetural foi identificada.
5. O comportamento validado permanece conforme PLA-02 Session Lifecycle.
6. Não há evidência de compartilhamento de Guided Session, sobrevivência de estado personalizado pós-logout, ou bypass de fail closed.

Qualquer condição não atendida impede a integração.

---

## Checklist Final

Checklist operacional para encerramento da Sprint 1:

- ☐ Todos os critérios AC-01–AC-10 aprovados
- ☐ Testes unitários aprovados (UT-01–UT-05)
- ☐ Testes de integração aprovados (IT-01–IT-06)
- ☐ Testes de regressão aprovados (RT-01–RT-05)
- ☐ AV-01 revalidada — Etapa 8 aprovada
- ☐ AV-01 revalidada — Etapa 11 aprovada
- ☐ AV-01 revalidada — Etapa 12 aprovada
- ☐ Session Lifecycle conforme PLA-02
- ☐ Isolamento completo entre usuários confirmado
- ☐ Fail closed confirmado
- ☐ Nenhuma regressão arquitetural identificada
- ☐ Architecture Review aprovada
- ☐ Critérios para Merge atendidos
- ☐ Sprint 1 encerrada

---

## Governança deste Documento

| Regra | Aplicação |
|-------|-----------|
| Natureza | Documento exclusivamente de aceite |
| Proibido | Código, hooks, APIs, tecnologias específicas, definição de implementação |
| Proibido | Alteração de arquitetura aprovada |
| Uso | Decisão de integração da Sprint 1 à branch principal |
| Fontes normativas | PLA-01 · PLA-02 · GOV-01 · Implementation Plan — Session Lifecycle · AV-01 |

Fim do documento.
