import confetti from 'canvas-confetti'
import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, Info, Sparkles } from 'lucide-react'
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
      void confetti({
        particleCount: 140,
        spread: 78,
        startVelocity: 42,
        origin: { y: 0.58 },
        colors: ['#3B0036', '#B89B72', '#DDC9B0', '#F3EADC', '#5C1A55'],
        disableForReducedMotion: true,
      })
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
    <main className="section-shell py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-plum/60 transition hover:text-plum"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to home
          </button>
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-plum">Seat booking</p>
          <h1 className="mt-2 font-display text-4xl text-plum-deep sm:text-5xl">Reserve your evening</h1>
          <p className="mt-2 max-w-2xl text-sm text-plum/70">
            {event?.name ?? 'Avichi College of Arts and Science AC Theatre'} · {formatDate(event?.event_date)} at {formatTime(event?.event_time)} ·{' '}
            {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="pill border-plum/20 bg-plum/5 text-plum">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Free Entry
          </span>
          <span className="pill border-plum/20 bg-plum/5 text-plum">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Max {maxSeats} seats
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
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
