import { AnimatePresence, motion } from 'framer-motion'
import { Crown, LockKeyhole, X } from 'lucide-react'
import { useEffect, useState } from 'react'

type VipCodeModalProps = {
  open: boolean
  onClose: () => void
  onConfirm: (code: string) => void
  serverError?: string | null
}

export function VipCodeModal({ open, onClose, onConfirm, serverError }: VipCodeModalProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setCode('')
    setError(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const confirm = () => {
    if (!code.trim()) {
      setError('Please enter the VIP access code')
      return
    }
    onConfirm(code.trim())
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[110] grid place-items-center bg-[#0b0305]/80 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vip-modal-title"
            className="relative w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-[#161314] p-6"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-champagne/80">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="vip-modal-title" className="font-display text-xl text-ivory">VIP access</h2>
                  <p className="mt-1 text-xs text-oatmeal/50">A code is required for VIP seats</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="icon-button" aria-label="Close VIP code dialog">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6">
              <label htmlFor="vip-code" className="field-label">Access code</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-champagne/50" aria-hidden="true" />
                <input
                  id="vip-code"
                  autoFocus
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value)
                    setError(null)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') confirm()
                  }}
                  placeholder="VIP access code"
                  className="field-input pl-12 font-mono"
                  aria-invalid={Boolean(error || serverError)}
                  aria-describedby={error || serverError ? 'vip-code-error' : undefined}
                />
              </div>
              {(error || serverError) && (
                <p id="vip-code-error" className="mt-2 text-xs text-red-300">{error || serverError}</p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="btn-secondary px-5 py-2.5">
                Cancel
              </button>
              <button type="button" onClick={confirm} className="btn-primary px-5 py-2.5">
                Apply code
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
