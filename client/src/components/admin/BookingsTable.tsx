import { Search, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { bookingSeatIds, formatDate } from '../../lib/format'
import { SEAT_ROWS, type Booking } from '../../types'

type CategoryFilter = 'all' | 'general' | 'vip' | 'tech'

export type BookingFilters = {
  q: string
  category: CategoryFilter
  row: string
}

function bookingCategory(booking: Booking): Exclude<CategoryFilter, 'all'> {
  const value = String(booking.category ?? '').toLowerCase()
  if (value === 'vip' || booking.vip) return 'vip'
  if (value === 'tech' || value === 'viscom' || booking.tech) return 'tech'
  return 'general'
}

export function BookingsTable({
  bookings,
  onFiltersChange,
}: {
  bookings: Booking[]
  onFiltersChange?: (filters: BookingFilters) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [row, setRow] = useState<'all' | string>('all')

  useEffect(() => {
    onFiltersChange?.({ q: query.trim(), category, row })
  }, [query, category, row, onFiltersChange])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return bookings.filter((booking) => {
      const ids = bookingSeatIds(booking)
      const matchesQuery =
        !needle ||
        booking.name.toLowerCase().includes(needle) ||
        booking.phone.toLowerCase().includes(needle) ||
        booking.id.toLowerCase().includes(needle) ||
        ids.some((id) => id.toLowerCase().includes(needle))
      const matchesCategory = category === 'all' || bookingCategory(booking) === category
      const matchesRow = row === 'all' || ids.some((id) => id.toUpperCase().startsWith(row))
      return matchesQuery && matchesCategory && matchesRow
    })
  }, [bookings, query, category, row])

  return (
    <section className="rounded-xl border border-[#1f1b16]/10 bg-white p-6" aria-labelledby="bookings-table-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="bookings-table-title" className="font-display text-2xl text-[#1f1b16]">Bookings</h2>
          <p className="mt-1 text-sm text-[#5e554a] tabular-nums">
            {filtered.length} of {bookings.length} records
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b7266]" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, phone, ID, seat"
              aria-label="Search bookings"
              className="w-56 rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 pl-9 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20"
            />
          </div>
          <select value={category} onChange={(event) => setCategory(event.target.value as CategoryFilter)} aria-label="Filter by category" className="w-auto rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20">
            <option value="all">All categories</option>
            <option value="general">General</option>
            <option value="vip">VIP</option>
            <option value="tech">Tech / Viscom</option>
          </select>
          <select value={row} onChange={(event) => setRow(event.target.value)} aria-label="Filter by row" className="w-auto rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20">
            <option value="all">All rows</option>
            {SEAT_ROWS.map((seatRow) => <option key={seatRow} value={seatRow}>Row {seatRow}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-[#faf8f5]">
            <tr className="border-b border-[#1f1b16]/10 text-xs font-medium text-[#5e554a]">
              <th className="whitespace-nowrap px-3 py-3">Booking ID</th>
              <th className="whitespace-nowrap px-3 py-3">Attendee</th>
              <th className="whitespace-nowrap px-3 py-3">Phone</th>
              <th className="whitespace-nowrap px-3 py-3">Seats</th>
              <th className="whitespace-nowrap px-3 py-3">Category</th>
              <th className="whitespace-nowrap px-3 py-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((booking) => {
              const categoryValue = bookingCategory(booking)
              const created = booking.createdAt ?? booking.created_at
              return (
                <tr key={booking.id} className="border-b border-[#1f1b16]/10 text-[#5e554a] transition-colors hover:bg-[#faf8f5]">
                  <td className="px-3 py-3 font-mono text-xs text-[#1f1b16]">{booking.id}</td>
                  <td className="px-3 py-3 font-medium text-[#1f1b16]">{booking.name}</td>
                  <td className="px-3 py-3 tabular-nums">{booking.phone}</td>
                  <td className="px-3 py-3 tabular-nums">{bookingSeatIds(booking).join(', ') || '—'}</td>
                  <td className={`px-3 py-3 ${categoryValue === 'vip' ? 'text-plum' : ''}`}>
                    {categoryValue === 'tech' ? 'Tech / Viscom' : categoryValue === 'vip' ? 'VIP' : 'General'}
                  </td>
                  <td className="px-3 py-3 text-xs text-[#5e554a] tabular-nums">{created ? formatDate(typeof created === 'number' ? new Date(created).toISOString() : created) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-[#7b7266]">
            <Users className="h-[18px] w-[18px] text-[#7b7266]" aria-hidden="true" />
            <p className="text-sm">No bookings match these filters.</p>
          </div>
        )}
      </div>
    </section>
  )
}
