import { motion } from 'framer-motion'

export function StageBar() {
  return (
    <div className="relative mx-auto mb-10 w-full max-w-3xl" aria-label="Stage">
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-4 left-1/2 h-16 w-3/4 -translate-x-1/2 rounded-full bg-plum/10 blur-2xl"
      />
      <motion.div
        initial={{ opacity: 0, scaleX: 0.92 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto h-16 rounded-t-[50%] border border-b-0 border-[#1f1b16]/15 bg-gradient-to-b from-[#f4f0ea] to-[#faf8f5]"
      />
      <p className="mt-3 text-center font-display text-sm text-[#5e554a]">Stage</p>
    </div>
  )
}
