import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Plus, Lock } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api, type FamilyAccessSummary } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import { PinPad } from '@/components/auth/PinPad'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import { LgBack } from '@/pages/landing/LoginParts'
import { Avatar } from '@/components/avatars'
import { Logo } from '@/components/brand/Logo'
import { LearnerWizard, type NewLearner } from '@/pages/auth-ui/LearnerWizard'
import '@/styles/login-flow.css'
import '@/styles/stage.css'

// Admin accounts have no children: their own card unlocks the admin area
const isAdminProfile = (profile?: FamilyProfile | null) => (profile?.role as string) === 'admin'

export const ProfilePicker = () => {
  const navigate = useNavigate()
  const { enterProfile, logout, initializeAuth } = useAuthStore()

  const [profiles, setProfiles] = useState<FamilyProfile[]>([])
  const [parentProfile, setParentProfile] = useState<FamilyProfile | null>(null)
  const [familyAccess, setFamilyAccess] = useState<FamilyAccessSummary | null>(null)
  const [addBlockedMessage, setAddBlockedMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Active modals
  const [selectedProfile, setSelectedProfile] = useState<FamilyProfile | null>(null)
  const [showAddChildModal, setShowAddChildModal] = useState(false)
  const [showSetupParentPinModal, setShowSetupParentPinModal] = useState(false)
  const [showParentPinForChild, setShowParentPinForChild] = useState(false)
  // Adding a child needs the parent PIN first: the server wants the parent profile token
  const [parentUnlockToken, setParentUnlockToken] = useState<string | null>(null)

  // Step-by-step onboarding (set PIN, then add the first learner) shown after sign-up
  const [onboard, setOnboard] = useState(false)
  const [needsPin, setNeedsPin] = useState(false)
  const firstLoad = useRef(true)
  const parentIdRef = useRef<string | null>(null)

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
      const all = data.profiles || [data.parent, ...(data.children || [])]
      setParentProfile(data.parent)
      setProfiles(all)
      setFamilyAccess(data.access ?? null)
      parentIdRef.current = data.parent?.id ?? null

      // First visit after signup: walk the parent through PIN, then the first learner, one step at a time.
      // Admins keep the old PIN modal.
      const first = firstLoad.current
      firstLoad.current = false
      if (data.parent && !isAdminProfile(data.parent)) {
        const hasLearners = all.some((p) => p.role !== 'parent' && !isAdminProfile(p))
        if (!data.parent.hasPin) {
          setNeedsPin(true)
          setOnboard(true)
        } else if (first && !hasLearners) {
          setNeedsPin(false)
          setOnboard(true)
        }
      } else if (data.parent && !data.parent.hasPin) {
        setShowSetupParentPinModal(true)
      }
    } catch (err: any) {
      console.error('Failed to load family profiles:', err)
      setError('We couldn’t load your family. Try again.')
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
    if (profile.role === 'learner' && familyAccess && !familyAccess.allowed) {
      navigate('/subscription-required', { replace: true })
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

    if (res.subscriptionRequired) {
      setSelectedProfile(null)
      navigate('/subscription-required', { replace: true })
      return { success: false }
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
    const childAddGate = familyAccess?.canAddChild
    if (childAddGate && !childAddGate.allowed) {
      setAddBlockedMessage(childAddGate.message || 'Your family plan has ended. Open Parent area to renew.')
      return
    }
    setAddBlockedMessage(null)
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

  // Wizard calls: same API calls as before (setupParentPin, enterProfile, createChild)
  const wizardSetPin = async (pin: string) => {
    await api.profiles.setupParentPin(pin)
    const data = await api.profiles.getProfiles()
    parentIdRef.current = data.parent?.id ?? parentIdRef.current
    setParentProfile(data.parent)
    setProfiles(data.profiles || [data.parent, ...(data.children || [])])
  }

  const wizardUnlock = async (pin: string): Promise<{ success: boolean; message?: string }> => {
    const id = parentIdRef.current || parentProfile?.id
    if (!id) return { success: false, message: 'Could not find your profile. Please log in again.' }
    try {
      const res = await api.profiles.enterProfile(id, pin)
      const token = res.profileToken || res.token
      if (res.success && token) {
        setParentUnlockToken(token)
        return { success: true }
      }
      return { success: false, message: res.message }
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to check parent PIN' }
    }
  }

  const wizardCreate = async (data: NewLearner) => {
    if (!parentUnlockToken) throw Object.assign(new Error('PIN needed'), { status: 401 })
    try {
      const res = await api.profiles.createChild(data, parentUnlockToken)
      return { gradiaId: res.child?.gradiaId ?? null }
    } catch (err: any) {
      if (err.status === 401 || err.status === 403) setParentUnlockToken(null)
      throw err
    }
  }

  const learners = profiles.filter((p) => p.role !== 'parent' && !isAdminProfile(p))
  const noLearners = !loading && !error && learners.length === 0
  const childAddGate = familyAccess?.canAddChild
  const addChildLocked = Boolean(childAddGate && !childAddGate.allowed && childAddGate.code !== 'MAX_CHILDREN_REACHED')
  const canAddChild = profiles.filter((p) => p.role === 'learner').length < 6
  const adminProfile = isAdminProfile(parentProfile) ? parentProfile : null
  const learnersLocked = Boolean(!adminProfile && familyAccess && !familyAccess.allowed)
  // Learners type their PIN on the new pad; parent and admin keep the PIN modal
  const learnerPinProfile = selectedProfile && !isAdminProfile(selectedProfile) && selectedProfile.role !== 'parent' ? selectedProfile : null

  // The server's real wait for a locked child, from the lockedUntil it sends
  const waitText = (profile: FamilyProfile) => {
    if (!profile.isLocked) return null
    const ms = profile.lockedUntil ? Date.parse(profile.lockedUntil) - Date.now() : NaN
    if (!Number.isFinite(ms) || ms <= 0) return 'Locked'
    const secs = Math.ceil(ms / 1000)
    if (secs < 60) return `Try again in ${secs} ${secs === 1 ? 'second' : 'seconds'}`
    const mins = Math.ceil(secs / 60)
    return `Try again in ${mins} ${mins === 1 ? 'minute' : 'minutes'}`
  }

  const renderTile = (profile: FamilyProfile) => {
    const isAdmin = isAdminProfile(profile)
    const showPlanLock = profile.role === 'learner' && learnersLocked
    const wait = waitText(profile)
    return (
      <button
        key={profile.id}
        type="button"
        onClick={() => handleProfileClick(profile)}
        className={`gs-who${showPlanLock || profile.isLocked ? ' dim' : ''}`}
      >
        <span className="gs-av">
          {isAdmin ? (
            <span className="gs-init" aria-hidden="true">
              {profile.name.trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <Avatar id={profile.avatar} name={profile.name} size={96} />
          )}
          {(profile.isLocked || showPlanLock) && (
            <span className="gs-lock" aria-label="Locked">
              <Lock />
            </span>
          )}
        </span>
        <span className="nm">{profile.name}</span>
        {isAdmin && <small>Admin</small>}
        {wait && <small>{wait}</small>}
      </button>
    )
  }

  if (onboard) {
    return (
      <LearnerWizard
        mode="onboard"
        needsPin={needsPin}
        unlocked={false}
        onSetPin={wizardSetPin}
        onUnlock={wizardUnlock}
        onCreate={wizardCreate}
        onFinish={() => {
          setOnboard(false)
          loadProfiles()
        }}
        onBack={() => {
          logout()
          navigate('/login')
        }}
        backLabel="Sign out"
      />
    )
  }

  return (
    <div className={learnerPinProfile ? 'lg-root' : 'gs'}>
      <main className={learnerPinProfile ? 'lg-ph' : 'gs-main wide'}>
      {learnerPinProfile ? (
        <>
          <LgBack label={`Not ${learnerPinProfile.name}?`} onClick={() => setSelectedProfile(null)} />
          <div className="lg-who">
            <span className="lg-init" aria-hidden="true">
              {learnerPinProfile.name.trim().charAt(0).toUpperCase()}
            </span>
            <h1 className="lg-h1">Hi {learnerPinProfile.name}</h1>
            <p className="lg-sub">Type your 4-digit PIN</p>
          </div>
          <LoginPinPad key={learnerPinProfile.id} onSubmit={handleLearnerPin} onSuccess={handlePinSuccess} />
        </>
      ) : (
        <>
          <div className="gs-bar">
            <Logo variant="mark" tone="dark" alt="Gradia Minds" />
            {parentProfile && !adminProfile && (
              <button
                type="button"
                className="gs-parent"
                aria-label="Parent area"
                title="Parent area"
                onClick={() => handleProfileClick(parentProfile)}
              >
                {parentProfile.name.trim().charAt(0).toUpperCase()}
              </button>
            )}
          </div>

          <div className="gs-body top">
            <h1 className="gs-h">{noLearners ? 'Welcome! Add your first learner.' : "Who's learning?"}</h1>
            <p className="gs-p">{noLearners ? 'Add a child to get started.' : 'Choose your face.'}</p>

            {learnersLocked && (
              <p className="gs-yline" role="status">
                Your family plan has ended
              </p>
            )}

            {addBlockedMessage && (
              <p className="gs-redline" role="alert">
                {addBlockedMessage}
                {parentProfile && (
                  <button type="button" className="gs-show" style={{ position: 'static', height: 'auto', padding: '0 0 0 8px' }} onClick={() => handleProfileClick(parentProfile)}>
                    Parent area
                  </button>
                )}
              </p>
            )}

            {error && (
              <p className="gs-redline" role="alert">
                {error}
              </p>
            )}

            {loading ? (
              <div className="gs-row" aria-busy="true">
                {[0, 1].map((i) => (
                  <div key={i} className="gs-who gs-sk">
                    <span className="gs-av" />
                  </div>
                ))}
              </div>
            ) : error ? null : (
              <div className="gs-row">
                {adminProfile && renderTile(adminProfile)}
                {learners.map(renderTile)}
                {canAddChild && !adminProfile && (
                  <button type="button" onClick={handleAddChildClick} className="gs-who gs-add">
                    <span className="gs-av" aria-hidden="true">
                      {addChildLocked ? <Lock /> : <Plus />}
                    </span>
                    <span className="nm">
                      {addChildLocked
                        ? childAddGate?.code === 'CHILD_SLOT_LIMIT_REACHED'
                          ? 'Upgrade to add'
                          : 'Renew to add'
                        : 'Add a child'}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="gs-foot">
            {error ? (
              <button type="button" className="gs-btn" onClick={() => loadProfiles()}>
                Try again
              </button>
            ) : learnersLocked && parentProfile ? (
              <button type="button" className="gs-btn" onClick={() => handleProfileClick(parentProfile)}>
                Renew plan
              </button>
            ) : null}
            <div className="gs-note">Gradia remembers you on this device</div>
            <button
              type="button"
              className="gs-ghost"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Not your device? Sign out
            </button>
          </div>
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

      {/* MODAL 3: Add learner, one small step at a time */}
      {showAddChildModal && (
        <LearnerWizard
          mode="add"
          needsPin={false}
          unlocked
          onSetPin={wizardSetPin}
          onUnlock={wizardUnlock}
          onCreate={wizardCreate}
          onFinish={() => {
            setShowAddChildModal(false)
            loadProfiles()
          }}
          onBack={() => setShowAddChildModal(false)}
          backLabel="Cancel"
        />
      )}
      </main>
    </div>
  )
}

export default ProfilePicker
