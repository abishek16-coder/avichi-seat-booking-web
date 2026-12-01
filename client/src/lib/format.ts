import type { Booking, EventInfo, Seat } from '../types'

export function formatDate(value?: string): string {
  if (!value) return 'To be announced'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatShortDate(value?: string): string {
  if (!value) return 'TBA'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTime(value?: string): string {
  if (!value) return 'TBA'
  if (/^\d{1,2}:\d{2}\s?(am|pm)$/i.test(value)) return value.toUpperCase()
  const [hours, minutes] = value.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`
}

export function seatLabel(seat: Pick<Seat, 'row' | 'number'>): string {
  return `${seat.row}${seat.number}`
}

export function seatList(seats: Seat[]): string {
  return seats.map(seatLabel).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join(', ')
}

export function bookingSeatIds(booking: Booking): string[] {
  if (Array.isArray(booking.seatIds) && booking.seatIds.length > 0) return booking.seatIds
  if (Array.isArray(booking.seatNumbers) && booking.seatNumbers.length > 0) return booking.seatNumbers
  if (Array.isArray(booking.seats)) {
    return booking.seats.map((seat) => (typeof seat === 'string' ? seat : seat.id))
  }
  return []
}

export function countdown(seconds: number): string {
  if (seconds <= 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function eventSubtitle(event: EventInfo | null): string {
  if (!event) return 'An evening of theatre, talent and tradition.'
  return event.tagline || event.description || 'An evening of theatre, talent and tradition.'
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function safeFileName(value: string): string {
  return value.replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'ticket'
}

export function ticketPayload(booking: Booking, event: EventInfo | null): string {
  return JSON.stringify({
    type: 'avichi-theatre-e-ticket',
    bookingId: booking.id,
    event: event?.name ?? 'Avichi College of Arts and Science AC Theatre',
    date: event?.event_date ?? null,
    venue: event?.venue ?? null,
    name: booking.name,
    phone: booking.phone,
    seats: bookingSeatIds(booking),
  })
}
