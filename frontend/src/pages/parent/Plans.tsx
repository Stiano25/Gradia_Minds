import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Check, CircleAlert, Clock3, LoaderCircle, Minus, Plus, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type FamilyAccessSummary, type PaymentPlan, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { BandTitle } from '@/components/parent/BandSlots'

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
  const [childrenCount, setChildrenCount] = useState(0)
  const [slotCount, setSlotCount] = useState(1)
  const [loadingPlans, setLoadingPlans] = useState(true)
  const [startingPayment, setStartingPayment] = useState(false)
  const [activatingTrial, setActivatingTrial] = useState(false)
  const [error, setError] = useState('')
  const [pollMessage, setPollMessage] = useState('')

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
        setChildrenCount(family.children.length)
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

  return (
    <>
      <BandTitle eyebrow="Gradia payments">Choose a family plan</BandTitle>

      <div className="gp-page space-y-6">
        <p className="text-[15px] text-[#B9B6C6]">Pay securely with M-Pesa to keep learning.</p>

        {subscription && (
          <section
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-5 ${
              access?.inGracePeriod
                ? 'border border-[#FFC81E] bg-[rgba(255,200,30,0.12)]'
                : subscription.status === 'active'
                  ? 'border border-[rgba(5,190,85,0.5)] bg-[rgba(5,190,85,0.12)]'
                  : 'border border-[#FFC81E] bg-[rgba(255,200,30,0.12)]'
            }`}
          >
            <div>
              <p className="font-semibold">
                Current access:{' '}
                {access?.inGracePeriod
                  ? '1-hour grace period'
                  : subscription.status === 'active'
                    ? 'Active'
                    : subscription.status}
                {subscription.plan?.name ? ` · ${subscription.plan.name}` : subscription.is_trial ? ' · Free trial' : ''}
              </p>
              <p className="text-[14px] text-[#B9B6C6]">
                {access?.inGracePeriod && access.graceEndsAt
                  ? `Grace ends ${formatDate(access.graceEndsAt)} — renew now to keep learning unlocked`
                  : `${subscription.status === 'active' ? 'Expires' : 'Ended'} ${formatDate(subscription.ends_at)}`}
              </p>
            </div>
            {subscription.status === 'active' && !access?.inGracePeriod && (
              <BadgeCheck className="h-7 w-7 text-[#05BE55]" aria-hidden />
            )}
          </section>
        )}

        {error && (
          <div role="alert" className="gp-notice">
            <CircleAlert className="gp-notice-ico h-5 w-5" aria-hidden />
            <span className="min-w-0 flex-1">{error}</span>
          </div>
        )}

        {paymentState === 'success' ? (
          <section className="gp-panel relative overflow-hidden p-8 text-center">
            {!reduceMotion && (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden" aria-hidden="true">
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
            <BadgeCheck className="relative mx-auto h-14 w-14 text-[#05BE55]" aria-hidden />
            <h2 className="gp-h mt-4 text-2xl">Payment confirmed</h2>
            <p className="mt-2 text-[15px] text-[#B9B6C6]">
              {subscription?.plan?.name || selectedPlan?.name || 'Your plan'} is ready.
            </p>
            {subscription && (
              <p className="mt-1 text-[15px] font-semibold">
                Access until {formatDate(subscription.ends_at)}
              </p>
            )}
            <Link to="/parent/settings" className="gp-btn gp-btn-ink mt-6">
              Back to family settings
            </Link>
          </section>
        ) : paymentState === 'waiting' ? (
          <section className="gp-panel p-7 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[30%] bg-[rgba(5,190,85,0.16)] text-[#05BE55]">
              <Smartphone className="h-8 w-8" aria-hidden />
            </div>
            <h2 className="gp-h mt-5 text-2xl">Check your phone</h2>
            <p className="mt-2 text-[15px] text-[#B9B6C6]">
              Enter your M-Pesa PIN on the prompt sent to <strong className="text-[#F3F2F7]">{phone}</strong>.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-[#05BE55]">
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Waiting for confirmation
            </div>
            {pollMessage && <p role="status" className="mt-3 text-[14px] text-[#FFC81E]">{pollMessage}</p>}
            <button type="button" onClick={retryPayment} className="gp-btn gp-btn-quiet mx-auto mt-6">
              Back to plan selection
            </button>
          </section>
        ) : paymentState === 'failed' ? (
          <section className="gp-panel p-7 text-center">
            <Clock3 className="mx-auto h-12 w-12 text-[#FF6B73]" aria-hidden />
            <h2 className="gp-h mt-4 text-xl">Payment not completed</h2>
            <p role="alert" className="mt-2 text-[15px] text-[#FF6B73]">{pollMessage}</p>
            <button type="button" onClick={retryPayment} className="gp-btn gp-btn-ink mt-5">
              Try again
            </button>
          </section>
        ) : (
          <>
            {loadingPlans ? (
              <div className="gp-plans" aria-busy="true">
                {[0, 1, 2].map((key) => <div key={key} className="gp-pulse h-64 !rounded-[26px]" />)}
              </div>
            ) : plans.length === 0 ? (
              <p className="gp-panel p-6 text-[15px] text-[#B9B6C6]">No plans are available right now.</p>
            ) : (
              <div className="gp-plans">
                {plans.map((plan) => {
                  const saving = monthlySavings.get(plan.id)
                  const isSelected = selectedPlan?.id === plan.id
                  const isRecommended = recommendedId === plan.id
                  const unavailable = plan.per_child && childrenCount < 1
                  const totalPrice = plan.amount_kes * (plan.per_child ? childrenCount : 1)
                  return (
                    <article
                      key={plan.id}
                      className={`gp-plan ${isRecommended ? 'is-rec' : ''} ${isSelected ? 'is-picked' : ''}`}
                    >
                      {isRecommended && (
                        <p className="gp-recchip">
                          <BadgeCheck className="h-4 w-4" strokeWidth={2.5} aria-hidden /> Best value
                        </p>
                      )}
                      <h2 className="gp-h gp-planname" style={{ '--n': Math.max(8, plan.name.length) } as CSSProperties}>{plan.name}</h2>
                      <p className="mt-1.5 text-[14px] font-medium text-[#B9B6C6]">{plan.period_days} days</p>
                      <p className="gp-price">
                        <span className="mr-1.5 text-lg font-semibold text-[#B9B6C6]">KSh</span>
                        {plan.amount_kes.toLocaleString('en-KE')}
                        <span className="ml-1.5 text-sm font-normal text-[#B9B6C6]">
                          / {plan.per_child ? 'child' : 'family'}
                        </span>
                      </p>
                      <ul className="gp-feat">
                        <li><Check className="h-4 w-4" strokeWidth={3} aria-hidden />{plan.period_days} days of access</li>
                        <li>
                          <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                          {plan.per_child ? 'Priced for each child' : 'One price for the whole family'}
                        </li>
                        {saving && (
                          <li><Check className="h-4 w-4" strokeWidth={3} aria-hidden />Save {saving}% vs weekly</li>
                        )}
                        {plan.per_child && (
                          <li>
                            <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                            {unavailable
                              ? 'Add a child profile to choose this plan.'
                              : `KSh ${totalPrice.toLocaleString('en-KE')} total for ${childrenCount} ${childrenCount === 1 ? 'child' : 'children'}`}
                          </li>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlan(plan)
                          setSlotCount(Math.max(1, childrenCount))
                        }}
                        aria-pressed={isSelected}
                        disabled={unavailable}
                        className="gp-btn gp-btn-ink gp-btn-go mt-auto w-full"
                      >
                        <span>
                          {isSelected ? 'Chosen' : 'Choose'}
                          <span className="sr-only"> {plan.name}</span>
                        </span>
                        <span className="gp-go" aria-hidden="true"><ArrowRight className="h-5 w-5" strokeWidth={2.5} /></span>
                      </button>
                    </article>
                  )
                })}
              </div>
            )}

            {selectedPlan && (
              <form ref={payFormRef} onSubmit={beginPayment} className="gp-panel space-y-4 p-5 sm:p-6">
                <div>
                  <h2 className="gp-h text-xl">Pay with M-Pesa</h2>
                  <p className="mt-1 text-[15px] text-[#B9B6C6]">
                    {selectedPlan.name} · KSh {
                      (selectedPlan.amount_kes * (selectedPlan.per_child ? slotCount : 1)).toLocaleString('en-KE')
                    } total
                    {selectedPlan.per_child
                      ? ` (${selectedPlan.amount_kes.toLocaleString('en-KE')} × ${slotCount} ${slotCount === 1 ? 'child' : 'children'})`
                      : ''}
                  </p>
                </div>
                {selectedPlan.per_child && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[rgba(255,255,255,0.06)] p-3.5">
                    <div>
                      <p className="text-[14px] font-semibold">Children covered</p>
                      <p className="text-[12px] text-[#B9B6C6]">
                        Increase slots if you want to add another child profile after paying.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease children covered"
                        disabled={slotCount <= Math.max(1, childrenCount)}
                        onClick={() => setSlotCount((c) => Math.max(Math.max(1, childrenCount), c - 1))}
                        className="gp-btn gp-btn-outline !min-h-[38px] !px-2.5"
                      >
                        <Minus className="h-4 w-4" aria-hidden />
                      </button>
                      <span className="w-8 text-center font-semibold">{slotCount}</span>
                      <button
                        type="button"
                        aria-label="Increase children covered"
                        disabled={slotCount >= 6}
                        onClick={() => setSlotCount((c) => Math.min(6, c + 1))}
                        className="gp-btn gp-btn-outline !min-h-[38px] !px-2.5"
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label htmlFor="mpesa-phone" className="gp-label">M-Pesa phone number</label>
                  <input
                    id="mpesa-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0712 345 678"
                    required
                    className="gp-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={startingPayment || !phone.trim()}
                  className="gp-btn gp-btn-green w-full"
                >
                  {startingPayment ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : <Smartphone className="h-4 w-4" aria-hidden />}
                  {startingPayment ? 'Sending request…' : 'Pay with M-Pesa'}
                </button>
              </form>
            )}

            <section className="gp-trial">
              <div className="gp-trial-main">
                <span className="gp-calm-ico" aria-hidden="true"><Clock3 className="h-5 w-5" strokeWidth={2.25} /></span>
                <div className="min-w-0">
                  <h2 className="gp-h text-xl">One-day free trial</h2>
                  <p className="mt-1 text-[14px] text-[#B9B6C6]">
                    {access?.hasUsedTrial
                      ? 'You have already used your one-day free trial.'
                      : access?.allowed && !access.isPilot
                        ? 'Your family already has an active subscription.'
                        : 'Try Gradia for a day. You can use it once. It is separate from pilot access.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void activateTrial()}
                disabled={activatingTrial || Boolean(access?.hasUsedTrial) || Boolean(access?.allowed && !access?.isPilot)}
                className="gp-btn gp-btn-white"
              >
                {access?.hasUsedTrial
                  ? 'Free trial used'
                  : access?.allowed && !access.isPilot
                    ? 'Plan active'
                    : activatingTrial
                      ? 'Activating…'
                      : 'Activate free trial'}
              </button>
            </section>
          </>
        )}
      </div>
    </>
  )
}

export default Plans
