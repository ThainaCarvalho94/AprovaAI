# PR-KL-04 — Ingestion Job Skeleton

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-04 |
| **Sprint** | Sprint 1 |
| **Tipo** | Pipeline operacional (skeleton) |
| **Status** | Concluído |
| **Depende de** | PR-KL-03 |
| **Próximo** | PR-KL-05 |

---

## Objetivo

Materializar a **máquina de estados** do Ingestion Job (KL-04.1) até Freeze/Cutover, sem implementar OCR, chunking semântico real, embeddings ou vendors — equivalente a um “vertical slice” operacional da preparação.

---

## Escopo

1. Entidade/operacional `ingestion_job` em `kl_processing`
2. Transições das etapas 1–10 alinhadas a KL-04.1 (Source → … → Freeze → Cutover)
3. Ordenação crítica: **Freeze antes** de cutover / derivados / publication
4. Falha (`IngestionFailed` / equivalente) mantém conhecimento fora de `ready`
5. Hooks internos para etapas de extract/chunk como **no-op ou stub determinístico** (fixture), não produção

## Fora de escopo

- OCR / parsers reais
- Embedding / Index generation
- Publication eligibility (PR-KL-05)
- Search runtime
- Idempotência avançada de vendors

---

## Critérios de aceite

- [x] Job não marca `current` nem publica antes de Freeze (AT-06)
- [x] Falha não produz Version `ready` consumível
- [x] Freeze ocorre antes de qualquer caminho de derivados futuros
- [x] Sem acoplamento a vendor de OCR/embedding
- [x] Documentação da PR referencia etapas KL-04.1 sem alterar o contrato

---

## Artefatos

| Artefato | Papel |
|----------|--------|
| `knowledge_layer/processing/ingestion-job.aggregate.ts` | Aggregate operacional + máquina de estados |
| `knowledge_layer/processing/pipeline-stages.ts` | Etapas canônicas KL-04.1 (placeholders) |
| `knowledge_layer/processing/orchestrator.ts` | Orquestração / transições / progresso |
| `knowledge_layer/processing/failure-semantics.ts` | Interrupção · sem ready parcial · sem publication |
| `knowledge_layer/repositories/kl-processing.repository.ts` | Contratos save/get/update/listByVersion |
| `npm run test:kl-ingestion` | AT-06 + UTs |

---

## Testes

| ID | Nome |
|----|------|
| AT-06 | Pipeline order |
| UT | job transitions · failure path · freeze-before-cutover / publication |

| Teste | Comando |
|-------|---------|
| Suite | `npm run test:kl-ingestion` |
