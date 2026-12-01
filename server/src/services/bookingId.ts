import { db } from '../db/client';

/** Call from inside a write transaction. Format: AVC-YYYY-0001 */
export function nextBookingId(): string {
  const year = new Date().getFullYear();
  const prefix = `AVC-${year}-`;
  const last = db
    .prepare('SELECT id FROM bookings WHERE id LIKE ? ORDER BY id DESC LIMIT 1')
    .get(`${prefix}%`) as { id: string } | undefined;
  const parsed = last ? Number.parseInt(last.id.slice(prefix.length), 10) : 0;
  const sequence = Number.isFinite(parsed) ? parsed + 1 : 1;
  return `${prefix}${String(sequence).padStart(4, '0')}`;
}
