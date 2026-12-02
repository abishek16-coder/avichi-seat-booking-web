import { Router, type NextFunction, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, getAllSeats, getEvent, getSeat } from '../db/client';
import { nextBookingId } from '../services/bookingId';
import { exportBookingsCsv, exportBookingsXlsx } from '../services/excelExport';
import { getFilteredBookings } from '../services/bookingQuery';
import { publicEvent } from './events';
import { broadcastBookingCreated, broadcastSeatUpdate, getIO } from '../socket';
import {
  ApiError,
  assertName,
  assertPhone,
  type AdminRecord,
  type BookingType,
  type SeatCategory,
} from '../types';

export const adminRouter = Router();

const TOKEN_TTL = '7d';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function jwtSecret(): string {
  return process.env.JWT_SECRET || 'avichi-dev-secret-change-me';
}

function loginKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  try {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) throw new ApiError(401, 'Admin login required');

    const decoded = jwt.verify(token, jwtSecret());
    if (typeof decoded === 'string' || !decoded.id || !decoded.username) {
      throw new ApiError(401, 'Invalid admin token');
    }
    req.admin = { id: Number(decoded.id), username: String(decoded.username) };
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    next(new ApiError(401, 'Invalid or expired admin token'));
  }
}

adminRouter.post('/login', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) throw new ApiError(400, 'Username and password are required');

  const key = loginKey(req);
  const now = Date.now();
  let attempt = loginAttempts.get(key);
  if (!attempt || attempt.resetAt <= now) {
    attempt = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(key, attempt);
  }
  if (attempt.count >= MAX_LOGIN_ATTEMPTS) {
    throw new ApiError(429, 'Too many sign-in attempts. Try again in a few minutes.');
  }

  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username) as
    | AdminRecord
    | undefined;
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    attempt.count += 1;
    throw new ApiError(401, 'Invalid username or password');
  }

  loginAttempts.delete(key);

  const token = jwt.sign({ id: admin.id, username: admin.username }, jwtSecret(), {
    expiresIn: TOKEN_TTL,
  });
  res.json({ token, expiresIn: TOKEN_TTL, admin: { id: admin.id, username: admin.username } });
});

adminRouter.use(requireAdmin);

adminRouter.get('/seats', (_req, res) => {
  res.json(getAllSeats());
});

adminRouter.get('/stats', (_req, res) => {
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
        SUM(CASE WHEN status = 'held' THEN 1 ELSE 0 END) AS held,
        SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) AS booked,
        SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END) AS blocked,
        SUM(CASE WHEN category = 'general' THEN 1 ELSE 0 END) AS general,
        SUM(CASE WHEN category = 'vip' THEN 1 ELSE 0 END) AS vip,
        SUM(CASE WHEN category = 'tech' THEN 1 ELSE 0 END) AS tech
      FROM seats`,
    )
    .get() as Record<string, number | null>;

  const count = (key: string): number => Number(row[key] ?? 0);
  res.json({
    total: count('total'),
    available: count('available'),
    held: count('held'),
    booked: count('booked'),
    blocked: count('blocked'),
    general: count('general'),
    vip: count('vip'),
    tech: count('tech'),
  });
});

adminRouter.get('/bookings/export', async (req, res, next) => {
  try {
    const format = typeof req.query.format === 'string' ? req.query.format.toLowerCase() : 'xlsx';
    const stamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      const csv = exportBookingsCsv(req.query);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="avichi-bookings-${stamp}.csv"`);
      res.send(csv);
      return;
    }

    if (format !== 'xlsx') {
      throw new ApiError(400, 'format must be xlsx or csv');
    }

    const buffer = await exportBookingsXlsx(req.query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="avichi-bookings-${stamp}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/bookings', (req, res) => {
  res.json(getFilteredBookings(req.query));
});

adminRouter.patch('/seats/:id', (req, res) => {
  const seatId = req.params.id.toUpperCase();
  const body = (req.body ?? {}) as Record<string, unknown>;
  const action = typeof body.action === 'string' ? body.action.toLowerCase() : '';
  const seat = getSeat(seatId);

  if (!seat) throw new ApiError(404, `Seat ${seatId} does not exist`);

  if (!['block', 'unblock', 'release', 'assign'].includes(action)) {
    throw new ApiError(400, 'action must be block, unblock, release or assign');
  }

  const mutate = db.transaction(() => {
    const current = getSeat(seatId);
    if (!current) throw new ApiError(404, `Seat ${seatId} does not exist`);

    if (action === 'block') {
      if (current.status === 'booked') throw new ApiError(409, 'A booked seat cannot be blocked');
      db.prepare(
        "UPDATE seats SET status = 'blocked', held_by = NULL, held_until = NULL WHERE id = ?",
      ).run(seatId);
      return {};
    }

    if (action === 'unblock') {
      if (current.status !== 'blocked') throw new ApiError(400, 'Seat is not blocked');
      db.prepare("UPDATE seats SET status = 'available' WHERE id = ?").run(seatId);
      return {};
    }

    if (action === 'release') {
      if (current.status === 'booked') throw new ApiError(409, 'A booked seat cannot be released');
      if (current.status === 'blocked') throw new ApiError(400, 'Use the unblock action for blocked seats');
      if (current.status === 'held') {
        db.prepare(
          "UPDATE seats SET status = 'available', held_by = NULL, held_until = NULL WHERE id = ?",
        ).run(seatId);
      }
      return {};
    }

    // assign
    if (current.status === 'booked') throw new ApiError(409, `Seat ${seatId} is already booked`);
    const name = assertName(body.name);
    const phone = assertPhone(body.phone);
    let category: SeatCategory = current.category;
    if (body.category !== undefined && body.category !== null && body.category !== '') {
      const requested = String(body.category).toLowerCase();
      if (!['general', 'vip', 'tech'].includes(requested)) {
        throw new ApiError(400, 'category must be general, vip or tech');
      }
      category = requested as SeatCategory;
    }

    const bookingType: BookingType =
      category === 'tech' ? 'tech_assigned' : category === 'vip' ? 'vip' : 'admin';
    const bookingId = nextBookingId();

    db.prepare(
      'INSERT INTO bookings (id, name, phone, seat_ids, booking_type, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(bookingId, name, phone, JSON.stringify([seatId]), bookingType, Date.now());

    db.prepare(
      "UPDATE seats SET status = 'booked', held_by = NULL, held_until = NULL, booked_by = ?, category = ? WHERE id = ?",
    ).run(bookingId, category, seatId);

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    return { booking };
  });

  const result = mutate.immediate();
  const updated = getSeat(seatId);
  broadcastSeatUpdate([seatId]);
  if (result.booking) {
    broadcastBookingCreated({ booking: result.booking, seatIds: [seatId] });
  }

  res.json({ seat: updated, ...result });
});

adminRouter.get('/event', (_req, res) => {
  res.json(getEvent());
});

adminRouter.put('/event', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const updates: string[] = [];
  const values: unknown[] = [];

  const stringFields = ['name', 'tagline', 'event_date', 'event_time', 'venue'] as const;
  for (const field of stringFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      const value = body[field];
      if (typeof value !== 'string' || (field !== 'tagline' && !value.trim())) {
        throw new ApiError(400, `${field} must be ${field === 'tagline' ? 'a string' : 'a non-empty string'}`);
      }
      updates.push(`${field} = ?`);
      values.push(value.trim());
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'event_date')) {
    const date = String(body.event_date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ApiError(400, 'event_date must be YYYY-MM-DD');
  }
  if (Object.prototype.hasOwnProperty.call(body, 'event_time')) {
    const time = String(body.event_time);
    if (!/^\d{1,2}:\d{2}(\s?(am|pm))?$/i.test(time)) {
      throw new ApiError(400, 'event_time must be HH:MM (for example 18:30)');
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'vip_access_code')) {
    const value = body.vip_access_code;
    if (value !== null && typeof value !== 'string') {
      throw new ApiError(400, 'vip_access_code must be a string or null');
    }
    updates.push('vip_access_code = ?');
    values.push(typeof value === 'string' ? value.trim() : null);
  }

  if (Object.prototype.hasOwnProperty.call(body, 'max_seats_per_booking')) {
    const max = body.max_seats_per_booking;
    if (typeof max !== 'number' || !Number.isInteger(max) || max < 1 || max > 20) {
      throw new ApiError(400, 'max_seats_per_booking must be an integer between 1 and 20');
    }
    updates.push('max_seats_per_booking = ?');
    values.push(max);
  }

  if (updates.length > 0) {
    updates.push('updated_at = ?');
    values.push(Date.now());
    db.prepare(`UPDATE events SET ${updates.join(', ')} WHERE id = 1`).run(...values);
  }

  const event = getEvent();
  getIO()?.emit('event:update', publicEvent(event));
  res.json(event);
});
