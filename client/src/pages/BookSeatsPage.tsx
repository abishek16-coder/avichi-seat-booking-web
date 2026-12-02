import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, CalendarDays, Clock, Info, MapPin, Ticket } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AttendeeForm } from '../components/booking/AttendeeForm'
import { BookingSummaryPanel } from '../components/booking/BookingSummaryPanel'
import { ConfirmationModal } from '../components/booking/ConfirmationModal'
import { VipCodeModal } from '../components/booking/VipCodeModal'
import { AuditoriumMap } from '../components/seats/AuditoriumMap'
import { useToast } from '../components/ui/Toast'
import { useBooking } from '../context/BookingContext'
import { useHoldTimer } from '../hooks/useHoldTimer'
import { ApiError } from '../lib/api'
import { formatDate, formatTime } from '../lib/format'
import type { Booking } from '../types'

export function BookSeatsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()
  const {
    event,
    seats,
    selectedIds,
    selectedSeats,
    heldUntil,
    seatsLoading,
    error,
    sessionId,
    maxSeats,
    isHolding,
    toggleSeat,
    holdSelection,
    submitBooking,
    clearSelection,
  } = useBooking()

  const [vipModalOpen, setVipModalOpen] = useState(false)
  const [vipCode, setVipCode] = useState('')
  const [vipError, setVipError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState<Booking | null>(null)
  const timer = useHoldTimer(heldUntil)

  const hasVip = selectedSeats.some((seat) => String(seat.category).toLowerCase() === 'vip')
  const selectionKey = useMemo(() => [...selectedIds].sort().join('|'), [selectedIds])

  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (target) window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 150)
  }, [location.hash])

  useEffect(() => {
    if (hasVip && !vipCode) setVipModalOpen(true)
    if (!hasVip) {
      setVipCode('')
      setVipError(null)
    }
  }, [hasVip, vipCode])

  useEffect(() => {
    if (!selectionKey || (hasVip && !vipCode)) return
    const delay = window.setTimeout(async () => {
      const ok = await holdSelection(hasVip ? vipCode : undefined)
      if (!ok && hasVip) {
        setVipError('That VIP code was not accepted. Please try another.')
        setVipCode('')
        setVipModalOpen(true)
      }
    }, 260)
    return () => window.clearTimeout(delay)
  }, [selectionKey, hasVip, vipCode, holdSelection])

  useEffect(() => {
    if (timer.expired && selectedIds.length > 0) {
      showToast('Your seat hold expired. Please select your seats again.', 'error', 'Time is up')
      void clearSelection(false)
    }
  }, [timer.expired, selectedIds.length, clearSelection, showToast])

  const handleSubmit = async (values: { name: string; phone: string }) => {
    if (selectedIds.length === 0) {
      showToast('Select at least one seat before confirming.', 'error', 'No seats selected')
      return
    }
    if (hasVip && !vipCode) {
      setVipModalOpen(true)
      return
    }
    setSubmitting(true)
    try {
      const booking = await submitBooking({ ...values, vipCode: hasVip ? vipCode : undefined })
      setConfirmed(booking)
      setVipCode('')
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Booking could not be completed.'
      showToast(message, 'error', 'Booking failed')
      if (/vip/i.test(message) && hasVip) {
        setVipError(message)
        setVipCode('')
        setVipModalOpen(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative pb-20 pt-28 sm:pt-32">
      <div className="section-shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="group mb-5 flex w-fit items-center gap-2 text-[12px] text-oatmeal/60 transition-colors hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              Back to home
            </button>
            <p className="eyebrow">Seat booking</p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[0.98] tracking-[-0.035em] text-ivory">
              Reserve your seat
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-oatmeal/55">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
                {formatDate(event?.event_date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
                {formatTime(event?.event_time)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
                {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-oatmeal/60">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
              Free entry
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
              Max {maxSeats} seats
            </span>
          </div>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1fr)_370px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <AuditoriumMap
            id="seat-plan"
            seats={seats}
            selectedIds={selectedIds}
            sessionId={sessionId}
            onToggle={toggleSeat}
            loading={seatsLoading}
            error={error}
          />

          <div className="lg:sticky lg:top-24 lg:h-fit">
            <BookingSummaryPanel
              selectedSeats={selectedSeats}
              heldUntil={heldUntil}
              maxSeats={maxSeats}
              isHolding={isHolding}
              onClear={() => void clearSelection(true)}
              form={
                <AttendeeForm
                  onSubmit={(values) => void handleSubmit(values)}
                  submitting={submitting}
                  disabled={selectedIds.length === 0}
                />
              }
            />
          </div>
        </div>
      </div>

      <VipCodeModal
        open={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        onConfirm={(code) => {
          setVipCode(code)
          setVipError(null)
          setVipModalOpen(false)
        }}
        serverError={vipError}
      />

      <AnimatePresence>
        {confirmed && (
          <ConfirmationModal booking={confirmed} event={event} onClose={() => setConfirmed(null)} />
        )}
      </AnimatePresence>
    </main>
  )
}
