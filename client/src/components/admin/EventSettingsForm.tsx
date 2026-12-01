import { Eye, EyeOff, Loader2, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError } from '../../lib/api'
import type { EventInfo } from '../../types'
import { useToast } from '../ui/Toast'

type EventSettingsFormProps = {
  event: EventInfo | null
  onSaved: (event: EventInfo) => void
}

type FormState = {
  name: string
  tagline: string
  event_date: string
  event_time: string
  venue: string
  max_seats_per_booking: string
  vip_access_code: string
}

function toFormState(event: EventInfo | null): FormState {
  return {
    name: event?.name ?? '',
    tagline: event?.tagline ?? '',
    event_date: typeof event?.event_date === 'string' ? event.event_date.slice(0, 10) : '',
    event_time: typeof event?.event_time === 'string' ? event.event_time : '',
    venue: event?.venue ?? '',
    max_seats_per_booking: String(event?.max_seats_per_booking ?? 6),
    vip_access_code: event?.vip_access_code ?? '',
  }
}

export function EventSettingsForm({ event, onSaved }: EventSettingsFormProps) {
  const { showToast } = useToast()
  const [form, setForm] = useState<FormState>(() => toFormState(event))
  const [showCode, setShowCode] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => setForm(toFormState(event)), [event])

  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }))

  const save = async (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault()
    if (!form.name.trim()) {
      showToast('Event name is required.', 'error', 'Missing field')
      return
    }
    const max = Number(form.max_seats_per_booking)
    if (!Number.isFinite(max) || max < 1 || max > 20) {
      showToast('Maximum seats per booking must be between 1 and 20.', 'error', 'Invalid limit')
      return
    }

    setBusy(true)
    try {
      const saved = await api.adminSaveEvent({
        ...form,
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        venue: form.venue.trim(),
        max_seats_per_booking: Math.floor(max),
      })
      onSaved(saved)
      showToast('Event settings saved.', 'success', 'Updated')
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not save event settings.'
      showToast(message, 'error', 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-xl border border-[#1f1b16]/10 bg-white p-6" aria-labelledby="event-settings-title">
      <h2 id="event-settings-title" className="font-display text-2xl text-[#1f1b16]">Event settings</h2>
      <p className="mt-1 text-sm text-[#5e554a]">Update public event details and access rules.</p>

      <form onSubmit={(submitEvent) => void save(submitEvent)} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="event-name" className="mb-2 block text-sm text-[#5e554a]">Event name</label>
          <input id="event-name" value={form.name} onChange={(e) => update('name', e.target.value)} className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" placeholder="Annual Theatre Festival" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="event-tagline" className="mb-2 block text-sm text-[#5e554a]">Tagline</label>
          <input id="event-tagline" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" placeholder="An evening of theatre, talent and tradition" />
        </div>
        <div>
          <label htmlFor="event-date" className="mb-2 block text-sm text-[#5e554a]">Event date</label>
          <input id="event-date" type="date" value={form.event_date} onChange={(e) => update('event_date', e.target.value)} className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" />
        </div>
        <div>
          <label htmlFor="event-time" className="mb-2 block text-sm text-[#5e554a]">Event time</label>
          <input id="event-time" value={form.event_time} onChange={(e) => update('event_time', e.target.value)} className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] tabular-nums placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" placeholder="18:30" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="event-venue" className="mb-2 block text-sm text-[#5e554a]">Venue</label>
          <input id="event-venue" value={form.venue} onChange={(e) => update('venue', e.target.value)} className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" placeholder="AC Theatre, Avichi College of Arts and Science" />
        </div>
        <div>
          <label htmlFor="event-max" className="mb-2 block text-sm text-[#5e554a]">Max seats per booking</label>
          <input
            id="event-max"
            type="number"
            min={1}
            max={20}
            value={form.max_seats_per_booking}
            onChange={(e) => update('max_seats_per_booking', e.target.value)}
            className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 text-sm text-[#1f1b16] tabular-nums placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20"
          />
        </div>
        <div>
          <label htmlFor="event-vip-code" className="mb-2 block text-sm text-[#5e554a]">VIP access code</label>
          <div className="relative">
            <input
              id="event-vip-code"
              type={showCode ? 'text' : 'password'}
              value={form.vip_access_code}
              onChange={(e) => update('vip_access_code', e.target.value)}
              className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 pr-12 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20"
              placeholder="e.g. AVICHI-VIP"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowCode((current) => !current)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#7b7266] transition-colors hover:bg-[#f4f0ea] hover:text-[#1f1b16]"
              aria-label={showCode ? 'Hide VIP access code' : 'Show VIP access code'}
            >
              {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 sm:col-span-2">
          <p className="mr-auto text-xs text-[#7b7266]">Free entry · no pricing configuration</p>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2d002d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {busy ? 'Saving' : 'Save settings'}
          </button>
        </div>
      </form>
    </section>
  )
}
