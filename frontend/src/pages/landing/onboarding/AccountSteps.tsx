import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { ObError, OnbFrame } from './OnbFrame'

interface Common {
  progress: number
  onBack: () => void
  onNext: () => void
  error: string
}

type Field = InputHTMLAttributes<HTMLInputElement> & { label: string }

const Input = ({ label, ...input }: Field) => (
  <label className="ob-field">
    <span>{label}</span>
    <input className="ob-in" {...input} />
  </label>
)

export function TextStep({
  progress,
  onBack,
  onNext,
  error,
  title,
  lead,
  field,
  whatsapp,
  button = 'Next',
  ghost,
}: Common & { title: string; lead?: string; field: Field; whatsapp?: { checked: boolean; onChange: (v: boolean) => void }; button?: string; ghost?: { label: string; onClick: () => void } }) {
  return (
    <OnbFrame progress={progress} onBack={onBack} onSubmit={onNext} button={button} ghost={ghost}>
      <h1 className="ob-h">{title}</h1>
      {lead && <p className="ob-lead">{lead}</p>}
      <Input {...field} aria-invalid={Boolean(error)} autoFocus />
      <ObError message={error} />
      {whatsapp && (
        <label className="ob-tick plain">
          <input type="checkbox" checked={whatsapp.checked} onChange={(e) => whatsapp.onChange(e.target.checked)} />
          <span>Send me weekly family learning updates and subscription reminders on WhatsApp. I can turn this off in settings or reply STOP.</span>
        </label>
      )}
    </OnbFrame>
  )
}

export function PasswordStep({
  progress,
  onBack,
  onNext,
  error,
  password,
  confirm,
  onPassword,
  onConfirm,
  button = 'Next',
}: Common & { password: string; confirm: string; onPassword: (v: string) => void; onConfirm: (v: string) => void; button?: string }) {
  const [shown, setShown] = useState(false)
  const type = shown ? 'text' : 'password'
  return (
    <OnbFrame progress={progress} onBack={onBack} onSubmit={onNext} button={button}>
      <h1 className="ob-h">Choose a password</h1>
      <p className="ob-lead">At least 6 characters.</p>
      <Input label="Password" type={type} value={password} onChange={(e) => onPassword(e.target.value)} aria-invalid={Boolean(error) && password.length < 6} autoComplete="new-password" autoFocus />
      <Input label="Confirm password" type={type} value={confirm} onChange={(e) => onConfirm(e.target.value)} aria-invalid={Boolean(error) && password.length >= 6} autoComplete="new-password" />
      <ObError message={error} />
      <button type="button" className="ob-show" onClick={() => setShown(!shown)}>
        {shown ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
        {shown ? 'Hide password' : 'Show password'}
      </button>
    </OnbFrame>
  )
}
