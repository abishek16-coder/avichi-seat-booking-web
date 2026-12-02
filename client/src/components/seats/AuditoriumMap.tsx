import { AlertCircle, Armchair, Rows3 } from 'lucide-react'
import { SEAT_ROWS, TOTAL_SEATS, type Seat } from '../../types'
import { SeatMapSkeleton } from '../ui/Skeletons'
import { SeatButton } from './SeatButton'
import { SeatLegend } from './SeatLegend'
import { StageBar } from './StageBar'
import { ZoomWrapper } from './ZoomWrapper'

type AuditoriumMapProps = {
  seats: Seat[]
  selectedIds: string[]
  sessionId: string
  onToggle: (seat: Seat) => void
  loading?: boolean
  error?: string | null
  compact?: boolean
  id?: string
}

export function AuditoriumMap({
  seats,
  selectedIds,
  sessionId,
  onToggle,
  loading = false,
  error = null,
  compact = false,
  id = 'seat-plan',
}: AuditoriumMapProps) {
  const rows = SEAT_ROWS.map((row) => {
    const inRow = seats.filter((seat) => String(seat.row).toUpperCase() === row)
    const left = inRow
      .filter((seat) => String(seat.side).toLowerCase() === 'left' || Number(seat.number) <= 8)
      .sort((a, b) => a.number - b.number)
    const right = inRow
      .filter((seat) => String(seat.side).toLowerCase() === 'right' && Number(seat.number) > 8)
      .sort((a, b) => a.number - b.number)
    return { row, left, right }
  })

  return (
    <section
      id={id}
      className="scroll-mt-28 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141112] p-4 sm:p-6"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Auditorium seating</p>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.6rem)] tracking-[-0.02em] text-ivory">
            Choose your seats
          </h2>
          <p className="mt-2 max-w-md text-[12px] text-oatmeal/50">
            Rows A and B are reserved for VIP guests and the Viscom technical crew.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-oatmeal/55">
          <span className="inline-flex items-center gap-1.5">
            <Armchair className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
            {TOTAL_SEATS} seats
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Rows3 className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
            Rows A–J
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
            Live
          </span>
        </div>
      </div>

      <p className="mb-3 text-[12px] text-oatmeal/50 sm:hidden">
        Drag the map sideways to see all 14 seats in a row.
      </p>

      <div
        className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#0d0b0c] p-2 sm:p-5"
        style={{ containerType: 'inline-size' }}
      >
        {loading ? (
          <SeatMapSkeleton />
        ) : seats.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-center">
            <AlertCircle className="h-6 w-6 text-oatmeal/40" aria-hidden="true" />
            <p className="max-w-sm text-sm text-oatmeal/55">
              {error || 'Seats could not be loaded. Please refresh the page or try again shortly.'}
            </p>
          </div>
        ) : (
          <>
            <ZoomWrapper className={`relative mx-auto w-full ${compact ? 'max-w-3xl' : 'max-w-4xl'}`}>
              <div className="mx-auto w-full px-0 pb-2 pt-4 sm:px-2">
                <StageBar />
                <div className="space-y-[clamp(4px,0.9cqw,8px)]">
                  {rows.map(({ row, left, right }) => (
                    <div
                      key={row}
                      className="flex items-center justify-center gap-[clamp(2px,0.5cqw,8px)]"
                    >
                      <span className="w-3.5 text-center font-mono text-[11px] text-champagne/40">
                        {row}
                      </span>
                      <div className="flex gap-[clamp(2px,0.5cqw,7px)]">
                        {left.map((seat) => (
                          <SeatButton
                            key={seat.id}
                            seat={seat}
                            selected={selectedIds.includes(seat.id)}
                            sessionId={sessionId}
                            onToggle={onToggle}
                            compact={compact}
                          />
                        ))}
                      </div>
                      <div
                        className="relative mx-[clamp(3px,0.7cqw,8px)] flex h-[clamp(18px,3.5cqw,32px)] w-[clamp(10px,2cqw,32px)] items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="h-px w-full bg-white/10" />
                      </div>
                      <div className="flex gap-[clamp(2px,0.5cqw,7px)]">
                        {right.map((seat) => (
                          <SeatButton
                            key={seat.id}
                            seat={seat}
                            selected={selectedIds.includes(seat.id)}
                            sessionId={sessionId}
                            onToggle={onToggle}
                            compact={compact}
                          />
                        ))}
                      </div>
                      <span className="w-3.5 text-center font-mono text-[11px] text-champagne/40">
                        {row}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ZoomWrapper>
            <SeatLegend />
            <p className="mt-4 text-center text-[11px] text-oatmeal/40">
              Pinch or scroll to zoom · drag to pan · tap a seat to select
            </p>
          </>
        )}
      </div>
    </section>
  )
}
