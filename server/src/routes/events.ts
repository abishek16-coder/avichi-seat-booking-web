import { Router } from 'express';
import { getEvent } from '../db/client';
import type { EventRecord } from '../types';

export const eventsRouter = Router();

/** The VIP code is only for the admin panel — never expose it on public routes. */
export function publicEvent(event: EventRecord): Omit<EventRecord, 'vip_access_code'> {
  const { vip_access_code: _vipCode, ...safe } = event;
  return safe;
}

eventsRouter.get('/current', (_req, res) => {
  res.json(publicEvent(getEvent()));
});

eventsRouter.get('/', (_req, res) => {
  res.json(publicEvent(getEvent()));
});
