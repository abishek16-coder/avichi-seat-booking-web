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
          className="fixed inset-0 z-[110] grid place-items-center bg-[#1f1b16]/60 p-4"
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
            aria-labelledby="vip-modal-title"
            className="w-full max-w-md rounded-2xl border border-[#1f1b16]/10 bg-white p-6 shadow-raise"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#faf8f5]">
                  <Crown className="h-4 w-4 text-[#7b7266]" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="vip-modal-title" className="font-display text-xl text-[#1f1b16]">VIP access</h2>
                  <p className="mt-1 text-xs text-[#5e554a]">A code is required for VIP seats</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#7b7266] transition-colors hover:bg-[#f4f0ea]"
                aria-label="Close VIP code dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <label htmlFor="vip-code" className="field-label">Access code</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b7266]" aria-hidden="true" />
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
                  placeholder="Enter VIP code"
                  className="field-input pl-10 font-mono"
                  aria-invalid={Boolean(error || serverError)}
                  aria-describedby={error || serverError ? 'vip-code-error' : undefined}
                />
              </div>
              {(error || serverError) && (
                <p id="vip-code-error" className="mt-2 text-xs text-[#b42318]">{error || serverError}</p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-2 text-sm text-[#1f1b16] transition-colors hover:bg-[#f4f0ea]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                className="rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-plum-deep"
              >
                Apply code
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
