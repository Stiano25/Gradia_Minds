import { useEffect, useRef, useState } from 'react'
import { PinBoxes } from '../../components/auth/PinBoxes'
import { Link } from 'react-router-dom'
import { AVATARS, Avatar, DEFAULT_AVATAR_ID } from '@/components/avatars'
import { api } from '@/lib/api'
import { AuthFrame, AxError, AxField, AxNote, AxTick, type AxNoteState, type SideStep } from './AuthFrame'

type IdCheck = 'idle' | 'checking' | 'free' | 'taken' | 'unknown'
const GID_RE = /^[a-z][a-z0-9]{2,19}$/

/** Live helper for the Gradia ID: first the rule that is still missing, then whether the ID is free. */
const gidNote = (id: string, check: IdCheck): { text: string; state: AxNoteState } => {
  if (!id) return { text: '3 to 20 characters. Start with a letter, then letters or numbers.', state: 'rule' }
  if (!/^[a-z]/.test(id)) return { text: 'Start with a letter.', state: 'bad' }
  if (/[^a-z0-9]/.test(id)) return { text: 'Letters and numbers only, no dots or dashes.', state: 'bad' }
  if (id.length > 20) return { text: '20 characters at most.', state: 'bad' }
  if (id.length < 3) return { text: `${3 - id.length} more character${3 - id.length === 1 ? '' : 's'} to go.`, state: 'rule' }
  if (check === 'taken') return { text: 'That one is taken. Try another.', state: 'bad' }
  if (check === 'free') return { text: 'Free to use.', state: 'ok' }
  if (check === 'unknown') return { text: 'Looks fine. We check again when you continue.', state: 'rule' }
  return { text: 'Checking...', state: 'rule' }
}

const pinCountNote = (v: string): { text: string; state: AxNoteState } =>
  v.length === 0
    ? { text: '4 digits, numbers only.', state: 'rule' }
    : v.length < 4
      ? { text: `${4 - v.length} more digit${4 - v.length === 1 ? '' : 's'}.`, state: 'rule' }
      : { text: 'That is 4 digits.', state: 'ok' }

const pinMatchNote = (a: string, b: string): { text: string; state: AxNoteState } =>
  b.length < 4
    ? { text: `${4 - b.length} more digit${4 - b.length === 1 ? '' : 's'}.`, state: 'rule' }
    : a === b
      ? { text: 'They match.', state: 'ok' }
      : { text: 'Not the same as the first one.', state: 'bad' }

type Step = 'pin' | 'name' | 'gid' | 'lpin' | 'grade' | 'confirm' | 'done'

export interface NewLearner {
  name: string
  grade: number
  birthMonth: number
  birthYear: number
  avatar: string
  pin: string
  consent: boolean
  gradiaId?: string
}

interface Props {
  /** onboard: after sign-up (PIN first, then the learner, then a short done screen). add: just the learner steps. */
  mode: 'onboard' | 'add'
  /** The parent has no PIN yet (first visit). Otherwise step 1 asks for the existing PIN. */
  needsPin: boolean
  /** The parent PIN was already checked (add mode), so no PIN step. */
  unlocked: boolean
  /** Same calls the old screens used: setupParentPin, enterProfile, createChild. Each throws on failure. */
  onSetPin: (pin: string) => Promise<void>
  onUnlock: (pin: string) => Promise<{ success: boolean; message?: string }>
  onCreate: (data: NewLearner) => Promise<{ gradiaId?: string | null } | void>
  /** Called with the new learner's profile name after the done screen, or on cancel. */
  onFinish: () => void
  onBack: () => void
  backLabel: string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = [2010, 2011, 2012, 2013, 2014, 2015]

export function LearnerWizard({ mode, needsPin, unlocked, onSetPin, onUnlock, onCreate, onFinish, onBack, backLabel }: Props) {
  const [step, setStep] = useState<Step>(unlocked ? 'name' : 'pin')
  const [parentPin, setParentPin] = useState('')
  const [parentPin2, setParentPin2] = useState('')
  const [pinSaved, setPinSaved] = useState(!needsPin)
  const [confirming, setConfirming] = useState(false)
  const [idCheck, setIdCheck] = useState<IdCheck>('idle')
  const idCache = useRef(new Map<string, IdCheck>())
  const [name, setName] = useState('')
  const [gid, setGid] = useState('')

  // Debounced availability check. A found ID is taken, 404 means free. Results are cached so retyping does not hit the rate limit.
  useEffect(() => {
    const id = gid.trim().toLowerCase()
    if (!GID_RE.test(id)) return setIdCheck('idle')
    const cached = idCache.current.get(id)
    if (cached) return setIdCheck(cached)
    setIdCheck('checking')
    let stale = false
    const t = setTimeout(async () => {
      let result: IdCheck
      try {
        await api.profiles.gradiaLookup(id)
        result = 'taken'
      } catch (err: any) {
        result = err?.status === 404 ? 'free' : 'unknown'
      }
      if (result !== 'unknown') idCache.current.set(id, result)
      if (!stale) setIdCheck(result)
    }, 450)
    return () => {
      stale = true
      clearTimeout(t)
    }
  }, [gid])
  const [lpin, setLpin] = useState('')
  const [grade, setGrade] = useState(7)
  const [month, setMonth] = useState(1)
  const [year, setYear] = useState(2012)
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR_ID)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [relock, setRelock] = useState(false)
  const [createdId, setCreatedId] = useState('')

  const first = name.trim()
  const go = (s: Step) => {
    setError('')
    setStep(s)
  }

  const order: Step[] = [...(unlocked && !relock ? [] : (['pin'] as Step[])), 'name', 'gid', 'lpin', 'grade', 'confirm']
  const at = order.indexOf(step)
  const dots = order.length

  const side: Parameters<typeof AuthFrame>[0]['side'] =
    mode === 'onboard'
      ? {
          head: step === 'pin' ? 'Your PIN keeps' : 'Add your first',
          green: step === 'pin' ? 'settings yours' : 'learner',
          text:
            step === 'pin'
              ? 'Your PIN stops learners changing settings or payments. You use it to add learners.'
              : 'You choose the learner’s Gradia ID and PIN. They type both to log in.',
          steps: [
            { label: 'Create your account', state: 'done' },
            { label: needsPin ? 'Set your PIN' : 'Enter your PIN', state: step === 'pin' ? 'now' : 'done' },
            { label: 'Add your first learner', state: step === 'pin' ? 'next' : 'now' },
          ] as SideStep[],
        }
      : {
          head: 'Add a',
          green: 'learner',
          text: 'You choose the learner’s Gradia ID and PIN. They type both to log in.',
          note: 'takes about a minute',
        }

  const prev: Partial<Record<Step, Step>> = { gid: 'name', lpin: 'gid', grade: 'lpin', confirm: 'grade' }
  const back =
    step === 'done'
      ? undefined
      : prev[step]
        ? { label: 'Back', onClick: () => go(prev[step] as Step) }
        : { label: backLabel, onClick: onBack }

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!/^\d{4}$/.test(parentPin)) return setError('PIN must be exactly 4 digits')
    if (!pinSaved && !confirming) {
      setParentPin2('')
      setConfirming(true)
      return
    }
    if (!pinSaved && parentPin !== parentPin2) {
      setParentPin2('')
      return setError('The two PINs do not match. Try again.')
    }
    setBusy(true)
    try {
      if (!pinSaved) {
        await onSetPin(parentPin)
        setPinSaved(true)
      }
      const res = await onUnlock(parentPin)
      if (!res.success) {
        setError(res.message || 'That PIN is not right. Try again.')
        return
      }
      setRelock(false)
      go('name')
    } catch (err: any) {
      setError(err?.message || 'Failed to configure parent PIN')
    } finally {
      setBusy(false)
    }
  }

  const submitName = (e: React.FormEvent) => {
    e.preventDefault()
    if (!first) return setError('Child name is required')
    go('gid')
  }

  const submitGid = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = gid.trim().toLowerCase()
    if (!id) return go('lpin')
    if (!/^[a-z][a-z0-9]{2,19}$/.test(id)) {
      return setError('Gradia ID must be 3 to 20 characters. Start with a letter, then use only letters or numbers (no dots or spaces).')
    }
    setBusy(true)
    try {
      // The lookup finds an existing learner, so a found ID is already taken. 404 means it is free.
      await api.profiles.gradiaLookup(id)
      setError('That Gradia ID is already taken. Please choose another.')
    } catch {
      // 404 means the ID is free. Any other failure: carry on; the final step still checks.
      go('lpin')
    } finally {
      setBusy(false)
    }
  }

  const submitLpin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{4}$/.test(lpin)) return setError('PIN must be exactly 4 digits')
    go('grade')
  }

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!first) return setError('Child name is required')
    if (!/^\d{4}$/.test(lpin)) return setError('PIN must be exactly 4 digits')
    if (!consent) return setError('Parental consent is required to create a profile')
    setBusy(true)
    try {
      const created = await onCreate({
        name: first,
        grade,
        birthMonth: month,
        birthYear: year,
        avatar,
        pin: lpin,
        consent: true,
        ...(gid.trim() ? { gradiaId: gid.trim().toLowerCase() } : {}),
      })
      setCreatedId((created && created.gradiaId) || '')
      go('done')
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        // Parent unlock expired or was rejected: ask for the PIN again
        setRelock(true)
        setParentPin('')
        setStep('pin')
        setError('Please enter your PIN again to continue.')
      } else {
        setError(err?.message || 'Failed to create child profile')
      }
    } finally {
      setBusy(false)
    }
  }

  const dotRow = step !== 'done' && (
    <div className="ax-dots" role="img" aria-label={`Step ${at + 1} of ${dots}`}>
      {order.map((s, i) => (
        <i key={s} className={i === at ? 'on' : ''} />
      ))}
    </div>
  )

  const frame = (p: { title: string; lead?: React.ReactNode; children: React.ReactNode }) => (
    <AuthFrame {...p} icon={null} side={side} back={back} overlay={mode === 'add'}>
      {p.children}
      {dotRow}
    </AuthFrame>
  )

  if (step === 'pin') {
    return frame({
      title: relock || !needsPin ? 'Enter your PIN' : confirming && !pinSaved ? 'Type your PIN again' : 'Set your PIN',
      lead:
        relock || !needsPin
          ? 'You need your PIN to add a learner.'
          : confirming && !pinSaved
            ? 'Once more, so we know it is right.'
            : 'Pick 4 digits. You use this PIN to add learners and change settings. Learners never need it.',
      children: (
        <form onSubmit={submitPin} className="ax-form" noValidate>
          {!pinSaved && confirming ? (
            <PinBoxes key="c" id="ob-pin-2" label="Type your PIN again" value={parentPin2} onChange={(v) => { setParentPin2(v); setError('') }} autoFocus />
          ) : (
            <PinBoxes key="a" id="ob-pin" label="Your 4-digit PIN" value={parentPin} onChange={(v) => { setParentPin(v); setError('') }} autoFocus />
          )}
          {!error && (!pinSaved && confirming ? (
            <AxNote {...pinMatchNote(parentPin, parentPin2)} />
          ) : (
            <AxNote {...pinCountNote(parentPin)} />
          ))}
          <AxError message={error} />
          <div className="ax-btns">
            <button type="submit" className="ax-btn" disabled={busy}>
              {busy ? 'Saving...' : 'Next'}
            </button>
            {!pinSaved && confirming && (
              <button type="button" className="ax-textbtn" onClick={() => { setConfirming(false); setParentPin2(''); setError('') }}>
                Back
              </button>
            )}
          </div>
        </form>
      ),
    })
  }

  if (step === 'name') {
    return frame({
      title: mode === 'onboard' ? 'Who is your first learner?' : 'Who is the learner?',
      lead: 'A first name or nickname is enough.',
      children: (
        <form onSubmit={submitName} className="ax-form" noValidate>
          <AxField
            id="cl-name"
            label="Learner's name"
            size="txt"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            placeholder="e.g. Brian, Faith, Leo"
            autoComplete="off"
            autoFocus
          />
          <AxError message={error} />
          <div className="ax-btns">
            <button type="submit" className="ax-btn">
              Next
            </button>
          </div>
        </form>
      ),
    })
  }

  if (step === 'gid') {
    return frame({
      title: 'Choose a Gradia ID',
      lead: `You choose it. ${first || 'Your learner'} types it to log in on any phone. You can skip this.`,
      children: (
        <form onSubmit={submitGid} className="ax-form" noValidate>
          <AxField
            id="cl-gid"
            label="Gradia ID (optional)"
            size="txt"
            value={gid}
            onChange={(e) => {
              setGid(e.target.value.replace(/\s/g, '').toLowerCase())
              setError('')
            }}
            placeholder="e.g. amani7"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
          />
          {error ? <AxError message={error} /> : <AxNote {...gidNote(gid.trim().toLowerCase(), idCheck)} />}
          <div className="ax-btns">
            <button type="submit" className="ax-btn" disabled={busy}>
              {busy ? 'Checking...' : gid.trim() ? 'Next' : 'Skip for now'}
            </button>
          </div>
        </form>
      ),
    })
  }

  if (step === 'lpin') {
    return frame({
      title: `Set ${first || 'the learner'}’s PIN`,
      lead: `4 digits. You choose it, and ${first || 'your learner'} types it every time they log in.`,
      children: (
        <form onSubmit={submitLpin} className="ax-form" noValidate>
          <PinBoxes id="cl-pin" label="Learner's 4-digit PIN" value={lpin} onChange={(v) => { setLpin(v); setError('') }} autoFocus />
          {!error && <AxNote {...pinCountNote(lpin)} />}
          <AxError message={error} />
          <div className="ax-btns">
            <button type="submit" className="ax-btn">
              Next
            </button>
          </div>
        </form>
      ),
    })
  }

  if (step === 'grade') {
    return frame({
      title: 'Which grade?',
      lead: 'Joining Grade 7, 8 or 9 in January 2027.',
      children: (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            go('confirm')
          }}
          className="ax-form"
        >
          <div className="ax-grades" role="group" aria-label="Grade">
            {[7, 8, 9].map((g) => (
              <button key={g} type="button" className="ax-grade" aria-pressed={grade === g} onClick={() => setGrade(g)}>
                {g}
                <small>Grade</small>
              </button>
            ))}
          </div>
          <div className="ax-two">
            <div className="ax-f">
              <label htmlFor="cl-month">Birth month</label>
              <select id="cl-month" className="ax-in" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="ax-f">
              <label htmlFor="cl-year">Birth year</label>
              <select id="cl-year" className="ax-in" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="ax-btns">
            <button type="submit" className="ax-btn">
              Next
            </button>
          </div>
        </form>
      ),
    })
  }

  if (step === 'confirm') {
    return frame({
      title: 'Check and finish',
      children: (
        <form onSubmit={submitCreate} className="ax-form" noValidate>
          <dl className="ax-sum">
            <dt>Name</dt>
            <dd>{first}</dd>
            <dt>Gradia ID</dt>
            <dd>{gid.trim() || 'We will make one for you'}</dd>
            <dt>PIN</dt>
            <dd>You set it</dd>
            <dt>Grade</dt>
            <dd>{grade}</dd>
          </dl>
          <div>
            <span className="ax-label" id="cl-av">
              Picture (optional)
            </span>
            <div className="ax-strip" role="group" aria-labelledby="cl-av">
              {AVATARS.map((a) => (
                <button key={a.id} type="button" aria-label={`${a.label}, ${a.id.endsWith('-f') ? 'girl' : 'boy'}`} aria-pressed={avatar === a.id} onClick={() => setAvatar(a.id)}>
                  <Avatar id={a.id} size={44} />
                </button>
              ))}
            </div>
          </div>
          <AxTick checked={consent} onChange={setConsent}>
            I agree that Gradia Minds records {first || 'my child'}’s learning progress, as set out in the{' '}
            <Link to="/privacy" target="_blank" rel="noreferrer">
              Privacy &amp; Child Data Notice
            </Link>
            .
          </AxTick>
          <AxError message={error} />
          <div className="ax-btns">
            <button type="submit" className="ax-btn" disabled={busy || !consent}>
              {busy ? 'Adding...' : `Add ${first || 'learner'}`}
            </button>
          </div>
        </form>
      ),
    })
  }

  // done (onboard only)
  return (
    <AuthFrame
      title={`${first} is added`}
      lead={
        createdId
          ? `Gradia ID: ${createdId}. This is how ${first} signs in, with the PIN you set. Write it down.`
          : `You'll see ${first} on the next screen. Tap their picture to start.`
      }
      icon={null}
      side={
        mode === 'onboard'
          ? {
            head: 'You are',
            green: 'set',
            text: 'You can add up to 6 learners from the profile screen.',
            steps: [
              { label: 'Create your account', state: 'done' },
              { label: needsPin ? 'Set your PIN' : 'Enter your PIN', state: 'done' },
              { label: 'Add your first learner', state: 'done' },
            ],
          }
          : side
      }
    >
      <div className="ax-form">
        <div className="ax-btns">
          <button type="button" className="ax-btn" onClick={onFinish} autoFocus>
            {mode === 'onboard' ? 'Go to Gradia' : 'Done'}
          </button>
        </div>
      </div>
    </AuthFrame>
  )
}
