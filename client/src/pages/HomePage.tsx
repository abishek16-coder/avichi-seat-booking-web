import { motion } from 'framer-motion'
import { ArrowRight, Crown, MousePointerClick, TicketCheck } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CinematicHero } from '../components/hero/CinematicHero'
import { AuditoriumMap } from '../components/seats/AuditoriumMap'
import { useBooking } from '../context/BookingContext'

const features = [
  {
    icon: MousePointerClick,
    title: 'Pick a seat',
    copy: 'The map shows what is open, held, reserved, VIP or blocked before you choose.',
  },
  {
    icon: TicketCheck,
    title: 'Get your ticket',
    copy: 'Confirm your details and download a QR e-ticket for the entrance.',
  },
  {
    icon: Crown,
    title: 'Seats for everyone',
    copy: 'General rows, VIP seats and technical allocations are all available.',
  },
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

      <section id="experience" className="section-shell py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <h2 className="font-display text-3xl tracking-[-0.02em] text-[#1f1b16] sm:text-4xl">How booking works</h2>
          <p className="mt-4 text-sm leading-relaxed text-[#5e554a]">
            The AC Theatre at Avichi College of Arts and Science keeps seating simple, from the first choice to the ticket at the door.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, copy }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
              className="group rounded-xl border border-[#1f1b16]/10 bg-white p-6 transition-shadow hover:shadow-raise"
            >
              <div className="flex items-center justify-between">
                <Icon
                  className="h-5 w-5 text-[#7b7266] transition-transform duration-200 group-hover:scale-110 group-hover:text-plum"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs text-[#7b7266]">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-5 font-display text-xl text-[#1f1b16]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5e554a]">{copy}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell pb-8">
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
        <div className="mt-6 flex justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 25 }}
            onClick={() => navigate('/book#seat-plan')}
            className="group inline-flex items-center gap-2 rounded-lg bg-plum px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-plum-deep"
          >
            Reserve seats
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </motion.button>
        </div>
      </section>

      <section className="section-shell py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 rounded-2xl border border-[#1f1b16]/10 bg-[#faf8f5] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10"
        >
          <div className="max-w-xl">
            <h2 className="font-display text-2xl text-[#1f1b16] sm:text-3xl">Doors open with your ticket ready</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5e554a]">
              Choose your seats now and collect a QR e-ticket as soon as the booking is confirmed
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 25 }}
            onClick={() => navigate('/book')}
            className="shrink-0 rounded-lg bg-plum px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-plum-deep"
          >
            Go to booking
          </motion.button>
        </motion.div>
      </section>
    </main>
  )
}
