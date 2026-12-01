import { KeyRound, Loader2, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ApiError } from '../../lib/api'
import { useToast } from '../ui/Toast'

export function AdminLogin() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password.trim()) {
      setError('Enter the admin access key.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await login(password.trim())
      showToast('Welcome to the admin desk.', 'success', 'Signed in')
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Admin sign-in failed. Please try again.'
      setError(message)
      showToast(message, 'error', 'Sign-in failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="section-shell flex min-h-[70vh] items-center py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#1f1b16]/10 bg-white p-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#7b7266]" aria-hidden="true" />
          <p className="text-xs text-[#7b7266]">Restricted area</p>
        </div>
        <h1 className="mt-3 font-display text-3xl text-[#1f1b16]">Admin desk</h1>
        <p className="mt-2 text-sm text-[#5e554a]">
          Avichi College of Arts and Science AC Theatre
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#5e554a]">
          Sign in to manage the seat plan, attendee records and event details.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm text-[#5e554a]">Admin access key</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b7266]" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setError(null)
                }}
                placeholder="Enter access key"
                autoComplete="current-password"
                className="w-full rounded-lg border border-[#1f1b16]/10 bg-white px-4 py-3 pl-10 text-sm text-[#1f1b16] placeholder:text-[#7b7266] transition-colors focus:border-plum focus:ring-2 focus:ring-plum/20"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'admin-error' : undefined}
              />
            </div>
            {error && <p id="admin-error" className="mt-2 text-sm text-[#b42318]">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2d002d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {busy ? 'Verifying' : 'Enter admin desk'}
          </button>
        </form>
      </div>
    </main>
  )
}
