# Avichi College of Arts and Science AC Theatre — Client

React + Vite + TypeScript booking interface for the theatre seat reservation app.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` and `/socket.io` to `http://localhost:4000`.

## Scripts

- `npm run dev` — development server
- `npm run typecheck` — TypeScript check only
- `npm run build` — type-check and production build
- `npm run preview` — serve the production build

## Environment

No environment variables are required. The backend is expected at `http://localhost:4000`.

## Notes

- Admin bearer tokens are stored in `localStorage`.
- Booking session IDs are stored in `sessionStorage`.
- The first-visit curtain intro uses `sessionStorage`, so it only plays once per tab session.
