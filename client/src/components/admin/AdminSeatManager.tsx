import { Ban, Camera, Check, Crown, Loader2, RotateCcw, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { seatLabel } from '../../lib/format'
import { SEAT_ROWS, type AdminSeatUpdate, type Seat } from '../../types'
import { useToast } from '../ui/Toast'

type Action = 'assign' | 'block' | 'unblock' | 'release' | null

type AdminSeatManagerProps = {
  seats: Seat[]
  onChanged: () => void | Promise<void>
}

const PHONE_PATTERN = /^[6-9]\d{9}$/

export function AdminSeatManager({ seats, onChanged }: AdminSeatManagerProps) {
  const { showToast } = useToast()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [action, setAction] = useState<Action>(null)
  const [category, setCategory] = useState<'vip' | 'tech'>('vip')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)

  const seatRows = useMemo(
    () =>
      SEAT_ROWS.map((row) => ({
        row,
        seats: seats
          .filter((seat) => String(seat.row).toUpperCase() === row)
          .sort((a, b) => a.number - b.number),
      })),
    [seats],
  )
  const activeSeat = seats.find((seat) => seat.id === activeId) ?? null

  const seatClass = (seat: Seat) => {
    const status = String(seat.status).toLowerCase()
    const seatCategory = String(seat.category).toLowerCase()
    if (status === 'blocked' || seatCategory === 'blocked')
      return 'border-red-400/25 bg-red-400/[0.06] text-red-300 line-through decoration-red-400/50 hover:bg-red-400/10'
    if (status === 'booked') return 'border-white/[0.06] bg-white/[0.03] text-stone/30 hover:bg-white/[0.06]'
    if (seatCategory === 'vip') return 'border-champagne bg-champagne text-plum-deep hover:bg-oat-light'
    if (seatCategory === 'tech') return 'border-champagne/35 bg-champagne/[0.08] text-champagne hover:bg-champagne/15'
    return 'border-white/[0.15] bg-white/[0.035] text-oatmeal/70 hover:bg-white/[0.07]'
  }

  const run = async (update: AdminSeatUpdate, successMessage: string) => {
    if (!activeSeat || busy) return
    setBusy(true)
    try {
      await api.adminUpdateSeat(activeSeat.id, update)
      showToast(successMessage, 'success', 'Seat updated')
      setAction(null)
      setActiveId(null)
      setName('')
      setPhone('')
      await onChanged()
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not update this seat.'
      showToast(message, 'error', 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  const assign = () => {
    if (!name.trim()) {
      showToast('Enter the attendee name.', 'error', 'Missing details')
      return
    }
    if (!PHONE_PATTERN.test(phone.trim())) {
      showToast('Enter a valid 10-digit mobile number starting with 6–9.', 'error', 'Invalid phone')
      return
    }
    void run(
      { action: 'assign', category, name: name.trim(), phone: phone.trim() },
      `${seatLabel(activeSeat!)} assigned to ${category === 'vip' ? 'VIP' : 'Technical'}.`,
    )
  }

  return (
    <section
      className="rounded-2xl border border-white/[0.08] bg-[#161314] p-6"
      aria-labelledby="seat-manager-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="seat-manager-title" className="font-display text-2xl text-ivory">Seat manager</h2>
          <p className="mt-1 text-sm text-oatmeal/50">Rows A and B are reserved. Select a seat to assign VIP or Viscom crew.</p>
        </div>
        <p className="font-mono text-xs text-champagne/60 tabular-nums">{seats.length} seats</p>
      </div>

      <div className="mt-5 space-y-1.5">
        {seatRows.map(({ row, seats: rowSeats }) => (
          <div key={row} className="flex items-center gap-1.5">
            <span className="w-3 shrink-0 text-center font-mono text-[10px] text-champagne/40">{row}</span>
            <div className="grid flex-1 grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
              {rowSeats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => {
                    setActiveId(seat.id)
                    setAction(null)
                    setName('')
                    setPhone('')
                  }}
                  aria-label={`Manage seat ${seatLabel(seat)}`}
                  aria-pressed={activeId === seat.id}
                  className={`grid aspect-square w-full place-items-center rounded-md border text-[10px] font-semibold tabular-nums transition-colors sm:text-[11px] ${seatClass(seat)} ${
                    activeId === seat.id ? 'ring-2 ring-champagne ring-offset-2 ring-offset-[#0f0d0e]' : ''
                  }`}
                >
                  {seat.number}
                </button>
              ))}
            </div>
            <span className="w-3 shrink-0 text-center font-mono text-[10px] text-champagne/40">{row}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-oatmeal/50">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-white/15 bg-white/[0.035]" /> Available</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-champagne bg-champagne" /> VIP</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-champagne/35 bg-champagne/[0.08]" /> Technical</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-white/[0.06] bg-white/[0.03]" /> Booked</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-red-400/25 bg-red-400/[0.06]" /> Blocked</span>
      </div>

      {activeSeat && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.025] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[12px] text-oatmeal/50">Selected seat</p>
              <p className="mt-1.5 font-display text-2xl text-ivory">{seatLabel(activeSeat)}</p>
              <p className="mt-1 text-xs capitalize text-oatmeal/50">
                {String(activeSeat.category)} · {String(activeSeat.status)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setAction('assign')} className="btn-primary px-4 py-2.5 text-[12px]">
                <UserPlus className="h-4 w-4" aria-hidden="true" /> Assign attendee
              </button>
              <button
                type="button"
                onClick={() => void run({ action: 'release' }, `${seatLabel(activeSeat)} released.`)}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 text-[12px] text-oatmeal/70 transition-colors hover:border-champagne/40 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Release
              </button>
              <button
                type="button"
                onClick={() => {
                  const isBlocked = String(activeSeat.status).toLowerCase() === 'blocked' || String(activeSeat.category).toLowerCase() === 'blocked'
                  if (isBlocked) void run({ action: 'unblock' }, `${seatLabel(activeSeat)} unblocked.`)
                  else void run({ action: 'block' }, `${seatLabel(activeSeat)} blocked.`)
                }}
                disabled={busy}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  String(activeSeat.status).toLowerCase() === 'blocked' || String(activeSeat.category).toLowerCase() === 'blocked'
                    ? 'border-white/[0.12] bg-white/[0.03] text-oatmeal/70 hover:text-ivory'
                    : 'border-red-400/25 bg-red-400/[0.05] text-red-300 hover:bg-red-400/10'
                }`}
              >
                {String(activeSeat.status).toLowerCase() === 'blocked' || String(activeSeat.category).toLowerCase() === 'blocked' ? (
                  <><Check className="h-4 w-4" aria-hidden="true" /> Unblock</>
                ) : (
                  <><Ban className="h-4 w-4" aria-hidden="true" /> Block</>
                )}
              </button>
            </div>
          </div>

          {action === 'assign' && (
            <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('vip')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[12px] transition-colors ${
                    category === 'vip'
                      ? 'border-champagne bg-champagne text-plum-deep'
                      : 'border-white/[0.12] bg-white/[0.03] text-oatmeal/60 hover:text-ivory'
                  }`}
                >
                  <Crown className="h-4 w-4" aria-hidden="true" /> VIP
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('tech')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[12px] transition-colors ${
                    category === 'tech'
                      ? 'border-champagne bg-champagne text-plum-deep'
                      : 'border-white/[0.12] bg-white/[0.03] text-oatmeal/60 hover:text-ivory'
                  }`}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" /> Viscom / Tech
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="assign-name" className="field-label">Attendee name</label>
                  <input id="assign-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="field-input" />
                </div>
                <div>
                  <label htmlFor="assign-phone" className="field-label">Mobile number</label>
                  <input
                    id="assign-phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    inputMode="numeric"
                    className="field-input font-mono tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAction(null)} className="btn-quiet text-[12px]">Cancel</button>
                <button type="button" onClick={assign} disabled={busy} className="btn-primary px-4 py-2.5 text-[12px]">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Assign seat
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

