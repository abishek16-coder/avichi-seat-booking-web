import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type ToastKind = 'success' | 'error' | 'info'
type ToastItem = { id: number; kind: ToastKind; message: string; title?: string }

type ToastApi = {
  showToast: (message: string, kind?: ToastKind, title?: string) => void
  dismissToast: (id: number) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const icons: Record<ToastKind, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const styles: Record<ToastKind, string> = {
  success: 'border-emerald-300/25 text-emerald-200',
  error: 'border-red-300/30 text-red-200',
  info: 'border-champagne/25 text-champagne',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, kind: ToastKind = 'info', title?: string) => {
      const id = Date.now() + Math.random()
      setToasts((current) => [...current.slice(-3), { id, kind, message, title }])
      window.setTimeout(() => dismissToast(id), 5200)
    },
    [dismissToast],
  )

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed right-4 top-24 z-[120] flex w-[min(92vw,24rem)] flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = icons[toast.kind]
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.96 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={`pointer-events-auto flex gap-3 rounded-xl border bg-[#1b1718] p-4 ${styles[toast.kind]}`}
                role={toast.kind === 'error' ? 'alert' : 'status'}
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  {toast.title && <p className="text-sm font-semibold text-ivory">{toast.title}</p>}
                  <p className="text-sm leading-snug text-oatmeal/70">{toast.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="rounded-lg p-1 text-oatmeal/45 transition hover:bg-white/10 hover:text-ivory"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext)
  if (context) return context
  return { showToast: () => undefined, dismissToast: () => undefined }
}
