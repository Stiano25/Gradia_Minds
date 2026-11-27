import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Users,
  KeyRound,
  Trash2,
  Plus,
  ShieldAlert,
  Edit2,
  AlertCircle,
  CreditCard,
  Clock3
} from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import type { PaymentRecord, SubscriptionStatus } from '@/lib/api'
import { AvatarPicker, getAvatarEmoji } from '@/components/auth/AvatarPicker'

export const ParentSettings = () => {
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  const [children, setChildren] = useState<FamilyProfile[]>([])
  const [parent, setParent] = useState<FamilyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([])
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [billingLoading, setBillingLoading] = useState(true)
  const [billingError, setBillingError] = useState('')

  // Edit Child State
  const [editingChild, setEditingChild] = useState<FamilyProfile | null>(null)
  const [editName, setEditName] = useState('')
  const [editAvatar, setEditAvatar] = useState('')
  const [editGrade, setEditGrade] = useState<number>(7)
  const [savingEdit, setSavingEdit] = useState(false)

  // Reset PIN State
  const [pinResetTarget, setPinResetTarget] = useState<FamilyProfile | null>(null)
  const [accountPassword, setAccountPassword] = useState('')
  const [newPin, setNewPin] = useState('')
  const [savingPin, setSavingPin] = useState(false)

  // Delete Child State
  const [deletingChild, setDeletingChild] = useState<FamilyProfile | null>(null)
  const [parentPinForDelete, setParentPinForDelete] = useState('')
  const [deletingChildLoading, setDeletingChildLoading] = useState(false)

  // Delete Account State
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false)
  const [deleteAccountPassword, setDeleteAccountPassword] = useState('')
  const [deletingAccountLoading, setDeletingAccountLoading] = useState(false)

  useEffect(() => {
    loadFamilyData()
    loadBillingData()
  }, [])

  const loadFamilyData = async () => {
    setLoading(true)
    try {
      const data = await api.profiles.getProfiles()
      setParent(data.parent)
      setChildren(data.children || [])
    } catch (err: any) {
      console.error('Failed to load family data:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load family data' })
    } finally {
      setLoading(false)
    }
  }

  const loadBillingData = async () => {
    setBillingLoading(true)
    setBillingError('')
    try {
      const [history, current] = await Promise.all([
        api.payments.getHistory(),
        api.payments.getSubscription(),
      ])
      setPaymentHistory(history)
      setSubscription(current.subscription)
    } catch (err) {
      setBillingError(err instanceof Error ? err.message : 'Failed to load payment information')
    } finally {
      setBillingLoading(false)
    }
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingChild) return
    setSavingEdit(true)
    setStatusMessage(null)

    try {
      await api.profiles.updateChild(editingChild.id, {
        name: editName.trim(),
        avatar: editAvatar,
        grade: editGrade,
      })

      setStatusMessage({ type: 'success', text: 'Child profile updated successfully' })
      setEditingChild(null)
      await loadFamilyData()
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update child profile' })
    } finally {
      setSavingEdit(false)
    }
  }

  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pinResetTarget) return
    setSavingPin(true)
    setStatusMessage(null)

    try {
      await api.profiles.resetPin(pinResetTarget.id, {
        password: accountPassword,
        newPin,
      })

      setStatusMessage({ type: 'success', text: `PIN for ${pinResetTarget.name} has been reset` })
      setPinResetTarget(null)
      setAccountPassword('')
      setNewPin('')
      await loadFamilyData()
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to reset PIN' })
    } finally {
      setSavingPin(false)
    }
  }

  const handleDeleteChild = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!deletingChild) return
    setDeletingChildLoading(true)
    setStatusMessage(null)

    try {
      await api.profiles.deleteChild(deletingChild.id, parentPinForDelete)
      setStatusMessage({
        type: 'success',
        text: `Child profile ${deletingChild.name} and all math records permanently purged per KDPA.`,
      })
      setDeletingChild(null)
      setParentPinForDelete('')
      await loadFamilyData()
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete child profile' })
    } finally {
      setDeletingChildLoading(false)
    }
  }

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setDeletingAccountLoading(true)

    try {
      await api.profiles.deleteAccount(deleteAccountPassword)
      logout()
      navigate('/login', { replace: true })
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete account' })
      setDeletingAccountLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/parent')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors p-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Parent Dashboard
            </button>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Family Settings</span>
          </div>

          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            Family & Profile Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your children's profiles, reset security PINs, and manage data privacy.
          </p>
        </div>

        {statusMessage && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2.5 border ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Section 1: Children Profiles */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Children Profiles ({children.length}/6)</h2>
            </div>

            {children.length < 6 && (
              <button
                onClick={() => navigate('/profiles')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 text-xs font-bold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Child
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-4 text-center">Loading children...</p>
          ) : children.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm font-semibold text-slate-600">No child profiles created yet.</p>
              <button
                onClick={() => navigate('/profiles')}
                className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Create First Child Profile
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-3 hover:border-slate-300 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 rounded-2xl bg-white border border-slate-200 shadow-xs">
                      {getAvatarEmoji(child.avatar)}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{child.name}</p>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-700 mt-0.5">
                        Grade {child.grade || 7} (2027)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingChild(child)
                        setEditName(child.name)
                        setEditAvatar(child.avatar || 'lion')
                        setEditGrade(Number(child.grade) || 7)
                      }}
                      className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                      title="Edit Profile"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setPinResetTarget(child)}
                      className="p-2 rounded-xl text-slate-500 hover:text-amber-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                      title="Reset PIN"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setDeletingChild(child)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                      title="Delete Child Profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Subscription & Payment History */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Subscription & payments</h2>
                {subscription ? (
                  <p className="text-xs text-slate-500">
                    {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')} · {subscription.status}
                    {' · '}{subscription.status === 'active' ? 'expires' : 'ended'}{' '}
                    {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">No subscription is currently recorded.</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/parent/plans')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all"
            >
              {subscription?.status === 'active' ? 'Manage plan' : 'Choose a plan'}
            </button>
          </div>

          {billingError && (
            <p role="alert" className="text-sm text-rose-700">{billingError}</p>
          )}
          {billingLoading ? (
            <p className="text-xs text-slate-400 py-2">Loading payments…</p>
          ) : paymentHistory.length === 0 ? (
            <p className="text-sm text-slate-500">No payments yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {paymentHistory.map((payment) => (
                <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <Clock3 className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        KSh {payment.amount_kes.toLocaleString('en-KE')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(payment.created_at).toLocaleString('en-KE')}
                        {payment.mpesa_receipt ? ` · Receipt ${payment.mpesa_receipt}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${
                    payment.status === 'success'
                      ? 'bg-emerald-100 text-emerald-800'
                      : payment.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                  }`}>
                    {payment.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Parent Profile & Security */}
        {parent && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Parent Security PIN</h2>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">4-Digit Parent PIN</p>
                <p className="text-xs text-slate-500">
                  Required to access parent dashboard reports, create or delete profiles, and manage subscription billing.
                </p>
              </div>

              <button
                onClick={() => setPinResetTarget(parent)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
              >
                Change Parent PIN
              </button>
            </div>
          </section>
        )}

        {/* Section 3: Data Privacy & Right to Erasure (KDPA) */}
        <section className="bg-white rounded-3xl border border-rose-200/80 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-rose-100 pb-4">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Data Erasure & Account Deletion</h2>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-rose-900">Delete Entire Family Account</p>
              <p className="text-xs text-slate-500">
                Permanently purge all parent and children records, quiz history, subscriptions, and consents.
              </p>
            </div>

            <button
              onClick={() => setShowDeleteAccountModal(true)}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer"
            >
              Delete Family Account
            </button>
          </div>
        </section>
      </main>

      {/* MODAL: Edit Child */}
      <AnimatePresence>
        {editingChild && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-xl space-y-4"
            >
              <h3 className="text-lg font-bold text-slate-900">Edit {editingChild.name}'s Profile</h3>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Grade (Joining Jan 2027)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[7, 8, 9].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setEditGrade(g)}
                        className={`py-2 rounded-2xl font-bold text-xs border-2 transition-all ${
                          editGrade === g
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        Grade {g}
                      </button>
                    ))}
                  </div>
                </div>

                <AvatarPicker selectedAvatar={editAvatar} onSelect={setEditAvatar} />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingChild(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: Reset PIN */}
      <AnimatePresence>
        {pinResetTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-slate-200 shadow-xl space-y-4"
            >
              <h3 className="text-lg font-bold text-slate-900">Reset PIN for {pinResetTarget.name}</h3>
              <p className="text-xs text-slate-500">
                Enter your account password to authorize resetting this 4-digit PIN.
              </p>

              <form onSubmit={handleResetPin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Password</label>
                  <input
                    type="password"
                    value={accountPassword}
                    onChange={(e) => setAccountPassword(e.target.value)}
                    placeholder="Enter your account password"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 digits (e.g. 1234)"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm text-center font-mono font-bold tracking-widest outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPinResetTarget(null)
                      setAccountPassword('')
                      setNewPin('')
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingPin || newPin.length !== 4 || !accountPassword}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {savingPin ? 'Resetting...' : 'Confirm PIN Reset'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: Delete Child Profile */}
      <AnimatePresence>
        {deletingChild && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-rose-200 shadow-xl space-y-4"
            >
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 text-center">Delete {deletingChild.name}'s Profile?</h3>
              <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded-2xl leading-relaxed">
                ⚠️ All math progress, quiz answers, and skill mastery evidence will be <strong>permanently purged</strong> from our database per Kenya Data Protection Act regulations.
              </p>

              <form onSubmit={handleDeleteChild} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Enter Parent 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={parentPinForDelete}
                    onChange={(e) => setParentPinForDelete(e.target.value.replace(/\D/g, ''))}
                    placeholder="Parent PIN"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm text-center font-mono font-bold tracking-widest outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeletingChild(null)
                      setParentPinForDelete('')
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={deletingChildLoading || parentPinForDelete.length !== 4}
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {deletingChildLoading ? 'Deleting...' : 'Delete Forever'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: Delete Account */}
      <AnimatePresence>
        {showDeleteAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-rose-300 shadow-xl space-y-4"
            >
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 text-center">Delete Entire Family Account?</h3>
              <p className="text-xs text-rose-800 bg-rose-50 p-3.5 rounded-2xl leading-relaxed">
                This will delete your family account and all associated child profiles, learning history, and subscriptions. This action cannot be undone.
              </p>

              <form onSubmit={handleDeleteAccount} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Enter Account Password</label>
                  <input
                    type="password"
                    value={deleteAccountPassword}
                    onChange={(e) => setDeleteAccountPassword(e.target.value)}
                    placeholder="Account password"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteAccountModal(false)
                      setDeleteAccountPassword('')
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={deletingAccountLoading || !deleteAccountPassword}
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {deletingAccountLoading ? 'Deleting Account...' : 'Confirm Erasure'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ParentSettings
