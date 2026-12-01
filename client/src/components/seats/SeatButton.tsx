import { motion } from 'framer-motion'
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
  const heldByOther = Boolean(seat.held_by && String(seat.held_by) !== sessionId)
  const disabled = !isSeatSelectable(seat, sessionId)

  const visual = selected
    ? 'border-plum bg-plum text-white'
    : isBlocked
      ? 'striped-blocked border-[#1f1b16]/15 text-[#7b7266]'
      : isBooked
        ? 'border-[#1f1b16]/10 bg-[#e9e3db] text-[#a49b90]'
        : heldByOther
          ? 'border-[#1f1b16]/10 bg-[#f0ece6] text-[#a49b90]'
          : isVip
            ? 'border-[#8a6a3f] bg-[#f2e8d9] text-[#5a4424] hover:bg-[#eadcc6]'
            : isTech
              ? 'border-[#5e554a] bg-[#e7e1da] text-[#1f1b16] hover:bg-[#ded6cd]'
              : 'border-[#1f1b16]/15 bg-white text-[#1f1b16] hover:bg-[#f4f0ea]'

  const label = seatLabel(seat)
  const tooltip = isBlocked
    ? `${label} · Blocked`
    : isBooked
      ? `${label} · Booked`
      : heldByOther
        ? `${label} · Temporarily held`
        : selected
          ? `${label} · Selected, click to remove`
          : `${label} · ${isVip ? 'VIP' : isTech ? 'Technical / Viscom' : 'Available'}`

  return (
    <Tooltip label={tooltip}>
      <motion.button
        type="button"
        aria-label={tooltip}
        aria-pressed={selected}
        disabled={disabled}
        onClick={() => onToggle(seat)}
        whileHover={disabled ? undefined : { scale: 1.12, y: -2 }}
        whileTap={disabled ? undefined : { scale: 0.9 }}
        animate={selected ? { scale: [1, 1.16, 1] } : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 24 }}
        className={`relative grid place-items-center rounded-t-lg rounded-b-md border text-[11px] font-medium transition-colors duration-150 disabled:cursor-not-allowed ${
          compact ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8 sm:h-9 sm:w-9'
        } ${visual} ${selected ? 'shadow-sm ring-2 ring-plum/25 ring-offset-1' : ''}`}
      >
        {seat.number}
      </motion.button>
    </Tooltip>
  )
}
