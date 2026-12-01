-- Avichi College of Arts and Science AC Theatre schema. Applied idempotently on server startup.

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL,
  venue TEXT NOT NULL,
  max_seats_per_booking INTEGER NOT NULL DEFAULT 6,
  vip_access_code TEXT,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS seats (
  id TEXT PRIMARY KEY,
  row TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('left', 'right')),
  number INTEGER NOT NULL CHECK (number BETWEEN 1 AND 14),
  category TEXT NOT NULL CHECK (category IN ('general', 'vip', 'tech')),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'held', 'booked', 'blocked')),
  held_by TEXT,
  held_until INTEGER,
  booked_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_seats_status ON seats(status);
CREATE INDEX IF NOT EXISTS idx_seats_hold ON seats(status, held_until);
CREATE INDEX IF NOT EXISTS idx_seats_row_number ON seats(row, number);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  seat_ids TEXT NOT NULL,
  booking_type TEXT NOT NULL CHECK (booking_type IN ('public', 'vip', 'tech_assigned', 'admin')),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings(created_at DESC);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);
