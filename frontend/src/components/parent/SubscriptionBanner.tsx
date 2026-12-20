import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Clock3, CircleAlert, Sparkles } from 'lucide-react'
import { api, type FamilyAccessSummary, type SubscriptionStatus } from '@/lib/api'

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat('en-KE', { timeStyle: 'short' }).format(new Date(iso))

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(iso))

export const SubscriptionBanner = () => {
  const { pathname } = useLocation()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [access, setAccess] = useState<FamilyAccessSummary | null>(null)

  useEffect(() => {
    let active = true
    api.payments.getSubscription()
      .then((res) => {
        if (!active) return
        setSubscription(res.subscription ?? null)
        setAccess(res.access ?? null)
      })
      .catch(() => {
        // Non-blocking banner
      })
    return () => { active = false }
  }, [pathname])

  if (pathname.startsWith('/parent/plans') || !access || access.isPilot) return null

  if (access.inGracePeriod && access.graceEndsAt) {
    return (
      <div className="gp-page !pb-0 print:hidden">
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#FFC81E] bg-[rgba(255,200,30,0.12)] p-4 text-[#F3F2F7] sm:px-6"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC81E]" aria-hidden />
            <div className="min-w-0 text-[14px] leading-relaxed">
              <p className="font-semibold">
                1-hour grace period active · ends at {formatTime(access.graceEndsAt)}
              </p>
              <p className="text-[#B9B6C6]">
                Your family plan just ended. Renew now so your children keep learning without interruption.
              </p>
            </div>
          </div>
          <Link to="/parent/plans" className="gp-btn gp-btn-yellow shrink-0">
            Renew now
          </Link>
        </div>
      </div>
    )
  }

  if (!access.allowed && (access.reason === 'expired' || access.reason === 'cancelled')) {
    return (
      <div className="gp-page !pb-0 print:hidden">
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#FFC81E] bg-[rgba(255,200,30,0.12)] p-4 text-[#F3F2F7] sm:px-6"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC81E]" aria-hidden />
            <div className="min-w-0 text-[14px] leading-relaxed">
              <p className="font-semibold text-[#FFC81E]">
                Family plan ended{subscription?.ends_at ? ` on ${formatDate(subscription.ends_at)}` : ''}
              </p>
              <p className="text-[#B9B6C6]">
                You can still check past reports here. Child learning and adding new children are paused until you resubscribe with M-Pesa.
              </p>
            </div>
          </div>
          <Link to="/parent/plans" className="gp-btn gp-btn-green shrink-0">
            Resubscribe now
          </Link>
        </div>
      </div>
    )
  }

  if (!access.allowed && access.reason === 'none') {
    return (
      <div className="gp-page !pb-0 print:hidden">
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.06)] p-4 text-[#F3F2F7] sm:px-6"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#05BE55]" aria-hidden />
            <div className="min-w-0 text-[14px] leading-relaxed">
              <p className="font-semibold text-[#F3F2F7]">Ready to unlock learning?</p>
              <p className="text-[#B9B6C6]">
                Choose a family plan or start your 1-day free trial so your children can begin lessons.
              </p>
            </div>
          </div>
          <Link to="/parent/plans" className="gp-btn gp-btn-green shrink-0">
            View plans
          </Link>
        </div>
      </div>
    )
  }

  if (access.allowed && subscription?.ends_at) {
    const msLeft = new Date(subscription.ends_at).getTime() - Date.now()
    if (msLeft > 0 && msLeft <= THREE_DAYS_MS) {
      return (
        <div className="gp-page !pb-0 print:hidden">
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#FFC81E] bg-[rgba(255,200,30,0.12)] p-4 text-[#F3F2F7] sm:px-6"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC81E]" aria-hidden />
              <div className="min-w-0 text-[14px] leading-relaxed">
                <p className="font-semibold">
                  Your plan expires on {formatDate(subscription.ends_at)}
                </p>
                <p className="text-[#B9B6C6]">
                  Renew early with M-Pesa — any extra days are added on top of your current plan.
                </p>
              </div>
            </div>
            <Link to="/parent/plans" className="gp-btn gp-btn-yellow shrink-0">
              Renew early
            </Link>
          </div>
        </div>
      )
    }
  }

  return null
}

export default SubscriptionBanner
