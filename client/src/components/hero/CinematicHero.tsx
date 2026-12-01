import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBooking } from '../../context/BookingContext'
import { eventSubtitle } from '../../lib/format'
import { EventStrip } from './EventStrip'
import { TicketPreview } from './TicketPreview'

const heroContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const heroItem = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

export function CinematicHero() {
  const navigate = useNavigate()
  const { event, loading } = useBooking()

  return (
    <section id="top" className="relative overflow-hidden bg-white">
      <div className="section-shell flex min-h-[calc(100vh-64px)] flex-col justify-center py-16 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="visible"
            className="max-w-xl"
          >
            <motion.p variants={heroItem} className="text-sm text-[#7b7266]">
              Avichi College of Arts and Science
            </motion.p>
            <motion.h1
              variants={heroItem}
              className="mt-4 font-display text-4xl leading-[1.08] tracking-[-0.02em] text-[#1f1b16] sm:text-5xl lg:text-[56px]"
            >
              Choose your seat for the AC Theatre
            </motion.h1>
            <motion.p variants={heroItem} className="mt-6 max-w-lg font-display text-xl text-[#5e554a]">
              {eventSubtitle(event)}
            </motion.p>
            <motion.p variants={heroItem} className="mt-4 max-w-lg text-sm leading-relaxed text-[#5e554a]">
              Select a seat, add your details, and keep the QR ticket ready for the entrance
            </motion.p>
            <motion.div variants={heroItem}>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 25 }}
                onClick={() => navigate('/book')}
                className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-plum px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-plum-deep"
              >
                Book seats
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </motion.div>
            <motion.p variants={heroItem} className="mt-4 text-xs text-[#7b7266]">
              Seats are held for five minutes while you book
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex justify-center lg:justify-end"
          >
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.35, 0.6, 0.35], scale: [0.96, 1.04, 0.96] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-4 -z-10 rounded-full bg-plum/10 blur-3xl"
            />
            <TicketPreview event={event} />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16"
        >
          <EventStrip event={event} loading={loading} />
        </motion.div>
      </div>
    </section>
  )
}
