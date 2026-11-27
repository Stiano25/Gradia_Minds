import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, LogIn } from 'lucide-react'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)

  useEffect(() => {
    let active = true
    api.payments.getSubscription()
      .then(({ subscription: current }) => {
        if (active) setSubscription(current)
      })
      .catch((error: unknown) => {
        console.error('Unable to load subscription status:', error)
      })
    return () => { active = false }
  }, [])

  const switchToParent = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-indigo-100 bg-white p-7 sm:p-9 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <CreditCard className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-slate-900">Ask a parent to renew</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your family needs an active subscription to continue learning. Ask your parent or guardian to sign in and choose a plan.
        </p>
        {subscription && (
          <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-left">
            <p className="text-sm font-bold text-slate-800">
              {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family subscription')}
            </p>
            <p className="mt-1 text-xs capitalize text-slate-600">
              Status: {subscription.status} · ended {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={switchToParent}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <LogIn className="h-4 w-4" />
          Switch to parent
        </button>
        <p className="mt-3 text-xs text-slate-500">You’ll be signed out so your parent can log in securely.</p>
      </section>
    </main>
  )
}

export default SubscriptionRequired
