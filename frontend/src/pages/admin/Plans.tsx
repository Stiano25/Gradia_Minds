import { useEffect, useState } from 'react'
import { CreditCard, Save } from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { StaggeredEntry } from '@/components/animations/StaggeredEntry'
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
    <div className="min-h-screen premium-mesh" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <div className="p-[5px]">
        <div className="bg-white/30 backdrop-blur-2xl rounded-[24px] border-white/40 p-4 sm:p-6 max-w-4xl mx-auto">
          <StaggeredEntry>
            <div className="space-y-5">
              <AdminPageHeader
                title="Subscription plans"
                subtitle="Set testing prices and control which plans families can choose."
                icon={CreditCard}
                iconClassName="from-emerald-500 to-teal-600"
                showWorkflow={false}
              />

              {error && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700">{error}</div>}
              {notice && <div role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-800">{notice}</div>}
              {loading && <p className="text-sm text-slate-600">Loading plans…</p>}
              {!loading && plans.length === 0 && !error && (
                <p className="text-sm text-slate-600">No subscription plans are available.</p>
              )}

              <div className="space-y-3">
                {plans.map((plan) => (
                  <section
                    key={plan.id}
                    className="bg-white/80 border-2 border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-slate-900">{plan.name}</h2>
                      <p className="text-sm text-slate-600">
                        {plan.period_days} days · {plan.per_child ? 'per child' : 'per family'}
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <span>KSh</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        value={amounts[plan.id] ?? ''}
                        onChange={(event) => setAmounts((current) => ({
                          ...current,
                          [plan.id]: event.target.value,
                        }))}
                        aria-label={`${plan.name} amount in Kenyan shillings`}
                        className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => void savePlan(plan)}
                      disabled={savingPlan === plan.id}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePlan(plan)}
                      disabled={savingPlan === plan.id}
                      aria-pressed={plan.active}
                      className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${
                        plan.active
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {plan.active ? 'Active' : 'Inactive'}
                    </button>
                  </section>
                ))}
              </div>
            </div>
          </StaggeredEntry>
        </div>
      </div>
    </div>
  )
}
