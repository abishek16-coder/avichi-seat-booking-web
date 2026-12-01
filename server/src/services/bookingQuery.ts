import { db, getAllSeats } from '../db/client';
import { ApiError, type Booking, type BookingWithSeats, type Seat, type SeatCategory } from '../types';

export interface BookingFilters {
  q?: unknown;
  category?: unknown;
  row?: unknown;
}

const CATEGORIES: SeatCategory[] = ['general', 'vip', 'tech'];

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().replace('T', ' ').slice(0, 16);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseSeatIds(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Shared by the admin listing and the XLSX/CSV exporters. */
export function getFilteredBookings(filters: BookingFilters): BookingWithSeats[] {
  const query = asString(filters.q).toLowerCase();
  const category = asString(filters.category).toLowerCase();
  const row = asString(filters.row).toUpperCase();

  if (category && !CATEGORIES.includes(category as SeatCategory)) {
    throw new ApiError(400, 'Invalid category filter');
  }
  if (row && !/^[A-J]$/.test(row)) {
    throw new ApiError(400, 'Invalid row filter');
  }

  const seatMap = new Map<string, Seat>(getAllSeats().map((seat) => [seat.id, seat]));
  const bookings = db
    .prepare('SELECT * FROM bookings ORDER BY created_at DESC, id DESC')
    .all() as Booking[];

  return bookings
    .map((booking): BookingWithSeats => {
      const seats = parseSeatIds(booking.seat_ids)
        .map((id) => seatMap.get(id))
        .filter((seat): seat is Seat => Boolean(seat));
      return {
        ...booking,
        seatNumbers: seats.map((seat) => seat.id),
        seats,
        categories: Array.from(new Set(seats.map((seat) => seat.category))),
        rows: Array.from(new Set(seats.map((seat) => seat.row))),
      };
    })
    .filter((booking) => {
      if (query) {
        const haystack = `${booking.name} ${booking.phone} ${booking.id} ${booking.seatNumbers.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (category && !booking.categories.includes(category as SeatCategory)) return false;
      if (row && !booking.rows.includes(row)) return false;
      return true;
    });
}

/** Seats belonging to the filtered bookings, ordered by row then number. */
export function getSeatWiseRows(bookings: BookingWithSeats[]): Array<{ seat: Seat; booking: BookingWithSeats }> {
  const rows: Array<{ seat: Seat; booking: BookingWithSeats }> = [];
  for (const booking of bookings) {
    for (const seat of booking.seats) rows.push({ seat, booking });
  }
  rows.sort((a, b) => a.seat.row.localeCompare(b.seat.row) || a.seat.number - b.seat.number);
  return rows;
}
