import { useEffect, useState } from 'react'
import { Button, Notice, PageHeader, StatusPill } from '@/components/admin/ui'
import { api } from '@/lib/api'

interface PaymentPlan {
  id: string
  code: string
  name: string
  period_days: number
  per_child: boolean
  amount_kes: number
  active: boolean
}

export const AdminPlans = () => {
  const [plans, setPlans] = useState<PaymentPlan[]>([])
  const [amounts, setAmounts] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [savingPlan, setSavingPlan] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await api.admin.getPlans()
        setPlans(data)
        setAmounts(Object.fromEntries(data.map((plan) => [plan.id, String(plan.amount_kes)])))
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load plans')
      } finally {
        setLoading(false)
      }
    }

    void loadPlans()
  }, [])

  const savePlan = async (plan: PaymentPlan) => {
    const amount = Number(amounts[plan.id])
    if (!Number.isSafeInteger(amount) || amount < 1) {
      setError('Enter a whole-number amount greater than zero.')
      return
    }

    setSavingPlan(plan.id)
    setError('')
    setNotice('')
    try {
      const updated = await api.admin.updatePlan(plan.id, { amount_kes: amount })
      setPlans((current) => current.map((item) => item.id === plan.id ? updated : item))
      setAmounts((current) => ({ ...current, [plan.id]: String(updated.amount_kes) }))
      setNotice(`${plan.name} price saved.`)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save plan')
    } finally {
      setSavingPlan('')
    }
  }

  const togglePlan = async (plan: PaymentPlan) => {
    setSavingPlan(plan.id)
    setError('')
    setNotice('')
    try {
      const updated = await api.admin.updatePlan(plan.id, { active: !plan.active })
      setPlans((current) => current.map((item) => item.id === plan.id ? updated : item))
      setNotice(`${plan.name} ${updated.active ? 'activated' : 'deactivated'}.`)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to update plan')
    } finally {
      setSavingPlan('')
    }
  }

  return (
    <div className="adm-rise">
      <PageHeader
        title="Subscription plans"
        description="Set testing prices and control which plans families can choose."
      />

      <div className="space-y-3">
        {error && <Notice tone="danger">{error}</Notice>}
        {notice && <Notice>{notice}</Notice>}
      </div>
      {loading && <p className="text-[14px] text-adm-muted">Loading plans…</p>}
      {!loading && plans.length === 0 && !error && (
        <p className="text-[14px] text-adm-muted">No subscription plans are available.</p>
      )}

      {plans.length > 0 && (
        <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-adm-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_150px_140px_110px] items-center gap-6 border-b border-[#E2E0EC] px-6 py-3 text-[12px] font-medium uppercase tracking-wide text-adm-muted lg:grid">
            <span>Plan</span>
            <span>Price (KSh)</span>
            <span>Status</span>
            <span className="text-right">Save</span>
          </div>
          <ul>
            {plans.map((plan) => (
              <li
                key={plan.id}
                className="grid grid-cols-2 items-center gap-x-4 gap-y-3 border-b border-[#E2E0EC] px-4 py-4 last:border-b-0 sm:px-6 lg:grid-cols-[minmax(0,1fr)_150px_140px_110px] lg:gap-6"
              >
                <div className="col-span-2 min-w-0 lg:col-span-1">
                  <h2 className="truncate text-[15px] font-semibold">{plan.name}</h2>
                  <p className="text-[13px] text-adm-muted">
                    {plan.period_days} days · {plan.per_child ? 'per child' : 'per family'}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-[14px]">
                  <span className="text-adm-muted lg:sr-only">KSh</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={amounts[plan.id] ?? ''}
                    onChange={(event) => setAmounts((current) => ({ ...current, [plan.id]: event.target.value }))}
                    aria-label={`${plan.name} amount in Kenyan shillings`}
                    className="tnum h-10 w-full min-w-0 rounded-xl border border-[#E2E0EC] bg-white px-3 text-[14px] focus:border-gradia-deep focus:outline-none focus:ring-2 focus:ring-gradia-green/30"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void togglePlan(plan)}
                  disabled={savingPlan === plan.id}
                  aria-pressed={plan.active}
                  className="justify-self-start rounded-full disabled:opacity-50 lg:justify-self-auto"
                >
                  <StatusPill tone={plan.active ? 'success' : 'neutral'}>{plan.active ? 'Active' : 'Inactive'}</StatusPill>
                </button>
                <div className="col-span-2 lg:col-span-1 lg:text-right">
                  <Button onClick={() => void savePlan(plan)} loading={savingPlan === plan.id} className="w-full lg:w-auto">
                    Save
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
