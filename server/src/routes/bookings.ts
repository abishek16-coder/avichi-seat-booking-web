import { Router } from 'express';
import { db, getBooking, getEvent, getSeat } from '../db/client';
import { nextBookingId } from '../services/bookingId';
import { broadcastBookingCreated, broadcastSeatUpdate, emitToSession } from '../socket';
import {
  ApiError,
  assertName,
  assertPhone,
  assertSessionId,
  parseSeatIds,
  type Booking,
  type BookingWithSeats,
  type Seat,
} from '../types';

export const bookingsRouter = Router();

function withSeats(booking: Booking): BookingWithSeats {
  let ids: unknown[] = [];
  try {
    const parsed: unknown = JSON.parse(booking.seat_ids);
    if (Array.isArray(parsed)) ids = parsed;
  } catch {
    ids = [];
  }
  const seats = ids
    .map((id) => (typeof id === 'string' ? getSeat(id) : undefined))
    .filter((seat): seat is Seat => Boolean(seat));
  return {
    ...booking,
    seatNumbers: seats.map((seat) => seat.id),
    seats,
    categories: Array.from(new Set(seats.map((seat) => seat.category))),
    rows: Array.from(new Set(seats.map((seat) => seat.row))),
  };
}

bookingsRouter.post('/', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = assertName(body.name);
  const phone = assertPhone(body.phone);
  const sessionId = assertSessionId(body.sessionId);
  const seatIds = parseSeatIds(body.seatIds);
  const vipCode = typeof body.vipCode === 'string' ? body.vipCode.trim() : '';
  const event = getEvent();

  if (seatIds.length > event.max_seats_per_booking) {
    throw new ApiError(400, `You can book at most ${event.max_seats_per_booking} seats at a time`);
  }

  const createBooking = db.transaction((): Booking => {
    let needsVip = false;

    for (const id of seatIds) {
      const seat = getSeat(id);
      if (!seat) throw new ApiError(404, `Seat ${id} does not exist`);
      if (seat.category === 'tech') {
        throw new ApiError(403, 'Tech seats are reserved and can only be assigned from the admin panel');
      }
      if (seat.status === 'booked') throw new ApiError(409, `Seat ${id} is already booked`);
      if (seat.status === 'blocked') throw new ApiError(409, `Seat ${id} is not available`);
      if (seat.status === 'held' && seat.held_by !== sessionId) {
        throw new ApiError(409, `Seat ${id} is temporarily held by someone else`);
      }
      if (seat.category === 'vip') needsVip = true;
    }

    if (needsVip) {
      const expected = (event.vip_access_code ?? '').trim();
      if (!expected || vipCode.toUpperCase() !== expected.toUpperCase()) {
        throw new ApiError(403, 'Incorrect VIP access code');
      }
    }

    const id = nextBookingId();
    const bookingType = needsVip ? 'vip' : 'public';

    db.prepare(
      'INSERT INTO bookings (id, name, phone, seat_ids, booking_type, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(id, name, phone, JSON.stringify(seatIds), bookingType, Date.now());

    const update = db.prepare(
      "UPDATE seats SET status = 'booked', held_by = NULL, held_until = NULL, booked_by = ? WHERE id = ?",
    );
    for (const seatId of seatIds) update.run(id, seatId);

    const booking = getBooking(id);
    if (!booking) throw new ApiError(500, 'Could not load the new booking');
    return booking;
  });

  const booking = createBooking.immediate();
  const enriched = withSeats(booking);

  broadcastSeatUpdate(seatIds);
  broadcastBookingCreated({ booking: enriched, seatIds });
  emitToSession(sessionId, 'booking:confirmed', { booking: enriched });

  res.status(201).json({
    booking: enriched,
    id: booking.id,
    bookingId: booking.id,
    seatIds: enriched.seatNumbers,
  });
});

bookingsRouter.get('/:id', (req, res) => {
  const booking = getBooking(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  const enriched = withSeats(booking);
  res.json({
    booking: enriched,
    id: booking.id,
    bookingId: booking.id,
    seatIds: enriched.seatNumbers,
  });
});
