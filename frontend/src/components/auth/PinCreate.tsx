import { useCallback, useRef, useState } from 'react'
import { LoginPinPad, type LoginPinResult } from './LoginPinPad'
import { PinScreen } from './PinScreen'

interface PinCreateProps {
  /** First heading, for example "Choose your PIN" or "Create your parent PIN". */
  title?: string
  lead?: string
  avatarId?: string | null
  name?: string
  showInitial?: boolean
  backLabel?: string
  onBack?: () => void
  /** Saves the PIN once it has been typed twice and matches. */
  onSave: (pin: string) => Promise<{ success: boolean; message?: string }>
  onDone?: () => void
  /** For multi-step flows: progress to show while the first / second PIN entry is on screen. */
  progress?: [number, number]
  /** Dark stage look. On by default. */
  dark?: boolean
}

/** Set a new PIN: type it, type it again, save. Same dots and keypad as every other PIN screen. */
export const PinCreate = ({
  title = 'Choose a secret PIN',
  lead = '4 digits only you know.',
  avatarId,
  name,
  showInitial,
  backLabel,
  onBack,
  onSave,
  onDone,
  progress,
  dark = true,
}: PinCreateProps) => {
  const [step, setStep] = useState<1 | 2>(1)
  const first = useRef('')

  const submit = useCallback(
    async (pin: string): Promise<LoginPinResult> => {
      if (step === 1) {
        first.current = pin
        return { success: true }
      }
      if (pin !== first.current) return { success: false, message: "Those two don't match. Try again." }
      const res = await onSave(pin)
      return res.success ? { success: true } : { success: false, message: res.message || 'Could not save your PIN. Try again.' }
    },
    [step, onSave],
  )

  const next = useCallback(() => {
    if (step === 1) setStep(2)
    else onDone?.()
  }, [step, onDone])

  return (
    <PinScreen
      title={step === 1 ? title : 'Type it again'}
      lead={step === 1 ? lead : 'The same 4 digits, to be sure.'}
      avatarId={avatarId}
      name={name}
      showInitial={showInitial}
      backLabel={step === 2 ? 'Start over' : backLabel}
      onBack={step === 2 ? () => { first.current = ''; setStep(1) } : onBack}
      progress={progress ? progress[step - 1] : undefined}
      dark={dark}
    >
      <LoginPinPad key={step} onSubmit={submit} onSuccess={next} />
    </PinScreen>
  )
}

export default PinCreate
