import { ArrowRight, Loader2, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'

export type AttendeeValues = {
  name: string
  phone: string
}

type AttendeeFormProps = {
  onSubmit: (values: AttendeeValues) => void
  submitting?: boolean
  disabled?: boolean
}

const PHONE_PATTERN = /^[6-9]\d{9}$/

export function AttendeeForm({ onSubmit, submitting = false, disabled = false }: AttendeeFormProps) {
  const [values, setValues] = useState<AttendeeValues>({ name: '', phone: '' })
  const [errors, setErrors] = useState<Partial<AttendeeValues>>({})

  const validate = (): boolean => {
    const next: Partial<AttendeeValues> = {}
    const name = values.name.trim()
    if (name.length < 2) next.name = 'Please enter your full name (at least 2 characters)'
    else if (name.length > 80) next.name = 'Name is too long'
    else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) next.name = 'Use letters, spaces, dots, hyphens or apostrophes only'
    if (!PHONE_PATTERN.test(values.phone.trim())) next.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    onSubmit({ name: values.name.trim(), phone: values.phone.trim() })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-center gap-2 border-b border-[#1f1b16]/10 pb-3">
        <UserRound className="h-4 w-4 text-[#7b7266]" aria-hidden="true" />
        <h3 className="font-display text-lg text-[#1f1b16]">Attendee details</h3>
      </div>

      <div>
        <label htmlFor="attendee-name" className="field-label">Full name</label>
        <input
          id="attendee-name"
          name="name"
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          placeholder="Ananya Sharma"
          className="field-input"
          autoComplete="name"
          disabled={disabled}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'attendee-name-error' : undefined}
        />
        {errors.name && <p id="attendee-name-error" className="mt-2 text-xs text-[#b42318]">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="attendee-phone" className="field-label">Mobile number</label>
        <input
          id="attendee-phone"
          name="phone"
          value={values.phone}
          onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value.replace(/[^\d]/g, '').slice(0, 10) }))}
          placeholder="9876543210"
          inputMode="numeric"
          pattern="[6-9][0-9]{9}"
          className="field-input"
          autoComplete="tel"
          disabled={disabled}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'attendee-phone-error' : 'attendee-phone-hint'}
        />
        {errors.phone ? (
          <p id="attendee-phone-error" className="mt-2 text-xs text-[#b42318]">{errors.phone}</p>
        ) : (
          <p id="attendee-phone-hint" className="mt-2 text-xs text-[#7b7266]">10 digits, starting with 6–9</p>
        )}
      </div>

      <button
        type="submit"
        disabled={disabled || submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-plum px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-plum-deep disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        {submitting ? 'Confirming…' : 'Confirm free booking'}
      </button>
      <p className="text-center text-xs text-[#7b7266]">No payment is required for this event</p>
    </form>
  )
}
