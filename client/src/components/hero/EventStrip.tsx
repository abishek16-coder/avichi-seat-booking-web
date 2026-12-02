import { CalendarDays, Clock, MapPin, Ticket } from 'lucide-react'
import { formatDate, formatTime } from '../../lib/format'
import type { EventInfo } from '../../types'
import { LineSkeleton } from '../ui/Skeletons'

type EventStripProps = {
  event: EventInfo | null
  loading?: boolean
}

export function EventStrip({ event, loading = false }: EventStripProps) {
  const items = [
    { icon: Ticket, label: 'Entry', value: 'Free' },
    { icon: CalendarDays, label: 'Date', value: formatDate(event?.event_date) },
    { icon: Clock, label: 'Time', value: formatTime(event?.event_time) },
    {
      icon: MapPin,
      label: 'Venue',
      value: event?.venue ?? 'AC Theatre, Avichi College of Arts and Science',
    },
  ]

  return (
    <div className="grid overflow-hidden rounded-xl border border-white/10 bg-[#0f0d0e]/55 backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-start gap-3 border-b border-white/[0.08] px-5 py-4 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 sm:[&:nth-child(n+3)]:border-b-0 lg:border-b-0 lg:[&:nth-child(2n)]:border-r lg:last:border-r-0"
        >
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-champagne/70" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] text-oatmeal/50">{label}</p>
            {loading ? (
              <LineSkeleton className="mt-2 h-4 w-24" />
            ) : (
              <p className="mt-1 truncate text-[13px] leading-snug text-ivory/90">{value}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
