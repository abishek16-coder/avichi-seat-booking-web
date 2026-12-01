import 'dotenv/config';
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import http from 'node:http';
import { closeDb } from './db/client';
import { adminRouter } from './routes/admin';
import { bookingsRouter } from './routes/bookings';
import { eventsRouter } from './routes/events';
import { seatsRouter } from './routes/seats';
import { initSockets } from './socket';
import { ApiError } from './types';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(
  cors({
    origin: (origin, callback) => callback(null, true), // localhost:5173 / 5174 (dev: allow all)
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'avichi-theatre-server' });
});

const api = express.Router();
api.use('/events', eventsRouter);
api.use('/seats', seatsRouter);
api.use('/bookings', bookingsRouter);
api.use('/admin', adminRouter);
app.use('/api', api);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(errorHandler);

const server = http.createServer(app);
app.locals.io = initSockets(server);

server.listen(PORT, () => {
  console.log(`Avichi Theatre API listening on http://localhost:${PORT}`);
  console.log(`Socket.IO ready at http://localhost:${PORT}`);
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}; shutting down.`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
