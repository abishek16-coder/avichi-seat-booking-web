import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './client';

/** Front rows are held for invited VIPs and the Viscom technical crew. */
const RESERVED_ROWS = new Set(['A', 'B']);

function seatCategory(row: string, number: number): 'general' | 'vip' | 'tech' {
  if (!RESERVED_ROWS.has(row)) return 'general';
  return number <= 8 ? 'tech' : 'vip';
}

/**
 * Idempotent seed: existing bookings survive repeated runs, while the front
 * rows are kept blocked for VIP/Viscom allocation.
 */
function seed(): void {
  const insertSeat = db.prepare(`
    INSERT OR IGNORE INTO seats (id, row, side, number, category, status, held_by, held_until, booked_by)
    VALUES (?, ?, ?, ?, ?, 'available', NULL, NULL, NULL)
  `);
  const reserveSeat = db.prepare(`
    UPDATE seats
    SET category = ?, status = 'blocked', held_by = NULL, held_until = NULL
    WHERE id = ? AND status != 'booked'
  `);

  const seedAll = db.transaction(() => {
    const rows = 'ABCDEFGHIJ'.split('');

    for (const row of rows) {
      for (let number = 1; number <= 8; number += 1) {
        const id = `${row}${number}`;
        const category = seatCategory(row, number);
        insertSeat.run(id, row, 'left', number, category);
        if (RESERVED_ROWS.has(row)) reserveSeat.run(category, id);
      }
      for (let number = 9; number <= 14; number += 1) {
        const id = `${row}${number}`;
        const category = seatCategory(row, number);
        insertSeat.run(id, row, 'right', number, category);
        if (RESERVED_ROWS.has(row)) reserveSeat.run(category, id);
      }
    }

    db.prepare(`
      INSERT OR IGNORE INTO events
        (id, name, tagline, event_date, event_time, venue, max_seats_per_booking, vip_access_code, updated_at)
      VALUES
        (1, ?, ?, ?, ?, ?, 6, ?, ?)
    `).run(
      'Avichi College of Arts and Science AC Theatre',
      'An evening of theatre, light and story',
      '2026-12-18',
      '18:30',
      'AC Theatre, Avichi College of Arts and Science',
      'VIPAVICHI',
      Date.now(),
    );

    const adminUsername = (process.env.ADMIN_USERNAME ?? 'admin').trim() || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD?.trim() || 'admin123';
    const existingAdmin = db.prepare('SELECT id FROM admins WHERE username = ?').get(adminUsername) as
      | { id: number }
      | undefined;
    if (!existingAdmin) {
      db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(
        adminUsername,
        bcrypt.hashSync(adminPassword, 10),
      );
    } else if (process.env.ADMIN_PASSWORD?.trim()) {
      db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(
        bcrypt.hashSync(adminPassword, 10),
        existingAdmin.id,
      );
    }
  });

  seedAll.immediate();

  const seatCount = (db.prepare('SELECT COUNT(*) AS count FROM seats').get() as { count: number }).count;
  const event = db.prepare('SELECT name FROM events WHERE id = 1').get() as { name: string };
  console.log('Seed complete: ' + seatCount + ' seats, event "' + event.name + '", admin "' + (process.env.ADMIN_USERNAME ?? 'admin') + '".');
}

try {
  seed();
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
}
