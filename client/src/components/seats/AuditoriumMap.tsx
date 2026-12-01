import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { SEAT_ROWS, type Seat } from '../../types'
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
    <section id={id} className="scroll-mt-24 rounded-2xl border border-[#1f1b16]/10 bg-[#faf8f5] p-4 sm:p-6">
      <div className="mb-6">
        <p className="text-xs text-[#7b7266]">Auditorium seating</p>
        <h2 className="mt-1 font-display text-2xl tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
          Choose your seats
        </h2>
      </div>

      {loading ? (
        <SeatMapSkeleton />
      ) : seats.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-center">
          <AlertCircle className="h-6 w-6 text-[#7b7266]" aria-hidden="true" />
          <p className="max-w-sm text-sm text-[#5e554a]">
            {error || 'Seats could not be loaded. Please refresh the page or try again shortly.'}
          </p>
        </div>
      ) : (
        <ZoomWrapper className={`mx-auto w-full ${compact ? 'max-w-3xl' : 'max-w-4xl'}`}>
          <div className="mx-auto min-w-[640px] px-2 pb-2 pt-4 sm:min-w-[720px]">
            <StageBar />
            <div className="space-y-2">
              {rows.map(({ row, left, right }, rowIndex) => (
                <motion.div
                  key={row}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: rowIndex * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-center gap-2"
                >
                  <span className="w-4 text-center font-mono text-[11px] text-[#7b7266]">{row}</span>
                  <div className="flex gap-2">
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
                  <div className="mx-2 w-8 border-y border-dashed border-[#1f1b16]/15" aria-hidden="true" />
                  <div className="flex gap-2">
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
                  <span className="w-4 text-center font-mono text-[11px] text-[#7b7266]">{row}</span>
                </motion.div>
              ))}
            </div>
            <SeatLegend />
            <p className="mt-6 text-center text-xs text-[#7b7266]">
              Scroll to zoom · drag to pan · tap a seat to select
            </p>
          </div>
        </ZoomWrapper>
      )}
    </section>
  )
}
