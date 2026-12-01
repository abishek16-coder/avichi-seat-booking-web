export type SeatCategory = 'general' | 'vip' | 'tech';
export type SeatStatus = 'available' | 'held' | 'booked' | 'blocked';
export type BookingType = 'public' | 'vip' | 'tech_assigned' | 'admin';

export interface EventRecord {
  id: number;
  name: string;
  tagline: string;
  event_date: string;
  event_time: string;
  venue: string;
  max_seats_per_booking: number;
  vip_access_code: string | null;
  updated_at: number;
}

export interface Seat {
  id: string;
  row: string;
  side: 'left' | 'right';
  number: number;
  category: SeatCategory;
  status: SeatStatus;
  held_by: string | null;
  held_until: number | null;
  booked_by: string | null;
}

export interface Booking {
  id: string;
  name: string;
  phone: string;
  seat_ids: string;
  booking_type: BookingType;
  created_at: number;
}

export interface BookingWithSeats extends Booking {
  seatNumbers: string[];
  seats: Seat[];
  categories: SeatCategory[];
  rows: string[];
}

export interface AdminRecord {
  id: number;
  username: string;
  password_hash: string;
}

export interface AdminTokenPayload {
  id: number;
  username: string;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const PHONE_RE = /^[6-9]\d{9}$/;

export function assertName(name: unknown): string {
  if (typeof name !== 'string' || name.trim().length < 2) {
    throw new ApiError(400, 'Please enter a valid full name');
  }
  return name.trim().replace(/\s+/g, ' ');
}

export function assertPhone(phone: unknown): string {
  const value = typeof phone === 'string' ? phone.trim() : '';
  if (!PHONE_RE.test(value)) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number');
  }
  return value;
}

export function parseSeatIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ApiError(400, 'Select at least one seat');
  }
  const ids = value.map((item) => {
    if (typeof item !== 'string' || !item.trim()) {
      throw new ApiError(400, 'Invalid seat id');
    }
    return item.trim().toUpperCase();
  });
  return Array.from(new Set(ids));
}

export function assertSessionId(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, 'Missing sessionId. Reconnect and try again.');
  }
  return value.trim().slice(0, 120);
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminTokenPayload;
    }
  }
}

export {};
