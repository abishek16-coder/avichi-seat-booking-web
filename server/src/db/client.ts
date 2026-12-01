import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type { Booking, EventRecord, Seat } from '../types';

/** Absolute path of the server folder, both when running from src/ and from dist/. */
export const SERVER_ROOT = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(SERVER_ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'avichi.sqlite');

fs.mkdirSync(DATA_DIR, { recursive: true });

const schemaCandidates = [
  path.join(__dirname, 'schema.sql'),
  path.join(SERVER_ROOT, 'src', 'db', 'schema.sql'),
  path.join(process.cwd(), 'src', 'db', 'schema.sql'),
];
const schemaPath = schemaCandidates.find((candidate) => fs.existsSync(candidate));

if (!schemaPath) {
  throw new Error(`Could not find schema.sql (looked in: ${schemaCandidates.join(', ')})`);
}

export const db = new Database(DB_PATH);

// WAL + busy timeout make concurrent hold/booking transactions safe on Windows.
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 10000');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');

db.exec(fs.readFileSync(schemaPath, 'utf8'));

export function getEvent(): EventRecord {
  const event = db.prepare('SELECT * FROM events WHERE id = 1').get() as EventRecord | undefined;
  if (!event) {
    throw new Error('No event has been seeded. Run `npm run seed`.');
  }
  return event;
}

export function getAllSeats(): Seat[] {
  return db
    .prepare('SELECT * FROM seats ORDER BY row ASC, number ASC')
    .all() as Seat[];
}

export function getSeat(id: string): Seat | undefined {
  return db.prepare('SELECT * FROM seats WHERE id = ?').get(id) as Seat | undefined;
}

export function getBooking(id: string): Booking | undefined {
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as Booking | undefined;
}

export function closeDb(): void {
  try {
    db.close();
  } catch {
    // already closed
  }
}
