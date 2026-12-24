# Avichi College AC Theatre — Seat Booking

Live: https://avichi-seat-booking-web.vercel.app

Free-entry seat booking for the Avichi College of Arts and Science AC Theatre.
Anyone can book with name + mobile number. Admins monitor tickets at `/admin`.

## Layout
- 140 seats, rows A–J (left 1–8, right 9–14)
- A1–B8: technical team (blocked, admin assigns)
- A9–B14: VIP (public booking with VIP access code)
- C1–J14: general, max 6 seats per booking, 5-minute holds

## How it works
- React + Vite client (`client/`)
- Vercel serverless API (`api/`), polling for seat updates (no sockets)
- State in a private Vercel Blob JSON document, committed with ETag
  conditional writes (compare-and-swap) so concurrent bookings of the
  same seat produce exactly one winner
- Public API never returns names, phone numbers, session IDs or booking IDs
- No public booking lookup; cancellation is admin-only and frees seats
- Rate limits on hold / booking / admin login

## Environment (required, no defaults)
Copy `.env.example` names into Vercel project env vars:
`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `VIP_ACCESS_CODE`, `JWT_SECRET`,
plus a connected private Blob store (`BLOB_READ_WRITE_TOKEN`).

## Local dev
```bash
npm install && npm --prefix client install
ADMIN_PASSWORD=... VIP_ACCESS_CODE=... JWT_SECRET=... npm run dev
npm test    # core + concurrency + privacy tests
npm run smoke
```
