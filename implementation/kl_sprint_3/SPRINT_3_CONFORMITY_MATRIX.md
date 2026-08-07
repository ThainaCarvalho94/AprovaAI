# Sprint 3 — Matriz de Conformidade PR-INT ↔ KL-INT / KL-06

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Após** | PR-INT-11 |
| **Uso** | Evidência para AV-INT-02 Final |
| **Status** | Completo — `intelligence-runtime-complete` |
| **Runtime meta** | Intelligence `intelligence-runtime-complete` · Foundation / Search complete |

Esta matriz mapeia as PRs da Sprint 3 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não abre LE / Mentor AI / IA.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-INT-01** | Gate de desenho | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| **KL-INT-01** | Intelligence Runtime Architecture | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-06.1** | Intelligence Capability | ● | ○ | ○ | ● | ● | ● | ○ | ○ | ● | ● | ● |
| **KL-06.2** | Recommendation Capability | ● | ○ | ○ | ○ | ○ | ○ | ● | ○ | ● | ● | ● |
| **KL-03.3** | Persistência `kl_intelligence` | ○ | ● | ● | ○ | ○ | ○ | ○ | ● | ○ | ● | ● |
| **KL-04.3** | Derived Artifacts | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● | ● |
| **KL-07 thin** | Knowledge Services | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **KL-01 / Boundary** | Porta única | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-SR-02** | Search preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-06.3 / 06.4** | LE / Mentor consumers | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR · † = runtime deferido (Sprint 4+)

---

## Invariantes Intelligence × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Boundary Intelligence isolada | KL-INT-01 · G-INT-01 | PR-INT-01 | AT-INT-00 |
| Derivados/org. só em `kl_intelligence` | KL-03.3 | PR-INT-02/03/08 | AT-INT-01/02/07 |
| Interpret só Assembled Context | INT-01 · G-INT-03 | PR-INT-04 | AT-INT-03 |
| Nunca Locate/Select | INT-02/03 | PR-INT-04 | AT-INT-03 / 09 |
| Signal Families | KL-06.1 · G-INT-05 | PR-INT-05/06 | AT-INT-04/05 |
| Recommend só Outcome | INT-10 · KL-06.2 | PR-INT-07 | AT-INT-06 |
| DTO surface limpa | INT-09 | PR-INT-09 | AT-INT-08 / 09 |
| Porta única Services | KL-01 · KL-07 | PR-INT-09 | AT-INT-08 / 09 |
| Encapsulamento + cleanup | Epic Plan | PR-INT-10 | AT-INT-09 |
| Regressão Foundation/Search | AV-KL-01 · AV-SR-02 | Contínuo | AT-01…10 + AT-SR-* |
| Docs / `intelligence-runtime-complete` | Epic AC-S3-12 | PR-INT-11 | AT-INT-10 |

---

## Conformidade AV-INT-01 (pós implementação)

| Observação / Gate | Tratamento na Sprint 3 |
|-------------------|------------------------|
| Porta única via Knowledge Services | ✅ PR-INT-09 / AT-INT-08 / 09 |
| Assembled Context only | ✅ PR-INT-04 / AT-INT-03 |
| Recommendation só Outcome | ✅ PR-INT-07 / AT-INT-06 |
| Sem IA / LE / Mentor | ✅ meta `ai/learningEngine/mentorAi: false` |
| Foundation / Search congelados | ✅ statuses complete preservados |
| Suite AT-INT consolidada | ✅ PR-INT-10 / AT-INT-09 |
| Docs + meta complete | ✅ PR-INT-11 / AT-INT-10 |

---

## Evidência de suite

```
npm run test:kl-intelligence
→ AT-INT-00…AT-INT-10

npm run test:kl
→ AT-01…AT-10 + AT-SR-00…07 + AT-SR-10 + AT-INT-00…10
```

Scripts Intelligence: `test:kl-intelligence-boundary` · `persistence` · `org` · `interpretation` · `signals` · `signals-b` · `recommendation` · `derived` · `services` · `architecture` · `docs` · agregador `test:kl-intelligence`.

---

*Mentor Concursos — Knowledge Layer · Sprint 3 Conformity Matrix · PR-INT-11*
