export function SeatMapSkeleton() {
  return (
    <div className="w-full" aria-label="Loading seat plan" role="status">
      <div className="mx-auto mb-10 h-12 w-2/3 rounded-t-full bg-[#f4f0ea]" />
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center justify-center gap-2">
            <span className="mr-2 h-3 w-3 rounded text-[10px] text-transparent">A</span>
            {Array.from({ length: 14 }).map((__, seatIndex) => (
              <div
                key={seatIndex}
                className={`h-7 w-7 rounded-t-lg sm:h-8 sm:w-8 ${
                  seatIndex % 3 === 0 ? 'bg-[#f4f0ea]' : 'bg-[#e9e3db]'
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
      <div className="h-5 w-32 rounded bg-[#e9e3db]" />
      <div className="h-24 rounded-xl bg-[#f4f0ea]" />
      <div className="h-11 rounded-lg bg-[#f4f0ea]" />
      <div className="h-11 rounded-lg bg-[#f4f0ea]" />
      <div className="h-11 rounded-lg bg-[#e9e3db]" />
      <span className="sr-only">Loading booking summary…</span>
    </div>
  )
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading data">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-28 rounded-xl border border-[#1f1b16]/10 bg-[#faf8f5]" />
      ))}
    </div>
  )
}

export function LineSkeleton({ className = '' }: { className?: string }) {
  return <div className={`rounded bg-[#e9e3db] ${className}`} aria-hidden="true" />
}
