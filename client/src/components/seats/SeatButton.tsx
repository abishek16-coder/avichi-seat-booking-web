import { isSeatSelectable } from '../../context/BookingContext'
import { seatLabel } from '../../lib/format'
import type { Seat } from '../../types'
import { Tooltip } from '../ui/Tooltip'

type SeatButtonProps = {
  seat: Seat
  selected: boolean
  sessionId: string
  onToggle: (seat: Seat) => void
  compact?: boolean
}

export function SeatButton({ seat, selected, sessionId, onToggle, compact = false }: SeatButtonProps) {
  const category = String(seat.category ?? 'general').toLowerCase()
  const status = String(seat.status ?? 'available').toLowerCase()
  const isBlocked = category === 'blocked' || status === 'blocked'
  const isBooked = status === 'booked'
  const isVip = category === 'vip'
  const isTech = category === 'tech'
  const isReserved = isVip || isTech
  const heldByOther = status === 'held' && !seat.heldByMe
  const disabled = !isSeatSelectable(seat, sessionId)

  const visual = selected
    ? 'border-champagne bg-champagne text-[#2a0a12]'
    : isBlocked
      ? 'striped-blocked border-white/10 text-oatmeal/25'
      : isBooked
        ? 'border-white/[0.06] bg-white/[0.03] text-stone/25'
        : heldByOther
          ? 'border-white/10 bg-white/[0.06] text-stone/40'
          : isVip
            ? 'border-gold/50 bg-gold/[0.12] text-champagne hover:border-gold hover:bg-gold/20'
            : isTech
              ? 'border-stone/30 bg-stone/[0.08] text-stone hover:border-stone/60 hover:bg-stone/15'
              : 'border-white/[0.14] bg-white/[0.035] text-oatmeal/70 hover:border-champagne/60 hover:bg-champagne/10 hover:text-ivory'

  const label = seatLabel(seat)
  const tooltip = isBlocked
    ? `${label} — ${isReserved ? 'Reserved for VIP or Viscom crew' : 'Blocked'}`
    : isBooked
      ? `${label} · Booked`
      : heldByOther
        ? `${label} · Temporarily held`
        : selected
          ? `${label} · Selected, click to remove`
          : `${label} · ${isVip ? 'VIP' : isTech ? 'Technical / Viscom' : 'Available'}`

  return (
    <Tooltip label={tooltip}>
      <button
        type="button"
        aria-label={tooltip}
        aria-pressed={selected}
        disabled={disabled}
        onClick={() => onToggle(seat)}
        className={`relative grid place-items-center rounded-t-lg rounded-b-sm border font-semibold tabular-nums shadow-[inset_0_1px_0_rgba(244,239,231,0.12)] transition-colors duration-150 disabled:cursor-not-allowed ${
          compact
            ? 'h-9 w-9 text-[11px]'
            : 'h-10 w-10 text-[11px] sm:h-11 sm:w-11'
        } ${visual}`}
      >
        <span aria-hidden="true">{selected ? '✓' : isBooked ? '✕' : heldByOther ? '◐' : isBlocked ? '—' : seat.number}</span>
      </button>
    </Tooltip>
  )
}
