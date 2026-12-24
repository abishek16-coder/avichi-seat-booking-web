const legend = [
  { label: 'Available', symbol: '1', className: 'border-white/25 bg-white/[0.04]' },
  { label: 'Selected', symbol: '✓', className: 'border-champagne bg-champagne text-black' },
  { label: 'Held', symbol: '◐', className: 'border-white/10 bg-white/[0.06]' },
  { label: 'Booked', symbol: '✕', className: 'border-white/[0.06] bg-white/[0.03]' },
  { label: 'VIP (code)', symbol: 'V', className: 'border-gold/50 bg-gold/[0.12]' },
  { label: 'Blocked / Tech', symbol: '—', className: 'striped-blocked border-white/10' },
]
export function SeatLegend() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-t border-white/[0.06] pt-6" aria-label="Seat legend">
      {legend.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2 text-[11px] text-oatmeal/70">
          <span className={`grid h-5 w-5 place-items-center rounded-t-md border text-[10px] ${item.className}`} aria-hidden="true">{item.symbol}</span>
          {item.label}
        </span>
      ))}
    </div>
  )
}
