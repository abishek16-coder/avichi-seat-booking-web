const legend = [
  { label: 'Available', className: 'border-white/25 bg-white/[0.04]' },
  { label: 'Selected', className: 'border-champagne bg-champagne' },
  { label: 'Booked', className: 'border-white/[0.06] bg-white/[0.03]' },
  { label: 'Reserved', className: 'striped-blocked border-white/10' },
]

export function SeatLegend() {
  return (
    <div
      className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-t border-white/[0.06] pt-6"
      aria-label="Seat legend"
    >
      {legend.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2 text-[11px] text-oatmeal/50">
          <span className={`h-3 w-3 rounded-t-md border ${item.className}`} aria-hidden="true" />
          {item.label}
        </span>
      ))}
    </div>
  )
}
