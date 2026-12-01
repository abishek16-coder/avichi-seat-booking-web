import { motion } from 'framer-motion'
import { CalendarDays, Clock, MapPin } from 'lucide-react'
import { formatDate, formatTime } from '../../lib/format'
import type { EventInfo } from '../../types'
import { LineSkeleton } from '../ui/Skeletons'

type EventStripProps = {
  event: EventInfo | null
  loading?: boolean
}

export function EventStrip({ event, loading = false }: EventStripProps) {
  const items = [
    { icon: CalendarDays, label: 'Date', value: formatDate(event?.event_date) },
    { icon: Clock, label: 'Time', value: formatTime(event?.event_time) },
    {
      icon: MapPin,
      label: 'Venue',
      value: event?.venue ?? 'AC Theatre, Avichi College of Arts and Science',
    },
  ]

  return (
    <div className="grid gap-px overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-[#e9e3db] sm:grid-cols-3">
      <div className="flex items-center gap-3 bg-[#faf8f5] px-5 py-4 transition-colors hover:bg-white">
        <motion.span
          animate={{ scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="h-2 w-2 rounded-full bg-plum"
          aria-hidden="true"
        />
        <div>
          <p className="text-xs text-[#7b7266]">Admission</p>
          <p className="mt-1 text-sm font-medium text-[#1f1b16]">Free entry</p>
        </div>
      </div>
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-3 bg-[#faf8f5] px-5 py-4 transition-colors hover:bg-white">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#7b7266]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs text-[#7b7266]">{label}</p>
            {loading ? (
              <LineSkeleton className="mt-2 h-4 w-28" />
            ) : (
              <p className="mt-1 truncate text-sm font-medium text-[#1f1b16]">{value}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
