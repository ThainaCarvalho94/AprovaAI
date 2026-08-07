export const subjectsKeys = {
  all: ['subjects'] as const,
  matters: (userId: string, contestId: string) =>
    [...subjectsKeys.all, 'matters', userId, contestId] as const,
  topics: (userId: string, contestSubjectId: string) =>
    [...subjectsKeys.all, 'topics', userId, contestSubjectId] as const,
  topic: (userId: string, topicId: string) =>
    [...subjectsKeys.all, 'topic', userId, topicId] as const,
}

export const knowledgeKeys = {
  all: ['knowledge'] as const,
  topicTrees: (userId: string, contestSubjectId: string) =>
    [...knowledgeKeys.all, 'topic-trees', userId, contestSubjectId] as const,
  topicTree: (userId: string, topicId: string) =>
    [...knowledgeKeys.all, 'topic-tree', userId, topicId] as const,
  subtopics: (userId: string, topicId: string) =>
    [...knowledgeKeys.all, 'subtopics', userId, topicId] as const,
  subtopic: (userId: string, subtopicId: string) =>
    [...knowledgeKeys.all, 'subtopic', userId, subtopicId] as const,
  objectives: (userId: string, subtopicId: string) =>
    [...knowledgeKeys.all, 'objectives', userId, subtopicId] as const,
}

/**
 * Namespace residual de sessão Contest (CRUD de sessão via LE).
 * Queries oficiais de sessão ativa / métricas: `learningEngineKeys.*`.
 */
export const studyKeys = {
  all: ['study'] as const,
}

export const flashcardsKeys = {
  all: ['flashcards'] as const,
  decks: (userId: string, contestId = 'none') =>
    [...flashcardsKeys.all, 'decks', userId, contestId] as const,
  cards: (deckId: string) => [...flashcardsKeys.all, 'cards', deckId] as const,
}

export const questionsKeys = {
  all: ['questions'] as const,
  session: (userId: string, contestId = 'none', subjectId?: string | null) =>
    [...questionsKeys.all, 'session', userId, contestId, subjectId ?? 'all'] as const,
}

/**
 * Learning Engine — ownership canônico: mentorSlice (LE-11) + activeSession /
 * dueFlashcards / statistics* (LE-12). Snapshot em memória fica no repository;
 * UI/RQ usam mentorSlice / activeSession / dueFlashcards / statistics*.
 * Contexts (AI / Mind Map / Review) leem via select ou composição sobre mentorSlice.
 */
export const learningEngineKeys = {
  all: ['learning-engine'] as const,
  /**
   * Cache interno de snapshot (não usar na UI).
   * Preferir mentorSlice. Mantido para invalidação ampla via `all`.
   */
  snapshot: (userId: string, contestId: string) =>
    [...learningEngineKeys.all, 'snapshot', userId, contestId] as const,
  /**
   * LE-06 / LE-11 — Mentor Slice oficial (query pública de leitura do Mentor).
   * Dashboard / Sessão / Coach / Home / Mind Map / Widgets / Mobile / IA.
   */
  mentorSlice: (userId: string, contestId: string) =>
    [...learningEngineKeys.all, 'mentor-slice', userId, contestId] as const,
  /**
   * LE-12 / PR-S2-02 — Sessão de estudo ativa por escopo (assunto/subassunto).
   * Ownership: learningEngineService.getActiveSession / useActiveLearningSession.
   */
  activeSession: (
    userId: string,
    contestId: string,
    scopeId: string,
  ) =>
    [
      ...learningEngineKeys.all,
      'active-session',
      userId,
      contestId,
      scopeId,
    ] as const,
  /**
   * LE-12 / PR-S2-04 — Fila de flashcards due (Review Schedule — cards SRS).
   * Ownership: learningEngineService.listDueFlashcards / useDueFlashcards.
   */
  dueFlashcards: (
    userId: string,
    contestId = 'none',
    deckId?: string,
  ) =>
    [
      ...learningEngineKeys.all,
      'due-flashcards',
      userId,
      contestId,
      deckId ?? 'all',
    ] as const,
  /**
   * LE-12 / PR-S2-07 — Resumo agregado Statistics (período).
   * Ownership: learningEngineService.getStatisticsSummary / useStatisticsSummary.
   * Streak/meta compartilham SoT com mentorSlice (snapshot).
   */
  statisticsSummary: (
    userId: string,
    period: string,
    contestId = 'none',
  ) =>
    [
      ...learningEngineKeys.all,
      'statistics-summary',
      userId,
      period,
      contestId,
    ] as const,
  /**
   * LE-12 / PR-S2-07 — Horas da semana (chart Statistics).
   */
  statisticsWeekHours: (userId: string, contestId = 'none') =>
    [
      ...learningEngineKeys.all,
      'statistics-week-hours',
      userId,
      contestId,
    ] as const,
  /**
   * LE-12 / PR-S2-07 — Acurácia por matéria no período.
   */
  statisticsAccuracyBySubject: (
    userId: string,
    period: string,
    contestId = 'none',
  ) =>
    [
      ...learningEngineKeys.all,
      'statistics-accuracy-by-subject',
      userId,
      period,
      contestId,
    ] as const,
  /**
   * LE-07 — AI Context (documentação / invalidação ampla).
   * Hooks oficiais leem via mentorSlice + select.
   */
  aiContext: (userId: string, contestId: string) =>
    [...learningEngineKeys.all, 'ai-context', userId, contestId] as const,
  /**
   * LE-08 — Mind Map Context (documentação / invalidação ampla).
   */
  mindMapContext: (
    userId: string,
    contestId: string,
    topicId = 'none',
    mode = 'progress',
  ) =>
    [
      ...learningEngineKeys.all,
      'mind-map-context',
      userId,
      contestId,
      topicId,
      mode,
    ] as const,
  /**
   * LE-09 — Review Context (documentação / invalidação ampla).
   */
  reviewContext: (userId: string, contestId: string) =>
    [...learningEngineKeys.all, 'review-context', userId, contestId] as const,
}

export const officialContentKeys = {
  all: ['official-content'] as const,
  theory: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'theory', officialSubtopicId] as const,
  examples: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'examples', officialSubtopicId] as const,
  summary: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'summary', officialSubtopicId] as const,
  tips: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'tips', officialSubtopicId] as const,
  videos: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'videos', officialSubtopicId] as const,
  mindMap: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'mindmap', officialSubtopicId] as const,
  topicMindMap: (topicId: string, mode: string) =>
    [...officialContentKeys.all, 'topic-mindmap', topicId, mode] as const,
  lawReferences: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'laws', officialSubtopicId] as const,
  content: (officialSubtopicId: string) =>
    [...officialContentKeys.all, 'bundle', officialSubtopicId] as const,
}
