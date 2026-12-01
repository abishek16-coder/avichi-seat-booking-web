# Avichi College of Arts and Science AC Theatre — Server

Node.js + Express + TypeScript + SQLite + Socket.IO backend for the seat booking app.

## Run

```powershell
cd server
npm install
npm run seed        # idempotent: 140 seats + default event + admin
npm run dev         # tsx watch src/index.ts (http://localhost:4000)

# production
npm run build
npm start
```

Copy `.env.example` to `.env` to override `PORT` and `JWT_SECRET`.

**Defaults:** admin username `admin`, password `admin123`. VIP code `VIPAVICHI`.

## REST API (prefix `/api`)

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/events/current` | Event object |
| GET | `/seats` | Array of 140 seats (includes `held_until`) |
| POST | `/seats/hold` | `{ seatIds, sessionId, vipCode? }` — 5-minute hold |
| POST | `/seats/release` | `{ seatIds, sessionId }` |
| POST | `/bookings` | `{ name, phone, seatIds, sessionId, vipCode? }` |
| GET | `/bookings/:id` | Booking + seats |
| POST | `/admin/login` | `{ username, password }` → `{ token }` |
| GET | `/admin/stats` | Bearer token required |
| GET | `/admin/bookings?q=&category=&row=` | Bearer token required |
| GET | `/admin/bookings/export?format=xlsx\|csv&q=&category=&row=` | Download |
| PATCH | `/admin/seats/:id` | `{ action: block\|unblock\|release\|assign, name?, phone?, category? }` |
| GET/PUT | `/admin/event` | Editable fields only |

Admin routes except `/admin/login` need `Authorization: Bearer <token>`.

## Socket.IO

Connect with `?sessionId=<id>` or `auth: { sessionId }`. The socket joins room `session:<id>`.

Events emitted by the server:

- `seat:update` → `{ seats: Seat[], seatIds: string[] }` (all clients)
- `hold:confirmed` → `{ seats, seatIds, expiresAt }` (session room)
- `hold:released` → `{ seats, seatIds }` (session room)
- `hold:expired` → `{ seats, seatIds }` (all clients)
- `booking:created` → `{ booking, seatIds }` (all clients)
- `booking:confirmed` → `{ booking }` (session room)
- `event:update` → event object (all clients)

Holds expire via a 15-second sweep. Disconnecting does **not** release holds.

## Seat layout

Rows A–J. Left side A1–A8, right side A9–A14. Row A left = `tech` (admin-assigned only), row A right = `vip` (access code required), rows B–J = `general`.

Database file: `server/data/avichi.sqlite` (created automatically; WAL mode).
