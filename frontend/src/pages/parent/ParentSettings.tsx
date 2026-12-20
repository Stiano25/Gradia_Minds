import { useState, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Lock,
  Plus,
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import type { FamilyAccessSummary, PaymentRecord, SubscriptionStatus } from '@/lib/api'
import { PinKeypad } from '@/components/auth/PinKeypad'
import { AvatarPicker } from '@/components/auth/AvatarPicker'
import { Avatar } from '@/components/avatars'
import { BandTitle } from '@/components/parent/BandSlots'
import '@/styles/parent-settings.css'

// WhatsApp is parked (2026-12-20). The code stays; flip this to show the section again.
const SHOW_WHATSAPP = false

export const ParentSettings = () => {
  const navigate = useNavigate()
  const { logout } = useAuthStore()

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
  // Which short screen is open. Pure navigation: the handlers above are unchanged.
  type View = 'list' | 'child' | 'plan'
  const [view, setView] = useState<View>('list')
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const activeChild = children.find((c) => c.id === selectedChildId) || null

  const go = (next: View, childId: string | null = null) => {
    setStatusMessage(null)
    setSelectedChildId(childId)
    setView(next)
  }

  const copyGradiaId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setStatusMessage({ type: 'error', text: 'Could not copy. Select the ID and copy it by hand.' })
    }
  }

  const openEdit = (child: FamilyProfile) => {
    setStatusMessage(null)
    setEditingChild(child)
    setEditName(child.name)
    setEditAvatar(child.avatar || '')
    setEditGrade(Number(child.grade) || 7)
    setEditGradiaId(child.gradiaId || '')
    setEditError('')
  }

  const closeReset = () => {
    setPinResetTarget(null)
    setAccountPassword('')
    setNewPin('')
    setConfirmNewPin('')
  }
  const closeDeleteChild = () => {
    setDeletingChild(null)
    setParentPinForDelete('')
  }
  const closeDeleteAccount = () => {
    setShowDeleteAccountModal(false)
    setDeleteAccountPassword('')
  }

  const Back = ({ onClick, label }: { onClick: () => void; label: string }) => (
    <button type="button" className="gs-back" onClick={onClick}>
      <ChevronLeft className="h-5 w-5" aria-hidden />
      {label}
    </button>
  )

  const toast = statusMessage && (
    <div role={statusMessage.type === 'error' ? 'alert' : 'status'} className={`gs-toast is-${statusMessage.type}`}>
      {statusMessage.type === 'success'
        ? <CircleCheck className="h-5 w-5" aria-hidden />
        : <CircleAlert className="h-5 w-5" aria-hidden />}
      <span>{statusMessage.text}</span>
    </div>
  )

  const canAddChildBlocked =
    access?.canAddChild && !access.canAddChild.allowed && access.canAddChild.code !== 'MAX_CHILDREN_REACHED'

  let screen: ReactNode

  if (showDeleteAccountModal) {
    screen = (
      <>
        <Back onClick={closeDeleteAccount} label="Settings" />
        <h2 className="gs-title">Delete family account?</h2>
        {toast}
        <p className="gs-warn">
          <TriangleAlert className="h-5 w-5" aria-hidden />
          <span>This deletes your family account, all child profiles, learning history and subscriptions. It cannot be undone.</span>
        </p>
        <form onSubmit={handleDeleteAccount}>
          <div className="gs-field">
            <label htmlFor="delete-account-password">Account password</label>
            <input
              id="delete-account-password"
              type="password"
              value={deleteAccountPassword}
              onChange={(e) => setDeleteAccountPassword(e.target.value)}
              placeholder="Account password"
              className="gs-input"
              required
            />
          </div>
          <div className="gs-actions">
            <button type="submit" disabled={deletingAccountLoading || !deleteAccountPassword} className="gs-main is-yellow">
              {deletingAccountLoading ? 'Deleting account...' : 'Delete account'}
            </button>
            <button type="button" onClick={closeDeleteAccount} className="gs-ghost">Cancel</button>
          </div>
        </form>
      </>
    )
  } else if (deletingChild) {
    screen = (
      <>
        <Back onClick={closeDeleteChild} label={deletingChild.name} />
        <h2 className="gs-title">Remove {deletingChild.name}?</h2>
        {toast}
        <p className="gs-warn">
          <TriangleAlert className="h-5 w-5" aria-hidden />
          <span>
            All lesson progress and answers will be <strong>deleted for good</strong>, as the Kenya Data Protection Act requires.
          </span>
        </p>
        <form onSubmit={handleDeleteChild}>
          <div className="gs-field">
            <p className="gs-flabel" id="delete-pin">Parent PIN</p>
            <PinKeypad label="Parent PIN" value={parentPinForDelete} onChange={setParentPinForDelete} />
          </div>
          <div className="gs-actions">
            <button type="submit" disabled={deletingChildLoading || parentPinForDelete.length !== 4} className="gs-main is-yellow">
              {deletingChildLoading ? 'Removing...' : 'Remove forever'}
            </button>
            <button type="button" onClick={closeDeleteChild} className="gs-ghost">Cancel</button>
          </div>
        </form>
      </>
    )
  } else if (pinResetTarget) {
    const isParentPin = parent?.id === pinResetTarget.id
    screen = (
      <>
        <Back onClick={closeReset} label={isParentPin ? 'Settings' : pinResetTarget.name} />
        <h2 className="gs-title">{isParentPin ? 'Change your PIN' : `Reset PIN for ${pinResetTarget.name}`}</h2>
        <p className="gs-sub">Enter your account password to set a new 4-digit PIN.</p>
        {toast}
        <form onSubmit={handleResetPin}>
          <div className="gs-field">
            <label htmlFor="reset-password">Account password</label>
            <input
              id="reset-password"
              type="password"
              value={accountPassword}
              onChange={(e) => setAccountPassword(e.target.value)}
              placeholder="Enter your account password"
              className="gs-input"
              required
            />
          </div>
          <div className="gs-field">
            <p className="gs-flabel" id="reset-pin">{isParentPin ? 'Your new PIN' : `${pinResetTarget.name}'s new PIN`}</p>
            <PinKeypad label="New 4-digit PIN" value={newPin} onChange={setNewPin} />
          </div>
          <div className="gs-field">
            <p className="gs-flabel" id="reset-pin-again">Type the new PIN again</p>
            <PinKeypad label="Type the new 4-digit PIN again" value={confirmNewPin} onChange={setConfirmNewPin} bad={confirmNewPin.length === 4 && newPin.length === 4 && newPin !== confirmNewPin} />
            {confirmNewPin.length === 4 && newPin.length === 4 && newPin !== confirmNewPin && (
              <p role="alert" className="gs-err" style={{ marginTop: 8 }}>The two PINs do not match. Try again.</p>
            )}
          </div>
          <div className="gs-actions">
            <button
              type="submit"
              disabled={savingPin || newPin.length !== 4 || newPin !== confirmNewPin || !accountPassword}
              className="gs-main"
            >
              {savingPin ? 'Resetting...' : isParentPin ? 'Save new PIN' : 'Reset PIN'}
            </button>
            <button type="button" onClick={closeReset} className="gs-ghost">Cancel</button>
          </div>
        </form>
      </>
    )
  } else if (editingChild) {
    screen = (
      <>
        <Back onClick={() => setEditingChild(null)} label={editingChild.name} />
        <h2 className="gs-title">Edit {editingChild.name}</h2>
        {toast}
        <form onSubmit={handleSaveEdit}>
          <div className="gs-field">
            <label htmlFor="edit-name">Display name</label>
            <input id="edit-name" type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="gs-input" required />
          </div>

          <div className="gs-field">
            <span className="gs-flabel">Grade (joining Jan 2027)</span>
            <div className="gs-grades">
              {[7, 8, 9].map((g) => (
                <button key={g} type="button" aria-pressed={editGrade === g} onClick={() => setEditGrade(g)} className="gs-grade">
                  Grade {g}
                </button>
              ))}
            </div>
          </div>

          <div className="gs-field">
            <label htmlFor="edit-gradia-id">{editingChild.gradiaId ? 'Change Gradia ID' : 'Add Gradia ID'}</label>
            <input
              id="edit-gradia-id"
              type="text"
              value={editGradiaId}
              onChange={(e) => setEditGradiaId(e.target.value.replace(/\s/g, '').toLowerCase())}
              className="gs-input"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={editingChild.gradiaId ? undefined : 'Leave empty and we will make one'}
            />
            <p className="gs-hint">
              3 to 20 characters. Start with a letter, then letters or numbers only. {editingChild.name} types it to sign in.
            </p>
          </div>

          <div className="gs-avatars">
            <AvatarPicker selectedAvatar={editAvatar} onSelect={setEditAvatar} />
          </div>

          {editError && <p role="alert" className="gs-err" style={{ marginTop: 16 }}>{editError}</p>}

          <div className="gs-actions">
            <button type="submit" disabled={savingEdit} className="gs-main">
              {savingEdit ? 'Saving...' : 'Save changes'}
            </button>
            <button type="button" onClick={() => setEditingChild(null)} className="gs-ghost">Cancel</button>
          </div>
        </form>
      </>
    )
  } else if (view === 'child' && activeChild) {
    screen = (
      <>
        <Back onClick={() => go('list')} label="Settings" />
        <h2 className="gs-title">{activeChild.name}</h2>
        <p className="gs-sub">Grade {activeChild.grade || 7}</p>
        {toast}
        <ul className="gs-rows">
          <li>
            <button type="button" className="gs-row" onClick={() => openEdit(activeChild)}>
              <span className="gs-row-main"><span className="gs-row-name">Edit name and grade</span></span>
              <ChevronRight className="h-5 w-5 text-[#B9B6C6]" aria-hidden />
            </button>
          </li>
          <li>
            <button type="button" className="gs-row" onClick={() => { setStatusMessage(null); setPinResetTarget(activeChild) }}>
              <span className="gs-row-main"><span className="gs-row-name">Reset PIN</span></span>
              <ChevronRight className="h-5 w-5 text-[#B9B6C6]" aria-hidden />
            </button>
          </li>
          <li>
            <div className="gs-row gs-static">
              <span className="gs-row-main">
                <span className="gs-row-meta block">Gradia ID</span>
                {activeChild.gradiaId ? (
                  <span className="gs-row-name gs-id">{activeChild.gradiaId}</span>
                ) : (
                  <span className="gs-row-meta">None yet. Use Edit name and grade to add one.</span>
                )}
              </span>
              {activeChild.gradiaId && (
                <button type="button" className="gs-copy" onClick={() => void copyGradiaId(activeChild.gradiaId as string)}>
                  {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </li>
          <li>
            <button type="button" className="gs-row is-yellow" onClick={() => { setStatusMessage(null); setDeletingChild(activeChild) }}>
              <span className="gs-row-main"><span className="gs-row-name">Remove child</span></span>
            </button>
          </li>
        </ul>
      </>
    )
  } else if (view === 'plan') {
    screen = (
      <>
        <Back onClick={() => go('list')} label="Settings" />
        <h2 className="gs-title">Plan and payments</h2>
        {toast}
        <div className="gs-group">
          <p className="gs-label">Your plan</p>
          <ul className="gs-rows">
            <li>
              <div className="gs-row gs-static">
                <span className="gs-row-main">
                  {subscription ? (
                    <>
                      <span className="gs-row-name block">
                        {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')}
                      </span>
                      <span className="gs-row-meta block">
                        {access?.inGracePeriod && access.graceEndsAt ? (
                          <>Grace period · ends {new Date(access.graceEndsAt).toLocaleTimeString('en-KE', { timeStyle: 'short' })}</>
                        ) : (
                          <>
                            <span className="capitalize">{subscription.status}</span>
                            {' · '}{subscription.status === 'active' ? 'expires' : 'ended'}{' '}
                            {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
                          </>
                        )}
                      </span>
                    </>
                  ) : (
                    <span className="gs-row-name">No plan yet</span>
                  )}
                </span>
              </div>
            </li>
            <li>
              <button type="button" className="gs-row is-green" onClick={() => navigate('/parent/plans')}>
                <span className="gs-row-main">
                  <span className="gs-row-name">
                    {subscription?.status === 'active' ? 'Manage plan' : subscription ? 'Resubscribe' : 'Choose a plan'}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </li>
          </ul>
        </div>

        <div className="gs-group">
          <p className="gs-label">Payment history</p>
          {billingError && <p role="alert" className="gs-err">{billingError}</p>}
          {billingLoading ? (
            <div aria-busy="true"><div className="gs-pulse" /><div className="gs-pulse" /></div>
          ) : paymentHistory.length === 0 ? (
            <p className="gs-note">No payments yet.</p>
          ) : (
            <ul className="gs-rows">
              {paymentHistory.map((payment) => (
                <li key={payment.id}>
                  <div className="gs-pay">
                    <div className="min-w-0">
                      <p className="gs-row-name">KSh {payment.amount_kes.toLocaleString('en-KE')}</p>
                      <p className="gs-row-meta">
                        {new Date(payment.created_at).toLocaleString('en-KE')}
                        {payment.mpesa_receipt ? ` · Receipt ${payment.mpesa_receipt}` : ''}
                      </p>
                    </div>
                    <span className={`gs-status ${
                      payment.status === 'success' ? 'is-ok' : payment.status === 'pending' ? 'is-wait' : 'is-bad'
                    }`}>
                      {payment.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </>
    )
  } else {
    screen = (
      <>
        {toast}

        {/* Children */}
        <section className="gs-group" aria-labelledby="children-title">
          <p id="children-title" className="gs-label">Children</p>
          {loading ? (
            <div aria-busy="true"><div className="gs-pulse" /><div className="gs-pulse" /></div>
          ) : (
            <ul className="gs-rows">
              {children.map((child) => (
                <li key={child.id}>
                  <button type="button" className="gs-row" onClick={() => go('child', child.id)}>
                    <Avatar id={child.avatar || ''} size={44} />
                    <span className="gs-row-main">
                      <span className="gs-row-name block">{child.name}</span>
                      <span className="gs-row-meta block">Grade {child.grade || 7}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 text-[#B9B6C6]" aria-hidden />
                  </button>
                </li>
              ))}
              {children.length < 6 && (
                <li>
                  {canAddChildBlocked && access?.canAddChild ? (
                    <div className="gs-row gs-static" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '14px 2px' }}>
                      <span className="gs-row-name inline-flex items-center gap-2"><Lock className="h-4 w-4" aria-hidden /> Adding children locked</span>
                      <span className="gs-row-meta">{access.canAddChild.message}</span>
                      <button type="button" onClick={() => navigate('/parent/plans')} className="gs-row is-yellow" style={{ minHeight: 44 }}>
                        <span className="gs-row-name">
                          {access.canAddChild.code === 'CHILD_SLOT_LIMIT_REACHED' ? 'Upgrade or add child slot' : 'Resubscribe to add child'}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => navigate('/profiles')} className="gs-row is-green">
                      <Plus className="h-5 w-5" aria-hidden />
                      <span className="gs-row-main">
                        <span className="gs-row-name">{children.length === 0 ? 'Add your first child' : 'Add child'}</span>
                      </span>
                    </button>
                  )}
                </li>
              )}
            </ul>
          )}
        </section>

        {/* Parent PIN */}
        {parent && (
          <section className="gs-group" aria-labelledby="pin-title">
            <p id="pin-title" className="gs-label">Parent PIN</p>
            <ul className="gs-rows">
              <li>
                <button type="button" className="gs-row" onClick={() => { setStatusMessage(null); setPinResetTarget(parent) }}>
                  <span className="gs-row-main">
                    <span className="gs-row-name block">Change PIN</span>
                    <span className="gs-row-meta block">Your 4-digit PIN protects reports, child profiles and billing.</span>
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#B9B6C6]" aria-hidden />
                </button>
              </li>
            </ul>
          </section>
        )}

        {/* WhatsApp is parked (Stiano, 2026-12-20): code kept, section hidden. Set SHOW_WHATSAPP to true to bring it back. */}
        {SHOW_WHATSAPP && (
          <section className="gs-group" aria-labelledby="whatsapp-title">
            <p id="whatsapp-title" className="gs-label">WhatsApp updates</p>
            <p className="gs-note">
              Receive a weekly family learning report and subscription reminders at the phone number on your account.
              The message links back to your signed-in parent dashboard; it will not include your child’s detailed learning data.
            </p>
            {whatsappPhone && <p className="gs-note">WhatsApp number: {whatsappPhone}</p>}
            {whatsappError && <p role="alert" className="gs-err">{whatsappError}</p>}
            <label className="flex items-start gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={whatsappEnabled}
                disabled={whatsappLoading || whatsappSaving || !whatsappPhone}
                onChange={(event) => void updateWhatsAppPreference(event.target.checked)}
                className="mt-1 h-4 w-4 accent-[#14D466]"
              />
              <span>
                {whatsappSaving ? 'Saving…' : 'I agree to receive these WhatsApp messages.'}
                <span className="gs-hint block">This is optional. Turn it off here or reply STOP at any time.</span>
              </span>
            </label>
            {!whatsappPhone && !whatsappLoading && (
              <p className="gs-hint">Add a valid phone number to your account before enabling WhatsApp updates.</p>
            )}
          </section>
        )}

        {/* Plan */}
        <section className="gs-group" aria-labelledby="plan-title">
          <p id="plan-title" className="gs-label">Plan</p>
          <ul className="gs-rows">
            <li>
              <button type="button" className="gs-row" onClick={() => go('plan')}>
                <span className="gs-row-main">
                  <span className="gs-row-name block">Plan and payments</span>
                  <span className="gs-row-meta block">
                    {billingLoading
                      ? 'Loading...'
                      : subscription
                        ? `${subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')} · ${subscription.status}`
                        : 'No plan yet'}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 text-[#B9B6C6]" aria-hidden />
              </button>
            </li>
          </ul>
        </section>

        {/* Account */}
        <section className="gs-group" aria-labelledby="account-title">
          <p id="account-title" className="gs-label">Account</p>
          <ul className="gs-rows">
            <li>
              <button
                type="button"
                className="gs-row"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                <span className="gs-row-main"><span className="gs-row-name">Log out</span></span>
              </button>
            </li>
            <li>
              <button type="button" className="gs-row is-yellow" onClick={() => { setStatusMessage(null); setShowDeleteAccountModal(true) }}>
                <span className="gs-row-main">
                  <span className="gs-row-name block">Delete account</span>
                  <span className="gs-row-meta block">Permanently deletes you, your children, their quiz history, subscriptions and consents.</span>
                </span>
              </button>
            </li>
          </ul>
        </section>
      </>
    )
  }

  return (
    <>
      <BandTitle eyebrow="Parent">Family settings</BandTitle>

      <div className="gp-page">
        <div className="gs-stage">{screen}</div>
      </div>
    </>
  )
}

export default ParentSettings
