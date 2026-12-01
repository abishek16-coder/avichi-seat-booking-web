import { Ban, Camera, Check, Crown, Loader2, RotateCcw, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { seatLabel } from '../../lib/format'
import type { AdminSeatUpdate, Seat } from '../../types'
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

  const sortedSeats = useMemo(
    () => [...seats].sort((a, b) => a.row.localeCompare(b.row) || a.number - b.number),
    [seats],
  )
  const activeSeat = seats.find((seat) => seat.id === activeId) ?? null

  const seatClass = (seat: Seat) => {
    const status = String(seat.status).toLowerCase()
    const seatCategory = String(seat.category).toLowerCase()
    if (status === 'blocked' || seatCategory === 'blocked') return 'border-[#b42318]/25 bg-[#b42318]/5 text-[#b42318] line-through decoration-[#b42318]/60 hover:bg-[#b42318]/10'
    if (status === 'booked') return 'border-[#1f1b16]/10 bg-[#f4f0ea] text-[#7b7266] hover:bg-white'
    if (seatCategory === 'vip') return 'border-plum bg-plum text-white hover:bg-[#2d002d]'
    if (seatCategory === 'tech') return 'border-plum/35 bg-[#faf8f5] text-plum hover:bg-[#f4f0ea]'
    return 'border-[#1f1b16]/15 bg-white text-[#1f1b16] hover:bg-[#f4f0ea]'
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
      `${seatLabel(activeSeat!)} assigned to ${category.toUpperCase()}.`,
    )
  }

  return (
    <section className="rounded-xl border border-[#1f1b16]/10 bg-white p-6" aria-labelledby="seat-manager-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="seat-manager-title" className="font-display text-2xl text-[#1f1b16]">Seat manager</h2>
          <p className="mt-1 text-sm text-[#5e554a]">Select a seat to assign, release or block it.</p>
        </div>
        <p className="text-sm text-[#5e554a] tabular-nums">{seats.length} seats</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {sortedSeats.map((seat) => (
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
            className={`grid h-9 w-9 place-items-center rounded-lg border text-xs font-medium tabular-nums transition-colors ${seatClass(seat)} ${
              activeId === seat.id ? 'ring-2 ring-plum ring-offset-2 ring-offset-white' : ''
            }`}
          >
            {seat.number}
          </button>
        ))}
      </div>

      {activeSeat && (
        <div className="mt-5 rounded-2xl border border-[#1f1b16]/10 bg-[#faf8f5] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#7b7266]">Selected seat</p>
              <p className="mt-1 font-display text-2xl text-[#1f1b16]">{seatLabel(activeSeat)}</p>
              <p className="mt-1 text-xs text-[#5e554a]">
                {String(activeSeat.category)} · {String(activeSeat.status)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAction('assign')}
                className="inline-flex items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2d002d]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" /> Assign attendee
              </button>
              <button
                type="button"
                onClick={() => void run({ action: 'release' }, `${seatLabel(activeSeat)} released.`)}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] transition-colors hover:bg-[#f4f0ea] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4 text-[#5e554a]" aria-hidden="true" /> Release
              </button>
              <button
                type="button"
                onClick={() => {
                  const isBlocked = String(activeSeat.status).toLowerCase() === 'blocked' || String(activeSeat.category).toLowerCase() === 'blocked'
                  if (isBlocked) void run({ action: 'unblock' }, `${seatLabel(activeSeat)} unblocked.`)
                  else void run({ action: 'block' }, `${seatLabel(activeSeat)} blocked.`)
                }}
                disabled={busy}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  String(activeSeat.status).toLowerCase() === 'blocked' || String(activeSeat.category).toLowerCase() === 'blocked'
                    ? 'border-[#1f1b16]/10 bg-white text-[#1f1b16] hover:bg-[#f4f0ea]'
                    : 'border-[#b42318]/20 bg-white text-[#b42318] hover:bg-[#b42318]/5'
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
            <div className="mt-5 space-y-4 border-t border-[#1f1b16]/10 pt-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('vip')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                    category === 'vip' ? 'border-plum bg-plum text-white' : 'border-[#1f1b16]/10 bg-white text-[#5e554a] hover:bg-[#f4f0ea]'
                  }`}
                >
                  <Crown className="h-4 w-4" aria-hidden="true" /> VIP
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('tech')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                    category === 'tech' ? 'border-plum bg-plum text-white' : 'border-[#1f1b16]/10 bg-white text-[#5e554a] hover:bg-[#f4f0ea]'
                  }`}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" /> Viscom / Tech
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="assign-name" className="mb-2 block text-sm text-[#5e554a]">Attendee name</label>
                  <input id="assign-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20" />
                </div>
                <div>
                  <label htmlFor="assign-phone" className="mb-2 block text-sm text-[#5e554a]">Mobile number</label>
                  <input
                    id="assign-phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    inputMode="numeric"
                    className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] tabular-nums placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAction(null)} className="rounded-lg px-4 py-2 text-sm text-[#5e554a] transition-colors hover:bg-[#f4f0ea] hover:text-[#1f1b16]">Cancel</button>
                <button
                  type="button"
                  onClick={assign}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2d002d] disabled:cursor-not-allowed disabled:opacity-50"
                >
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
