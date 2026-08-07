# PR-KL-05 — Publication Eligibility Stub

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-05 |
| **Sprint** | Sprint 1 |
| **Tipo** | Elegibilidade de superfície (stub) |
| **Status** | Concluído |
| **Depende de** | PR-KL-04 |
| **Próximo** | AV-KL-01A |

---

## Objetivo

Implementar o stub de **Publication Eligibility** (KL-04.4): disponibilidade ortogonal a Freeze (imutabilidade) e Cutover (`current`), sem abrir consumidores reais e sem exigir Publication Record.

Política Sprint 1 (G-03): nenhum consumidor real; critério dual P-Avail-6 / C-PL1 permanece rastreado para Sprint Search.

---

## Escopo

1. Avaliação de elegibilidade de Publication por Version (`publicationEligible`)
2. Regras: Freeze + pipeline OK + integridade + sem falha + current consistente
3. Publication Record **opcional** (ponto de extensão KL-09; sem schema operacional)
4. Scope como pré-condição conceitual (Document consumível / não deleted)
5. Asset permanece inelegível mesmo com Version elegível

## Fora de escopo

- Publication Runtime (liberação real de superfície)
- Search / Retrieval / Assembly
- Exposição a LE / Mentor / produto
- Obrigatoriedade de Publication Record
- Fechamento fino de P-Avail-6 por tipo de consumo (deferido)

---

## Critérios de aceite

- [x] Publication ≠ Freeze ≠ Cutover (AT-08)
- [x] Version `ready` sem Publication permanece inelegível
- [x] Publication sem Freeze é impossível
- [x] Asset nunca elegível (AT-07 parcial)
- [x] Nenhum módulo de produto chama a KL ainda
- [x] G-03 documentado como política vigente
- [x] Publication Eligibility não altera Version / Current Version
- [x] Publication Record continua inexistente

---

## Artefatos

| Artefato | Papel |
|----------|--------|
| `knowledge_layer/processing/publication-eligibility.ts` | Domínio de elegibilidade + extensão KL-09 |
| `knowledge_layer/repositories/kl-publication.repository.ts` | Contratos mínimos (evaluate / is / mark) |
| Orchestrator (wire) | Etapa `publication` avalia invariantes sem publicar |
| `npm run test:kl-publication` | AT-07 parcial · AT-08 · UTs |

---

## Regras de elegibilidade

Uma Version só é elegível quando **todos** forem verdadeiros:

| # | Regra |
|---|--------|
| 1 | Version Freeze (`ready`) + `freeze_completed` |
| 2 | Pipeline de preparação concluído com sucesso |
| 3 | Integridade validada (`integrity_validation`) |
| 4 | Nenhuma falha pendente (`job_state ≠ failed`) |
| 5 | Current Version consistente (cutover + ponteiro) |

Qualquer violação ⇒ `publicationEligible = false`.  
A decisão **não publica** (`published` sempre `false` nesta PR).

---

## Cadeia preservada

```
Freeze
  ↓
Cutover
  ↓
Publication Eligibility   ← esta PR
  ↓
Publication (futura)
  ↓
Consumers (futuros)
```

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-07 | No Asset surface (parcial) | `test:kl-publication` |
| AT-08 | Publication orthogonality | `test:kl-publication` |
| UT | elegível / falha / freeze-only / imutabilidade Version / sem Record | `test:kl-publication` |

| Teste | Comando |
|-------|---------|
| Suite | `npm run test:kl-publication` |
