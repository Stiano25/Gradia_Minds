import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Settings, LogOut, Lock, AlertCircle, ShieldCheck, X } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import { Logo } from '@/components/brand/Logo'
import { PinPad } from '@/components/auth/PinPad'
import { AvatarPicker, getAvatarEmoji } from '@/components/auth/AvatarPicker'

// Admin accounts have no children: their own card unlocks the admin area
const isAdminProfile = (profile?: FamilyProfile | null) => (profile?.role as string) === 'admin'

export const ProfilePicker = () => {
  const navigate = useNavigate()
  const { enterProfile, logout, initializeAuth } = useAuthStore()

  const [profiles, setProfiles] = useState<FamilyProfile[]>([])
  const [parentProfile, setParentProfile] = useState<FamilyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Active modals
  const [selectedProfile, setSelectedProfile] = useState<FamilyProfile | null>(null)
  const [showAddChildModal, setShowAddChildModal] = useState(false)
  const [showSetupParentPinModal, setShowSetupParentPinModal] = useState(false)
  const [showParentPinForChild, setShowParentPinForChild] = useState(false)
  // Parent profile token from the PIN check, kept in memory only, used to create children
  const [parentUnlockToken, setParentUnlockToken] = useState<string | null>(null)

  // Add child form state
  const [childName, setChildName] = useState('')
  const [childGrade, setChildGrade] = useState<number>(7)
  const [childBirthMonth, setChildBirthMonth] = useState<number>(1)
  const [childBirthYear, setChildBirthYear] = useState<number>(2012)
  const [childAvatar, setChildAvatar] = useState<string>('lion')
  const [childPin, setChildPin] = useState('')
  const [childConsent, setChildConsent] = useState(true)
  const [submittingChild, setSubmittingChild] = useState(false)
  const [childError, setChildError] = useState<string | null>(null)

  // Initial load
  useEffect(() => {
    initializeAuth()
    loadProfiles()
  }, [])

  const loadProfiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.profiles.getProfiles()
      setParentProfile(data.parent)
      setProfiles(data.profiles || [data.parent, ...(data.children || [])])

      // If parent has no PIN yet (first visit after signup), prompt setup
      if (data.parent && !data.parent.hasPin) {
        setShowSetupParentPinModal(true)
      }
    } catch (err: any) {
      console.error('Failed to load family profiles:', err)
      setError(err.message || 'Could not load family profiles. Please log in again.')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileClick = (profile: FamilyProfile) => {
    // If parent has no PIN, set it up first
    if ((profile.role === 'parent' || isAdminProfile(profile)) && !profile.hasPin) {
      setShowSetupParentPinModal(true)
      return
    }
    setSelectedProfile(profile)
  }

  const handlePinSubmit = async (pin: string) => {
    if (!selectedProfile) return { success: false }

    const res = await enterProfile(selectedProfile.id, pin)

    if (res.success) {
      setSelectedProfile(null)
      if (isAdminProfile(selectedProfile)) {
        navigate('/admin', { replace: true })
      } else if (selectedProfile.role === 'parent') {
        navigate('/parent', { replace: true })
      } else {
        navigate('/learner', { replace: true })
      }
      return { success: true }
    }

    return {
      success: false,
      message: res.message,
      locked: res.locked,
      remainingAttempts: res.remainingAttempts,
    }
  }

  const handleSetupParentPin = async (pin: string) => {
    try {
      await api.profiles.setupParentPin(pin)
      setShowSetupParentPinModal(false)
      loadProfiles()
      return { success: true }
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to configure parent PIN' }
    }
  }

  // Adding a child needs the parent PIN first (backend requires a parent profile token)
  const handleAddChildClick = () => {
    if (!parentProfile || !parentProfile.hasPin) {
      setShowSetupParentPinModal(true)
      return
    }
    if (parentUnlockToken) {
      setShowAddChildModal(true)
      return
    }
    setShowParentPinForChild(true)
  }

  const handleParentPinForChild = async (pin: string) => {
    if (!parentProfile) return { success: false }
    try {
      const res = await api.profiles.enterProfile(parentProfile.id, pin)
      const token = res.profileToken || res.token
      if (res.success && token) {
        setParentUnlockToken(token)
        setShowParentPinForChild(false)
        setChildError(null)
        setShowAddChildModal(true)
        return { success: true }
      }
      return {
        success: false,
        message: res.message,
        locked: res.locked,
        remainingAttempts: res.remainingAttempts,
      }
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'Failed to check parent PIN',
        locked: err.status === 423 || err.locked,
        remainingAttempts: err.remainingAttempts,
      }
    }
  }

  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault()
    setChildError(null)

    if (!parentUnlockToken) {
      setShowAddChildModal(false)
      setShowParentPinForChild(true)
      return
    }

    if (!childName.trim()) return setChildError('Child name is required')
    if (!/^\d{4}$/.test(childPin)) return setChildError('PIN must be exactly 4 digits')
    if (!childConsent) return setChildError('Parental consent is required to create a profile')

    setSubmittingChild(true)

    try {
      await api.profiles.createChild({
        name: childName.trim(),
        grade: childGrade,
        birthMonth: childBirthMonth,
        birthYear: childBirthYear,
        avatar: childAvatar,
        pin: childPin,
        consent: true,
      }, parentUnlockToken)

      setShowAddChildModal(false)
      setChildName('')
      setChildPin('')
      await loadProfiles()
    } catch (err: any) {
      if (err.status === 401 || err.status === 403) {
        // Parent unlock expired or was rejected: ask for the PIN again next time
        setParentUnlockToken(null)
        setChildError('Please close this and tap Add Child again to re-enter the parent PIN.')
        return
      }
      setChildError(err.message || 'Failed to create child profile')
    } finally {
      setSubmittingChild(false)
    }
  }

  return (
    <div className="adm adm-page min-h-screen text-brand-ink flex flex-col justify-between">
      {/* Top Bar */}
      <header className="w-full bg-white/80 backdrop-blur-md border-b border-adm-line py-3 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <Logo variant="horizontal" tone="light" className="h-8 sm:h-9 w-auto shrink-0" />

          <div className="flex items-center gap-1 sm:gap-3">
            {parentProfile && parentProfile.hasPin && !isAdminProfile(parentProfile) && (
              <button
                onClick={() => {
                  setSelectedProfile(parentProfile)
                }}
                className="flex items-center gap-1.5 min-h-[44px] text-xs sm:text-[13px] font-medium text-brand-ink bg-white hover:bg-gradia-mint border border-adm-line px-3 sm:px-4 rounded-xl transition-colors cursor-pointer shadow-adm-card"
              >
                <Settings className="w-4 h-4 text-gradia-deep" />
                <span className="hidden min-[400px]:inline">Parent Settings</span>
                <span className="min-[400px]:hidden">Parent</span>
              </button>
            )}

            <button
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="flex items-center gap-1 min-h-[44px] text-xs sm:text-[13px] font-medium text-gradia-error-text hover:bg-gradia-error-soft px-3 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Profile Grid Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-5xl mx-auto w-full">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-gradia-deep">
            Who is learning today?
          </h1>
          <p className="text-sm text-adm-muted mt-2">
            Select your profile and enter your 4-digit PIN to begin
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-gradia-error-soft border border-gradia-error/30 text-gradia-error-text text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="w-10 h-10 border-4 border-gradia-mint-dark border-t-gradia-green rounded-full animate-spin" />
            <p className="text-xs font-medium text-adm-muted">Loading family profiles...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 w-full max-w-4xl">
            {profiles.map((profile) => {
              const isAdmin = isAdminProfile(profile)
              const isParent = profile.role === 'parent' || isAdmin
              const emoji = getAvatarEmoji(profile.avatar)

              return (
                <motion.div
                  key={profile.id}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleProfileClick(profile)}
                  className={`relative min-w-0 bg-white rounded-2xl p-4 sm:p-6 border transition-colors cursor-pointer shadow-adm-card hover:shadow-[var(--adm-shadow-raised)] flex flex-col items-center text-center group ${
                    isParent ? 'border-gradia-deep/40 hover:border-gradia-deep' : 'border-adm-line hover:border-gradia-green'
                  }`}
                >
                  {/* Badge */}
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full mb-3 ${
                      isParent ? 'bg-brand-ink text-white' : 'bg-gradia-mint text-gradia-success-text'
                    }`}
                  >
                    {isParent && <ShieldCheck className="w-3 h-3" />}
                    {isAdmin ? 'Admin' : isParent ? 'Parent' : `Grade ${profile.grade || 7}`}
                  </span>

                  {/* Avatar Circle */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradia-mint border border-gradia-mint-dark group-hover:border-gradia-green flex items-center justify-center text-4xl sm:text-5xl transition-colors relative">
                    {emoji}
                    {profile.isLocked && (
                      <div className="absolute inset-0 bg-brand-ink/60 rounded-2xl flex items-center justify-center text-white backdrop-blur-xs">
                        <Lock className="w-6 h-6 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <p className="mt-3 font-display font-semibold text-brand-ink text-base group-hover:text-gradia-deep transition-colors truncate max-w-full">
                    {profile.name}
                  </p>

                  {/* Status Indicator */}
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-adm-muted font-medium">
                    <Lock className="w-3 h-3" />
                    <span>{profile.hasPin ? 'PIN Secured' : 'Set PIN'}</span>
                  </div>
                </motion.div>
              )
            })}

            {/* Add Child Profile Card */}
            {!isAdminProfile(parentProfile) && profiles.filter((p) => p.role === 'learner').length < 6 && (
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddChildClick}
                className="min-w-0 bg-gradia-mint/50 hover:bg-gradia-mint rounded-2xl p-4 sm:p-6 border-2 border-dashed border-gradia-green/60 hover:border-gradia-green flex flex-col items-center justify-center text-center cursor-pointer transition-colors min-h-[190px]"
              >
                <div className="w-14 h-14 rounded-xl bg-white border border-gradia-mint-dark text-gradia-green flex items-center justify-center mb-3">
                  <Plus className="w-7 h-7" />
                </div>
                <p className="font-display font-semibold text-brand-ink text-sm">Add Child</p>
                <p className="text-[11px] text-adm-muted mt-0.5">Grades 7, 8, or 9</p>
              </motion.button>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full py-4 text-center text-xs text-adm-muted border-t border-adm-line bg-white/60">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Gradia Minds • Pilot Program</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-gradia-deep font-medium inline-flex items-center min-h-[44px]">
              Privacy Notice (KDPA)
            </Link>
            <span className="text-gradia-grey-300">•</span>
            <span className="text-adm-muted font-medium">Maths Pilot Only</span>
          </div>
        </div>
      </footer>

      {/* MODAL 1: Enter PIN Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-ink/60 backdrop-blur-xs">
            <PinPad
              title={`Enter PIN for ${selectedProfile.name}`}
              profileName={
                isAdminProfile(selectedProfile)
                  ? 'Admin Access'
                  : selectedProfile.role === 'parent'
                  ? 'Parent Access'
                  : `Grade ${selectedProfile.grade} Learner`
              }
              isLocked={selectedProfile.isLocked}
              lockedUntil={selectedProfile.lockedUntil}
              onComplete={handlePinSubmit}
              onCancel={() => setSelectedProfile(null)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Set Parent PIN Modal (First visit) */}
      <AnimatePresence>
        {showSetupParentPinModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-ink/60 backdrop-blur-xs">
            <PinPad
              title={isAdminProfile(parentProfile) ? 'Create your 4-digit admin PIN' : 'Create parent 4-digit PIN'}
              subtitle={
                isAdminProfile(parentProfile)
                  ? 'You will enter this PIN each time you open the admin area'
                  : 'Lock payments & child management settings from your children'
              }
              profileName={isAdminProfile(parentProfile) ? 'Admin Security Setup' : 'Parent Security Setup'}
              onComplete={handleSetupParentPin}
              onCancel={() => setShowSetupParentPinModal(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2b: Parent PIN check before adding a child */}
      <AnimatePresence>
        {showParentPinForChild && parentProfile && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-ink/60 backdrop-blur-xs">
            <PinPad
              title="Enter Parent PIN"
              subtitle="Only a parent can add a child profile"
              profileName="Parent Access"
              isLocked={parentProfile.isLocked}
              lockedUntil={parentProfile.lockedUntil}
              onComplete={handleParentPinForChild}
              onCancel={() => setShowParentPinForChild(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Add Child Profile Modal */}
      <AnimatePresence>
        {showAddChildModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-ink/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-adm-line p-5 sm:p-8 shadow-[0_24px_60px_-20px_rgba(20,17,31,.45)] space-y-5 text-left max-h-[92dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-adm-line pb-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-brand-ink">
                    Add Child Profile
                  </h3>
                  <p className="text-xs text-adm-muted">Joining Grade 7, 8, or 9 in January 2027</p>
                </div>
                <button
                  onClick={() => setShowAddChildModal(false)}
                  aria-label="Close"
                  className="shrink-0 w-11 h-11 flex items-center justify-center text-adm-muted hover:text-brand-ink hover:bg-gradia-mint rounded-full cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {childError && (
                <div className="p-3 rounded-xl bg-gradia-error-soft border border-gradia-error/30 text-gradia-error-text text-xs font-semibold">
                  {childError}
                </div>
              )}

              <form onSubmit={handleCreateChild} className="space-y-4">
                {/* Child Name */}
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1">Child Display Name</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Brian, Faith, Leo"
                    className="w-full px-4 min-h-[44px] rounded-xl border border-adm-line focus:border-gradia-green focus:ring-2 focus:ring-gradia-green/20 outline-none text-base sm:text-sm"
                    required
                  />
                  <p className="text-[11px] text-adm-muted mt-1">First name or nickname only. No full names required.</p>
                </div>

                {/* Grade Selection (7, 8, 9) */}
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1">Grade (Joining Jan 2027)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[7, 8, 9].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setChildGrade(g)}
                        className={`min-h-[44px] rounded-xl font-semibold text-sm border transition-colors cursor-pointer ${
                          childGrade === g
                            ? 'bg-gradia-mint text-gradia-success-text border-gradia-green ring-2 ring-gradia-green/30'
                            : 'bg-white text-brand-ink border-adm-line hover:border-gradia-green'
                        }`}
                      >
                        Grade {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Birth Month and Year */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1">Birth Month</label>
                    <select
                      value={childBirthMonth}
                      onChange={(e) => setChildBirthMonth(Number(e.target.value))}
                      className="w-full px-3 min-h-[44px] rounded-xl border border-adm-line focus:border-gradia-green text-base sm:text-sm bg-white outline-none"
                    >
                      {[
                        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
                      ].map((m, idx) => (
                        <option key={idx} value={idx + 1}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1">Birth Year</label>
                    <select
                      value={childBirthYear}
                      onChange={(e) => setChildBirthYear(Number(e.target.value))}
                      className="w-full px-3 min-h-[44px] rounded-xl border border-adm-line focus:border-gradia-green text-base sm:text-sm bg-white outline-none"
                    >
                      {[2010, 2011, 2012, 2013, 2014, 2015].map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Avatar Picker */}
                <AvatarPicker selectedAvatar={childAvatar} onSelect={setChildAvatar} />

                {/* Child PIN */}
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1">Child 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={childPin}
                    onChange={(e) => setChildPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 digits (e.g. 1234)"
                    className="w-full px-4 min-h-[44px] rounded-xl border border-adm-line focus:border-gradia-green focus:ring-2 focus:ring-gradia-green/20 outline-none text-base sm:text-sm tracking-widest text-center font-mono font-bold"
                    required
                  />
                  <p className="text-[11px] text-adm-muted mt-1">Your child will type this PIN whenever they log in to study.</p>
                </div>

                {/* KDPA Consent Tick */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-gradia-mint border border-gradia-mint-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={childConsent}
                    onChange={(e) => setChildConsent(e.target.checked)}
                    className="mt-0.5 w-5 h-5 shrink-0 rounded accent-gradia-green cursor-pointer"
                    required
                  />
                  <span className="text-xs text-brand-ink leading-snug">
                    I consent to Gradia Minds processing my child's math learning progress under the Kenya Data Protection Act 2019.
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setShowAddChildModal(false)}
                    className="px-4 min-h-[44px] rounded-xl text-[13px] font-medium text-adm-muted hover:text-brand-ink hover:bg-gradia-mint transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingChild || !childConsent}
                    className="px-6 min-h-[44px] rounded-xl bg-gradia-deep hover:bg-[#026B34] text-white font-medium text-[13px] shadow-[var(--adm-shadow-btn)] transition-colors disabled:opacity-50 disabled:shadow-none"
                  >
                    {submittingChild ? 'Creating Profile...' : 'Save Child Profile'}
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

export default ProfilePicker
