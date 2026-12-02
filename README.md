# Avichi College of Arts and Science AC Theatre — Seat Booking App

A responsive, free-entry auditorium seat booking experience with a cinematic plum & oatmeal theme, live seat locking over Socket.io, QR e-tickets, and a JWT-protected admin dashboard with Excel/CSV export.

---

## Quick start

```bash
# 1. Install everything
npm install
npm --prefix server install
npm --prefix client install

# 2. Seed the database (idempotent)
npm --prefix server run seed

# 3. Run both apps
npm run dev
```

- Client: <http://localhost:5173>
- Server: <http://localhost:4000>
- Default admin login: `admin` / `admin123`
- Default VIP access code: `VIPAVICHI`

> Change `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` in `server/.env` before deploying. Copy `server/.env.example` to `server/.env`.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Express + Vite together |
| `npm run build` | Type-checks and builds both packages |
| `npm run seed` | Seeds/resets default event, admin, and 140 seats |
| `npm run smoke` | Non-destructive API smoke test (server must be running) |
| `npm --prefix server run dev` | Backend only |
| `npm --prefix client run dev` | Frontend only |

---

## Auditorium layout

- **Rows:** A–J (10 rows)
- **Left block:** seats 1–8
- **Right block:** seats 9–14
- **Centre aisle** between seat 8 and seat 9
- **Total:** 140 seats

| Area | Seats | Count | Public booking |
| --- | --- | --- | --- |
| Technical Team (Viscom) | A1-A8, B1-B8 | 16 | Admin assignment only |
| VIP | A9-A14, B9-B14 | 12 | Admin assignment only |
| General | C1-J14 | 112 | Open, max 6 per booking |

There is **no ticket price** — entry is free.

---

## Booking flow

1. Open **Book Seats** and click an available seat.
2. The server atomically holds it for **5 minutes** and broadcasts the change live.
3. Enter **Full Name** and a valid **10-digit Indian mobile number**.
4. VIP seats additionally require the VIP access code.
5. Confirm to receive an animated e-ticket with a scannable QR code.
6. Download the ticket as **PNG** or **PDF**.

Expired holds are released automatically by a sweeper every 15 seconds.

---

## Admin dashboard

Visit `/admin` and sign in. The dashboard includes:

- KPI cards: total, booked, available, held, blocked, VIP, technical, general
- Live seat manager: assign VIP/Viscom attendees, release, block, unblock
- Searchable/filterable bookings table (name, phone, category, row)
- Event settings — no pricing field
- **Download Excel (.xlsx)** and **CSV**, respecting the active search/filter
  - Sheet 1: `Bookings`
  - Sheet 2: `Seat-wise List`

Export endpoint:

```text
GET /api/admin/bookings/export?format=xlsx|csv&q=&category=&row=
Authorization: Bearer <jwt>
```

---

## API surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/events/current` | Current event details |
| `GET` | `/api/seats` | All seats and live statuses |
| `POST` | `/api/seats/hold` | Atomically hold seats for 5 minutes |
| `POST` | `/api/seats/release` | Release your own holds |
| `POST` | `/api/bookings` | Confirm a booking |
| `GET` | `/api/bookings/:id` | Look up a booking/e-ticket |
| `POST` | `/api/admin/login` | Get a JWT |
| `GET` | `/api/admin/stats` | Dashboard KPIs |
| `GET` | `/api/admin/bookings` | Filtered booking list |
| `PATCH` | `/api/admin/seats/:id` | Assign/release/block/unblock |
| `GET/PUT` | `/api/admin/event` | Event configuration |
| `GET` | `/api/admin/bookings/export` | XLSX/CSV export |

Socket.io emits `seat:update`, `hold:confirmed`, `hold:released`, and `booking:created`.

---

## Design tokens

| Token | Hex |
| --- | --- |
| Plum | `#3B0036` |
| Deep plum | `#240021` |
| Soft plum | `#5C1A55` |
| Oatmeal | `#DDC9B0` |
| Light oatmeal | `#F3EADC` |
| Oatmeal gold | `#B89B72` |

Headings use **Cormorant Garamond**; body copy uses **Inter**.

---

## Verification checklist

- [ ] 140 seats exist: 16 tech, 12 VIP, 112 general; rows A-B are blocked
- [ ] Two browsers holding the same seat → second receives a conflict and sees the live update
- [ ] Booking succeeds with only name + phone; invalid mobile numbers are rejected
- [ ] Tech seats cannot be booked publicly; wrong VIP codes are rejected; max 6 is enforced
- [ ] E-ticket QR scans; PNG and PDF downloads work
- [ ] XLSX opens with both sheets and respects filters
- [ ] Admin can assign, block, unblock, and edit event details
- [ ] Plum/oatmeal theme, AA contrast, smooth animations, mobile pinch-zoom

---

## Project structure

```text
avichi-theater/
├── client/   React + Vite + Tailwind frontend
├── server/   Express + SQLite + Socket.io API
└── README.md
```

See `client/README.md` and `server/README.md` for package-level notes.
