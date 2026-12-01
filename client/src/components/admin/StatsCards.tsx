import { TOTAL_SEATS, type AdminStats } from '../../types'

export function StatsCards({ stats }: { stats: AdminStats | null }) {
  const cards = [
    { label: 'Total seats', value: stats?.total ?? TOTAL_SEATS },
    { label: 'Booked', value: stats?.booked ?? 0 },
    { label: 'Available', value: stats?.available ?? TOTAL_SEATS },
    { label: 'VIP', value: stats?.vip ?? 0 },
    { label: 'Tech / Viscom', value: stats?.tech ?? 0 },
    { label: 'Blocked', value: stats?.blocked ?? 0 },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map(({ label, value }) => (
        <div key={label} className="rounded-xl border border-[#1f1b16]/10 bg-[#faf8f5] p-6">
          <p className="text-sm text-[#5e554a]">{label}</p>
          <p className="mt-3 font-display text-3xl text-[#1f1b16] tabular-nums">{value}</p>
        </div>
      ))}
    </div>
  )
}
