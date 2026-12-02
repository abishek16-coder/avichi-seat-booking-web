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
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {cards.map(({ label, value }) => (
        <div
          key={label}
          className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5"
        >
          <p className="text-[12px] text-oatmeal/50">{label}</p>
          <p className="mt-4 font-display text-[2rem] leading-none text-ivory tabular-nums">{value}</p>
        </div>
      ))}
    </div>
  )
}
