import { useEffect, useMemo, useState } from 'react'
import { countdown } from '../lib/format'

function parseDate(value: string | null | undefined): number | null {
  if (!value) return null
  const numeric = Number(value)
  const timestamp = Number.isFinite(numeric) && numeric > 0
    ? (numeric < 1e12 ? numeric * 1000 : numeric)
    : new Date(value).getTime()
  return Number.isNaN(timestamp) ? null : timestamp
}

export function useHoldTimer(heldUntil: string | null | undefined, durationMs = 5 * 60 * 1000) {
  const target = useMemo(() => parseDate(heldUntil), [heldUntil])
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!target) return
    const tick = () => setNow(Date.now())
    tick()
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [target])

  const secondsLeft = target ? Math.max(0, Math.floor((target - now) / 1000)) : 0
  const expired = Boolean(target && secondsLeft <= 0)

  return {
    secondsLeft,
    expired,
    formatted: countdown(secondsLeft),
    percent: target ? Math.min(100, Math.max(0, (secondsLeft * 1000 / durationMs) * 100)) : 0,
    active: Boolean(target && !expired),
  }
}
