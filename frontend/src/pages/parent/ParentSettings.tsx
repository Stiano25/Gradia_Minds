import { useState, useEffect, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Lock,
  Plus,
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  ArrowLeft,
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
import { useReportLanguage, type ReportLanguage } from '@/components/parent/useReportLanguage'
import { BackLink, Dock, Split, Stage, useWide } from './home/parentParts'
import '@/styles/parent-settings.css'

// WhatsApp is parked (2026-12-20). The code stays; flip this to show the section again.
const SHOW_WHATSAPP = false

const COPY: Record<ReportLanguage, { settings: string; logout: string; logoutTitle: string; logoutAsk: string; cancel: string }> = {
  en: { settings: 'Settings', logout: 'Log out', logoutTitle: 'Log out?', logoutAsk: 'Log out of Gradia on this phone?', cancel: 'Cancel' },
  sw: { settings: 'Mipangilio', logout: 'Toka', logoutTitle: 'Kutoka?', logoutAsk: 'Toka kwenye Gradia kwenye simu hii?', cancel: 'Ghairi' },
}

// On wide screens the settings list stays beside the open screen, so "Back to Settings" is not needed there.
const Back = ({ onClick, label, listShown }: { onClick: () => void; label: string; listShown: boolean }) => (
  listShown && label === 'Settings' ? null : <div className="ph-top">
    <button type="button" className="ph-back" onClick={onClick} aria-label={`Back to ${label}`}>
      <ArrowLeft size={24} aria-hidden="true" />
    </button>
  </div>
)

const Chevron = () => <ChevronRight className="pst-chev" aria-hidden />

export const ParentSettings = () => {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [language] = useReportLanguage()
  const copy = COPY[language]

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
  const [editGrade, setEditGrade] = useState<number | null>(null)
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
    if (!editingChild || editGrade === null) return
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
  type View = 'list' | 'child' | 'plan' | 'logout'
  const [view, setView] = useState<View>('list')
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Wide screens show the list on the left and one screen on the right: the first child until a row is picked.
  const wide = useWide()
  const activeChild = children.find((c) => c.id === selectedChildId) || (wide ? children[0] : null) || null
  const shownView: View = wide && view === 'list' && !loading ? (children.length ? 'child' : 'plan') : view
  const overlay = editingChild || pinResetTarget || deletingChild || showDeleteAccountModal
  const currentRow = (on: boolean) => (wide && on ? 'true' as const : undefined)

  // Each short screen starts at its top.
  const screenKey = [view, selectedChildId, editingChild?.id, pinResetTarget?.id, deletingChild?.id, showDeleteAccountModal].join('|')
  useEffect(() => { window.scrollTo(0, 0) }, [screenKey])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const go = (next: View, childId: string | null = null) => {
    setEditingChild(null)
    closeReset()
    closeDeleteChild()
    closeDeleteAccount()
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
    setEditGrade(Number(child.grade) || null)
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

  const toast = statusMessage && (
    <div role={statusMessage.type === 'error' ? 'alert' : 'status'} className={`pst-toast is-${statusMessage.type}`}>
      {statusMessage.type === 'success'
        ? <CircleCheck className="h-5 w-5" aria-hidden />
        : <CircleAlert className="h-5 w-5" aria-hidden />}
      <span>{statusMessage.text}</span>
    </div>
  )

  const canAddChildBlocked =
    access?.canAddChild && !access.canAddChild.allowed && access.canAddChild.code !== 'MAX_CHILDREN_REACHED'

  const listScreen = (
      <>
        <div className="ph-top"><BackLink to="/parent" label="Back to home" /></div>
        <h1 className="ph-h pst-title">{copy.settings}</h1>
        {!wide && toast}

        {/* Children */}
        <section className="pst-group" aria-labelledby="children-title">
          <p id="children-title" className="pst-label">Children</p>
          {loading ? (
            <div aria-busy="true"><div className="pst-pulse" /><div className="pst-pulse" /></div>
          ) : (
            <ul className="pst-rows">
              {children.map((child) => (
                <li key={child.id}>
                  <button type="button" className="pst-row" aria-current={currentRow(activeChild?.id === child.id && (shownView === 'child' || Boolean(editingChild || deletingChild || (pinResetTarget && pinResetTarget.id !== parent?.id))))} onClick={() => go('child', child.id)}>
                    <Avatar id={child.avatar || ''} size={44} />
                    <span className="pst-row-main">
                      <span className="pst-row-name block">{child.name}</span>
                      {child.grade && <span className="pst-row-meta block">Grade {child.grade}</span>}
                    </span>
                    <Chevron />
                  </button>
                </li>
              ))}
              {children.length < 6 && (
                <li>
                  {canAddChildBlocked && access?.canAddChild ? (
                    <div className="pst-row pst-static" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '14px 2px' }}>
                      <span className="pst-row-name inline-flex items-center gap-2"><Lock className="h-4 w-4" aria-hidden /> Adding children locked</span>
                      <span className="pst-row-meta">{access.canAddChild.message}</span>
                      <button type="button" onClick={() => navigate('/parent/plans')} className="pst-row is-yellow" style={{ minHeight: 44 }}>
                        <span className="pst-row-name">
                          {access.canAddChild.code === 'CHILD_SLOT_LIMIT_REACHED' ? 'Upgrade or add child slot' : 'Resubscribe to add child'}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => navigate('/profiles')} className="pst-row is-green">
                      <Plus className="h-5 w-5" aria-hidden />
                      <span className="pst-row-main">
                        <span className="pst-row-name">{children.length === 0 ? 'Add your first child' : 'Add child'}</span>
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
          <section className="pst-group" aria-labelledby="pin-title">
            <p id="pin-title" className="pst-label">Parent PIN</p>
            <ul className="pst-rows">
              <li>
                <button type="button" className="pst-row" aria-current={currentRow(pinResetTarget?.id === parent.id)} onClick={() => { go('list'); setPinResetTarget(parent) }}>
                  <span className="pst-row-main">
                    <span className="pst-row-name block">Change PIN</span>
                    <span className="pst-row-meta block">Your 4-digit PIN protects reports, child profiles and billing.</span>
                  </span>
                  <Chevron />
                </button>
              </li>
            </ul>
          </section>
        )}

        {/* WhatsApp is parked (Stiano, 2026-12-20): code kept, section hidden. Set SHOW_WHATSAPP to true to bring it back. */}
        {SHOW_WHATSAPP && (
          <section className="pst-group" aria-labelledby="whatsapp-title">
            <p id="whatsapp-title" className="pst-label">WhatsApp updates</p>
            <p className="pst-note">
              Receive a weekly family learning report and subscription reminders at the phone number on your account.
              The message links back to your signed-in parent dashboard; it will not include your child’s detailed learning data.
            </p>
            {whatsappPhone && <p className="pst-note">WhatsApp number: {whatsappPhone}</p>}
            {whatsappError && <p role="alert" className="pst-err">{whatsappError}</p>}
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
                <span className="pst-hint block">This is optional. Turn it off here or reply STOP at any time.</span>
              </span>
            </label>
            {!whatsappPhone && !whatsappLoading && (
              <p className="pst-hint">Add a valid phone number to your account before enabling WhatsApp updates.</p>
            )}
          </section>
        )}

        {/* Plan */}
        <section className="pst-group" aria-labelledby="plan-title">
          <p id="plan-title" className="pst-label">Plan</p>
          <ul className="pst-rows">
            <li>
              <button type="button" className="pst-row" aria-current={currentRow(!overlay && shownView === 'plan')} onClick={() => go('plan')}>
                <span className="pst-row-main">
                  <span className="pst-row-name block">Plan and payments</span>
                  <span className="pst-row-meta block">
                    {billingLoading
                      ? 'Loading...'
                      : subscription
                        ? `${subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')} · ${subscription.status}`
                        : 'No plan yet'}
                  </span>
                </span>
                <Chevron />
              </button>
            </li>
          </ul>
        </section>

        {/* Account */}
        <section className="pst-group" aria-labelledby="account-title">
          <p id="account-title" className="pst-label">Account</p>
          <ul className="pst-rows">
            <li>
              <Link to="/privacy" className="pst-row">
                <span className="pst-row-main"><span className="pst-row-name">Privacy notice</span></span>
                <Chevron />
              </Link>
            </li>
            <li>
              <button type="button" className="pst-row" aria-current={currentRow(!overlay && shownView === 'logout')} onClick={() => go('logout')}>
                <span className="pst-row-main"><span className="pst-row-name">{copy.logout}</span></span>
                <Chevron />
              </button>
            </li>
            <li>
              <button type="button" className="pst-row is-yellow" aria-current={currentRow(showDeleteAccountModal)} onClick={() => { go('list'); setShowDeleteAccountModal(true) }}>
                <span className="pst-row-main">
                  <span className="pst-row-name block">Delete account</span>
                  <span className="pst-row-meta block">Permanently deletes you, your children, their quiz history, subscriptions and consents.</span>
                </span>
              </button>
            </li>
          </ul>
        </section>
      </>
  )

  let screen: ReactNode

  if (showDeleteAccountModal) {
    screen = (
      <>
        <Back onClick={closeDeleteAccount} label="Settings" listShown={wide} />
        <h1 className="ph-h pst-title">Delete family account?</h1>
        {toast}
        <p className="pst-warn">
          <TriangleAlert className="h-5 w-5" aria-hidden />
          <span>This deletes your family account, all child profiles, learning history and subscriptions. It cannot be undone.</span>
        </p>
        <form onSubmit={handleDeleteAccount}>
          <div className="pst-field">
            <label htmlFor="delete-account-password">Account password</label>
            <input
              id="delete-account-password"
              type="password"
              value={deleteAccountPassword}
              onChange={(e) => setDeleteAccountPassword(e.target.value)}
              placeholder="Account password"
              className="pst-input"
              required
            />
          </div>
          <Dock
            submit
            arrow={false}
            tone="yellow"
            label={deletingAccountLoading ? 'Deleting account...' : 'Delete account'}
            disabled={deletingAccountLoading || !deleteAccountPassword}
            ghost={<button type="button" onClick={closeDeleteAccount} className="ph-ghost" data-esc>{copy.cancel}</button>}
          />
        </form>
      </>
    )
  } else if (deletingChild) {
    screen = (
      <>
        <Back onClick={closeDeleteChild} label={deletingChild.name} listShown={wide} />
        <h1 className="ph-h pst-title">Remove {deletingChild.name}?</h1>
        {toast}
        <p className="pst-warn">
          <TriangleAlert className="h-5 w-5" aria-hidden />
          <span>
            All lesson progress and answers will be <strong>deleted for good</strong>, as the Kenya Data Protection Act requires.
          </span>
        </p>
        <form onSubmit={handleDeleteChild}>
          <div className="pst-field">
            <p className="pst-flabel" id="delete-pin">Parent PIN</p>
            <PinKeypad label="Parent PIN" value={parentPinForDelete} onChange={setParentPinForDelete} />
          </div>
          <Dock
            submit
            arrow={false}
            tone="yellow"
            label={deletingChildLoading ? 'Removing...' : 'Remove forever'}
            disabled={deletingChildLoading || parentPinForDelete.length !== 4}
            ghost={<button type="button" onClick={closeDeleteChild} className="ph-ghost" data-esc>{copy.cancel}</button>}
          />
        </form>
      </>
    )
  } else if (pinResetTarget) {
    const isParentPin = parent?.id === pinResetTarget.id
    screen = (
      <>
        <Back onClick={closeReset} label={isParentPin ? 'Settings' : pinResetTarget.name} listShown={wide} />
        <h1 className="ph-h pst-title">{isParentPin ? 'Change your PIN' : `Reset PIN for ${pinResetTarget.name}`}</h1>
        <p className="ph-sub pst-sub">Enter your account password to set a new 4-digit PIN.</p>
        {toast}
        <form onSubmit={handleResetPin}>
          <div className="pst-field">
            <label htmlFor="reset-password">Account password</label>
            <input
              id="reset-password"
              type="password"
              value={accountPassword}
              onChange={(e) => setAccountPassword(e.target.value)}
              placeholder="Enter your account password"
              className="pst-input"
              required
            />
          </div>
          <div className="pst-pins">
            <div className="pst-field">
              <p className="pst-flabel" id="reset-pin">{isParentPin ? 'Your new PIN' : `${pinResetTarget.name}'s new PIN`}</p>
              <PinKeypad label="New 4-digit PIN" value={newPin} onChange={setNewPin} />
            </div>
            <div className="pst-field">
              <p className="pst-flabel" id="reset-pin-again">Type the new PIN again</p>
              <PinKeypad label="Type the new 4-digit PIN again" value={confirmNewPin} onChange={setConfirmNewPin} bad={confirmNewPin.length === 4 && newPin.length === 4 && newPin !== confirmNewPin} />
              {confirmNewPin.length === 4 && newPin.length === 4 && newPin !== confirmNewPin && (
                <p role="alert" className="pst-err" style={{ marginTop: 8 }}>The two PINs do not match. Try again.</p>
              )}
            </div>
          </div>
          <Dock
            submit
            arrow={false}
            label={savingPin ? 'Resetting...' : isParentPin ? 'Save new PIN' : 'Reset PIN'}
            disabled={savingPin || newPin.length !== 4 || newPin !== confirmNewPin || !accountPassword}
            ghost={<button type="button" onClick={closeReset} className="ph-ghost" data-esc>{copy.cancel}</button>}
          />
        </form>
      </>
    )
  } else if (editingChild) {
    screen = (
      <>
        <Back onClick={() => setEditingChild(null)} label={editingChild.name} listShown={wide} />
        <h1 className="ph-h pst-title">Edit {editingChild.name}</h1>
        {toast}
        <form onSubmit={handleSaveEdit}>
          <div className="pst-field">
            <label htmlFor="edit-name">Display name</label>
            <input id="edit-name" type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="pst-input" required />
          </div>

          <div className="pst-field">
            <span className="pst-flabel">Grade (joining Jan 2027)</span>
            <div className="pst-grades">
              {[7, 8, 9].map((g) => (
                <button key={g} type="button" aria-pressed={editGrade === g} onClick={() => setEditGrade(g)} className="pst-grade">
                  Grade {g}
                </button>
              ))}
            </div>
            {editGrade === null && <p className="pst-need">Choose a grade to save.</p>}
          </div>

          <div className="pst-field">
            <label htmlFor="edit-gradia-id">{editingChild.gradiaId ? 'Change Gradia ID' : 'Add Gradia ID'}</label>
            <input
              id="edit-gradia-id"
              type="text"
              value={editGradiaId}
              onChange={(e) => setEditGradiaId(e.target.value.replace(/\s/g, '').toLowerCase())}
              className="pst-input"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={editingChild.gradiaId ? undefined : 'Leave empty and we will make one'}
            />
            <p className="pst-hint">
              3 to 20 characters. Start with a letter, then letters or numbers only. {editingChild.name} types it to sign in.
            </p>
          </div>

          <div className="pst-avatarrow">
            {wide && <span className="pst-avatarbig"><Avatar id={editAvatar} name={editName} size={160} /></span>}
            <div className="pst-avatars">
              <AvatarPicker selectedAvatar={editAvatar} onSelect={setEditAvatar} />
            </div>
          </div>

          {editError && <p role="alert" className="pst-err" style={{ marginTop: 16 }}>{editError}</p>}

          <Dock
            submit
            arrow={false}
            label={savingEdit ? 'Saving...' : 'Save changes'}
            disabled={savingEdit || editGrade === null}
            ghost={<button type="button" onClick={() => setEditingChild(null)} className="ph-ghost" data-esc>{copy.cancel}</button>}
          />
        </form>
      </>
    )
  } else if (shownView === 'child' && activeChild) {
    screen = (
      <>
        <Back onClick={() => go('list')} label="Settings" listShown={wide} />
        <h1 className="ph-h pst-title">{activeChild.name}</h1>
        {activeChild.grade && <p className="ph-sub pst-sub">Grade {activeChild.grade}</p>}
        {toast}
        <ul className="pst-rows">
          <li>
            <button type="button" className="pst-row" onClick={() => openEdit(activeChild)}>
              <span className="pst-row-main"><span className="pst-row-name">Edit name and grade</span></span>
              <Chevron />
            </button>
          </li>
          <li>
            <button type="button" className="pst-row" onClick={() => { setStatusMessage(null); setPinResetTarget(activeChild) }}>
              <span className="pst-row-main"><span className="pst-row-name">Reset PIN</span></span>
              <Chevron />
            </button>
          </li>
          <li>
            <div className="pst-row pst-static">
              <span className="pst-row-main">
                <span className="pst-row-meta block">Gradia ID</span>
                {activeChild.gradiaId ? (
                  <span className="pst-row-name pst-id">{activeChild.gradiaId}</span>
                ) : (
                  <span className="pst-row-meta">None yet. Use Edit name and grade to add one.</span>
                )}
              </span>
              {activeChild.gradiaId && (
                <button type="button" className="pst-copy" onClick={() => void copyGradiaId(activeChild.gradiaId as string)}>
                  {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </li>
          <li>
            <button type="button" className="pst-row is-yellow" onClick={() => { setStatusMessage(null); setDeletingChild(activeChild) }}>
              <span className="pst-row-main"><span className="pst-row-name">Remove child</span></span>
            </button>
          </li>
        </ul>
      </>
    )
  } else if (shownView === 'logout') {
    screen = (
      <>
        <Back onClick={() => go('list')} label="Settings" listShown={wide} />
        <h1 className="ph-h pst-title">{copy.logoutTitle}</h1>
        <p className="ph-sub pst-sub">{copy.logoutAsk}</p>
        <Dock
          arrow={false}
          label={copy.logout}
          onClick={handleLogout}
          ghost={<button type="button" onClick={() => go('list')} className="ph-ghost" data-esc>{copy.cancel}</button>}
        />
      </>
    )
  } else if (shownView === 'plan') {
    screen = (
      <>
        <Back onClick={() => go('list')} label="Settings" listShown={wide} />
        <h1 className="ph-h pst-title">Plan and payments</h1>
        {toast}
        <div className="pst-group">
          <p className="pst-label">Your plan</p>
          <ul className="pst-rows">
            <li>
              <div className="pst-row pst-static">
                <span className="pst-row-main">
                  {subscription ? (
                    <>
                      <span className="pst-row-name block">
                        {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family plan')}
                      </span>
                      <span className="pst-row-meta block">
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
                    <span className="pst-row-name">No plan yet</span>
                  )}
                </span>
              </div>
            </li>
            <li>
              <button type="button" className="pst-row is-green" onClick={() => navigate('/parent/plans')}>
                <span className="pst-row-main">
                  <span className="pst-row-name">
                    {subscription?.status === 'active' ? 'Manage plan' : subscription ? 'Resubscribe' : 'Choose a plan'}
                  </span>
                </span>
                <Chevron />
              </button>
            </li>
          </ul>
        </div>

        <div className="pst-group">
          <p className="pst-label">Payment history</p>
          {billingError && <p role="alert" className="pst-err">{billingError}</p>}
          {billingLoading ? (
            <div aria-busy="true"><div className="pst-pulse" /><div className="pst-pulse" /></div>
          ) : paymentHistory.length === 0 ? (
            <p className="pst-note">No payments yet.</p>
          ) : (
            <ul className="pst-rows">
              {paymentHistory.map((payment) => (
                <li key={payment.id}>
                  <div className="pst-pay">
                    <div className="min-w-0">
                      <p className="pst-row-name">KSh {payment.amount_kes.toLocaleString('en-KE')}</p>
                      <p className="pst-row-meta">
                        {new Date(payment.created_at).toLocaleString('en-KE')}
                        {payment.mpesa_receipt ? ` · Receipt ${payment.mpesa_receipt}` : ''}
                      </p>
                    </div>
                    <span className={`pst-status ${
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
    screen = null
  }

  if (wide) {
    return (
      <Stage className="ph-w ph-w-settings">
        <Split
          className="ph-split-settings"
          left={<div className="pst">{listScreen}</div>}
          right={<div className="pst">{screen ?? <div aria-busy="true"><div className="pst-pulse" /><div className="pst-pulse" /></div>}</div>}
        />
      </Stage>
    )
  }

  return (
    <Stage>
      <div className="pst">{screen ?? listScreen}</div>
    </Stage>
  )
}

export default ParentSettings
