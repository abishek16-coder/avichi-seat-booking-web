import type { Server as HttpServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { db, getAllSeats, getSeat } from '../db/client';
import type { Seat } from '../types';

const HOLD_TTL_MS = 5 * 60 * 1000;
const SWEEP_INTERVAL_MS = 15 * 1000;

let io: SocketServer | null = null;
let sweepStarted = false;

export function getIO(): SocketServer | null {
  return io;
}

export function sessionRoom(sessionId: string): string {
  return `session:${sessionId}`;
}

export function initSockets(server: HttpServer): SocketServer {
  io = new SocketServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
      credentials: false,
    },
  });

  io.on('connection', (socket) => {
    const raw =
      socket.handshake.auth?.sessionId ??
      socket.handshake.query?.sessionId ??
      socket.handshake.query?.session;
    const sessionId = Array.isArray(raw) ? raw[0] : raw;

    if (typeof sessionId === 'string' && sessionId.trim()) {
      const room = sessionRoom(sessionId.trim().slice(0, 120));
      void socket.join(room);
      socket.data.sessionId = sessionId.trim().slice(0, 120);
    }

    // Do NOT release holds on disconnect: a page refresh must not lose a hold.
    // Holds are released only explicitly or by the expiry sweep.
  });

  if (!sweepStarted) {
    sweepStarted = true;
    const timer = setInterval(sweepExpiredHolds, SWEEP_INTERVAL_MS);
    timer.unref();
    sweepExpiredHolds();
  }

  return io;
}

/** Emit the current state of changed seats to every connected client. */
export function broadcastSeatUpdate(seatIds: string[]): void {
  if (!io || seatIds.length === 0) return;
  const seats = seatIds
    .map((id) => getSeat(id))
    .filter((seat): seat is Seat => Boolean(seat));
  if (seats.length === 0) return;
  io.emit('seat:update', { seats, seatIds: seats.map((seat) => seat.id) });
}

export function emitToSession(sessionId: string, event: string, payload: unknown): void {
  if (!io) return;
  io.to(sessionRoom(sessionId)).emit(event, payload);
}

export function broadcastBookingCreated(payload: unknown): void {
  if (!io) return;
  io.emit('booking:created', payload);
}

export function sweepExpiredHolds(): void {
  if (!io) return;
  const now = Date.now();

  const release = db.transaction(() => {
    const expired = db
      .prepare("SELECT id FROM seats WHERE status = 'held' AND held_until IS NOT NULL AND held_until <= ?")
      .all(now) as Array<{ id: string }>;
    const ids = expired.map((row) => row.id);

    if (ids.length > 0) {
      const update = db.prepare(
        "UPDATE seats SET status = 'available', held_by = NULL, held_until = NULL WHERE id = ? AND status = 'held' AND held_until <= ?",
      );
      for (const id of ids) update.run(id, now);
    }
    return ids;
  });

  let ids: string[] = [];
  try {
    ids = release.immediate();
  } catch (error) {
    console.error('Hold sweep failed:', error);
    return;
  }

  if (ids.length > 0) {
    broadcastSeatUpdate(ids);
    io.emit('hold:expired', { seatIds: ids, seats: ids.map((id) => getSeat(id)) });
  }
}

export function holdTtlMs(): number {
  return HOLD_TTL_MS;
}
