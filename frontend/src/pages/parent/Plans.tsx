import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Clock3, CreditCard, LoaderCircle, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type PaymentPlan, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

type PaymentState = 'selecting' | 'waiting' | 'success' | 'failed'

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

const confettiPieces = [
  ['8%', '#22c55e'], ['18%', '#f59e0b'], ['28%', '#6366f1'], ['40%', '#ec4899'],
  ['52%', '#06b6d4'], ['64%', '#f97316'], ['76%', '#a855f7'], ['88%', '#84cc16'],
  ['14%', '#f43f5e'], ['34%', '#0ea5e9'], ['58%', '#eab308'], ['82%', '#14b8a6'],
]

export const Plans = () => {
  const { accountUser, user } = useAuthStore()
  const [plans, setPlans] = useState<PaymentPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null)
  const [phone, setPhone] = useState(accountUser?.phone || user?.phone || '')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [paymentState, setPaymentState] = useState<PaymentState>('selecting')
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [childrenCount, setChildrenCount] = useState(0)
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
        setChildrenCount(family.children.length)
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
          if (active) setSubscription(current.subscription)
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
      setPaymentState('success')
      setSelectedPlan(null)
    } catch (trialError) {
      setError(trialError instanceof Error ? trialError.message : 'Unable to activate the free trial.')
    } finally {
      setActivatingTrial(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 py-4 px-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/parent/settings" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600">
            <ArrowLeft className="w-4 h-4" /> Family settings
          </Link>
          <span className="text-sm font-extrabold text-slate-800">EduVibe payments</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <section>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Choose a family plan</h1>
          <p className="mt-1 text-sm text-slate-600">Pay securely with M-Pesa to keep learning.</p>
        </section>

        {subscription && (
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-indigo-950">
                Current access: {subscription.status === 'active' ? 'Active' : subscription.status}
                {subscription.plan?.name ? ` · ${subscription.plan.name}` : subscription.is_trial ? ' · Free trial' : ''}
              </p>
              <p className="text-sm text-indigo-800">
                {subscription.status === 'active' ? 'Expires' : 'Ended'} {formatDate(subscription.ends_at)}
              </p>
            </div>
            {subscription.status === 'active' && <CheckCircle2 className="w-6 h-6 text-emerald-600" />}
          </section>
        )}

        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

        {paymentState === 'success' ? (
          <section className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden" aria-hidden="true">
              {confettiPieces.map(([left, color], index) => (
                <motion.span
                  key={`${left}-${color}`}
                  className="absolute top-0 h-3 w-2 rounded-sm"
                  style={{ left, backgroundColor: color }}
                  initial={{ y: -16, rotate: 0, opacity: 1 }}
                  animate={{ y: 120, rotate: 360 + index * 30, opacity: 0 }}
                  transition={{ duration: 1.4, delay: index * 0.06, repeat: 1 }}
                />
              ))}
            </div>
            <CheckCircle2 className="relative mx-auto h-14 w-14 text-emerald-600" />
            <h2 className="mt-4 text-2xl font-black text-slate-900">Payment confirmed!</h2>
            <p className="mt-2 text-sm text-slate-600">
              {subscription?.plan?.name || selectedPlan?.name || 'Your plan'} is ready.
            </p>
            {subscription && (
              <p className="mt-1 text-sm font-semibold text-slate-700">
                Access until {formatDate(subscription.ends_at)}
              </p>
            )}
            <Link to="/parent/settings" className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700">
              Back to family settings
            </Link>
          </section>
        ) : paymentState === 'waiting' ? (
          <section className="rounded-3xl border border-indigo-100 bg-white p-7 sm:p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Smartphone className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-2xl font-black text-slate-900">Check your phone</h2>
            <p className="mt-2 text-sm text-slate-600">
              Enter your M-Pesa PIN on the prompt sent to <strong>{phone}</strong>.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Waiting for confirmation
            </div>
            {pollMessage && <p role="status" className="mt-3 text-sm text-amber-700">{pollMessage}</p>}
            <button type="button" onClick={retryPayment} className="mt-6 block mx-auto text-sm font-bold text-slate-500 hover:text-slate-800">
              Back to plan selection
            </button>
          </section>
        ) : paymentState === 'failed' ? (
          <section className="rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-sm">
            <Clock3 className="mx-auto h-12 w-12 text-rose-500" />
            <h2 className="mt-4 text-xl font-black text-slate-900">Payment not completed</h2>
            <p role="alert" className="mt-2 text-sm text-rose-700">{pollMessage}</p>
            <button type="button" onClick={retryPayment} className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700">
              Try again
            </button>
          </section>
        ) : (
          <>
            {loadingPlans ? (
              <p className="py-8 text-center text-sm text-slate-500">Loading plans…</p>
            ) : plans.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-sm text-slate-600">No plans are available right now.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {plans.map((plan) => {
                  const saving = monthlySavings.get(plan.id)
                  const isSelected = selectedPlan?.id === plan.id
                  const unavailable = plan.per_child && childrenCount < 1
                  const totalPrice = plan.amount_kes * (plan.per_child ? childrenCount : 1)
                  return (
                    <button
                      type="button"
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan)}
                      aria-pressed={isSelected}
                      disabled={unavailable}
                      className={`relative rounded-2xl border-2 bg-white p-5 text-left shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isSelected ? 'border-indigo-600 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {saving && (
                        <span className="absolute right-4 top-4 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          Save {saving}% vs weekly
                        </span>
                      )}
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <CreditCard className="h-5 w-5" />
                      </span>
                      <h2 className="mt-4 font-extrabold text-slate-900">{plan.name}</h2>
                      <p className="mt-1 text-sm text-slate-500">{plan.period_days} days</p>
                      <p className="mt-4 text-2xl font-black text-slate-900">
                        KSh {plan.amount_kes.toLocaleString('en-KE')}
                        <span className="ml-1 text-xs font-semibold text-slate-500">
                          / {plan.per_child ? 'child' : 'family'}
                        </span>
                      </p>
                      {plan.per_child && (
                        <p className="mt-2 text-xs text-slate-500">
                          {unavailable
                            ? 'Add a child profile to choose this plan.'
                            : `KSh ${totalPrice.toLocaleString('en-KE')} total for ${childrenCount} ${childrenCount === 1 ? 'child' : 'children'}.`}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {selectedPlan && (
              <form onSubmit={beginPayment} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="font-extrabold text-slate-900">Pay with M-Pesa</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedPlan.name} · KSh {
                      (selectedPlan.amount_kes * (selectedPlan.per_child ? childrenCount : 1)).toLocaleString('en-KE')
                    } total
                    {selectedPlan.per_child ? ` (${selectedPlan.amount_kes.toLocaleString('en-KE')} per child)` : ''}
                  </p>
                </div>
                <label className="block text-sm font-semibold text-slate-700">
                  M-Pesa phone number
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0712 345 678"
                    required
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </label>
                <button
                  type="submit"
                  disabled={startingPayment || !phone.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {startingPayment ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Smartphone className="h-4 w-4" />}
                  {startingPayment ? 'Sending request…' : 'Pay with M-Pesa'}
                </button>
              </form>
            )}

            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="font-bold text-amber-950">One-day free trial</h2>
              <p className="mt-1 text-sm text-amber-900">
                Activate your family’s free trial once. It is separate from pilot access.
              </p>
              <button
                type="button"
                onClick={() => void activateTrial()}
                disabled={activatingTrial}
                className="mt-3 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              >
                {activatingTrial ? 'Activating…' : 'Activate free trial'}
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default Plans
