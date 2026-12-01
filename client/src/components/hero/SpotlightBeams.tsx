import type { CSSProperties } from 'react'

const beams = [
  { left: '12%', delay: '0s', width: '24vw', opacity: 0.55 },
  { left: '42%', delay: '-3s', width: '18vw', opacity: 0.7 },
  { left: '72%', delay: '-6s', width: '26vw', opacity: 0.45 },
]

export function SpotlightBeams() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {beams.map((beam, index) => (
        <div
          key={index}
          className="animate-spotlight-sway absolute -top-24 h-[130vh] origin-top"
          style={
            {
              left: beam.left,
              width: beam.width,
              opacity: beam.opacity,
              animationDelay: beam.delay,
              background:
                'linear-gradient(180deg, rgba(243,234,220,0.34) 0%, rgba(221,201,176,0.12) 42%, rgba(243,234,220,0) 88%)',
              clipPath: 'polygon(43% 0, 57% 0, 100% 100%, 0 100%)',
              filter: 'blur(14px)',
            } as CSSProperties
          }
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-plum-deep via-plum-deep/70 to-transparent" />
    </div>
  )
}
