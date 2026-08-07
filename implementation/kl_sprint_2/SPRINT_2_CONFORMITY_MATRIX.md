# Sprint 2 — Matriz de Conformidade PR-SR ↔ KL-SR / KL-05

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **Sprint** | Sprint 2 — Search Runtime |
| **Após** | PR-SR-09 |
| **Uso** | Evidência para AV-SR-02 Final |
| **Status** | Completa — `search-runtime-complete` |
| **Runtime meta** | Search `search-runtime-complete` · Foundation `foundation-runtime-complete` |

Esta matriz mapeia as PRs da Sprint 2 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não abre Intelligence / integração LE.

---

## Matriz PR × Documento

| Documento | Tema | SR-01 | SR-02 | SR-03 | SR-04 | SR-05 | SR-06 | SR-07 | SR-08 | SR-09 |
|-----------|------|:-----:|:-----:|:-----:|:-----:|:-----:|:-----:|:-----:|:-----:|:-----:|
| **AV-SR-01** | Gate de desenho | ● | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| **KL-SR-01** | Search Runtime Architecture | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-05.1** | Search Capability | ● | ○ | ○ | ○ | ● | ○ | ● | ● | ● |
| **KL-05.2** | Retrieval Capability | ● | ○ | ○ | ○ | ● | ○ | ● | ● | ● |
| **KL-05.3** | Context Assembly | ● | ○ | ○ | ○ | ○ | ● | ● | ● | ● |
| **KL-03.3** | Persistência `kl_search` | ○ | ● | ● | ● | ○ | ○ | ○ | ● | ● |
| **KL-04.3** | Derived Artifacts | ○ | ● | ● | ● | ○ | ○ | ○ | ● | ● |
| **KL-04.4** | Publication (consumo) | ○ | ○ | ○ | ○ | ● | ● | ● | ● | ● |
| **KL-07 thin** | Knowledge Services | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **KL-01 / Boundary** | Porta única | ● | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-06.*** | Intelligence / LE | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† | ○† |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR · † = runtime deferido (Sprint 3/4)

---

## Invariantes Search × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Boundary Search isolada | KL-SR-01 · G-SR-01 | PR-SR-01 | AT-SR-00 |
| Derivados só em `kl_search` | KL-03.3 · KL-04.3 | PR-SR-02 | AT-SR-01 |
| Search ↛ write `kl_core` | KL-SR-01 | PR-SR-03/04 | AT-SR-02* |
| Projection → Canonical | KL-05.1 / 05.2 | PR-SR-04/05 | AT-SR-03* |
| Locate ≠ Select ≠ Assemble | KL-05.* · SR-09 | PR-SR-05/06 | AT-SR-03*…05* |
| DTO surface limpa | KL-05A · SR-08 | PR-SR-07 | AT-SR-06* |
| Porta única Services | KL-01 · KL-07 | PR-SR-07 | AT-SR-06* / 07 |
| Encapsulamento + cleanup | Epic Plan | PR-SR-08 | AT-SR-07 |
| Regressão Foundation | AV-KL-01 | Contínuo | AT-01…AT-10 |
| Docs / `search-runtime-complete` | Epic AC-S2-12 | PR-SR-09 | AT-SR-10 |

---

## Non-goals confirmados (Sprint 2)

| Capability | Documento | Status Sprint 2 |
|------------|-----------|-----------------|
| Provider real de embeddings / vetores | KL-04.3 / vendor | Fora — mecanismo futuro |
| Indexador FTS / engine real | KL-05.1 | Fora — contrato apenas |
| Ranking semântico / IA | KL-06 | Fora — Sprint 3 |
| Intelligence / Recommendation | KL-06.1–06.2 | Fora — Sprint 3 |
| LE Integration | KL-06.3 | Fora — Sprint 4 |
| Mentor / Dashboard consumers | KL-06.4 | Fora |
| Redesign Foundation | AV-KL-01 | Proibido |

---

## Evidência de suite

```
npm run test:kl
→ AT-01…AT-10 + AT-SR-00…AT-SR-07 + AT-SR-10
```

Scripts Search: `test:kl-search-boundary` · `test:kl-search-persistence` · `test:kl-search-embedding` · `test:kl-search-index` · `test:kl-search-retrieval` · `test:kl-search-assembly` · `test:kl-search-services` · `test:kl-search-architecture` · `test:kl-search-docs`.

---

## Conformidade AV-SR-01 (pós implementação)

| Observação AV-SR-01 | Tratamento na Sprint 2 |
|---------------------|------------------------|
| Porta única via Knowledge Services | ✅ PR-SR-07 / AT-SR-06* / 07 |
| Derivados em `kl_search` | ✅ PR-SR-02 / AT-SR-01 |
| Locate/Select/Assemble distintos | ✅ PR-SR-05/06 / AT-SR-03*…05* |
| Sem IA como dependência | ✅ meta `semanticRetrieval: false` |
| Foundation congelada | ✅ `foundation-runtime-complete` |
| Docs + meta complete | ✅ PR-SR-09 / AT-SR-10 · `search-runtime-complete` |

---

*Mentor Concursos — Knowledge Layer · Sprint 2 Conformity Matrix · PR-SR-09*
