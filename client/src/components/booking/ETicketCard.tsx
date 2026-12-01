import { forwardRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CalendarDays, Crown, MapPin, Ticket } from 'lucide-react'
import { bookingSeatIds, formatDate, formatTime, ticketPayload } from '../../lib/format'
import type { Booking, EventInfo } from '../../types'

type ETicketCardProps = {
  booking: Booking
  event: EventInfo | null
}

export const ETicketCard = forwardRef<HTMLDivElement, ETicketCardProps>(function ETicketCard({ booking, event }, ref) {
  const seats = bookingSeatIds(booking).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const category = String(booking.category ?? (booking.vip ? 'vip' : booking.tech ? 'tech' : 'general'))

  return (
    <div
      ref={ref}
      className="w-full max-w-md overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-[#faf8f5] font-body"
    >
      <div className="bg-plum px-6 py-6 text-white">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-2">
            <Ticket className="h-4 w-4" aria-hidden="true" />
            E-ticket
          </span>
          <span>Free entry</span>
        </div>
        <p className="mt-5 font-display text-2xl leading-tight">
          {event?.name ?? 'Avichi College of Arts and Science AC Theatre'}
        </p>
        <p className="mt-2 text-xs text-white/65">
          Admit one · {seats.length} seat{seats.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="relative px-6 py-6">
        <span className="absolute -left-2 top-1/2 h-4 w-4 rounded-full border border-[#1f1b16]/10 bg-white" aria-hidden="true" />
        <span className="absolute -right-2 top-1/2 h-4 w-4 rounded-full border border-[#1f1b16]/10 bg-white" aria-hidden="true" />

        <div className="border-b border-dashed border-[#1f1b16]/15 pb-5">
          <p className="text-xs text-[#7b7266]">Booking ID</p>
          <p className="mt-1 break-all font-mono text-sm text-[#1f1b16]">{booking.id}</p>
        </div>

        <dl className="grid grid-cols-2 gap-4 py-5">
          <div>
            <dt className="text-xs text-[#7b7266]">Attendee</dt>
            <dd className="mt-1 text-sm font-medium text-[#1f1b16]">{booking.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#7b7266]">Seats</dt>
            <dd className="mt-1 font-mono text-sm text-[#1f1b16]">{seats.join(', ') || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#7b7266]">Mobile</dt>
            <dd className="mt-1 font-mono text-sm text-[#1f1b16]">{booking.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#7b7266]">Category</dt>
            <dd className="mt-1 inline-flex items-center gap-2 text-sm text-[#1f1b16]">
              {category === 'vip' && <Crown className="h-3.5 w-3.5 text-[#7b7266]" aria-hidden="true" />}
              <span className="capitalize">{category}</span>
            </dd>
          </div>
        </dl>

        <div className="space-y-2 border-t border-dashed border-[#1f1b16]/15 pt-5 text-xs text-[#5e554a]">
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7b7266]" aria-hidden="true" />
            {formatDate(event?.event_date)} · {formatTime(event?.event_time)}
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7b7266]" aria-hidden="true" />
            {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#1f1b16]/10 bg-white p-4">
          <div className="shrink-0 rounded-lg border border-[#1f1b16]/10 bg-white p-1.5">
            <QRCodeSVG
              value={ticketPayload(booking, event)}
              size={88}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#3B0036"
              marginSize={0}
              title="Ticket QR code"
            />
          </div>
          <p className="text-xs leading-relaxed text-[#5e554a]">
            Show this ticket at the entrance. Scan the code for verification
          </p>
        </div>
      </div>
    </div>
  )
})
