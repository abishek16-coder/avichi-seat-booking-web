import type {
  AdminSeatUpdate,
  AdminStats,
  Booking,
  BookingPayload,
  EventInfo,
  HoldResponse,
  Seat,
} from '../types'

const TOKEN_KEY = 'avichi_admin_token'

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status = 0, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* localStorage can be disabled; auth simply won't persist */
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  auth?: boolean
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, auth = false } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getAdminToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error
    throw new ApiError('Cannot reach the booking server. Please try again in a moment.', 0, error)
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json') ? await response.json().catch(() => null) : await response.text().catch(() => '')

  if (!response.ok) {
    if (auth && response.status === 401) {
      setAdminToken(null)
      window.dispatchEvent(new Event('avichi:admin-unauthorized'))
    }
    let message = `Request failed (${response.status})`
    if (typeof payload === 'object' && payload !== null) {
      const record = payload as Record<string, unknown>
      const candidate = record.message ?? record.error ?? record.detail
      if (typeof candidate === 'string' && candidate.trim()) message = candidate
    } else if (typeof payload === 'string' && payload.trim()) {
      message = payload.slice(0, 180)
    }
    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}

function unwrap<T>(payload: unknown, fallback?: T): T {
  if (payload && typeof payload === 'object') {
    const data = payload as Record<string, unknown>
    if ('data' in data && data.data && typeof data.data === 'object') return data.data as T
  }
  return (payload ?? fallback) as T
}

function seatIdsFrom(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object' && 'id' in item) return String((item as { id: unknown }).id)
        return ''
      })
      .filter(Boolean)
  }
  return []
}

/** The API returns snake_case bookings and a `{ booking, ... }` envelope on create/lookup. */
function normalizeBooking(value: unknown): Booking {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const categories = seatIdsFrom(raw.categories)
  const seats = raw.seats
  const seatIds = seatIdsFrom(raw.seatIds ?? raw.seatNumbers ?? raw.seat_ids ?? seats)
  const categoryValue =
    typeof raw.category === 'string'
      ? raw.category
      : categories.includes('vip')
        ? 'vip'
        : categories.includes('tech')
          ? 'tech'
          : 'general'
  const created = raw.createdAt ?? raw.created_at

  return {
    ...raw,
    id: String(raw.id ?? raw.bookingId ?? ''),
    name: String(raw.name ?? ''),
    phone: String(raw.phone ?? ''),
    seatIds,
    seatNumbers: seatIdsFrom(raw.seatNumbers).length ? seatIdsFrom(raw.seatNumbers) : seatIds,
    seats: Array.isArray(seats) ? (seats as Seat[]) : undefined,
    categories: categories.length ? categories : undefined,
    category: categoryValue,
    createdAt:
      typeof created === 'number'
        ? new Date(created).toISOString()
        : typeof created === 'string'
          ? created
          : undefined,
  } as Booking
}

function bookingFromPayload(payload: unknown): Booking {
  const source = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>
  const nested = source.booking && typeof source.booking === 'object' ? source.booking : payload
  return normalizeBooking(nested)
}

function extractToken(payload: unknown): string {
  const source = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>
  const inner = (source.data && typeof source.data === 'object' ? source.data : {}) as Record<string, unknown>
  const token = source.token ?? source.accessToken ?? source.access_token ?? inner.token ?? inner.accessToken
  if (typeof token !== 'string' || !token) throw new ApiError('The server did not return an admin token.', 200)
  return token
}

export const api = {
  getCurrentEvent: async (signal?: AbortSignal): Promise<EventInfo> => {
    const payload = await request<unknown>('/events/current', { signal })
    const event = unwrap<EventInfo>(payload)
    if (!event || typeof event !== 'object') throw new ApiError('Event details are unavailable right now.', 503)
    return event
  },

  getSeats: async (signal?: AbortSignal): Promise<Seat[]> => {
    const { getSessionId } = await import('./session')
    const payload = await request<unknown>(`/seats?sessionId=${encodeURIComponent(getSessionId())}`, { signal })
    const unwrapped = unwrap<unknown>(payload)
    if (Array.isArray(unwrapped)) return unwrapped as Seat[]
    if (unwrapped && typeof unwrapped === 'object') {
      const record = unwrapped as Record<string, unknown>
      if (Array.isArray(record.seats)) return record.seats as Seat[]
    }
    throw new ApiError('The seat plan is unavailable right now.', 503)
  },

  holdSeats: async (input: {
    seatIds: string[]
    sessionId: string
    vipCode?: string
  }): Promise<HoldResponse> => {
    const payload = await request<unknown>('/seats/hold', { method: 'POST', body: input })
    return (unwrap<HoldResponse>(payload) ?? {}) as HoldResponse
  },

  releaseSeats: async (input: { seatIds: string[]; sessionId: string }): Promise<void> => {
    await request('/seats/release', { method: 'POST', body: input })
  },

  createBooking: async (input: BookingPayload): Promise<Booking> => {
    const payload = await request<unknown>('/bookings', { method: 'POST', body: input })
    const booking = bookingFromPayload(unwrap<unknown>(payload))
    if (!booking.id) throw new ApiError('Booking could not be confirmed. Please try again.', 502)
    return booking
  },


  adminLogin: async (username: string, password: string): Promise<string> => {
    const payload = await request<unknown>('/admin/login', {
      method: 'POST',
      body: { username, password },
      auth: false,
    })
    return extractToken(payload)
  },

  adminStats: async (signal?: AbortSignal): Promise<AdminStats> => {
    const payload = await request<unknown>('/admin/stats', { signal, auth: true })
    return unwrap<AdminStats>(payload)
  },

  adminSeats: async (signal?: AbortSignal): Promise<Seat[]> => {
    const payload = await request<unknown>('/admin/seats', { signal, auth: true })
    const unwrapped = unwrap<unknown>(payload)
    if (Array.isArray(unwrapped)) return unwrapped as Seat[]
    if (unwrapped && typeof unwrapped === 'object') {
      const record = unwrapped as Record<string, unknown>
      if (Array.isArray(record.seats)) return record.seats as Seat[]
    }
    return []
  },

  adminBookings: async (signal?: AbortSignal): Promise<Booking[]> => {
    const payload = await request<unknown>('/admin/bookings', { signal, auth: true })
    const unwrapped = unwrap<unknown>(payload)
    const list = Array.isArray(unwrapped)
      ? unwrapped
      : unwrapped && typeof unwrapped === 'object' && Array.isArray((unwrapped as Record<string, unknown>).bookings)
        ? ((unwrapped as Record<string, unknown>).bookings as unknown[])
        : []
    return list.map(normalizeBooking)
  },

  adminUpdateSeat: async (seatId: string, update: AdminSeatUpdate): Promise<Seat | void> => {
    const payload = await request<unknown>(`/admin/seats/${encodeURIComponent(seatId)}`, {
      method: 'PATCH',
      body: update,
      auth: true,
    })
    return unwrap<Seat | undefined>(payload)
  },

  adminSaveEvent: async (settings: Partial<EventInfo>): Promise<EventInfo> => {
    const payload = await request<unknown>('/admin/event', {
      method: 'PUT',
      body: settings,
      auth: true,
    })
    return unwrap<EventInfo>(payload)
  },

  adminEvent: async (signal?: AbortSignal): Promise<EventInfo> => {
    const payload = await request<unknown>('/admin/event', { signal, auth: true })
    return unwrap<EventInfo>(payload)
  },

  adminCancelBooking: async (id: string): Promise<void> => {
    await request(`/admin/bookings/${encodeURIComponent(id)}/cancel`, { method: 'POST', body: {}, auth: true })
  },

  adminExport: async (
    format: 'csv' | 'xlsx',
    filters: { q?: string; category?: string; row?: string } = {},
  ): Promise<{ blob: Blob; filename: string }> => {
    const token = getAdminToken()
    const headers: Record<string, string> = { Accept: '*/*' }
    if (token) headers.Authorization = `Bearer ${token}`

    const params = new URLSearchParams({ format })
    if (filters.q?.trim()) params.set('q', filters.q.trim())
    if (filters.category && filters.category !== 'all') params.set('category', filters.category)
    if (filters.row && filters.row !== 'all') params.set('row', filters.row)

    const response = await fetch(`/api/admin/bookings/export?${params.toString()}`, { headers })
    if (!response.ok) {
      let message = `Export failed (${response.status})`
      const text = await response.text().catch(() => '')
      if (text) {
        try {
          const parsed = JSON.parse(text) as { message?: string; error?: string }
          message = parsed.message ?? parsed.error ?? message
        } catch {
          message = text.slice(0, 120)
        }
      }
      throw new ApiError(message, response.status)
    }

    const blob = await response.blob()
    const disposition = response.headers.get('content-disposition') ?? ''
    const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)
    const filename = match?.[1] || `avichi-bookings.${format}`
    return { blob, filename }
  },
}
