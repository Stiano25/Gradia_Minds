import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Lock, AlertCircle, AlertTriangle, X } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import { PinPad } from '@/components/auth/PinPad'
import { AvatarPicker } from '@/components/auth/AvatarPicker'
import { Avatar, DEFAULT_AVATAR_ID } from '@/components/avatars'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import { LgBack, LgBrand } from '@/pages/landing/LoginParts'
import '@/styles/login-flow.css'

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
  // Adding a child needs the parent PIN first: the server wants the parent profile token
  const [parentUnlockToken, setParentUnlockToken] = useState<string | null>(null)

  // Add child form state
  const [childName, setChildName] = useState('')
  const [childGrade, setChildGrade] = useState<number>(7)
  const [childBirthMonth, setChildBirthMonth] = useState<number>(1)
  const [childBirthYear, setChildBirthYear] = useState<number>(2012)
  const [childAvatar, setChildAvatar] = useState<string>(DEFAULT_AVATAR_ID)
  const [childPin, setChildPin] = useState('')
  const [childGradiaId, setChildGradiaId] = useState('')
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

  const handlePinSubmit = async (
    pin: string
  ): Promise<{
    success: boolean
    message?: string
    locked?: boolean
    remainingAttempts?: number
    lockedUntil?: string
    retryAfterSeconds?: number
  }> => {
    if (!selectedProfile) return { success: false }

    const res = await enterProfile(selectedProfile.id, pin)

    if (res.success) {
      return { success: true }
    }

    return {
      success: false,
      message: res.message,
      locked: res.locked,
      remainingAttempts: res.remainingAttempts,
      lockedUntil: res.lockedUntil,
      retryAfterSeconds: res.retryAfterSeconds,
    }
  }

  // Learner PIN pad: same unlock call, mapped to what the pad needs (cooldown seconds on a lock)
  const handleLearnerPin = async (pin: string): Promise<LoginPinResult> => {
    const res = await handlePinSubmit(pin)
    if (res.success) return { success: true }
    const { lockedUntil } = res
    const retryAfterSeconds =
      res.retryAfterSeconds ??
      (lockedUntil ? Math.max(1, Math.ceil((Date.parse(lockedUntil) - Date.now()) / 1000)) : undefined)
    return { success: false, locked: res.locked, retryAfterSeconds }
  }

  // Runs after the PIN success animation; same steps as before, only the timing moved
  const handlePinSuccess = () => {
    if (!selectedProfile) return
    setSelectedProfile(null)
    if (isAdminProfile(selectedProfile)) {
      navigate('/admin', { replace: true })
    } else if (selectedProfile.role === 'parent') {
      navigate('/parent', { replace: true })
    } else {
      navigate('/learner', { replace: true })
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
        ...(childGradiaId.trim() ? { gradiaId: childGradiaId.trim().toLowerCase() } : {}),
      }, parentUnlockToken)

      setShowAddChildModal(false)
      setChildName('')
      setChildPin('')
      setChildGradiaId('')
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

  const learners = profiles.filter((p) => p.role !== 'parent' && !isAdminProfile(p))
  const noLearners = !loading && learners.length === 0
  const canAddChild = profiles.filter((p) => p.role === 'learner').length < 6
  const adminProfile = isAdminProfile(parentProfile) ? parentProfile : null
  // Learners type their PIN on the new pad; parent and admin keep the PIN modal
  const learnerPinProfile = selectedProfile && !isAdminProfile(selectedProfile) && selectedProfile.role !== 'parent' ? selectedProfile : null

  const inputClass =
    'w-full px-4 py-2.5 rounded-2xl border-2 border-[#E2E0EC] focus:border-[#05BE55] outline-none text-sm text-[#14111F] bg-white'
  const labelClass = 'block text-xs font-semibold text-[#14111F] mb-1'
  const overlayClass = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14111F]/55'
  const closeClass =
    'w-14 h-14 rounded-full flex items-center justify-center text-[#14111F] hover:bg-[#F2F1F6] cursor-pointer transition-colors shrink-0'

  const renderTile = (profile: FamilyProfile) => {
    const isAdmin = isAdminProfile(profile)
    return (
      <button key={profile.id} type="button" onClick={() => handleProfileClick(profile)} className="lg-pc">
        <span className="lg-avsq" style={{ width: 76, height: 76 }}>
          <Avatar id={profile.avatar} name={profile.name} size={76} />
        </span>
        <span className="nm">{profile.name}</span>
        {isAdmin && <small>Admin</small>}
        {profile.isLocked && (
          <span className="lock" aria-label="Locked">
            <Lock className="w-3.5 h-3.5" />
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="lg-root">
      <main className="lg-ph">
      {learnerPinProfile ? (
        <>
          <LgBack label={`Not ${learnerPinProfile.name}?`} onClick={() => setSelectedProfile(null)} />
          <div className="lg-who">
            <span className="lg-avsq" style={{ width: 84, height: 84 }}>
              <Avatar id={learnerPinProfile.avatar} name={learnerPinProfile.name} size={84} />
            </span>
            <h1 className="lg-h1">Hi {learnerPinProfile.name}</h1>
            <p className="lg-sub">Type your 4-digit PIN</p>
          </div>
          <LoginPinPad key={learnerPinProfile.id} onSubmit={handleLearnerPin} onSuccess={handlePinSuccess} />
        </>
      ) : (
        <>
          <div className="lg-bar">
            <LgBrand />
            {parentProfile && !adminProfile && (
              <button type="button" className="lg-chip" onClick={() => handleProfileClick(parentProfile)}>
                Parent area
              </button>
            )}
          </div>

          <h1 className="lg-h1" style={{ marginTop: 28 }}>
            {noLearners ? 'Welcome! Add your first learner.' : "Who's learning?"}
          </h1>
          <p className="lg-sub">{noLearners ? 'Add a child to get started.' : 'Tap your face.'}</p>

          {error && (
            <div className="lg-err flex items-center gap-2" role="alert">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="lg-pk" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="lg-pc" style={{ background: '#F2F1F6', minHeight: 140 }} />
              ))}
            </div>
          ) : (
            <div className="lg-pk">
              {adminProfile && renderTile(adminProfile)}
              {learners.map(renderTile)}
              {canAddChild && !adminProfile && (
                <button type="button" onClick={handleAddChildClick} className="lg-pc add">
                  <span
                    className="lg-av"
                    style={{ width: 76, height: 76, background: '#F1F0F5', color: '#5a566a' }}
                    aria-hidden="true"
                  >
                    <Plus className="w-8 h-8" />
                  </span>
                  <span style={{ font: "400 15px 'Lexend', sans-serif", color: '#5a566a' }}>Add a child</span>
                </button>
              )}
            </div>
          )}

          <div className="lg-sp" />
          <div className="lg-hand">the app remembers you on this phone</div>
          <button
            type="button"
            className="lg-ghost mut"
            style={{ marginTop: 6 }}
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            Not your phone? Sign out
          </button>
        </>
      )}

      {/* MODAL 1: Parent / admin PIN */}
      <AnimatePresence>
        {selectedProfile && !learnerPinProfile && (
          <PinPad
            title={`Enter PIN for ${selectedProfile.name}`}
            profileName={isAdminProfile(selectedProfile) ? 'Admin Access' : 'Parent Access'}
            avatarId={selectedProfile.avatar}
            name={selectedProfile.name}
            isParent
            isLocked={selectedProfile.isLocked}
            lockedUntil={selectedProfile.lockedUntil}
            onComplete={handlePinSubmit}
            onSuccess={handlePinSuccess}
            onCancel={() => setSelectedProfile(null)}
          />
        )}
      </AnimatePresence>

      {/* MODAL 2: Set Parent PIN Modal (First visit) */}
      <AnimatePresence>
        {showSetupParentPinModal && (
          <PinPad
            title={isAdminProfile(parentProfile) ? 'Create your 4-digit admin PIN' : 'Create Parent 4-Digit PIN'}
            subtitle={
              isAdminProfile(parentProfile)
                ? 'You will enter this PIN each time you open the admin area'
                : 'Lock payments & child management settings from your children'
            }
            profileName={isAdminProfile(parentProfile) ? 'Admin Security Setup' : 'Parent Security Setup'}
            onComplete={handleSetupParentPin}
            onCancel={() => setShowSetupParentPinModal(false)}
          />
        )}
      </AnimatePresence>

      {/* MODAL 2b: Parent PIN check before adding a child */}
      <AnimatePresence>
        {showParentPinForChild && parentProfile && (
          <PinPad
            title="Enter Parent PIN"
            subtitle="Only a parent can add a child profile"
            profileName="Parent Access"
            isLocked={parentProfile.isLocked}
            lockedUntil={parentProfile.lockedUntil}
            onComplete={handleParentPinForChild}
            onCancel={() => setShowParentPinForChild(false)}
          />
        )}
      </AnimatePresence>

      {/* MODAL 3: Add Child Profile Modal */}
      <AnimatePresence>
        {showAddChildModal && (
          <div className={`${overlayClass} overflow-y-auto`}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-[28px] p-6 sm:p-8 shadow-2xl space-y-5 my-8 text-left text-[#14111F]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#E2E0EC] pb-4">
                <div>
                  <h3 className="font-brand font-semibold text-[26px] leading-tight">Add Child Profile</h3>
                  <p className="text-sm text-[#4A465C] mt-1">Joining Grade 7, 8, or 9 in January 2027</p>
                </div>
                <button
                  onClick={() => setShowAddChildModal(false)}
                  className={closeClass}
                  aria-label="Close"
                >
                  <X className="w-[30px] h-[30px]" />
                </button>
              </div>

              {childError && (
                <div className="p-3 rounded-2xl bg-[#FDE8EA] text-[#A8232F] text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{childError}</span>
                </div>
              )}

              <form onSubmit={handleCreateChild} className="space-y-4">
                {/* Child Name */}
                <div>
                  <label className={labelClass}>Child Display Name</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Brian, Faith, Leo"
                    className={inputClass}
                    required
                  />
                  <p className="text-xs text-[#4A465C] mt-1">First name or nickname only. No full names required.</p>
                </div>

                {/* Optional Gradia ID */}
                <div>
                  <label className={labelClass}>Gradia ID (optional)</label>
                  <input
                    type="text"
                    value={childGradiaId}
                    onChange={(e) => setChildGradiaId(e.target.value.replace(/\s/g, '').toLowerCase())}
                    placeholder="e.g. amani7"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className={inputClass}
                  />
                  <p className="text-xs text-[#4A465C] mt-1">The short name your child types to log in on any phone. Leave blank to skip.</p>
                </div>

                {/* Grade Selection (7, 8, 9) */}
                <div>
                  <label className={labelClass}>Grade (Joining Jan 2027)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[7, 8, 9].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setChildGrade(g)}
                        className={`py-2.5 rounded-2xl font-bold text-sm border-2 transition-all cursor-pointer ${
                          childGrade === g
                            ? 'bg-[#05BE55] text-white border-[#05BE55]'
                            : 'bg-[#F2F1F6] text-[#14111F] border-[#E2E0EC] hover:border-[#05BE55]'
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
                    <label className={labelClass}>Birth Month</label>
                    <select
                      value={childBirthMonth}
                      onChange={(e) => setChildBirthMonth(Number(e.target.value))}
                      className={inputClass}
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
                    <label className={labelClass}>Birth Year</label>
                    <select
                      value={childBirthYear}
                      onChange={(e) => setChildBirthYear(Number(e.target.value))}
                      className={inputClass}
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
                  <label className={labelClass}>Child 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={childPin}
                    onChange={(e) => setChildPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 digits (e.g. 1234)"
                    className={`${inputClass} tracking-widest text-center font-mono font-bold`}
                    required
                  />
                  <p className="text-xs text-[#4A465C] mt-1">Your child will type this PIN whenever they log in to study.</p>
                </div>

                {/* KDPA Consent Tick */}
                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#E7F9EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={childConsent}
                    onChange={(e) => setChildConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#05BE55] cursor-pointer"
                    required
                  />
                  <span className="text-xs text-[#14111F] leading-snug">
                    I consent to EduVibe processing my child's math learning progress under the Kenya Data Protection Act 2019.
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddChildModal(false)}
                    className="px-4 py-2.5 rounded-2xl text-sm font-bold text-[#4A465C] hover:text-[#14111F] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingChild || !childConsent}
                    className="px-6 py-3 rounded-[20px] bg-[#05BE55] text-white font-bold text-sm shadow-[0_5px_0_#038A43] active:translate-y-[3px] active:shadow-[0_2px_0_#038A43] transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {submittingChild ? 'Creating Profile...' : 'Save Child Profile'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </main>
    </div>
  )
}

export default ProfilePicker
