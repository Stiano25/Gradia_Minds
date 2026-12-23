import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { BadgeCheck, Clock3, LoaderCircle, Minus, Plus } from 'lucide-react'
import { api, type FamilyAccessSummary, type PaymentPlan, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { BackLink, Dock, Stage } from './home/parentParts'
import { useHandPhone } from './home/useHandPhone'
import { Avatar } from '@/components/avatars'
import type { FamilyProfile } from '@/types'
import '@/styles/parent-settings.css'
import { GhostButton } from '@/components/ui/MainButton'
import { MainButton } from '@/components/ui/MainButton'

type PaymentState = 'selecting' | 'waiting' | 'success' | 'failed'

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

const confettiPieces = [
  ['8%', '#05BE55'], ['18%', '#FFC81E'], ['28%', '#14111F'], ['40%', '#05BE55'],
  ['52%', '#FFC81E'], ['64%', '#038A43'], ['76%', '#FFC81E'], ['88%', '#05BE55'],
  ['14%', '#038A43'], ['34%', '#FFC81E'], ['58%', '#14111F'], ['82%', '#05BE55'],
]

export const Plans = () => {
  const { accountUser, user } = useAuthStore()
  const reduceMotion = useReducedMotion()
  const payFormRef = useRef<HTMLFormElement | null>(null)
  const [plans, setPlans] = useState<PaymentPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null)
  const [phone, setPhone] = useState(accountUser?.phone || user?.phone || '')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [paymentState, setPaymentState] = useState<PaymentState>('selecting')
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [access, setAccess] = useState<FamilyAccessSummary | null>(null)
  const [children, setChildren] = useState<FamilyProfile[]>([])
  const childrenCount = children.length
  const handPhone = useHandPhone()
  // ?paid=1 is only a reminder to show the confirmation again after a refresh. The server decides.
  const [searchParams, setSearchParams] = useSearchParams()
  const paidBefore = useRef(searchParams.get('paid') === '1')
  const [slotCount, setSlotCount] = useState(1)
  const [loadingPlans, setLoadingPlans] = useState(true)
  const [startingPayment, setStartingPayment] = useState(false)
  const [activatingTrial, setActivatingTrial] = useState(false)
  const [error, setError] = useState('')
  const [pollMessage, setPollMessage] = useState('')
  const [failure, setFailure] = useState<'cancelled' | 'timeout' | 'failed'>('failed')

  useEffect(() => {
    let active = true
    const loadPlans = async () => {
      try {
        const [availablePlans, current, family] = await Promise.all([
          api.payments.getPlans(),
          api.payments.getSubscription(),
          api.profiles.getProfiles(),
        ])
        if (!active) return
        setPlans(availablePlans)
        setSubscription(current.subscription)
        setAccess(current.access ?? null)
        setChildren(family.children)
        if (paidBefore.current && current.access?.allowed && !current.access.inGracePeriod && current.subscription?.status === 'active') {
          setPaymentState('success')
        }
        setSlotCount(Math.max(1, family.children.length))
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load payment plans.')
        }
      } finally {
        if (active) setLoadingPlans(false)
      }
    }
    void loadPlans()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!paymentId || paymentState !== 'waiting') return
    let active = true
    const checkStatus = async () => {
      try {
        const result = await api.payments.getStatus(paymentId)
        if (!active) return
        setPollMessage('')
        if (result.status === 'success') {
          setPaymentState('success')
          const current = await api.payments.getSubscription()
          if (active) {
            setSubscription(current.subscription)
            setAccess(current.access ?? null)
          }
        } else if (['failed', 'cancelled', 'timeout'].includes(result.status)) {
          setPaymentState('failed')
          setFailure(result.status as 'cancelled' | 'timeout' | 'failed')
          setPollMessage(
            result.status === 'cancelled'
              ? 'The payment was cancelled on your phone.'
              : result.status === 'timeout'
                ? 'The payment request expired before it was completed.'
                : 'M-Pesa could not complete this payment.'
          )
        }
      } catch (pollError) {
        if (active) {
          setPollMessage(
            pollError instanceof Error
              ? `Still checking for your payment. ${pollError.message}`
              : 'Still checking for your payment. Please keep this page open.'
          )
        }
      }
    }

    void checkStatus()
    const timer = window.setInterval(() => { void checkStatus() }, 3000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [paymentId, paymentState])

  useEffect(() => {
    if (paymentState === 'success') setSearchParams({ paid: '1' }, { replace: true })
  }, [paymentState, setSearchParams])

  const monthlySavings = useMemo(() => {
    const savings = new Map<string, number>()
    for (const monthly of plans.filter((plan) => plan.period_days >= 28)) {
      const weekly = plans.find(
        (plan) => plan.per_child === monthly.per_child && plan.period_days <= 8
      )
      if (weekly && weekly.amount_kes > 0) {
        const percent = Math.round((1 - monthly.amount_kes / (weekly.amount_kes * 30 / 7)) * 100)
        if (percent > 0) savings.set(monthly.id, percent)
      }
    }
    return savings
  }, [plans])

  // The plan with the biggest saving is the one we point out.
  const recommendedId = useMemo(() => {
    let best: { id: string; percent: number } | null = null
    monthlySavings.forEach((percent, id) => {
      if (!best || percent > best.percent) best = { id, percent }
    })
    return (best as { id: string } | null)?.id ?? null
  }, [monthlySavings])

  useEffect(() => {
    if (selectedPlan) {
      payFormRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' })
    }
  }, [selectedPlan, reduceMotion])

  const beginPayment = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedPlan) return
    setStartingPayment(true)
    setError('')
    setPollMessage('')
    try {
      const result = await api.payments.startStk({
        plan_id: selectedPlan.id,
        phone: phone.trim(),
        ...(selectedPlan.per_child ? { children_count: slotCount } : {}),
      })
      setPaymentId(result.payment_id)
      setPaymentState('waiting')
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'Unable to start M-Pesa payment.')
    } finally {
      setStartingPayment(false)
    }
  }

  const retryPayment = () => {
    setPaymentId(null)
    setPaymentState('selecting')
    setPollMessage('')
    setError('')
  }

  const activateTrial = async () => {
    setActivatingTrial(true)
    setError('')
    try {
      await api.payments.activateTrial()
      const current = await api.payments.getSubscription()
      setSubscription(current.subscription)
      setAccess(current.access ?? null)
      setPaymentState('success')
      setSelectedPlan(null)
    } catch (trialError) {
      setError(trialError instanceof Error ? trialError.message : 'Unable to activate the free trial.')
    } finally {
      setActivatingTrial(false)
    }
  }

  if (paymentState === 'waiting') {
    return (
      <Stage>
        <div className="ph-center pl-state" role="status">
          <div className="pl-phone" aria-hidden="true">
            <div className="pl-notif">M-Pesa<span>Enter your PIN to pay</span></div>
          </div>
          <h1 className="ph-h">Check your phone</h1>
          <p className="ph-sub">
            Enter your M-Pesa PIN on the prompt sent to <strong className="pl-strong">{phone}</strong>.
          </p>
          <div className="pl-waiting">
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Waiting for confirmation
          </div>
          {pollMessage && <p className="pl-warn">{pollMessage}</p>}
        </div>
        <div className="ph-dock">
          <div className="ph-dock-in">
            <GhostButton onClick={retryPayment} className="ph-ghost">Back to plan selection</GhostButton>
          </div>
        </div>
      </Stage>
    )
  }

  if (paymentState === 'failed') {
    return (
      <Stage>
        <div className="ph-center pl-state" role="alert">
          <Clock3 className={`h-14 w-14 ${failure === 'failed' ? 'pl-err' : 'pl-warn'}`} aria-hidden />
          <h1 className="ph-h">{failure === 'cancelled' ? 'Payment cancelled' : failure === 'timeout' ? 'Payment timed out' : 'Payment not completed'}</h1>
          <p className={`pl-msg ${failure === 'failed' ? 'pl-err' : 'pl-warn'}`}>{pollMessage}</p>
        </div>
        <Dock label="Try again" onClick={retryPayment} arrow={false} />
      </Stage>
    )
  }

  // A reload after paying: wait for the server instead of flashing the plan list.
  if (paidBefore.current && loadingPlans) {
    return <Stage><div className="ph-center pl-state" aria-busy="true"><div className="ph-skel pl-skel" style={{ width: '70%' }} /></div></Stage>
  }

  if (paymentState === 'success') {
    const only = childrenCount === 1 ? children[0] : null
    const stay = <GhostButton to="/parent" className="ph-ghost">Stay in parent area</GhostButton>
    return (
      <Stage>
        <div className="ph-center pl-state" role="status">
          {!reduceMotion && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden" aria-hidden="true">
              {confettiPieces.map(([left, color], index) => (
                <motion.span
                  key={`${left}-${color}-${index}`}
                  className="absolute top-0 h-3 w-2 rounded-sm"
                  style={{ left, backgroundColor: color }}
                  initial={{ y: -16, opacity: 1 }}
                  animate={{ y: 120, opacity: 0 }}
                  transition={{ duration: 1.4, delay: index * 0.06, repeat: 1 }}
                />
              ))}
            </div>
          )}
          <BadgeCheck className="h-16 w-16 pl-ok" aria-hidden />
          <h1 className="ph-h">Payment confirmed</h1>
          <p className="ph-sub">
            {subscription?.plan?.name || selectedPlan?.name || 'Your plan'} is ready.
          </p>
          {subscription && <p className="pl-strong">Access until {formatDate(subscription.ends_at)}</p>}
          {childrenCount > 1 && (
            <div className="pl-who">
              <h2 id="pl-who-title">Who gets the phone?</h2>
              <div className="pl-who-row" role="group" aria-labelledby="pl-who-title">
                {children.map((child) => (
                  <button key={child.id} type="button" className="pl-kid" onClick={() => handPhone(child.id)}>
                    <Avatar id={child.avatar} name={child.name} size={72} />
                    <span>{child.name.trim().split(/\s+/)[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {only ? (
          <Dock label={`Hand the phone to ${only.name.trim().split(/\s+/)[0]}`} onClick={() => handPhone(only.id)} ghost={stay} />
        ) : childrenCount === 0 ? (
          <Dock label="Add your child" to="/profiles" ghost={stay} />
        ) : (
          <div className="ph-dock"><div className="ph-dock-in">{stay}</div></div>
        )}
      </Stage>
    )
  }

  const errorLine = error && <p role="alert" className="pl-msg pl-err">{error}</p>

  return (
    <Stage className="ph-w-plans">
      <div className="pst">
        <div className="ph-top"><BackLink to="/parent/settings" label="Back to settings" /></div>
        <h1 className="ph-h">Choose a family plan</h1>
        <p className="ph-sub">Pay securely with M-Pesa to keep learning.</p>

        {subscription && (
          <div className="pl-access">
            <p className={access?.inGracePeriod || subscription.status !== 'active' ? 'pl-warn' : 'pl-ok'}>
              Current access:{' '}
              {access?.inGracePeriod
                ? '1-hour grace period'
                : subscription.status === 'active'
                  ? 'Active'
                  : subscription.status}
              {subscription.plan?.name ? ` · ${subscription.plan.name}` : subscription.is_trial ? ' · Free trial' : ''}
            </p>
            <p>
              {access?.inGracePeriod && access.graceEndsAt
                ? `Grace ends ${formatDate(access.graceEndsAt)} — renew now to keep learning unlocked`
                : `${subscription.status === 'active' ? 'Expires' : 'Ended'} ${formatDate(subscription.ends_at)}`}
            </p>
          </div>
        )}

        {loadingPlans ? (
          <div className="pl-rows" aria-busy="true">
            {[0, 1, 2].map((key) => <div key={key} className="ph-skel pl-skel" />)}
          </div>
        ) : plans.length === 0 ? (
          <p className="ph-sub">No plans are available right now.</p>
        ) : (
          <div className="pl-rows" role="radiogroup" aria-label="Plans">
            {plans.map((plan) => {
              const saving = monthlySavings.get(plan.id)
              const isSelected = selectedPlan?.id === plan.id
              const isRecommended = recommendedId === plan.id
              const unavailable = plan.per_child && childrenCount < 1
              const totalPrice = plan.amount_kes * (plan.per_child ? childrenCount : 1)
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={unavailable}
                  onClick={() => {
                    setSelectedPlan(plan)
                    setSlotCount(Math.max(1, childrenCount))
                  }}
                  className={`pl-row ${isSelected ? 'is-picked' : ''} ${isRecommended ? 'has-note' : ''}`}
                >
                  {isRecommended && (
                    <span className="pl-best">
                      Best value
                      <svg viewBox="0 0 28 22" width="28" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 6c11-2 18 3 18 13" />
                        <path d="M14.5 14.5 20 20l5-6" />
                      </svg>
                    </span>
                  )}
                  <span className="pl-main">
                    <span className="pl-name">{plan.name}</span>
                    {saving ? <span className="pl-sub">Save {saving}% vs weekly</span> : null}
                    {plan.per_child && (
                      <span className="pl-sub">
                        {unavailable
                          ? 'Add a child profile to choose this plan.'
                          : `KSh ${totalPrice.toLocaleString('en-KE')} total for ${childrenCount} ${childrenCount === 1 ? 'child' : 'children'}`}
                      </span>
                    )}
                  </span>
                  <span className="pl-price">
                    KSh {plan.amount_kes.toLocaleString('en-KE')}
                    <small>{plan.per_child ? 'per child, ' : ''}{plan.period_days} days</small>
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {!selectedPlan && errorLine}

        {selectedPlan && (
          <form ref={payFormRef} onSubmit={beginPayment} className="pl-form">
            {selectedPlan.per_child && (
              <div className="pl-slots">
                <div>
                  <p className="pl-name">Children covered</p>
                  <p className="pl-sub">Add more if you want to add another child after paying.</p>
                </div>
                <div className="pl-stepper">
                  <button
                    type="button"
                    aria-label="Decrease children covered"
                    disabled={slotCount <= Math.max(1, childrenCount)}
                    onClick={() => setSlotCount((c) => Math.max(Math.max(1, childrenCount), c - 1))}
                  >
                    <Minus className="h-4 w-4" aria-hidden />
                  </button>
                  <span>{slotCount}</span>
                  <button
                    type="button"
                    aria-label="Increase children covered"
                    disabled={slotCount >= 6}
                    onClick={() => setSlotCount((c) => Math.min(6, c + 1))}
                  >
                    <Plus className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            )}
            <div className="pst-field">
              <label htmlFor="mpesa-phone">M-Pesa phone number</label>
              <input
                id="mpesa-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="0712 345 678"
                required
                className="pst-input"
              />
              {errorLine}
            </div>
            <Dock
              submit
              arrow={false}
              disabled={startingPayment || !phone.trim()}
              label={startingPayment
                ? 'Sending request…'
                : `Pay KSh ${(selectedPlan.amount_kes * (selectedPlan.per_child ? slotCount : 1)).toLocaleString('en-KE')} with M-Pesa`}
            />
          </form>
        )}

        <section className="pl-trial">
          <h2>One-day free trial</h2>
          <p>
            {access?.hasUsedTrial
              ? 'You have already used your one-day free trial.'
              : access?.allowed && !access.isPilot
                ? 'Your family already has an active subscription.'
                : 'Try Gradia for a day. You can use it once. It is separate from pilot access.'}
          </p>
          <MainButton
            tone="outline"
            arrow={false}
            onClick={() => void activateTrial()}
            disabled={activatingTrial || Boolean(access?.hasUsedTrial) || Boolean(access?.allowed && !access?.isPilot)}
          >
            {access?.hasUsedTrial
              ? 'Free trial used'
              : access?.allowed && !access.isPilot
                ? 'Plan active'
                : activatingTrial
                  ? 'Activating…'
                  : 'Activate free trial'}
          </MainButton>
        </section>
      </div>
    </Stage>
  )
}

export default Plans
