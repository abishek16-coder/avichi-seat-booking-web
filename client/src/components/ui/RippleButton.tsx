import { motion, type HTMLMotionProps } from 'framer-motion'
import { useState, type MouseEvent, type ReactNode } from 'react'

type Ripple = { id: number; x: number; y: number; size: number }

type RippleButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  children?: ReactNode
  variant?: 'primary' | 'ghost' | 'gold'
}

export function RippleButton({
  children,
  className = '',
  variant = 'primary',
  onClick,
  ...rest
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([])

  const variantClass =
    variant === 'gold'
      ? 'bg-gold text-plum-deep hover:bg-oatmeal'
      : variant === 'ghost'
        ? 'border border-oatmeal/30 bg-transparent text-oatmeal hover:border-gold hover:text-oat-light'
        : 'bg-oatmeal text-plum-deep hover:bg-oat-light'

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const id = Date.now() + Math.random()
    setRipples((current) => [
      ...current,
      { id, x: event.clientX - rect.left - size / 2, y: event.clientY - rect.top - size / 2, size },
    ])
    window.setTimeout(() => setRipples((current) => current.filter((ripple) => ripple.id !== id)), 620)
    onClick?.(event)
  }

  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={`relative overflow-hidden rounded-full px-7 py-3 text-sm font-semibold tracking-wide shadow-glow transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variantClass} ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">{children}</span>
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="pointer-events-none absolute rounded-full bg-white/45"
          style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ))}
    </motion.button>
  )
}
