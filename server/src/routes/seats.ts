import { Router } from 'express';
import { db, getAllSeats, getEvent, getSeat } from '../db/client';
import { broadcastSeatUpdate, emitToSession, holdTtlMs } from '../socket';
import { ApiError, assertSessionId, parseSeatIds, type Seat } from '../types';

export const seatsRouter = Router();

seatsRouter.get('/', (_req, res) => {
  res.json(getAllSeats());
});

seatsRouter.post('/hold', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sessionId = assertSessionId(body.sessionId);
  const seatIds = parseSeatIds(body.seatIds);
  const vipCode = typeof body.vipCode === 'string' ? body.vipCode.trim() : '';
  const event = getEvent();

  if (seatIds.length > event.max_seats_per_booking) {
    throw new ApiError(400, `You can select at most ${event.max_seats_per_booking} seats`);
  }

  const expiresAt = Date.now() + holdTtlMs();

  const hold = db.transaction(() => {
    const changed: string[] = [];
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

    const update = db.prepare(
      "UPDATE seats SET status = 'held', held_by = ?, held_until = ? WHERE id = ? AND (status = 'available' OR (status = 'held' AND held_by = ?))",
    );
    for (const id of seatIds) {
      const result = update.run(sessionId, expiresAt, id, sessionId);
      if (result.changes > 0) changed.push(id);
    }

    return changed;
  });

  const changed = hold.immediate();
  const seats = changed
    .map((id) => getSeat(id))
    .filter((seat): seat is Seat => Boolean(seat));

  broadcastSeatUpdate(changed);
  emitToSession(sessionId, 'hold:confirmed', { seats, seatIds: changed, expiresAt });

  res.json({ seats, seatIds: changed, expiresAt, heldUntil: expiresAt });
});

seatsRouter.post('/release', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sessionId = assertSessionId(body.sessionId);
  const seatIds = parseSeatIds(body.seatIds);

  const release = db.transaction(() => {
    const update = db.prepare(
      "UPDATE seats SET status = 'available', held_by = NULL, held_until = NULL WHERE id = ? AND status = 'held' AND held_by = ?",
    );
    const changed: string[] = [];
    for (const id of seatIds) {
      if (update.run(id, sessionId).changes > 0) changed.push(id);
    }
    return changed;
  });

  const changed = release.immediate();
  const seats = changed
    .map((id) => getSeat(id))
    .filter((seat): seat is Seat => Boolean(seat));

  broadcastSeatUpdate(changed);
  emitToSession(sessionId, 'hold:released', { seatIds: changed, seats });

  res.json({ seats, seatIds: changed });
});
