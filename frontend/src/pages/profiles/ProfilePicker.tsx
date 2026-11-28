import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Settings, LogOut, GraduationCap, Lock, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import { PinPad } from '@/components/auth/PinPad'
import { AvatarPicker, getAvatarEmoji } from '@/components/auth/AvatarPicker'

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
    if (profile.role === 'parent' && !profile.hasPin) {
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
      if (selectedProfile.role === 'parent') {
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
    <div className="min-h-screen bg-[#F0F7FF] text-slate-800 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="w-full bg-white/70 backdrop-blur-md border-b border-slate-100 py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-xl font-black text-indigo-600 tracking-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              EduVibe
            </span>
          </div>

          <div className="flex items-center gap-3">
            {parentProfile && parentProfile.hasPin && (
              <button
                onClick={() => {
                  setSelectedProfile(parentProfile)
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                <Settings className="w-3.5 h-3.5 text-indigo-600" />
                Parent Settings
              </button>
            )}

            <button
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 px-3 py-2 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Profile Grid Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 max-w-5xl mx-auto w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-black text-indigo-900 tracking-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            Who is learning today?
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Select your profile and enter your 4-digit PIN to begin
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-xs font-bold text-slate-400">Loading family profiles...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 w-full max-w-4xl">
            {profiles.map((profile) => {
              const isParent = profile.role === 'parent'
              const emoji = getAvatarEmoji(profile.avatar)

              return (
                <motion.div
                  key={profile.id}
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleProfileClick(profile)}
                  className={`relative bg-white rounded-3xl p-5 sm:p-6 border-2 transition-all cursor-pointer shadow-sm hover:shadow-lg flex flex-col items-center text-center group ${
                    isParent ? 'border-indigo-200 hover:border-indigo-400' : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {/* Badge */}
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-3 ${
                      isParent ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isParent ? '👨‍👩‍👧 Parent' : `Grade ${profile.grade || 7}`}
                  </span>

                  {/* Avatar Circle */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-slate-50 border-2 border-slate-100 group-hover:border-indigo-200 flex items-center justify-center text-4xl sm:text-5xl shadow-xs transition-all relative">
                    {emoji}
                    {profile.isLocked && (
                      <div className="absolute inset-0 bg-slate-900/60 rounded-3xl flex items-center justify-center text-white backdrop-blur-xs">
                        <Lock className="w-6 h-6 text-rose-400" />
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <p className="mt-3 font-bold text-slate-800 text-base group-hover:text-indigo-600 transition-colors truncate max-w-full">
                    {profile.name}
                  </p>

                  {/* Status Indicator */}
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                    <Lock className="w-3 h-3 text-slate-400" />
                    <span>{profile.hasPin ? 'PIN Secured' : 'Set PIN'}</span>
                  </div>
                </motion.div>
              )
            })}

            {/* Add Child Profile Card */}
            {profiles.filter((p) => p.role === 'learner').length < 6 && (
              <motion.button
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddChildClick}
                className="bg-white/80 hover:bg-white rounded-3xl p-5 sm:p-6 border-2 border-dashed border-indigo-200 hover:border-indigo-400 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs transition-all min-h-[190px]"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                  <Plus className="w-7 h-7" />
                </div>
                <p className="font-bold text-slate-700 text-sm">Add Child</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Grades 7, 8, or 9</p>
              </motion.button>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full py-4 text-center text-xs text-slate-400 border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 EduVibe Kenya • Pilot Program</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-indigo-600 font-medium">
              Privacy Notice (KDPA)
            </Link>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500 font-medium">Maths Pilot Only</span>
          </div>
        </div>
      </footer>

      {/* MODAL 1: Enter PIN Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <PinPad
              title={`Enter PIN for ${selectedProfile.name}`}
              profileName={selectedProfile.role === 'parent' ? '👨‍👩‍👧 Parent Access' : `🎓 Grade ${selectedProfile.grade} Learner`}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <PinPad
              title="Create Parent 4-Digit PIN"
              subtitle="Lock payments & child management settings from your children"
              profileName="Parent Security Setup"
              onComplete={handleSetupParentPin}
              onCancel={() => setShowSetupParentPinModal(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2b: Parent PIN check before adding a child */}
      <AnimatePresence>
        {showParentPinForChild && parentProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <PinPad
              title="Enter Parent PIN"
              subtitle="Only a parent can add a child profile"
              profileName="👨‍👩‍👧 Parent Access"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 shadow-2xl space-y-5 my-8 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                    Add Child Profile
                  </h3>
                  <p className="text-xs text-slate-500">Joining Grade 7, 8, or 9 in January 2027</p>
                </div>
                <button
                  onClick={() => setShowAddChildModal(false)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {childError && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {childError}
                </div>
              )}

              <form onSubmit={handleCreateChild} className="space-y-4">
                {/* Child Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Child Display Name</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Brian, Faith, Leo"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none text-sm"
                    required
                  />
                  <p className="text-[11px] text-slate-400 mt-1">First name or nickname only. No full names required.</p>
                </div>

                {/* Grade Selection (7, 8, 9) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Grade (Joining Jan 2027)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[7, 8, 9].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setChildGrade(g)}
                        className={`py-2.5 rounded-2xl font-bold text-sm border-2 transition-all cursor-pointer ${
                          childGrade === g
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Birth Month</label>
                    <select
                      value={childBirthMonth}
                      onChange={(e) => setChildBirthMonth(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 text-sm bg-white outline-none"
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Birth Year</label>
                    <select
                      value={childBirthYear}
                      onChange={(e) => setChildBirthYear(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 text-sm bg-white outline-none"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Child 4-Digit PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={childPin}
                    onChange={(e) => setChildPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 digits (e.g. 1234)"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-500 outline-none text-sm tracking-widest text-center font-mono font-bold"
                    required
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Your child will type this PIN whenever they log in to study.</p>
                </div>

                {/* KDPA Consent Tick */}
                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={childConsent}
                    onChange={(e) => setChildConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    required
                  />
                  <span className="text-[11px] text-slate-700 leading-snug">
                    I consent to EduVibe processing my child's math learning progress under the Kenya Data Protection Act 2019.
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddChildModal(false)}
                    className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingChild || !childConsent}
                    className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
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
