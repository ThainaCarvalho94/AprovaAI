export { buildMermaidFromTopicTree, mermaidNodeId, resolveContestSubtopicFromNode } from './build-topic-mermaid'
/** LE-08 — overlays via useMindMapContext(); applyMermaidStyles permanece apresentação. */
export { applyMermaidStyles } from './mode-overlays'
export { NODE_STATUS_DOT, NODE_STATUS_LABEL, examStarsLabel, starsString } from './node-status'
export {
  downloadSvg,
  exportElementToPng,
  exportElementToPdf,
  extractSvgFromContainer,
} from './export-mindmap'
export {
  prepareGenerateMermaid,
  prepareUpdateMap,
  prepareReviewMap,
  preparePersonalizedMap,
  prepareSummaryMap,
} from './ai-mindmap-ready'
export { mindMapNavigator } from './mindmap-navigator'
