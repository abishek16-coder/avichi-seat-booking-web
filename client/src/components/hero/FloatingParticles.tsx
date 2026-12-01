import { useMemo, type CSSProperties } from 'react'

const COUNT = 26

export function FloatingParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, index) => {
        const left = 4 + ((index * 37) % 92)
        const top = 20 + ((index * 53) % 75)
        const size = index % 5 === 0 ? 4 : index % 3 === 0 ? 3 : 2
        return {
          left: `${left}%`,
          top: `${top}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--drift-x': `${((index % 7) - 3) * 11}px`,
          '--duration': `${7 + (index % 6) * 1.4}s`,
          '--delay': `${-(index % 9) * 1.1}s`,
        } as CSSProperties
      }),
    [],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {particles.map((style, index) => (
        <span
          key={index}
          className="animate-particle absolute rounded-full bg-oat-light/70 shadow-[0_0_8px_rgba(243,234,220,0.8)]"
          style={style}
        />
      ))}
    </div>
  )
}
