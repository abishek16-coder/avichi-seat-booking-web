export type SeatRow = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J'
export type SeatSide = 'left' | 'right'
export type SeatCategory = 'general' | 'vip' | 'tech' | 'blocked'
export type SeatStatus = 'available' | 'held' | 'booked' | 'blocked'

export interface Seat {
  id: string
  row: SeatRow | string
  side: SeatSide | string
  number: number
  category: SeatCategory | string
  status: SeatStatus | string
  held_by?: string | null
  held_until?: string | null
  booked_by?: string | null
  label?: string
}

export interface EventInfo {
  name: string
  tagline?: string
  event_date?: string
  event_time?: string
  venue?: string
  max_seats_per_booking?: number
  vip_access_code?: string
  description?: string
  [key: string]: unknown
}

export interface Booking {
  id: string
  name: string
  phone: string
  seatIds: string[]
  seatNumbers?: string[]
  seats?: string[] | Seat[]
  categories?: Array<SeatCategory | string>
  booking_type?: string
  category?: SeatCategory | string
  createdAt?: string
  created_at?: string | number
  vip?: boolean
  tech?: boolean
  [key: string]: unknown
}

export interface AdminStats {
  total: number
  booked: number
  available: number
  vip: number
  tech: number
  blocked: number
  general?: number
  held?: number
}

export interface HoldResponse {
  ok?: boolean
  sessionId?: string
  heldUntil?: string
  held_until?: string
  expiresAt?: string
  expires_at?: string
  seats?: Seat[]
}

export interface BookingPayload {
  name: string
  phone: string
  seatIds: string[]
  sessionId: string
  vipCode?: string
}

export interface AdminSeatUpdate {
  action: 'assign' | 'release' | 'block' | 'unblock'
  category?: SeatCategory
  name?: string
  phone?: string
}

export const SEAT_ROWS: SeatRow[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
export const LEFT_SEATS = 8
export const RIGHT_SEATS = 6
export const TOTAL_SEATS = SEAT_ROWS.length * (LEFT_SEATS + RIGHT_SEATS)
export const DEFAULT_MAX_SEATS = 6
