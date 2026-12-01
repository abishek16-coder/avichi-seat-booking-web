import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const INTRO_KEY = 'avichi_curtain_seen'

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

export function CurtainIntro() {
  const [visible, setVisible] = useState(() => !hasSeenIntro())

  const finish = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* storage may be blocked; the curtain simply won't persist */
    }
    setVisible(false)
  }

  useEffect(() => {
    if (!visible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(finish, 1900)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(timer)
    }
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] overflow-hidden bg-plum-deep"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="presentation"
        >
          <div className="absolute inset-0 grid place-items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="text-center"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.42em] text-gold">Welcome to</p>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-wide text-oat-light text-shadow-glow sm:text-5xl">
                <span className="block text-[0.7em]">Avichi College of Arts and Science</span>
                <span className="block">AC Theatre</span>
              </h1>
              <p className="mt-3 font-body text-sm tracking-[0.28em] text-oatmeal/60">THE CURTAIN RISES</p>
            </motion.div>
          </div>

          <div
            className="animate-curtain-left absolute inset-y-0 left-0 w-1/2 border-r border-gold/30"
            style={{
              background:
                'repeating-linear-gradient(90deg, #3B0036 0px, #3B0036 28px, #4A0643 29px, #5C1A55 42px, #3B0036 44px)',
              boxShadow: '8px 0 30px rgba(0,0,0,0.55)',
            }}
          />
          <div
            className="animate-curtain-right absolute inset-y-0 right-0 w-1/2 border-l border-gold/30"
            style={{
              background:
                'repeating-linear-gradient(90deg, #3B0036 0px, #3B0036 28px, #4A0643 29px, #5C1A55 42px, #3B0036 44px)',
              boxShadow: '-8px 0 30px rgba(0,0,0,0.55)',
            }}
          />

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 rounded-full border border-oatmeal/20 px-5 py-2 text-xs uppercase tracking-[0.2em] text-oatmeal/70 transition hover:border-gold hover:text-oat-light focus-visible:ring-2 focus-visible:ring-oatmeal"
            aria-label="Skip introduction animation"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
