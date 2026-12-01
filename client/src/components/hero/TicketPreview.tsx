import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { formatDate, formatTime } from '../../lib/format'
import type { EventInfo } from '../../types'

export function TicketPreview({ event }: { event: EventInfo | null }) {
  const previewValue = `avichi-preview:${event?.event_date ?? 'date-tba'}:${event?.event_time ?? 'time-tba'}`

  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ y: -8, rotate: -0.6, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
      className="w-full max-w-sm rounded-2xl border border-[#1f1b16]/10 bg-white shadow-raise"
    >
      <div className="relative overflow-hidden rounded-t-2xl bg-plum px-6 py-5 text-white">
        <motion.div
          aria-hidden="true"
          animate={{ x: ['-120%', '220%'] }}
          transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        />
        <div className="relative flex items-center justify-between text-xs">
          <span>Admission ticket</span>
          <span className="rounded-md border border-white/25 px-2 py-1 font-mono text-[11px]">A12</span>
        </div>
        <p className="relative mt-6 font-display text-2xl leading-tight">
          {event?.name ?? 'Avichi College of Arts and Science AC Theatre'}
        </p>
        <p className="relative mt-2 text-xs text-white/65">Free entry · 1 seat</p>
      </div>

      <div className="relative px-6 py-5">
        <span className="absolute -left-2 top-1/2 h-4 w-4 rounded-full border border-[#1f1b16]/10 bg-white" aria-hidden="true" />
        <span className="absolute -right-2 top-1/2 h-4 w-4 rounded-full border border-[#1f1b16]/10 bg-white" aria-hidden="true" />

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
          <div>
            <dt className="text-xs text-[#7b7266]">Date</dt>
            <dd className="mt-1 text-[#1f1b16]">{formatDate(event?.event_date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#7b7266]">Time</dt>
            <dd className="mt-1 font-mono text-[#1f1b16]">{formatTime(event?.event_time)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-[#7b7266]">Venue</dt>
            <dd className="mt-1 text-[#1f1b16]">
              {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center gap-4 border-t border-dashed border-[#1f1b16]/15 pt-5">
          <div className="shrink-0 rounded-lg border border-[#1f1b16]/10 bg-white p-1">
            <QRCodeSVG
              value={previewValue}
              size={68}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#3B0036"
              marginSize={0}
              title="Ticket preview QR code"
            />
          </div>
          <p className="text-xs leading-relaxed text-[#5e554a]">
            Pick your seat and your QR ticket is ready to show at the entrance
          </p>
        </div>
      </div>
    </motion.div>
  )
}
