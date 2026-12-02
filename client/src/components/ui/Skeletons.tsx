export function SeatMapSkeleton() {
  return (
    <div className="relative w-full" aria-label="Loading seat plan" role="status">
      <div className="mx-auto mb-10 h-12 w-2/3 rounded-t-full bg-white/[0.05]" />
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center justify-center gap-2">
            <span className="mr-2 h-3 w-3 rounded text-[10px] text-transparent">A</span>
            {Array.from({ length: 14 }).map((__, seatIndex) => (
              <div
                key={seatIndex}
                className={`h-7 w-7 rounded-t-lg sm:h-8 sm:w-8 ${
                  seatIndex % 3 === 0 ? 'bg-white/[0.06]' : 'bg-white/[0.035]'
                }`}
                style={{ marginLeft: seatIndex === 8 ? '2.25rem' : undefined }}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading the auditorium seat map…</span>
    </div>
  )
}

export function SummarySkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading booking summary">
      <div className="h-5 w-32 rounded bg-white/[0.06]" />
      <div className="h-24 rounded-xl bg-white/[0.04]" />
      <div className="h-11 rounded-lg bg-white/[0.04]" />
      <div className="h-11 rounded-lg bg-white/[0.04]" />
      <div className="h-11 rounded-lg bg-white/[0.06]" />
      <span className="sr-only">Loading booking summary…</span>
    </div>
  )
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading data">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-28 rounded-2xl border border-white/10 bg-white/[0.035]" />
      ))}
    </div>
  )
}

export function LineSkeleton({ className = '' }: { className?: string }) {
  return <div className={`rounded bg-white/[0.09] ${className}`} aria-hidden="true" />
}
