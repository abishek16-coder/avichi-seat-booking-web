import bcrypt from 'bcryptjs';
import { db } from './client';

/**
 * Idempotent seed: existing seats, event and admin are left untouched so that
 * bookings/holds survive repeated runs.
 */
function seed(): void {
  const insertSeat = db.prepare(`
    INSERT OR IGNORE INTO seats (id, row, side, number, category, status, held_by, held_until, booked_by)
    VALUES (?, ?, ?, ?, ?, 'available', NULL, NULL, NULL)
  `);

  const seedAll = db.transaction(() => {
    const rows = 'ABCDEFGHIJ'.split('');

    for (const row of rows) {
      for (let number = 1; number <= 8; number += 1) {
        const category = row === 'A' ? 'tech' : 'general';
        insertSeat.run(`${row}${number}`, row, 'left', number, category);
      }
      for (let number = 9; number <= 14; number += 1) {
        const category = row === 'A' ? 'vip' : 'general';
        insertSeat.run(`${row}${number}`, row, 'right', number, category);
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

    const existingAdmin = db.prepare('SELECT id FROM admins WHERE username = ?').get('admin');
    if (!existingAdmin) {
      db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(
        'admin',
        bcrypt.hashSync('admin123', 10),
      );
    }
  });

  seedAll.immediate();

  const seatCount = (db.prepare('SELECT COUNT(*) AS count FROM seats').get() as { count: number }).count;
  const event = db.prepare('SELECT name FROM events WHERE id = 1').get() as { name: string };
  console.log('Seed complete: ' + seatCount + ' seats, event "' + event.name + '", admin "admin".');
}

try {
  seed();
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
}
