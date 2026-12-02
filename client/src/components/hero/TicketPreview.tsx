import { QRCodeSVG } from 'qrcode.react'
import { formatDate, formatTime } from '../../lib/format'
import type { EventInfo } from '../../types'

export function TicketPreview({ event }: { event: EventInfo | null }) {
  const previewValue = `avichi-preview:${event?.event_date ?? 'date-tba'}:${event?.event_time ?? 'time-tba'}`

  return (
    <div className="relative w-full max-w-[390px]">
      <div className="relative overflow-hidden rounded-2xl border border-champagne/25 bg-[#f4ebdd] text-[#2a0a12]">
        <div className="relative overflow-hidden bg-[#260910] px-6 pb-6 pt-5 text-ivory">
          <div className="relative flex items-center justify-between text-[11px] text-champagne/80">
            <span>Avichi · AC Theatre</span>
            <span>Free entry</span>
          </div>

          <p className="relative mt-7 font-display text-[26px] leading-[1.12] tracking-[-0.015em]">
            {event?.name ?? 'Avichi College of Arts and Science AC Theatre'}
          </p>

          <div className="relative mt-5 flex items-end justify-between">
            <p className="text-[11px] text-oatmeal/60">Admit one</p>
            <span className="rounded-lg border border-champagne/30 bg-champagne/10 px-3 py-1.5 font-mono text-sm text-champagne">
              A12
            </span>
          </div>
        </div>

        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-champagne/20 bg-[#0f0d0e]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-champagne/20 bg-[#0f0d0e]"
          />
          <div className="border-y border-dashed border-[#2a0a12]/20 bg-[#f4ebdd] px-6 py-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <div>
                <dt className="text-[11px] text-[#2a0a12]/50">Date</dt>
                <dd className="mt-1.5 text-[13px] font-medium">{formatDate(event?.event_date)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#2a0a12]/50">Time</dt>
                <dd className="mt-1.5 font-mono text-[13px]">{formatTime(event?.event_time)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] text-[#2a0a12]/50">Venue</dt>
                <dd className="mt-1.5 text-[13px]">
                  {event?.venue ?? 'AC Theatre, Avichi College of Arts and Science'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex items-center gap-4 px-6 py-5">
          <div className="shrink-0 rounded-lg border border-[#2a0a12]/10 bg-white p-1.5">
            <QRCodeSVG
              value={previewValue}
              size={74}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#2A0A12"
              marginSize={0}
              title="Ticket preview QR code"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#2a0a12]/50">Scan at the door</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#2a0a12]/65">
              Your seat is confirmed once this ticket is issued. No payment, no queue at the counter.
            </p>
            <div className="mt-3 flex h-5 items-end gap-[2px]" aria-hidden="true">
              {[3, 8, 5, 11, 6, 4, 10, 7, 3, 9, 5, 12, 4, 8, 6, 3, 9, 5, 7, 11, 4, 8, 3, 6, 9, 4, 7].map(
                (height, index) => (
                  <span
                    key={index}
                    className="w-[2px] rounded-full bg-[#2a0a12]/55"
                    style={{ height: `${height + 4}px` }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
