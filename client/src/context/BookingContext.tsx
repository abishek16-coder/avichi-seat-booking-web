import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, ApiError } from '../lib/api'
import { getSessionId } from '../lib/session'
import { DEFAULT_MAX_SEATS, type Booking, type EventInfo, type Seat } from '../types'
import { useToast } from '../components/ui/Toast'
import { useSocket } from './SocketContext'

type BookingContextValue = {
  event: EventInfo | null
  seats: Seat[]
  selectedIds: string[]
  selectedSeats: Seat[]
  heldUntil: string | null
  loading: boolean
  seatsLoading: boolean
  error: string | null
  sessionId: string
  maxSeats: number
  isHolding: boolean
  refresh: () => Promise<void>
  refreshSeats: () => Promise<void>
  setEvent: (event: EventInfo) => void
  toggleSeat: (seat: Seat) => boolean
  clearSelection: (shouldRelease?: boolean) => Promise<void>
  holdSelection: (vipCode?: string) => Promise<boolean>
  submitBooking: (input: { name: string; phone: string; vipCode?: string }) => Promise<Booking>
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function isSeatSelectable(seat: Seat, sessionId: string): boolean {
  const status = String(seat.status ?? 'available').toLowerCase()
  const category = String(seat.category ?? 'general').toLowerCase()
  if (category === 'blocked' || status === 'blocked' || status === 'booked') return false
  if (seat.held_by && String(seat.held_by) !== sessionId) return false
  return true
}

function readHeldUntil(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null
  const record = payload as Record<string, unknown>
  const value = record.heldUntil ?? record.held_until ?? record.expiresAt ?? record.expires_at
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  return null
}

function extractSeatArray(payload: unknown): Seat[] | null {
  if (Array.isArray(payload)) return payload as Seat[]
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    if (Array.isArray(record.seats)) return record.seats as Seat[]
  }
  return null
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast()
  const { subscribe } = useSocket()
  const sessionId = useMemo(() => getSessionId(), [])

  const [event, setEvent] = useState<EventInfo | null>(null)
  const [seats, setSeats] = useState<Seat[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [heldUntil, setHeldUntil] = useState<string | null>(null)
  const [eventLoading, setEventLoading] = useState(true)
  const [seatsLoading, setSeatsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isHolding, setIsHolding] = useState(false)

  const maxSeats = event?.max_seats_per_booking && event.max_seats_per_booking > 0
    ? event.max_seats_per_booking
    : DEFAULT_MAX_SEATS

  const refreshSeats = useCallback(async () => {
    setSeatsLoading(true)
    try {
      const next = await api.getSeats()
      setSeats(next)
      setError(null)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'The seat plan could not be loaded.'
      setError(message)
      showToast(message, 'error', 'Seat plan unavailable')
    } finally {
      setSeatsLoading(false)
    }
  }, [showToast])

  const refresh = useCallback(async () => {
    setEventLoading(true)
    setSeatsLoading(true)
    const controller = new AbortController()
    const [eventResult, seatsResult] = await Promise.allSettled([
      api.getCurrentEvent(controller.signal),
      api.getSeats(controller.signal),
    ])

    if (eventResult.status === 'fulfilled') setEvent(eventResult.value)
    else setEvent(null)

    if (seatsResult.status === 'fulfilled') setSeats(seatsResult.value)
    else setSeats([])

    const failure = [eventResult, seatsResult].find((result) => result.status === 'rejected')
    if (failure && failure.status === 'rejected') {
      const err = failure.reason
      const message = err instanceof ApiError ? err.message : 'The booking service is unavailable.'
      setError(message)
      showToast(message, 'error', 'Connection problem')
    } else {
      setError(null)
    }

    setEventLoading(false)
    setSeatsLoading(false)
  }, [showToast])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const updateSeats = (payload: unknown) => {
      const next = extractSeatArray(payload)
      if (!next) return
      setSeats((current) => {
        const byId = new Map(current.map((seat) => [seat.id, seat]))
        next.forEach((seat) => byId.set(seat.id, seat))
        return Array.from(byId.values())
      })
    }
    const updateEvent = (payload: unknown) => {
      if (payload && typeof payload === 'object') setEvent(payload as EventInfo)
    }
    const refreshNow = () => void refreshSeats()

    const unsubscribers = [
      // The server emits `seat:update`; the plurals are kept as defensive aliases.
      subscribe('seat:update', updateSeats),
      subscribe('seats:update', updateSeats),
      subscribe('seats:changed', updateSeats),
      subscribe('hold:expired', updateSeats),
      subscribe('hold:released', refreshNow),
      subscribe('booking:created', refreshNow),
      subscribe('event:update', updateEvent),
    ]
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [subscribe, refreshSeats])

  const selectedSeats = useMemo(
    () => selectedIds.map((id) => seats.find((seat) => seat.id === id)).filter((seat): seat is Seat => Boolean(seat)),
    [selectedIds, seats],
  )

  const toggleSeat = useCallback(
    (seat: Seat) => {
      if (!isSeatSelectable(seat, sessionId)) return false
      const isSelected = selectedIds.includes(seat.id)
      if (!isSelected && selectedIds.length >= maxSeats) {
        showToast(`You can select up to ${maxSeats} seats in one booking.`, 'error', 'Seat limit reached')
        return false
      }
      setSelectedIds((current) =>
        current.includes(seat.id) ? current.filter((id) => id !== seat.id) : [...current, seat.id],
      )
      if (isSelected) {
        setHeldUntil(null)
        void api.releaseSeats({ seatIds: [seat.id], sessionId }).catch(() => undefined)
      }
      return true
    },
    [maxSeats, selectedIds, sessionId, showToast],
  )

  const clearSelection = useCallback(
    async (shouldRelease = true) => {
      const ids = selectedIds.slice()
      setSelectedIds([])
      setHeldUntil(null)
      if (shouldRelease && ids.length > 0) {
        try {
          await api.releaseSeats({ seatIds: ids, sessionId })
        } catch {
          /* releasing is best-effort; the hold expires on the server anyway */
        }
      }
    },
    [selectedIds, sessionId],
  )

  const holdSelection = useCallback(
    async (vipCode?: string): Promise<boolean> => {
      if (selectedIds.length === 0) return false
      setIsHolding(true)
      try {
        const response = await api.holdSeats({ seatIds: selectedIds, sessionId, vipCode })
        const until = readHeldUntil(response)
        if (until) setHeldUntil(until)
        if (response.seats?.length) {
          setSeats((current) => {
            const byId = new Map(current.map((seat) => [seat.id, seat]))
            response.seats?.forEach((seat) => byId.set(seat.id, seat))
            return Array.from(byId.values())
          })
        } else {
          setSeats((current) =>
            current.map((seat) =>
              selectedIds.includes(seat.id)
                ? { ...seat, status: 'held', held_by: sessionId, held_until: until ?? seat.held_until }
                : seat,
            ),
          )
        }
        return true
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Could not hold these seats.'
        showToast(message, 'error', 'Hold failed')
        return false
      } finally {
        setIsHolding(false)
      }
    },
    [selectedIds, sessionId, showToast],
  )

  const submitBooking = useCallback(
    async (input: { name: string; phone: string; vipCode?: string }) => {
      const booking = await api.createBooking({
        name: input.name.trim(),
        phone: input.phone.trim(),
        seatIds: selectedIds,
        sessionId,
        vipCode: input.vipCode,
      })
      setSelectedIds([])
      setHeldUntil(null)
      void refreshSeats()
      return booking
    },
    [selectedIds, sessionId, refreshSeats],
  )

  const value = useMemo<BookingContextValue>(
    () => ({
      event,
      seats,
      selectedIds,
      selectedSeats,
      heldUntil,
      loading: eventLoading,
      seatsLoading,
      error,
      sessionId,
      maxSeats,
      isHolding,
      refresh,
      refreshSeats,
      setEvent,
      toggleSeat,
      clearSelection,
      holdSelection,
      submitBooking,
    }),
    [
      event,
      seats,
      selectedIds,
      selectedSeats,
      heldUntil,
      eventLoading,
      seatsLoading,
      error,
      sessionId,
      maxSeats,
      isHolding,
      refresh,
      refreshSeats,
      toggleSeat,
      clearSelection,
      holdSelection,
      submitBooking,
    ],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext)
  if (!context) throw new Error('useBooking must be used inside BookingProvider')
  return context
}
