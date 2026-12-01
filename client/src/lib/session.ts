const SESSION_KEY = 'avichi_session_id'

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** A stable per-tab booking identity used for holds and socket rooms. */
export function getSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY)
    if (existing) return existing
    const next = createId()
    sessionStorage.setItem(SESSION_KEY, next)
    return next
  } catch {
    return createId()
  }
}

export function resetSessionId(): string {
  const next = createId()
  try {
    sessionStorage.setItem(SESSION_KEY, next)
  } catch {
    /* storage may be unavailable; in-memory id still works */
  }
  return next
}
