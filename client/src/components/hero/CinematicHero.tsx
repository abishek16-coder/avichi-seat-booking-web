import { ArrowDown, ArrowUpRight, MapPin, Ticket } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBooking } from '../../context/BookingContext'
import { eventSubtitle } from '../../lib/format'
import { EventStrip } from './EventStrip'
import { TicketPreview } from './TicketPreview'

export function CinematicHero() {
  const navigate = useNavigate()
  const { event, loading } = useBooking()

  const scrollToSeats = () => {
    document.getElementById('seat-plan')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img
          src="/images/hero-stage.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0f0d0e]/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0d0e] via-[#0f0d0e]/70 to-[#0f0d0e]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d0e] via-transparent to-[#0f0d0e]/50" />
      </div>

      <div className="section-shell relative z-10 flex flex-1 flex-col justify-center pb-12 pt-32 sm:pt-36">
        <div className="grid items-end gap-12 lg:grid-cols-[1.08fr_0.62fr] lg:gap-16">
          <div className="max-w-3xl">
            <p className="eyebrow">Avichi College of Arts and Science · AC Theatre</p>

            <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.9rem,7.4vw,5.9rem)] leading-[0.98] tracking-[-0.035em] text-ivory">
              An evening at the AC Theatre begins with your seat
            </h1>

            <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-oatmeal/70">
              Choose a seat from the live plan, hold it for five minutes, and arrive with a QR e-ticket
              already on your phone. Entry is free. {event ? eventSubtitle(event) : ''}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => navigate('/book')} className="btn-primary group">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Reserve a seat
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <button type="button" onClick={scrollToSeats} className="btn-secondary">
                <MapPin className="h-4 w-4 text-champagne/80" aria-hidden="true" />
                See the seat plan
              </button>
            </div>

            <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-oatmeal/55">
              <span>Free entry</span>
              <span aria-hidden="true" className="text-oatmeal/25">·</span>
              <span>140 seats</span>
              <span aria-hidden="true" className="text-oatmeal/25">·</span>
              <span>Five-minute hold</span>
              <span aria-hidden="true" className="text-oatmeal/25">·</span>
              <span>Instant e-ticket</span>
            </p>
          </div>

          <div className="hidden justify-end lg:flex">
            <TicketPreview event={event} />
          </div>
        </div>

        <div className="mt-14">
          <EventStrip event={event} loading={loading} />
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 text-[12px] text-oatmeal/45">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
            Booking open
          </span>
          <span className="hidden items-center gap-2 sm:inline-flex">
            Scroll to see the room
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </section>
  )
}
