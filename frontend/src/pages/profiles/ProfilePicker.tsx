import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Plus, Lock } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { api, type FamilyAccessSummary } from '@/lib/api'
import type { FamilyProfile } from '@/types'
import { LoginPinPad, type LoginPinResult } from '@/components/auth/LoginPinPad'
import { PinScreen } from '@/components/auth/PinScreen'
import { PinCreate } from '@/components/auth/PinCreate'
import { Avatar } from '@/components/avatars'
import { Logo } from '@/components/brand/Logo'
import { LearnerWizard, type NewLearner } from '@/pages/auth-ui/LearnerWizard'
import '@/styles/login-flow.css'
import '@/styles/stage.css'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

// Admin accounts have no children: their own card unlocks the admin area
const isAdminProfile = (profile?: FamilyProfile | null) => (profile?.role as string) === 'admin'

export const ProfilePicker = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { enterProfile, logout, initializeAuth, notMe } = useAuthStore()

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

  // Where to send the parent after entering their PIN ('/parent' normally, '/parent/plans' when renewing)
  const parentNextRef = useRef<'/parent' | '/parent/plans'>('/parent')

  // Set when the plan ended: the parent PIN screen says why it opened
  const [endedNote, setEndedNote] = useState<'trial' | 'plan' | null>(null)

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

  // Esc closes the PIN step or the add-child panel, the same as its Back or Cancel.
  useEffect(() => {
    if (!selectedProfile && !showSetupParentPinModal && !showParentPinForChild && !showAddChildModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      setSelectedProfile(null)
      setShowSetupParentPinModal(false)
      setShowParentPinForChild(false)
      if (showAddChildModal) {
        setShowAddChildModal(false)
        loadProfiles()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedProfile, showSetupParentPinModal, showParentPinForChild, showAddChildModal])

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

  // The phone is changing hands (from the parent area, or a brother or sister in "Not me"): end that turn.
  useEffect(() => {
    if ((location.state as { handPhone?: boolean } | null)?.handPhone) notMe()
  }, [location.state, notMe])

  // A child with no PIN yet chooses their own picture and PIN (first login), not the parent
  const startChildSetup = async (profile: FamilyProfile) => {
    try {
      const res = await api.profiles.enterProfile(profile.id, '')
      if (res.needsSetup && res.setupToken) {
        navigate('/login/learner/setup', {
          replace: true,
          state: { setupToken: res.setupToken, displayName: profile.name, avatar: profile.avatar, backTo: '/profiles' },
        })
      } else {
        setError('We couldn’t start the first login. Try again.')
      }
    } catch (err: any) {
      if (err?.status === 402 || err?.subscriptionRequired) navigate('/subscription-required', { replace: true })
      else setError('We couldn’t start the first login. Try again.')
    }
  }

  // Came from "Not me" or "Renew plan" on the subscription screen: open that profile's PIN straight away
  const pickedFromNotMe = useRef(false)
  useEffect(() => {
    if (loading || pickedFromNotMe.current) return
    const navState = location.state as { pickProfileId?: string; openParentTo?: '/parent' | '/parent/plans'; ended?: 'trial' | 'plan' } | null
    if (navState?.openParentTo && parentProfile && !isAdminProfile(parentProfile)) {
      pickedFromNotMe.current = true
      parentNextRef.current = navState.openParentTo
      setEndedNote(navState.ended ?? null)
      handleProfileClick(parentProfile, navState.openParentTo)
      return
    }
    const id = navState?.pickProfileId
    if (!id) return
    pickedFromNotMe.current = true
    const profile = profiles.find((p) => p.id === id)
    if (profile) handleProfileClick(profile)
  }, [loading, profiles, parentProfile])

  const handleProfileClick = (profile: FamilyProfile, parentTarget: '/parent' | '/parent/plans' = '/parent') => {
    if (profile.role === 'parent') {
      parentNextRef.current = parentTarget
    }
    // If parent has no PIN, set it up first
    if ((profile.role === 'parent' || isAdminProfile(profile)) && !profile.hasPin) {
      setShowSetupParentPinModal(true)
      return
    }
    if (profile.role === 'learner' && familyAccess && !familyAccess.allowed) {
      navigate('/subscription-required', { replace: true })
      return
    }
    if (profile.role === 'learner' && !profile.hasPin) {
      void startChildSetup(profile)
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

  // PIN pad (learner, parent, admin): same unlock call, mapped to what the pad needs
  // (tries left, or the wait in seconds on a lock)
  const handleLearnerPin = async (pin: string): Promise<LoginPinResult> => {
    const res = await handlePinSubmit(pin)
    if (res.success) return { success: true }
    const { lockedUntil } = res
    const retryAfterSeconds =
      res.retryAfterSeconds ??
      (lockedUntil ? Math.max(1, Math.ceil((Date.parse(lockedUntil) - Date.now()) / 1000)) : undefined)
    return { success: false, locked: res.locked, retryAfterSeconds, remainingAttempts: res.remainingAttempts }
  }

  // Parent PIN check before adding a child: same pad
  const handleParentPinPad = async (pin: string): Promise<LoginPinResult> => {
    const res = await handleParentPinForChild(pin)
    if (res.success) return { success: true }
    const { lockedUntil } = res
    const retryAfterSeconds =
      res.retryAfterSeconds ??
      (lockedUntil ? Math.max(1, Math.ceil((Date.parse(lockedUntil) - Date.now()) / 1000)) : undefined)
    return { success: false, locked: res.locked, retryAfterSeconds, remainingAttempts: res.remainingAttempts }
  }

  // Runs after the PIN success animation; same steps as before, only the timing moved
  const handlePinSuccess = () => {
    if (!selectedProfile) return
    setSelectedProfile(null)
    if (isAdminProfile(selectedProfile)) {
      navigate('/admin', { replace: true })
    } else if (selectedProfile.role === 'parent') {
      const nextPath = parentNextRef.current
      parentNextRef.current = '/parent'
      navigate(nextPath, { replace: true })
    } else {
      navigate('/learner', { replace: true })
    }
  }

  const handleSetupParentPin = async (pin: string): Promise<{ success: boolean; message?: string }> => {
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

  const handleParentPinForChild = async (
    pin: string
  ): Promise<{
    success: boolean
    message?: string
    locked?: boolean
    remainingAttempts?: number
    retryAfterSeconds?: number
    lockedUntil?: string
  }> => {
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
        retryAfterSeconds: err.retryAfterSeconds,
        lockedUntil: err.lockedUntil,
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
      return { id: res.child?.id, gradiaId: res.child?.gradiaId ?? null }
    } catch (err: any) {
      if (err.status === 401 || err.status === 403) setParentUnlockToken(null)
      throw err
    }
  }

  const wizardRename = async (childId: string, gradiaId: string) => {
    if (!parentUnlockToken) throw Object.assign(new Error('PIN needed'), { status: 401 })
    await api.profiles.updateChild(childId, { gradiaId }, parentUnlockToken)
  }

  const learners = profiles.filter((p) => p.role !== 'parent' && !isAdminProfile(p))
  const noLearners = !loading && !error && learners.length === 0
  const childAddGate = familyAccess?.canAddChild
  const addChildLocked = Boolean(childAddGate && !childAddGate.allowed && childAddGate.code !== 'MAX_CHILDREN_REACHED')
  const canAddChild = profiles.filter((p) => p.role === 'learner').length < 6
  const adminProfile = isAdminProfile(parentProfile) ? parentProfile : null
  const learnersLocked = Boolean(!adminProfile && familyAccess && !familyAccess.allowed)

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
            <Avatar id={profile.avatar} name={profile.name} size={112} />
          )}
          {profile.isLocked && (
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
        onRename={wizardRename}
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

  // One PIN design for everyone: avatar, whose PIN, dots, keypad
  if (selectedProfile) {
    const isAdminSel = isAdminProfile(selectedProfile)
    const isParentSel = selectedProfile.role === 'parent'
    const firstName = selectedProfile.name.trim().split(/\s+/)[0]
    return (
      <div className="gs-pinwrap">
        <PinScreen
          title={isAdminSel ? 'Admin PIN' : isParentSel ? 'Parent PIN' : `${firstName}'s PIN`}
          lead={
            isParentSel && endedNote
              ? `Your ${endedNote === 'trial' ? 'free trial' : 'plan'} has ended. Enter your Parent PIN to choose a plan.`
              : isParentSel || isAdminSel
                ? undefined
                : 'Type your 4-digit PIN'
          }
          avatarId={selectedProfile.avatar}
          name={selectedProfile.name}
          showInitial={isAdminSel}
          backLabel={isParentSel || isAdminSel ? 'Back' : `Not ${firstName}?`}
          onBack={() => {
            parentNextRef.current = '/parent'
            setEndedNote(null)
            setSelectedProfile(null)
          }}
        >
          <LoginPinPad
            key={selectedProfile.id}
            onSubmit={handleLearnerPin}
            onSuccess={handlePinSuccess}
            showForgot={!isParentSel && !isAdminSel}
            lockedUntil={selectedProfile.isLocked ? selectedProfile.lockedUntil : null}
          />
        </PinScreen>
      </div>
    )
  }

  if (showSetupParentPinModal) {
    const admin = isAdminProfile(parentProfile)
    return (
      <div className="gs-pinwrap">
        <PinCreate
          title={admin ? 'Create your admin PIN' : 'Create your parent PIN'}
          lead={admin ? 'You will type it each time you open the admin area.' : 'It keeps payments and child settings for you.'}
          avatarId={parentProfile?.avatar}
          name={parentProfile?.name}
          showInitial={admin}
          backLabel="Back"
          onBack={() => setShowSetupParentPinModal(false)}
          onSave={handleSetupParentPin}
        />
      </div>
    )
  }

  if (showParentPinForChild && parentProfile) {
    return (
      <div className="gs-pinwrap">
        <PinScreen
          title="Parent PIN"
          lead="Only a parent can add a child."
          avatarId={parentProfile.avatar}
          name={parentProfile.name}
          backLabel="Cancel"
          onBack={() => setShowParentPinForChild(false)}
        >
          <LoginPinPad
            onSubmit={handleParentPinPad}
            lockedUntil={parentProfile.isLocked ? parentProfile.lockedUntil : null}
          />
        </PinScreen>
      </div>
    )
  }

  return (
    <div className="gs">
      <main className="gs-main wide gs-picker">
        <>
          <div className="gs-bar mid">
            <Logo tone="dark" alt="Gradia Minds" />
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
            {noLearners && <p className="gs-p">Add a child to get started.</p>}

            {learnersLocked && (
              <p className="gs-yline" role="status">
                Your family plan has ended
              </p>
            )}

            {addBlockedMessage && (
              <p className="gs-redline" role="alert">
                {addBlockedMessage}
                {parentProfile && (
                  <button type="button" className="gs-show" style={{ position: 'static', height: 'auto', padding: '0 0 0 8px' }} onClick={() => handleProfileClick(parentProfile, '/parent/plans')}>
                    Renew plan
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
              <MainButton className="gs-btn" arrow={false} onClick={() => loadProfiles()}>
                Try again
              </MainButton>
            ) : learnersLocked && parentProfile ? (
              <MainButton className="gs-btn" onClick={() => handleProfileClick(parentProfile, '/parent/plans')}>
                Renew plan
              </MainButton>
            ) : null}
            <div className="gs-note">Gradia remembers you on this device</div>
            <GhostButton
             
              className="gs-ghost"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Not your device? Sign out
            </GhostButton>
          </div>
        </>

      {/* MODAL 3: Add learner, one small step at a time */}
      {showAddChildModal && (
        <LearnerWizard
          mode="add"
          needsPin={false}
          unlocked
          onSetPin={wizardSetPin}
          onUnlock={wizardUnlock}
          onCreate={wizardCreate}
          onRename={wizardRename}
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
