# Sprint 4 — Matriz de Conformidade PR-CI ↔ CI-01 / AV-CI-01

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Após** | PR-CI-11 |
| **Uso** | Evidência para AV-CI-02 Final |
| **Status** | Completa — `consumer-integration-complete` |
| **Runtime meta** | CI `consumer-integration-complete` · Foundation / Search / Intelligence complete |

Esta matriz mapeia as PRs da Sprint 4 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não altera Foundation / Search / Intelligence / KS.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-CI-01** | Gate de desenho | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| **CI-01** | Consumer Integration Architecture | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-06.3** | LE Consumer Boundary | ○ | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-06.4** | Consumer Context | ○ | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **MAI-01** | Mentor AI contrato | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **KL-07 thin** | Knowledge Services porta | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-01 / Boundary** | Porta única | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-SR-02** | Search preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-INT-02** | Intelligence preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR

---

## Invariantes CI × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Consumer Boundary isolada | CI-01 · G-CI-01 | PR-CI-01 | AT-CI-00 |
| CI → `@/knowledge_layer` apenas | CI-01 · KL-07 | PR-CI-02 | AT-CI-01 |
| LE → Consumer Runtime | KL-06.3 · G-CI-02 | PR-CI-03 | AT-CI-02 |
| Dashboard wired | CI-01 §4 | PR-CI-04 | AT-CI-03 |
| Study Session / Guided | G-CI-06 | PR-CI-05 | AT-CI-04 |
| Coach wired | CI-01 §4 | PR-CI-06 | AT-CI-05 |
| Review wired | CI-01 §4 | PR-CI-07 | AT-CI-06 |
| Practice wired | CI-01 §4 | PR-CI-08 | AT-CI-07 |
| Mentor sem bypass | MAI-01 · G-CI-03 | PR-CI-09 | AT-CI-08 |
| Encapsulamento + Dependency Direction | Epic Plan | PR-CI-10 | AT-CI-09 |
| Regressão Foundation/Search/Intelligence | AV-KL/SR/INT | Contínuo | AT-* / AT-SR-* / AT-INT-* |
| Docs / `consumer-integration-complete` | Epic AC-S4-15 | PR-CI-11 | AT-CI-10 |

---

## Conformidade AV-CI-01 (pós implementação)

| Observação / Gate | Tratamento na Sprint 4 |
|-------------------|------------------------|
| Product → LE only | ✅ AT-CI-09 |
| LE orquestra; não executa KS internals | ✅ AT-CI-02 / 09 |
| Porta única via Knowledge Services | ✅ AT-CI-01 / 09 |
| Mentor sem bypass | ✅ AT-CI-08 / 09 |
| Foundation / Search / Intelligence congelados | ✅ statuses complete |
| Suite AT-CI consolidada | ✅ PR-CI-10 / AT-CI-09 |
| Meta complete | ✅ PR-CI-11 / AT-CI-10 |

---

## Evidência de suite

```
npm run test:kl-ci
→ AT-CI-00…AT-CI-10

npm run test:kl
→ AT-01…AT-10 + AT-SR-00…07 + AT-SR-10 + AT-INT-00…10 + AT-CI-00…10
```

Scripts CI: `test:kl-ci-boundary` · `ks` · `le` · `dashboard` · `session` · `coach` · `review` · `practice` · `mentor` · `architecture` · `docs` · agregador `test:kl-ci`.

---

*Mentor Concursos — Consumer Integration · Sprint 4 Conformity Matrix · PR-CI-11*
