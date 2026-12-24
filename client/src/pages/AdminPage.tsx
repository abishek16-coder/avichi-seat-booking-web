import { LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AdminLogin } from '../components/admin/AdminLogin'
import { AdminSeatManager } from '../components/admin/AdminSeatManager'
import { BookingsTable, type BookingFilters } from '../components/admin/BookingsTable'
import { EventSettingsForm } from '../components/admin/EventSettingsForm'
import { ExportButton } from '../components/admin/ExportButton'
import { StatsCards } from '../components/admin/StatsCards'
import { CardSkeleton } from '../components/ui/Skeletons'
import { useToast } from '../components/ui/Toast'
import { useAuth } from '../context/AuthContext'
import { useBooking } from '../context/BookingContext'
import { api, ApiError } from '../lib/api'
import type { AdminStats, Booking, EventInfo, Seat } from '../types'

export function AdminPage() {
  const { isAuthenticated, logout } = useAuth()
  const { setEvent } = useBooking()
  const { showToast } = useToast()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [seats, setSeats] = useState<Seat[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [adminEvent, setAdminEvent] = useState<EventInfo | null>(null)
  const [filters, setFilters] = useState<BookingFilters>({ q: '', category: 'all', row: 'all' })
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const controller = new AbortController()
    const [statsResult, seatsResult, bookingsResult, eventResult] = await Promise.allSettled([
      api.adminStats(controller.signal),
      api.adminSeats(controller.signal),
      api.adminBookings(controller.signal),
      api.adminEvent(controller.signal),
    ])
    if (statsResult.status === 'fulfilled') setStats(statsResult.value)
    if (seatsResult.status === 'fulfilled') setSeats(seatsResult.value)
    if (bookingsResult.status === 'fulfilled') setBookings(bookingsResult.value)
    if (eventResult.status === 'fulfilled') setAdminEvent(eventResult.value)

    const failure = [statsResult, seatsResult, bookingsResult, eventResult].find((result) => result.status === 'rejected')
    if (failure && failure.status === 'rejected') {
      const err = failure.reason
      const message = err instanceof ApiError ? err.message : 'The admin service is unavailable.'
      showToast(message, 'error', 'Could not load dashboard')
    }
    setLoading(false)
  }, [showToast])

  useEffect(() => {
    if (isAuthenticated) void refresh()
  }, [isAuthenticated, refresh])

  if (!isAuthenticated) return <AdminLogin />

  return (
    <main className="relative pb-20 pt-28 sm:pt-32">
      <div className="section-shell">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="eyebrow">Admin desk</p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98] tracking-[-0.035em] text-ivory">
              Run the evening
            </h1>
            <p className="mt-3 max-w-xl text-sm text-oatmeal/50">
              Manage seat allocations, attendee records, and event details for the AC Theatre.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExportButton filters={filters} />
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 text-[12px] text-oatmeal/70 transition-colors hover:border-champagne/40 hover:text-ivory"
            >
              <RefreshCw className={`h-4 w-4 text-champagne/60 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                logout()
                showToast('You have been signed out.', 'info', 'Admin desk')
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/[0.04] px-4 py-2.5 text-[12px] text-red-300 transition-colors hover:bg-red-400/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>

        <div className="mt-8">
          {loading && !stats ? <CardSkeleton count={6} /> : <StatsCards stats={stats} />}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <AdminSeatManager seats={seats} onChanged={refresh} />
          <EventSettingsForm
            event={adminEvent}
            onSaved={(saved) => {
              setAdminEvent(saved)
              setEvent(saved)
            }}
          />
        </div>

        <div className="mt-6">
          <BookingsTable bookings={bookings} onFiltersChange={setFilters} onChanged={refresh} />
        </div>

        <p className="mt-8 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-oatmeal/40">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Admin access uses a bearer token
        </p>
      </div>
    </main>
  )
}
