/**
 * knowledge_layer/search/internal/processing-signal.port — Freeze signal.
 *
 * PR-SR-03: consome exclusivamente o sinal de Freeze (Version ready).
 * Não cria eventos adicionais (Cutover / RequestDerivedBuild ficam fora).
 * Processing sinaliza; Search nunca avança Ingestion Job.
 */

/** Único sinal consumido nesta PR — Freeze concluído. */
export type FreezeSignal = {
  readonly type: 'VersionReady'
  readonly version_id: string
}

/**
 * Port de sinal de processamento (KL-SR-01 §9.2 — subset Freeze).
 * Search apenas observa; não escreve kl_processing.
 */
export type ProcessingSignalPort = {
  /** Registra Freeze concluído para a Version. */
  notifyFreeze(signal: FreezeSignal): void
  /** true somente após Freeze da Version. */
  hasFreezeCompleted(version_id: string): boolean
}

/** Store in-memory do sinal Freeze — sem bus, sem eventos extras. */
export function createFreezeSignalStore(): ProcessingSignalPort {
  const frozen = new Set<string>()
  return {
    notifyFreeze(signal) {
      if (signal.type !== 'VersionReady') return
      if (!signal.version_id) return
      frozen.add(signal.version_id)
    },
    hasFreezeCompleted(version_id) {
      return frozen.has(version_id)
    },
  }
}
