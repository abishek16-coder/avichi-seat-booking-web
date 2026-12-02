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
    <aside
      className="rounded-2xl border border-white/[0.08] bg-[#161314] p-5 sm:p-6"
      aria-label="Booking summary"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-champagne/80">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl text-ivory">Your booking</h2>
        </div>
        <span className="text-[12px] text-champagne/80">Free entry</span>
      </div>

      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-[12px] text-oatmeal/50">Seats selected</p>
          <p className="font-mono text-xs text-champagne">
            {selectedSeats.length} / {maxSeats}
          </p>
        </div>

        {selectedSeats.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-oatmeal/50">
            <Info className="h-4 w-4 text-champagne/50" aria-hidden="true" />
            Tap seats on the map to begin
          </p>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedSeats.map((seat) => (
                <span
                  key={seat.id}
                  className="rounded-md border border-champagne/30 bg-champagne/10 px-2.5 py-1 font-mono text-[11px] text-champagne"
                >
                  {seatLabel(seat)}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-oatmeal/50">
              {hasVip && <span>VIP</span>}
              {hasTech && <span>Technical / Viscom</span>}
            </div>
          </>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-[12px] text-oatmeal/50">Total payable</span>
          <span className="font-display text-2xl text-ivory">₹0</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-oatmeal/55">
              {isHolding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clock className="h-3.5 w-3.5 text-champagne/70" />}
              {isHolding ? 'Holding your seats…' : timer.active ? 'Seats held for' : timer.expired ? 'Hold expired' : 'Reservation'}
            </span>
            <span className={`font-mono font-medium ${timer.expired ? 'text-red-300' : 'text-champagne'}`}>
              {timer.active ? timer.formatted : timer.expired ? '00:00' : '—'}
            </span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ease-linear ${
                timer.expired ? 'bg-red-400' : 'bg-champagne'
              }`}
              style={{ width: `${timer.active ? timer.percent : 0}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onClear}
            className="mt-3 inline-flex items-center gap-2 text-[12px] text-oatmeal/50 transition-colors hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear selection
          </button>
        </div>
      )}

      <div className="mt-5">
        {form ?? (
          <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-oatmeal/45">
            Select seats to continue
          </div>
        )}
      </div>
    </aside>
  )
}
