import type { ReactNode } from 'react'

type TooltipProps = {
  label: string
  children: ReactNode
  side?: 'top' | 'bottom'
  className?: string
}

export function Tooltip({ label, children, side = 'top', className = '' }: TooltipProps) {
  const position = side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
  return (
    <span className={`group relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#1b1718] px-2.5 py-1.5 text-[11px] text-ivory opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 ${position}`}
      >
        {label}
      </span>
    </span>
  )
}
