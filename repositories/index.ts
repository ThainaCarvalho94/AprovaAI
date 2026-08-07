/**
 * Barrel de repositories de domínio (conteúdo / contests / subjects).
 *
 * LE-12 / PR-S2-01 — NÃO reexporta superfícies pedagógicas:
 * - intelligenceRepository → ownership Learning Engine (só via intelligencePort em learning_engine/internal)
 * - guidedSessionRepository → ownership sessão (LE / Platform Session Reset)
 * - study.repository → ownership study service / studyPort (PR-S2-06)
 *
 * Applications (`modules/**`) não devem importar este barrel nem `repositories/**`
 * (ESLint). Use `@/learning_engine` para runtime pedagógico.
 */

export { contestsRepository } from './contests.repository'
export { subjectsRepository } from './subjects.repository'
export { knowledgeRepository } from './knowledge.repository'
export { theoryRepository } from './theory.repository'
export { exampleRepository } from './example.repository'
export { summaryRepository } from './summary.repository'
export { tipRepository } from './tip.repository'
export { lawRepository } from './law.repository'
export { videoRepository } from './video.repository'
export { mindMapRepository } from './mindmap.repository'
export { objectiveRepository } from './objective.repository'
