import { ArrowRight, ArrowUpRight, Clock, MousePointerClick, TicketCheck } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CinematicHero } from '../components/hero/CinematicHero'
import { AuditoriumMap } from '../components/seats/AuditoriumMap'
import { useBooking } from '../context/BookingContext'

const steps = [
  {
    icon: MousePointerClick,
    number: '01',
    title: 'Choose your seat',
    copy: 'The live map shows what is open, held, VIP, technical, or blocked before you commit.',
  },
  {
    icon: Clock,
    number: '02',
    title: 'Hold it for five minutes',
    copy: 'Your seat is reserved while you enter a name and a 10-digit mobile number. There is no payment.',
  },
  {
    icon: TicketCheck,
    number: '03',
    title: 'Walk in with your QR',
    copy: 'A scannable e-ticket is issued instantly. Download it as a PNG or PDF and keep it at the door.',
  },
]

const roomStats = [
  { value: '140', label: 'seats' },
  { value: '10', label: 'rows, A through J' },
  { value: '06', label: 'VIP seats on row A' },
]

export function HomePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { seats, selectedIds, sessionId, toggleSeat, seatsLoading, error } = useBooking()

  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (target) window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 120)
  }, [location.hash])

  return (
    <main>
      <CinematicHero />

      <section id="experience" className="section-shell scroll-mt-24 py-20 sm:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="photo-frame aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
            <img src="/images/auditorium.jpg" alt="Red velvet seats inside the AC Theatre" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d0e] via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] text-champagne/80">The house</p>
                <p className="mt-1.5 font-display text-2xl text-ivory">Rows A–J · Centre aisle</p>
              </div>
              <span className="text-[12px] text-champagne/80">Free entry</span>
            </div>
          </div>

          <div>
            <p className="eyebrow">The room</p>
            <h2 className="mt-5 max-w-xl font-display text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[1.03] tracking-[-0.03em] text-ivory">
              A 140-seat house with a clear view from every row
            </h2>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-oatmeal/65">
              The AC Theatre at Avichi College of Arts and Science is built for the moment the lights dip.
              Seating runs from row A to row J, with six VIP seats on the front row and a centre aisle.
            </p>

            <div className="mt-9 grid grid-cols-3 gap-4 border-y border-white/10 py-6">
              {roomStats.map(({ value, label }) => (
                <div key={label}>
                  <p className="font-display text-3xl text-ivory tabular-nums">{value}</p>
                  <p className="mt-1 text-[12px] leading-snug text-oatmeal/50">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => navigate('/book')} className="btn-primary group">
                Find your seat
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <span className="text-[12px] text-oatmeal/50">Front rows reserved for VIPs and Viscom crew</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-[#131011] py-20 sm:py-24">
        <div className="section-shell">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">How booking works</p>
              <h2 className="mt-5 font-display text-[clamp(2.3rem,4.2vw,3.5rem)] leading-[1.04] tracking-[-0.03em] text-ivory">
                Three steps to a reserved seat
              </h2>
            </div>
            <p className="max-w-xs text-[13px] leading-relaxed text-oatmeal/50">
              No counter queue, no printed pass. Choose, hold, and walk in with the QR ticket on your phone.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title, copy }) => (
              <article key={title} className="rounded-xl border border-white/10 bg-white/[0.02] p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] text-champagne/70">{number}</span>
                  <Icon className="h-4 w-4 text-champagne/60" aria-hidden="true" />
                </div>
                <h3 className="mt-8 font-display text-2xl tracking-[-0.01em] text-ivory">{title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-oatmeal/55">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell py-20 sm:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">The seat plan</p>
            <h2 className="mt-5 font-display text-[clamp(2.3rem,4.2vw,3.5rem)] leading-[1.04] tracking-[-0.03em] text-ivory">
              Look at the room before you choose
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-oatmeal/50">
            Scroll to zoom, drag to pan, and tap a seat to see it. Availability updates live as seats are held or
            booked.
          </p>
        </div>

        <div className="mt-10">
          <AuditoriumMap
            id="seat-plan"
            seats={seats}
            selectedIds={selectedIds}
            sessionId={sessionId}
            onToggle={toggleSeat}
            loading={seatsLoading}
            error={error}
            compact
          />
        </div>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/book#seat-plan')}
            className="btn-secondary group"
          >
            Open the booking page
            <ArrowUpRight
              className="h-4 w-4 text-champagne/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <img
          src="/images/audience.jpg"
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 -z-10 bg-[#0f0d0e]/78" />
        <div className="section-shell relative flex min-h-[72vh] items-center py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Your invitation</p>
            <h2 className="mt-5 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.98] tracking-[-0.035em] text-ivory">
              Free entry. One seat in your name
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-oatmeal/70">
              Reserve now, keep the QR ticket on your phone, and let the evening start the moment you walk in.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => navigate('/book')} className="btn-primary group">
                Reserve a seat
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <span className="text-[12px] text-oatmeal/55">Free entry · All welcome</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
