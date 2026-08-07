import {
  GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY,
  GUIDED_SESSION_LEGACY_STORAGE_KEYS,
  buildGuidedSessionStorageKey,
} from '@/constants/study-steps'
import type { GuidedSessionDraft } from '@/types/study'

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

/** userId válido para estado personalizado — fail closed se ausente/vazio. */
export function isValidGuidedSessionUserId(
  userId?: string | null,
): userId is string {
  return typeof userId === 'string' && userId.trim().length > 0
}

function purgePreV2LegacyDrafts() {
  if (!canUseStorage()) return
  for (const key of GUIDED_SESSION_LEGACY_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // ignore
    }
  }
}

/** Remove definitivamente o registro global v2 (pós-migração ou rejeição). */
export function purgeLegacyGlobalGuidedSessionDraft() {
  if (!canUseStorage()) return
  try {
    window.localStorage.removeItem(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY)
  } catch {
    // ignore
  }
}

function readRaw(key: string): unknown | null {
  if (!canUseStorage()) return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

function writeRaw(key: string, value: unknown): void {
  if (!canUseStorage()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Quota / private mode — sessão segue em memória.
  }
}

function removeRaw(key: string): void {
  if (!canUseStorage()) return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

/**
 * Valida integridade estrutural do draft (inclui presença de userId).
 * Não valida ownership — isso exige o userId solicitante.
 */
export function isValidGuidedSessionDraft(
  value: unknown,
): value is GuidedSessionDraft {
  if (!value || typeof value !== 'object') return false
  const draft = value as Partial<GuidedSessionDraft>
  if (draft.version !== 1) return false
  if (!isValidGuidedSessionUserId(draft.userId)) return false
  if (typeof draft.sessionId !== 'string' || !draft.sessionId.trim()) return false
  if (!draft.selection || typeof draft.selection !== 'object') return false
  if (typeof draft.userContestId !== 'string') return false
  return true
}

function ownsDraft(draft: GuidedSessionDraft, userId: string): boolean {
  return draft.userId === userId
}

/**
 * Persistência local do rascunho da sessão guiada (timer, etapa, notas, métricas).
 * Particionado por userId — único owner do localStorage deste domínio.
 *
 * LE-12 / PR-S2-03 — Applications e hooks públicos NÃO importam este módulo.
 * Runtime: learningEngineService.guidedSession (port interno do LE).
 * Reset: platform/session (Session Lifecycle).
 */
export const guidedSessionRepository = {
  /**
   * Restaura draft do userId.
   * Fail closed sem userId: não restaura; purga legado global.
   * Valida userId, ownership e integridade; descartes limpam armazenamento.
   */
  load(userId?: string | null): GuidedSessionDraft | null {
    if (!canUseStorage()) return null

    purgePreV2LegacyDrafts()

    if (!isValidGuidedSessionUserId(userId)) {
      purgeLegacyGlobalGuidedSessionDraft()
      return null
    }

    const key = buildGuidedSessionStorageKey(userId)
    const partitioned = readRaw(key)

    if (partitioned != null) {
      if (
        !isValidGuidedSessionDraft(partitioned) ||
        !ownsDraft(partitioned, userId)
      ) {
        removeRaw(key)
        purgeLegacyGlobalGuidedSessionDraft()
        return null
      }
      purgeLegacyGlobalGuidedSessionDraft()
      return partitioned
    }

    // Migração one-shot do legado global v2 → chave particionada (ou rejeição).
    const legacy = readRaw(GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY)
    purgeLegacyGlobalGuidedSessionDraft()

    if (legacy == null) return null

    if (!isValidGuidedSessionDraft(legacy) || !ownsDraft(legacy, userId)) {
      return null
    }

    writeRaw(key, { ...legacy, updatedAt: new Date().toISOString() })
    return legacy
  },

  /**
   * Persiste draft sob a chave do userId.
   * Fail closed sem userId: não salva.
   * Ownership: draft.userId deve coincidir com o userId (ou ser carimbado).
   */
  save(userId: string | null | undefined, draft: GuidedSessionDraft): void {
    if (!canUseStorage()) return
    if (!isValidGuidedSessionUserId(userId)) return

    // Ownership: se o draft já declara dono, deve coincidir com o userId da partição.
    if (
      isValidGuidedSessionUserId(draft.userId) &&
      draft.userId !== userId
    ) {
      return
    }

    const owned: GuidedSessionDraft = {
      ...draft,
      userId,
      updatedAt: new Date().toISOString(),
    }

    if (!isValidGuidedSessionDraft(owned) || !ownsDraft(owned, userId)) return

    writeRaw(buildGuidedSessionStorageKey(userId), owned)
    purgeLegacyGlobalGuidedSessionDraft()
    purgePreV2LegacyDrafts()
  },

  /**
   * Remove o draft do userId.
   * Sem userId válido: não toca partições de outros usuários; purga apenas legado global.
   */
  clear(userId?: string | null): void {
    if (!canUseStorage()) return
    purgePreV2LegacyDrafts()
    purgeLegacyGlobalGuidedSessionDraft()
    if (!isValidGuidedSessionUserId(userId)) return
    removeRaw(buildGuidedSessionStorageKey(userId))
  },
}
