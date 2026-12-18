import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  KeyRound,
  Lock,
  Trash2,
  Plus,
  Pencil,
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  LogOut,
  Users,
  CreditCard,
  MessageCircle,
  UserCog,
  type LucideIcon,
} from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import type { FamilyAccessSummary, PaymentRecord, SubscriptionStatus } from '@/lib/api'
import { PinBoxes } from '@/components/auth/PinBoxes'
import { AvatarPicker } from '@/components/auth/AvatarPicker'
import { BandTitle } from '@/components/parent/BandSlots'
import { ParentModal } from '@/components/parent/ParentModal'

export const ParentSettings = () => {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const reduceMotion = useReducedMotion()

  const [children, setChildren] = useState<FamilyProfile[]>([])
  const [parent, setParent] = useState<FamilyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([])
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [access, setAccess] = useState<FamilyAccessSummary | null>(null)
  const [billingLoading, setBillingLoading] = useState(true)
  const [billingError, setBillingError] = useState('')
  const [whatsappPhone, setWhatsappPhone] = useState<string | null>(null)
  const [whatsappEnabled, setWhatsappEnabled] = useState(false)
  const [whatsappLoading, setWhatsappLoading] = useState(true)
  const [whatsappSaving, setWhatsappSaving] = useState(false)
  const [whatsappError, setWhatsappError] = useState('')

  // Edit Child State
  const [editingChild, setEditingChild] = useState<FamilyProfile | null>(null)
  const [editName, setEditName] = useState('')
  const [editAvatar, setEditAvatar] = useState('')
  const [editGrade, setEditGrade] = useState<number>(7)
  const [editGradiaId, setEditGradiaId] = useState('')
  const [editError, setEditError] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  // Reset PIN State
  const [pinResetTarget, setPinResetTarget] = useState<FamilyProfile | null>(null)
  const [confirmNewPin, setConfirmNewPin] = useState('')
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
    loadWhatsAppPreferences()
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
      setAccess(current.access ?? null)
    } catch (err) {
      setBillingError(err instanceof Error ? err.message : 'Failed to load payment information')
    } finally {
      setBillingLoading(false)
    }
  }

  const loadWhatsAppPreferences = async () => {
    setWhatsappLoading(true)
    setWhatsappError('')
    try {
      const preferences = await api.parent.getWhatsAppPreferences()
      setWhatsappPhone(preferences.phone)
      setWhatsappEnabled(preferences.enabled)
    } catch (err) {
      setWhatsappError(err instanceof Error ? err.message : 'Failed to load WhatsApp preferences')
    } finally {
      setWhatsappLoading(false)
    }
  }

  const updateWhatsAppPreference = async (enabled: boolean) => {
    setWhatsappSaving(true)
    setWhatsappError('')
    try {
      const preferences = await api.parent.updateWhatsAppPreferences(enabled)
      setWhatsappPhone(preferences.phone)
      setWhatsappEnabled(preferences.enabled)
      setStatusMessage({
        type: 'success',
        text: enabled ? 'WhatsApp updates are enabled.' : 'WhatsApp updates are turned off.',
      })
    } catch (err) {
      setWhatsappError(err instanceof Error ? err.message : 'Failed to update WhatsApp preferences')
    } finally {
      setWhatsappSaving(false)
    }
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingChild) return
    setSavingEdit(true)
    setEditError('')
    setStatusMessage(null)

    try {
      await api.profiles.updateChild(editingChild.id, {
        name: editName.trim(),
        avatar: editAvatar,
        grade: editGrade,
        ...(editGradiaId.trim() ? { gradiaId: editGradiaId.trim().toLowerCase() } : {}),
      })

      setStatusMessage({ type: 'success', text: 'Child profile updated successfully' })
      setEditingChild(null)
      await loadFamilyData()
    } catch (err: any) {
      setEditError(err.message || 'Failed to update child profile')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pinResetTarget) return
    if (newPin !== confirmNewPin) return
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
      setConfirmNewPin('')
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

  const railItems: { id: string; label: string; Icon: LucideIcon }[] = [
    { id: 'children', label: 'Children', Icon: Users },
    ...(parent ? [{ id: 'parent-pin', label: 'Parent PIN', Icon: KeyRound }] : []),
    { id: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
    { id: 'plan', label: 'Plan and payments', Icon: CreditCard },
    { id: 'account', label: 'Account', Icon: UserCog },
  ]

  // Highlight the rail item for the section that is on screen (look only).
  const [activeRail, setActiveRail] = useState('children')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const sections = ['children', 'parent-pin', 'whatsapp', 'plan', 'account']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    const observer = new IntersectionObserver((entries) => {
      const hit = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (hit) setActiveRail(hit.target.id)
    }, { rootMargin: '-25% 0px -60% 0px' })
    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [parent])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <>
      <BandTitle eyebrow="Parent">Family settings</BandTitle>

      <div className="gp-page">
        <div className="gp-settings">
          <nav aria-label="Settings sections" className="gp-rail">
            {railItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`gp-railbtn ${activeRail === item.id ? 'is-on' : ''}`}
                aria-current={activeRail === item.id ? 'true' : undefined}
                onClick={() => { setActiveRail(item.id); scrollTo(item.id) }}
              >
                <span className="gp-railbtn-ico"><item.Icon className="h-[18px] w-[18px]" strokeWidth={2.25} aria-hidden /></span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="min-w-0">
            {statusMessage && (
              <div
                role={statusMessage.type === 'error' ? 'alert' : 'status'}
                className={`mb-6 flex items-center gap-3 rounded-[14px] p-4 text-[15px] font-medium ${
                  statusMessage.type === 'success' ? 'bg-[#E7F9EE] text-[#026B34]' : 'bg-[#FDE8EA] text-[#A8232F]'
                }`}
              >
                {statusMessage.type === 'success'
                  ? <CircleCheck className="h-5 w-5 shrink-0" aria-hidden />
                  : <CircleAlert className="h-5 w-5 shrink-0" aria-hidden />}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {/* Children */}
            <section id="children" className="gp-section" aria-labelledby="children-title">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 id="children-title" className="gp-h">
                  <span className="gp-hico" aria-hidden="true"><Users className="h-5 w-5" strokeWidth={2.25} /></span>
                  <span>Children <span className="font-normal text-[#4A465C]">({children.length} of 6)</span></span>
                </h2>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2" aria-busy="true">
                  {[0, 1].map((key) => <div key={key} className="gp-pulse h-[104px]" />)}
                </div>
              ) : (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))] gap-6">
                  {children.map((child) => (
                    <div key={child.id} className="gp-childtile gp-lift-sm">
                      <div className="min-w-0 flex-1">
                        <p className="gp-h break-words text-lg leading-tight">{child.name}</p>
                        <p className="gp-pill mt-1">Grade {child.grade || 7}</p>
                        <p className="mt-1 text-xs text-[#4A465C]">
                          Gradia ID:{' '}
                          {child.gradiaId ? (
                            <b className="font-brand text-sm text-[#14111F]">{child.gradiaId}</b>
                          ) : (
                            <span>none yet. Tap edit to add one.</span>
                          )}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingChild(child)
                            setEditName(child.name)
                            setEditAvatar(child.avatar || '')
                            setEditGrade(Number(child.grade) || 7)
                            setEditGradiaId(child.gradiaId || '')
                            setEditError('')
                          }}
                          className="gp-tilebtn"
                          title="Edit profile"
                          aria-label={`Edit ${child.name}`}
                        >
                          <Pencil className="h-5 w-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPinResetTarget(child)}
                          className="gp-tilebtn"
                          title="Reset PIN"
                          aria-label={`Reset PIN for ${child.name}`}
                        >
                          <KeyRound className="h-5 w-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingChild(child)}
                          className="gp-tilebtn is-danger"
                          title="Delete child profile"
                          aria-label={`Delete ${child.name}`}
                        >
                          <Trash2 className="h-5 w-5" aria-hidden />
                        </button>
                      </div>
                    </div>
                  ))}

                  {children.length < 6 && (
                    access?.canAddChild && !access.canAddChild.allowed && access.canAddChild.code !== 'MAX_CHILDREN_REACHED' ? (
                      <div className="gp-addtile !cursor-default flex-col items-start gap-2 text-left">
                        <div className="flex items-center gap-3">
                          <span className="gp-addtile-plus"><Lock className="h-5 w-5" aria-hidden /></span>
                          <span className="gp-h text-lg">Adding children locked</span>
                        </div>
                        <p className="text-[14px] text-[#4A465C]">{access.canAddChild.message}</p>
                        <button type="button" onClick={() => navigate('/parent/plans')} className="gp-btn gp-btn-ink mt-1">
                          {access.canAddChild.code === 'CHILD_SLOT_LIMIT_REACHED' ? 'Upgrade or add child slot' : 'Resubscribe to add child'}
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => navigate('/profiles')} className="gp-addtile">
                        <span className="gp-addtile-plus"><Plus className="h-6 w-6" aria-hidden /></span>
                        <span className="gp-h text-lg">{children.length === 0 ? 'Add your first child' : 'Add child'}</span>
                      </button>
                    )
                  )}
                </div>
              )}
            </section>

            {/* Parent PIN */}
            {parent && (
              <section id="parent-pin" className="gp-section" aria-labelledby="pin-title">
                <h2 id="pin-title" className="gp-h">
                  <span className="gp-hico" aria-hidden="true"><KeyRound className="h-5 w-5" strokeWidth={2.25} /></span>
                  Parent PIN
                </h2>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="max-w-xl text-[15px] text-[#4A465C]">
                    Your 4-digit PIN protects reports, child profiles and billing.
                  </p>
                  <button type="button" onClick={() => setPinResetTarget(parent)} className="gp-btn gp-btn-outline">
                    <KeyRound className="h-4 w-4" aria-hidden />
                    Change PIN
                  </button>
                </div>
              </section>
            )}

            <section id="whatsapp" className="gp-section" aria-labelledby="whatsapp-title">
              <h2 id="whatsapp-title" className="gp-h">
                <span className="gp-hico" aria-hidden="true"><MessageCircle className="h-5 w-5" strokeWidth={2.25} /></span>
                WhatsApp updates
              </h2>
              <p className="mb-4 max-w-2xl text-[15px] text-[#4A465C]">
                Receive a weekly family learning report and subscription reminders at the phone number on your account.
                The message links back to your signed-in parent dashboard; it will not include your child’s detailed learning data.
              </p>
              {whatsappPhone && (
                <p className="mb-4 text-[14px] text-[#4A465C]">WhatsApp number: {whatsappPhone}</p>
              )}
              {whatsappError && <p role="alert" className="mb-3 text-[14px] text-[#A8232F]">{whatsappError}</p>}
              <label className="flex max-w-2xl items-start gap-3 text-[15px] text-[#14111F]">
                <input
                  type="checkbox"
                  checked={whatsappEnabled}
                  disabled={whatsappLoading || whatsappSaving || !whatsappPhone}
                  onChange={(event) => void updateWhatsAppPreference(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#038A43]"
                />
                <span>
                  {whatsappSaving ? 'Saving…' : 'I agree to receive these WhatsApp messages.'}
                  <span className="mt-1 block text-[13px] text-[#4A465C]">
                    This is optional. Turn it off here or reply STOP at any time.
                  </span>
                </span>
              </label>
              {!whatsappPhone && !whatsappLoading && (
                <p className="mt-3 text-[13px] text-[#A8232F]">
                  Add a valid phone number to your account before enabling WhatsApp updates.
                </p>
              )}
            </section>

            {/* Plan and payments */}
            <section id="plan" className="gp-section" aria-labelledby="plan-title">
              <h2 id="plan-title" className="gp-h">
                <span className="gp-hico" aria-hidden="true"><CreditCard className="h-5 w-5" strokeWidth={2.25} /></span>
                Plan and payments
              </h2>

              <div className="gp-planpanel">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold uppercase tracking-wider text-white/70">Your plan</p>
                  {subscription ? (
                    <>
                      <p className="gp-h mt-1 text-2xl text-white">
                        {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')}
                      </p>
                      <p className="mt-1 text-[15px] text-white/80">
                        {access?.inGracePeriod && access.graceEndsAt ? (
                          <>Grace period · ends {new Date(access.graceEndsAt).toLocaleTimeString('en-KE', { timeStyle: 'short' })}</>
                        ) : (
                          <>
                            <span className="capitalize">{subscription.status}</span>
                            {' · '}{subscription.status === 'active' ? 'expires' : 'ended'}{' '}
                            {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
                          </>
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="gp-h mt-1 text-xl text-white">No plan yet</p>
                  )}
                </div>
                <button type="button" onClick={() => navigate('/parent/plans')} className="gp-btn gp-btn-yellow">
                  {subscription?.status === 'active' ? 'Manage plan' : subscription ? 'Resubscribe' : 'Choose a plan'}
                </button>
              </div>

              <h3 className="gp-h mt-10">Payment history</h3>
              {billingError && <p role="alert" className="mt-3 text-[15px] text-[#A8232F]">{billingError}</p>}
              {billingLoading ? (
                <div className="mt-4 space-y-3" aria-busy="true">
                  <div className="gp-pulse h-12" />
                  <div className="gp-pulse h-12" />
                </div>
              ) : paymentHistory.length === 0 ? (
                <p className="mt-3 text-[15px] text-[#4A465C]">No payments yet.</p>
              ) : (
                <ul className="gp-paylist">
                  {paymentHistory.map((payment) => (
                    <li key={payment.id}>
                      <div>
                        <p className="font-semibold">KSh {payment.amount_kes.toLocaleString('en-KE')}</p>
                        <p className="text-[13px] text-[#4A465C]">
                          {new Date(payment.created_at).toLocaleString('en-KE')}
                          {payment.mpesa_receipt ? ` · Receipt ${payment.mpesa_receipt}` : ''}
                        </p>
                      </div>
                      <span className={`gp-badge ${
                        payment.status === 'success' ? 'is-ok' : payment.status === 'pending' ? 'is-wait' : 'is-bad'
                      }`}>
                        {payment.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Account */}
            <section id="account" className="gp-section" aria-labelledby="account-title">
              <h2 id="account-title" className="gp-h">
                <span className="gp-hico" aria-hidden="true"><UserCog className="h-5 w-5" strokeWidth={2.25} /></span>
                Account
              </h2>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-[15px] text-[#4A465C]">Sign out of this device.</p>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/login')
                  }}
                  className="gp-btn gp-btn-outline"
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  Log out
                </button>
              </div>

              <div className="gp-danger">
                <div className="min-w-0 max-w-xl">
                  <p className="gp-h text-lg">Delete family account</p>
                  <p className="mt-1 text-[14px] text-[#4A465C]">
                    This permanently deletes you, your children, their quiz history, subscriptions and consents.
                  </p>
                </div>
                <button type="button" onClick={() => setShowDeleteAccountModal(true)} className="gp-btn gp-btn-outline-danger">
                  Delete account
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* MODAL: Edit Child */}
      <AnimatePresence>
        {editingChild && (
          <ParentModal key="edit-child" title={`Edit ${editingChild.name}'s profile`} onClose={() => setEditingChild(null)}>
            <form onSubmit={handleSaveEdit} className="space-y-5">
              <div>
                <label htmlFor="edit-name" className="gp-label">Display name</label>
                <input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="gp-input"
                  required
                />
              </div>

              <div>
                <span className="gp-label">Grade (joining Jan 2027)</span>
                <div className="grid grid-cols-3 gap-2">
                  {[7, 8, 9].map((g) => (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={editGrade === g}
                      onClick={() => setEditGrade(g)}
                      className={`gp-btn ${editGrade === g ? 'gp-btn-ink' : 'gp-btn-outline'}`}
                    >
                      Grade {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="edit-gradia-id" className="gp-label">
                  {editingChild.gradiaId ? 'Change Gradia ID' : 'Add Gradia ID'}
                </label>
                <input
                  id="edit-gradia-id"
                  type="text"
                  value={editGradiaId}
                  onChange={(e) => setEditGradiaId(e.target.value.replace(/\s/g, '').toLowerCase())}
                  className="gp-input"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={editingChild.gradiaId ? undefined : 'Leave empty and we will make one'}
                />
                <p className="mt-1 text-xs text-[#4A465C]">
                  3 to 20 characters. Start with a letter, then letters or numbers only. {editingChild.name} types it to sign in.
                </p>
              </div>

              <AvatarPicker selectedAvatar={editAvatar} onSelect={setEditAvatar} />

              {editError && <p role="alert" className="text-[15px] text-[#A8232F]">{editError}</p>}

              <div className="gp-modal-actions">
                <button type="button" onClick={() => setEditingChild(null)} className="gp-btn gp-btn-quiet">
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="gp-btn gp-btn-ink">
                  {savingEdit ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </ParentModal>
        )}
      </AnimatePresence>

      {/* MODAL: Reset PIN */}
      <AnimatePresence>
        {pinResetTarget && (
          <ParentModal
            key="reset-pin"
            title={`Reset PIN for ${pinResetTarget.name}`}
            subtitle="Enter your account password to set a new 4-digit PIN."
            onClose={() => {
              setPinResetTarget(null)
              setAccountPassword('')
              setNewPin('')
              setConfirmNewPin('')
            }}
          >
            <form onSubmit={handleResetPin} className="space-y-5">
              <div>
                <label htmlFor="reset-password" className="gp-label">Account password</label>
                <input
                  id="reset-password"
                  type="password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="Enter your account password"
                  className="gp-input"
                  required
                />
              </div>

              <div>
                <label htmlFor="reset-pin" className="gp-label">New 4-digit PIN</label>
                <PinBoxes id="reset-pin" label="New 4-digit PIN" value={newPin} onChange={setNewPin} />
              </div>

              <div>
                <label htmlFor="reset-pin-again" className="gp-label">Type the new PIN again</label>
                <PinBoxes id="reset-pin-again" label="Type the new 4-digit PIN again" value={confirmNewPin} onChange={setConfirmNewPin} />
                {confirmNewPin.length === 4 && newPin.length === 4 && newPin !== confirmNewPin && (
                  <p role="alert" className="mt-2 text-[14px] font-semibold text-[#B42318]">The two PINs do not match. Try again.</p>
                )}
              </div>

              <div className="gp-modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setPinResetTarget(null)
                    setAccountPassword('')
                    setNewPin('')
                    setConfirmNewPin('')
                  }}
                  className="gp-btn gp-btn-quiet"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPin || newPin.length !== 4 || newPin !== confirmNewPin || !accountPassword}
                  className="gp-btn gp-btn-ink"
                >
                  {savingPin ? 'Resetting...' : 'Reset PIN'}
                </button>
              </div>
            </form>
          </ParentModal>
        )}
      </AnimatePresence>

      {/* MODAL: Delete Child Profile */}
      <AnimatePresence>
        {deletingChild && (
          <ParentModal
            key="delete-child"
            tone="danger"
            title={`Delete ${deletingChild.name}'s profile?`}
            onClose={() => {
              setDeletingChild(null)
              setParentPinForDelete('')
            }}
          >
            <p className="mb-5 flex items-start gap-3 rounded-[10px] bg-[#FDE8EA] p-3.5 text-[14px] leading-relaxed text-[#A8232F]">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <span>
                All lesson progress and answers will be <strong>deleted for good</strong>, as the Kenya Data Protection Act
                requires.
              </span>
            </p>

            <form onSubmit={handleDeleteChild} className="space-y-5">
              <div>
                <label htmlFor="delete-pin" className="gp-label">Parent 4-digit PIN</label>
                <PinBoxes id="delete-pin" label="Parent 4-digit PIN" value={parentPinForDelete} onChange={setParentPinForDelete} danger />
              </div>

              <div className="gp-modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setDeletingChild(null)
                    setParentPinForDelete('')
                  }}
                  className="gp-btn gp-btn-quiet"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deletingChildLoading || parentPinForDelete.length !== 4}
                  className="gp-btn gp-btn-danger"
                >
                  {deletingChildLoading ? 'Deleting...' : 'Delete forever'}
                </button>
              </div>
            </form>
          </ParentModal>
        )}
      </AnimatePresence>

      {/* MODAL: Delete Account */}
      <AnimatePresence>
        {showDeleteAccountModal && (
          <ParentModal
            key="delete-account"
            tone="danger"
            title="Delete family account?"
            onClose={() => {
              setShowDeleteAccountModal(false)
              setDeleteAccountPassword('')
            }}
          >
            <p className="mb-5 flex items-start gap-3 rounded-[10px] bg-[#FDE8EA] p-3.5 text-[14px] leading-relaxed text-[#A8232F]">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <span>
                This deletes your family account, all child profiles, learning history and subscriptions. It cannot be undone.
              </span>
            </p>

            <form onSubmit={handleDeleteAccount} className="space-y-5">
              <div>
                <label htmlFor="delete-account-password" className="gp-label">Account password</label>
                <input
                  id="delete-account-password"
                  type="password"
                  value={deleteAccountPassword}
                  onChange={(e) => setDeleteAccountPassword(e.target.value)}
                  placeholder="Account password"
                  className="gp-input is-danger"
                  required
                />
              </div>

              <div className="gp-modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteAccountModal(false)
                    setDeleteAccountPassword('')
                  }}
                  className="gp-btn gp-btn-quiet"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deletingAccountLoading || !deleteAccountPassword}
                  className="gp-btn gp-btn-danger"
                >
                  {deletingAccountLoading ? 'Deleting account...' : 'Delete account'}
                </button>
              </div>
            </form>
          </ParentModal>
        )}
      </AnimatePresence>
    </>
  )
}

export default ParentSettings
