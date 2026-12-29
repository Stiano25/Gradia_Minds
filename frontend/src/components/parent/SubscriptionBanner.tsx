import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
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
      <Link to="/parent/plans" role="status" className="pl-strip is-yellow print:hidden">
        <span className="min-w-0">Grace period until {formatTime(access.graceEndsAt)}. Renew to keep learning.</span>
        <b>Renew now</b>
      </Link>
    )
  }

  if (!access.allowed && (access.reason === 'expired' || access.reason === 'cancelled')) {
    return (
      <Link to="/parent/plans" role="status" className="pl-strip is-yellow print:hidden">
        <span className="min-w-0">Family plan ended{subscription?.ends_at ? ` on ${formatDate(subscription.ends_at)}` : ''}. Learning is paused.</span>
        <b>Resubscribe</b>
      </Link>
    )
  }

  if (access.reason === 'trial_pending') {
    return (
      <Link to="/parent/plans" role="status" className="pl-strip is-ink print:hidden">
        <span className="min-w-0">Your 3 free days start with the first lesson.</span>
        <b>View plans</b>
      </Link>
    )
  }

  if (!access.allowed && access.reason === 'none') {
    return (
      <Link to="/parent/plans" role="status" className="pl-strip is-ink print:hidden">
        <span className="min-w-0">No plan yet. Start a plan or the 3-day free trial.</span>
        <b>View plans</b>
      </Link>
    )
  }

  if (access.allowed && subscription?.ends_at) {
    const msLeft = new Date(subscription.ends_at).getTime() - Date.now()
    if (msLeft > 0 && msLeft <= THREE_DAYS_MS) {
      return (
      <Link to="/parent/plans" role="status" className="pl-strip is-ink print:hidden">
        <span className="min-w-0">Your plan expires on {formatDate(subscription.ends_at)}.</span>
        <b>Renew early</b>
      </Link>
      )
    }
  }

  return null
}

export default SubscriptionBanner
