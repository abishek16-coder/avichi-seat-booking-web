const legend = [
  { label: 'Available', className: 'border-[#1f1b16]/15 bg-white' },
  { label: 'Selected', className: 'border-plum bg-plum' },
  { label: 'Booked', className: 'border-[#1f1b16]/10 bg-[#e9e3db]' },
  { label: 'VIP', className: 'border-[#8a6a3f] bg-[#f2e8d9]' },
  { label: 'Technical / Viscom', className: 'border-[#5e554a] bg-[#e7e1da]' },
  { label: 'Blocked', className: 'striped-blocked border-[#1f1b16]/15' },
]

export function SeatLegend() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Seat legend">
      {legend.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2 text-xs text-[#5e554a]">
          <span className={`h-3.5 w-3.5 rounded-t-md border ${item.className}`} aria-hidden="true" />
          {item.label}
        </span>
      ))}
    </div>
  )
}
