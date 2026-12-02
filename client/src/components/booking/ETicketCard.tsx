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
      className="w-full max-w-md overflow-hidden rounded-2xl border border-[#2a0a12]/10 bg-[#f4ebdd] font-body text-[#2a0a12]"
    >
      <div className="relative bg-[#260910] px-6 py-6 text-ivory">
        <div className="flex items-center justify-between text-[11px] text-champagne/75">
          <span className="inline-flex items-center gap-2">
            <Ticket className="h-4 w-4" aria-hidden="true" />
            E-ticket
          </span>
          <span>Free entry</span>
        </div>
        <p className="mt-5 font-display text-2xl leading-tight">
          {event?.name ?? 'Avichi College of Arts and Science AC Theatre'}
        </p>
        <p className="mt-2 text-[11px] text-oatmeal/55">
          Admit one · {seats.length} seat{seats.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="relative px-6 py-6">
        <span aria-hidden="true" className="absolute -left-2.5 top-1/2 h-5 w-5 rounded-full border border-[#2a0a12]/10 bg-[#161314]" />
        <span aria-hidden="true" className="absolute -right-2.5 top-1/2 h-5 w-5 rounded-full border border-[#2a0a12]/10 bg-[#161314]" />

        <div className="border-b border-dashed border-[#2a0a12]/20 pb-5">
          <p className="text-[11px] text-[#2a0a12]/50">Booking ID</p>
          <p className="mt-1.5 break-all font-mono text-sm">{booking.id}</p>
        </div>

        <dl className="grid grid-cols-2 gap-4 py-5">
          <div>
            <dt className="text-[11px] text-[#2a0a12]/50">Attendee</dt>
            <dd className="mt-1.5 text-sm font-medium">{booking.name}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#2a0a12]/50">Seats</dt>
            <dd className="mt-1.5 font-mono text-sm">{seats.join(', ') || '—'}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#2a0a12]/50">Mobile</dt>
            <dd className="mt-1.5 font-mono text-sm">{booking.phone}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#2a0a12]/50">Category</dt>
            <dd className="mt-1.5 inline-flex items-center gap-2 text-sm">
              {category === 'vip' && <Crown className="h-3.5 w-3.5 text-[#8a5a1f]" aria-hidden="true" />}
              <span className="capitalize">{category}</span>
            </dd>
          </div>
        </dl>

        <div className="space-y-2 border-t border-dashed border-[#2a0a12]/20 pt-5 text-[11px] text-[#2a0a12]/65">
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a5a1f]" aria-hidden="true" />
            {formatDate(event?.event_date)} · {formatTime(event?.event_time)}
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a5a1f]" aria-hidden="true" />
            {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#2a0a12]/10 bg-white p-4">
          <div className="shrink-0 rounded-lg border border-[#2a0a12]/10 bg-white p-1.5">
            <QRCodeSVG
              value={ticketPayload(booking, event)}
              size={88}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#260910"
              marginSize={0}
              title="Ticket QR code"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#2a0a12]/50">Scan at the entrance</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#2a0a12]/60">Show this ticket at the door. Scan the code for verification.</p>
            <div className="mt-2.5 flex h-4 items-end gap-[2px]" aria-hidden="true">
              {[4, 9, 5, 12, 6, 4, 10, 7, 3, 9, 5, 12, 4, 8, 6, 3, 9, 5, 7, 11, 4, 8, 3, 6, 9, 4, 7].map(
                (height, index) => (
                  <span key={index} className="w-[2px] rounded-full bg-[#2a0a12]/50" style={{ height: `${height}px` }} />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

