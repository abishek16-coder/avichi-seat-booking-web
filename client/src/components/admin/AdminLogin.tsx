import { KeyRound, Loader2, ShieldCheck, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ApiError } from '../../lib/api'
import { useToast } from '../ui/Toast'

export function AdminLogin() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Enter your username and password.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await login(username.trim(), password.trim())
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
    <main className="relative isolate flex min-h-[100svh] items-center overflow-hidden py-24">
      <img src="/images/projector.jpg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />
      <div className="absolute inset-0 -z-10 bg-[#0f0d0e]/80" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0f0d0e] via-[#0f0d0e]/70 to-[#0f0d0e]/30" />

      <div className="section-shell relative w-full">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_420px]">
          <div className="hidden lg:block">
            <p className="eyebrow">Restricted access</p>
            <h1 className="mt-5 max-w-xl font-display text-[clamp(3rem,6vw,5rem)] leading-[0.98] tracking-[-0.035em] text-ivory">
              Run the AC Theatre from one desk
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-oatmeal/60">
              Manage seat allocations, attendee records and event details for the Avichi College AC Theatre.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#161314] p-7 sm:p-8">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-champagne/80">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-[12px] text-oatmeal/55">Admin desk</p>
            </div>
            <h2 className="mt-5 font-display text-3xl text-ivory">Sign in</h2>
            <p className="mt-2 text-sm leading-relaxed text-oatmeal/50">
              Sign in with your admin username and password to manage the seat plan and bookings.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="admin-username" className="field-label">Username</label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-champagne/50" aria-hidden="true" />
                  <input
                    id="admin-username"
                    type="text"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      setError(null)
                    }}
                    placeholder="Enter username"
                    autoComplete="username"
                    className="field-input pl-11"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'admin-error' : undefined}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="admin-password" className="field-label">Password</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-champagne/50" aria-hidden="true" />
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError(null)
                    }}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="field-input pl-11"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'admin-error' : undefined}
                  />
                </div>
                {error && <p id="admin-error" className="mt-2 text-sm text-red-300">{error}</p>}
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {busy ? 'Verifying' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  )
}
