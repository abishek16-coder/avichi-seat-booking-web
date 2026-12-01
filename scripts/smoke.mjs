#!/usr/bin/env node
/**
 * Lightweight API smoke test. Start the server first (`npm --prefix server run dev`).
 * Non-destructive by default: it checks seed counts, hold conflicts, validation,
 * admin auth, stats, and export headers without creating a booking.
 *
 * Run with --write to additionally create one test booking (B2).
 */

const BASE = process.env.API_BASE || 'http://localhost:4000';
const WRITE = process.argv.includes('--write');
const results = [];

function check(label, condition, detail = '') {
  results.push({ label, ok: Boolean(condition), detail });
  const mark = condition ? 'PASS' : 'FAIL';
  console.log(`${mark}  ${label}${detail ? ` — ${detail}` : ''}`);
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('json') ? await res.json() : await res.text();
  return { res, body };
}

try {
  const { body: health } = await request('/health');
  check('server health', health?.ok === true);

  const { body: seats } = await request('/api/seats');
  check('140 seats seeded', seats.length === 140, `got ${seats.length}`);
  check(
    'seat categories 8 tech / 6 VIP / 126 general',
    seats.filter((s) => s.category === 'tech').length === 8 &&
      seats.filter((s) => s.category === 'vip').length === 6 &&
      seats.filter((s) => s.category === 'general').length === 126,
  );

  const { body: event } = await request('/api/events/current');
  check('public event hides VIP code', !('vip_access_code' in event));

  const sessionA = `smoke-a-${Date.now()}`;
  const sessionB = `smoke-b-${Date.now()}`;
  const first = await request('/api/seats/hold', {
    method: 'POST',
    body: JSON.stringify({ seatIds: ['B1'], sessionId: sessionA }),
  });
  check('seat hold succeeds', first.res.ok && first.body.seatIds?.includes('B1'));

  const second = await request('/api/seats/hold', {
    method: 'POST',
    body: JSON.stringify({ seatIds: ['B1'], sessionId: sessionB }),
  });
  check('concurrent hold rejected', second.res.status === 409, `status ${second.res.status}`);

  const tech = await request('/api/seats/hold', {
    method: 'POST',
    body: JSON.stringify({ seatIds: ['A1'], sessionId: sessionA }),
  });
  check('tech seat rejected publicly', tech.res.status === 403, `status ${tech.res.status}`);

  const badPhone = await request('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Smoke Test',
      phone: '12345',
      seatIds: ['B1'],
      sessionId: sessionA,
    }),
  });
  check('invalid phone rejected', badPhone.res.status === 400, `status ${badPhone.res.status}`);

  await request('/api/seats/release', {
    method: 'POST',
    body: JSON.stringify({ seatIds: ['B1'], sessionId: sessionA }),
  });

  if (WRITE) {
    const booking = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Smoke Test',
        phone: '9876543210',
        seatIds: ['B2'],
        sessionId: sessionA,
      }),
    });
    check('valid booking succeeds', booking.res.status === 201, booking.body?.bookingId || '');
  }

  const login = await request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin', password: 'admin123' }),
  });
  check('admin login', login.res.ok && Boolean(login.body?.token));
  const token = login.body?.token || '';

  const { body: stats } = await request('/api/admin/stats', {
    headers: { Authorization: `Bearer ${token}` },
  });
  check('admin stats total 140', stats?.total === 140, `got ${stats?.total}`);

  const xlsx = await fetch(`${BASE}/api/admin/bookings/export?format=xlsx`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  check(
    'xlsx export downloads',
    xlsx.ok && xlsx.headers.get('content-type')?.includes('spreadsheetml'),
    `${xlsx.status} ${xlsx.headers.get('content-type') || ''}`,
  );

  const csv = await fetch(`${BASE}/api/admin/bookings/export?format=csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const csvText = await csv.text();
  const csvUpper = csvText.toUpperCase();
  check(
    'csv export has both sections',
    csv.ok && csvUpper.includes('BOOKINGS') && csvUpper.includes('SEAT-WISE LIST'),
  );
} catch (error) {
  check('smoke test ran to completion', false, error instanceof Error ? error.message : String(error));
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed.`);
process.exit(failed === 0 ? 0 : 1);
