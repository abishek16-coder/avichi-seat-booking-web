import { FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { useToast } from '../ui/Toast'
import type { BookingFilters } from './BookingsTable'

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ExportButton({ filters }: { filters?: BookingFilters }) {
  const { showToast } = useToast()
  const [busy, setBusy] = useState<'csv' | 'xlsx' | null>(null)

  const exportFile = async (format: 'csv' | 'xlsx') => {
    setBusy(format)
    try {
      const { blob, filename } = await api.adminExport(format, filters)
      saveBlob(blob, filename)
      showToast(`${format.toUpperCase()} export downloaded.`, 'success', 'Export ready')
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not export bookings.'
      showToast(message, 'error', 'Export failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => void exportFile('csv')}
        disabled={busy !== null}
        className="inline-flex items-center gap-2 rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] transition-colors hover:bg-[#f4f0ea] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy === 'csv' ? <Loader2 className="h-4 w-4 animate-spin text-[#5e554a]" aria-hidden="true" /> : <FileText className="h-4 w-4 text-[#5e554a]" aria-hidden="true" />}
        Download CSV
      </button>
      <button
        type="button"
        onClick={() => void exportFile('xlsx')}
        disabled={busy !== null}
        className="inline-flex items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2d002d] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy === 'xlsx' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
        Download Excel (.xlsx)
      </button>
    </div>
  )
}
