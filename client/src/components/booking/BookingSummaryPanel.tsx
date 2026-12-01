import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Info, Loader2, Ticket, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useHoldTimer } from '../../hooks/useHoldTimer'
import { seatLabel } from '../../lib/format'
import type { Seat } from '../../types'

type BookingSummaryPanelProps = {
  selectedSeats: Seat[]
  heldUntil: string | null
  maxSeats: number
  isHolding?: boolean
  onClear: () => void
  form?: ReactNode
}

export function BookingSummaryPanel({
  selectedSeats,
  heldUntil,
  maxSeats,
  isHolding = false,
  onClear,
  form,
}: BookingSummaryPanelProps) {
  const timer = useHoldTimer(heldUntil)
  const hasVip = selectedSeats.some((seat) => String(seat.category).toLowerCase() === 'vip')
  const hasTech = selectedSeats.some((seat) => String(seat.category).toLowerCase() === 'tech')

  return (
    <aside className="glass-panel h-fit p-5 sm:p-6" aria-label="Booking summary">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-[#7b7266]" aria-hidden="true" />
          <h2 className="font-display text-xl text-[#1f1b16]">Your booking</h2>
        </div>
        <span className="text-xs text-[#7b7266]">Free entry</span>
      </div>

      <div className="mt-5 rounded-xl border border-[#1f1b16]/10 bg-[#faf8f5] p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-xs text-[#7b7266]">Seats selected</p>
          <p className="font-mono text-xs text-[#1f1b16]">
            {selectedSeats.length} / {maxSeats}
          </p>
        </div>

        {selectedSeats.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-[#5e554a]">
            <Info className="h-4 w-4 text-[#7b7266]" aria-hidden="true" />
            Tap seats on the map to begin
          </p>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              <AnimatePresence mode="popLayout">
                {selectedSeats.map((seat) => (
                  <motion.span
                    key={seat.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.75 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                    className="rounded-md border border-plum/20 bg-white px-2 py-1 font-mono text-xs text-plum"
                  >
                    {seatLabel(seat)}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#5e554a]">
              {hasVip && <span>VIP</span>}
              {hasTech && <span>Technical / Viscom</span>}
            </div>
          </>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-[#1f1b16]/10 pt-3">
          <span className="text-xs text-[#5e554a]">Total payable</span>
          <span className="font-display text-xl text-[#1f1b16]">₹0</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#1f1b16]/10 bg-white p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-[#5e554a]">
              {isHolding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clock className="h-3.5 w-3.5" />}
              {isHolding ? 'Holding your seats…' : timer.active ? 'Seats held for' : timer.expired ? 'Hold expired' : 'Reservation'}
            </span>
            <span className={`font-mono font-medium ${timer.expired ? 'text-[#b42318]' : 'text-[#1f1b16]'}`}>
              {timer.active ? timer.formatted : timer.expired ? '00:00' : '—'}
            </span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#e9e3db]">
            <motion.div
              className={`h-full rounded-full ${timer.expired ? 'bg-[#b42318]' : 'bg-plum'}`}
              initial={false}
              animate={{ width: `${timer.active ? timer.percent : 0}%` }}
              transition={{ duration: 0.4, ease: 'linear' }}
            />
          </div>
          <button
            type="button"
            onClick={onClear}
            className="mt-3 inline-flex items-center gap-2 text-xs text-[#5e554a] transition-colors hover:text-[#b42318]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear selection
          </button>
        </div>
      )}

      <div className="mt-5">
        {form ?? (
          <div className="rounded-xl border border-dashed border-[#1f1b16]/15 p-6 text-center text-sm text-[#5e554a]">
            Select seats to continue
          </div>
        )}
      </div>
    </aside>
  )
}
