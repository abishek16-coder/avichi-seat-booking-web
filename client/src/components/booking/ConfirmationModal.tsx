import { motion } from 'framer-motion'
import { CheckCircle2, Download, FileImage, FileText, X } from 'lucide-react'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { useRef, useState } from 'react'
import { safeFileName } from '../../lib/format'
import type { Booking, EventInfo } from '../../types'
import { useToast } from '../ui/Toast'
import { ETicketCard } from './ETicketCard'

type ConfirmationModalProps = {
  booking: Booking
  event: EventInfo | null
  onClose: () => void
}

export function ConfirmationModal({ booking, event, onClose }: ConfirmationModalProps) {
  const ticketRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState<'png' | 'pdf' | null>(null)
  const { showToast } = useToast()

  const capture = async (): Promise<string> => {
    if (!ticketRef.current) throw new Error('Ticket is not ready yet')
    return toPng(ticketRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#FAF8F5',
      skipFonts: true,
    })
  }

  const downloadPng = async () => {
    setBusy('png')
    try {
      const dataUrl = await capture()
      const link = document.createElement('a')
      link.download = `${safeFileName(booking.id)}-ticket.png`
      link.href = dataUrl
      link.click()
      showToast('Your ticket image has been downloaded', 'success', 'Download ready')
    } catch {
      showToast('Could not create the image. Please try again', 'error', 'Download failed')
    } finally {
      setBusy(null)
    }
  }

  const downloadPdf = async () => {
    setBusy('pdf')
    try {
      const dataUrl = await capture()
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const image = pdf.getImageProperties(dataUrl)
      const scale = Math.min(pageWidth / image.width, pageHeight / image.height)
      const width = image.width * scale
      const height = image.height * scale
      pdf.addImage(dataUrl, 'PNG', (pageWidth - width) / 2, (pageHeight - height) / 2, width, height)
      pdf.save(`${safeFileName(booking.id)}-ticket.pdf`)
      showToast('Your ticket PDF has been downloaded', 'success', 'Download ready')
    } catch {
      showToast('Could not create the PDF. Please try again', 'error', 'Download failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[115] grid place-items-center overflow-y-auto bg-[#1f1b16]/65 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        className="my-8 w-full max-w-4xl rounded-2xl border border-[#1f1b16]/10 bg-white p-5 shadow-raise sm:p-7"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.08 }}
              className="inline-flex items-center gap-2 text-xs text-[#5e554a]"
            >
              <CheckCircle2 className="h-4 w-4 text-plum" aria-hidden="true" />
              Booking confirmed
            </motion.span>
            <h2 id="confirmation-title" className="mt-3 font-display text-3xl tracking-[-0.02em] text-[#1f1b16]">
              Your seats are reserved
            </h2>
            <p className="mt-2 text-sm text-[#5e554a]">
              Keep this ticket handy at the entrance
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#7b7266] transition-colors hover:bg-[#f4f0ea]"
            aria-label="Close confirmation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
          <div className="flex justify-center">
            <ETicketCard ref={ticketRef} booking={booking} event={event} />
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-xl border border-[#1f1b16]/10 bg-[#faf8f5] p-5">
              <p className="text-sm leading-relaxed text-[#5e554a]">
                A confirmation has been recorded for{' '}
                <span className="font-medium text-[#1f1b16]">{booking.name}</span>. The QR code on the ticket is for quick check-in.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void downloadPng()}
              disabled={busy !== null}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-plum px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-plum-deep disabled:opacity-50"
            >
              <FileImage className="h-4 w-4" aria-hidden="true" />
              {busy === 'png' ? 'Preparing image…' : 'Download PNG'}
            </button>
            <button
              type="button"
              onClick={() => void downloadPdf()}
              disabled={busy !== null}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1f1b16]/10 bg-white px-5 py-3 text-sm text-[#1f1b16] transition-colors hover:bg-[#f4f0ea] disabled:opacity-50"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {busy === 'pdf' ? 'Preparing PDF…' : 'Download PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm text-[#5e554a] transition-colors hover:text-[#1f1b16]"
            >
              <Download className="h-4 w-4 rotate-180" aria-hidden="true" />
              Back to booking
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
