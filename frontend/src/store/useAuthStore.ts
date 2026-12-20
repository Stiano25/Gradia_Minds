import { create } from 'zustand'
import type { User } from '@/types'
import { api } from '@/lib/api'
import { clearAuthSessionStorage, clearLearnerLocalState } from './authSession.js'

interface AuthState {
  user: User | null
  accountUser: User | null
  accountToken: string | null
  profileToken: string | null
  isAuthenticated: boolean
  hasAccountSession: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User }>
  register: (data: {
    name: string
    email: string
    password: string
    phone?: string
    whatsapp_opt_in?: boolean
    is_adult?: boolean
    privacy_accepted?: boolean
    privacy_version?: string
  }) => Promise<{ success: boolean; user?: User }>
  enterProfile: (
    profileId: string,
    pin: string
  ) => Promise<{
    success: boolean
    profileToken?: string
    user?: User
    locked?: boolean
    lockedUntil?: string
    remainingAttempts?: number
    retryAfterSeconds?: number
    subscriptionRequired?: boolean
    message?: string
    needsSetup?: boolean
    setupToken?: string
  }>
  loginWithGradiaId: (
    gradiaId: string,
    pin: string
  ) => Promise<{
    success: boolean
    user?: User
    cooldown?: boolean
    retryAfterSeconds?: number
    remainingAttempts?: number
    subscriptionRequired?: boolean
    message?: string
    /** First login (no PIN yet): carry setupToken to the first-login screen. */
    needsSetup?: boolean
    setupToken?: string
  }>
  /** First login: child picks PIN and picture once, then is signed in. */
  completeChildSetup: (
    setupToken: string,
    pin: string,
    avatar: string
  ) => Promise<{ success: boolean; user?: User; message?: string; alreadySet?: boolean }>
  logout: () => void
  notMe: () => void
  switchProfile: () => void
  setSession: (user: User, token: string) => void
  setUser: (user: User | null) => void
  initializeAuth: () => void
}

const ACCOUNT_TOKEN_KEY = 'accountToken'
const ACCOUNT_USER_KEY = 'accountUser'
const PROFILE_TOKEN_KEY = 'profileToken'
const USER_KEY = 'user'
const LEGACY_TOKEN_KEY = 'token'

const getStoredAccountToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(ACCOUNT_TOKEN_KEY) || sessionStorage.getItem(ACCOUNT_TOKEN_KEY)
}

const getStoredProfileToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem(PROFILE_TOKEN_KEY) || sessionStorage.getItem(LEGACY_TOKEN_KEY)
}

const getStoredAccountUser = (): User | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(ACCOUNT_USER_KEY) || sessionStorage.getItem(ACCOUNT_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getStoredUser(),
  accountUser: getStoredAccountUser(),
  accountToken: getStoredAccountToken(),
  profileToken: getStoredProfileToken(),
  isAuthenticated: Boolean(getStoredUser() && getStoredProfileToken()),
  hasAccountSession: Boolean(getStoredAccountToken()),

  initializeAuth: () => {
    const accountToken = getStoredAccountToken()
    const accountUser = getStoredAccountUser()
    const profileToken = getStoredProfileToken()
    const user = getStoredUser()

    const hasAccountSession = Boolean(accountToken)
    const isAuthenticated = Boolean(user && profileToken)

    set({
      accountToken,
      accountUser,
      profileToken,
      user,
      hasAccountSession,
      isAuthenticated,
    })
  },

  login: async (email: string, password: string) => {
    try {
      const response = await api.learner.login({ email, password })
      if (!response?.user || (!response.accountToken && !response.token)) {
        return { success: false }
      }

      const accountToken = response.accountToken || response.token
      const accountUser: User = {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email,
        role: response.user.role,
        avatar: response.user.avatar,
        phone: response.user.phone,
        hasPin: response.user.hasPin,
      }

      // Store 30-day account token in localStorage
      localStorage.setItem(ACCOUNT_TOKEN_KEY, accountToken)
      localStorage.setItem(ACCOUNT_USER_KEY, JSON.stringify(accountUser))
      localStorage.setItem(LEGACY_TOKEN_KEY, accountToken)

      // Clear any previous profile tokens
      sessionStorage.removeItem(PROFILE_TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)

      set({
        accountToken,
        accountUser,
        profileToken: null,
        user: null,
        hasAccountSession: true,
        isAuthenticated: false, // User still needs to select a profile and enter PIN!
      })

      return { success: true, user: accountUser }
    } catch (error: any) {
      throw new Error(error.message || error.error || 'Failed to login. Please check credentials.')
    }
  },

  register: async (data) => {
    try {
      const response = await api.learner.register(data)
      if (!response?.user || (!response.accountToken && !response.token)) {
        return { success: false }
      }

      const accountToken = response.accountToken || response.token
      const accountUser: User = {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email,
        role: 'parent',
        avatar: response.user.avatar,
        phone: data.phone,
        hasPin: false,
      }

      localStorage.setItem(ACCOUNT_TOKEN_KEY, accountToken)
      localStorage.setItem(ACCOUNT_USER_KEY, JSON.stringify(accountUser))
      localStorage.setItem(LEGACY_TOKEN_KEY, accountToken)

      sessionStorage.removeItem(PROFILE_TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)

      set({
        accountToken,
        accountUser,
        profileToken: null,
        user: null,
        hasAccountSession: true,
        isAuthenticated: false,
      })

      return { success: true, user: accountUser }
    } catch (error: any) {
      throw new Error(error.message || error.error || 'Failed to register.')
    }
  },

  enterProfile: async (profileId: string, pin: string) => {
    try {
      const result = await api.profiles.enterProfile(profileId, pin)

      if (result.success && result.profileToken && result.user) {
        clearLearnerLocalState(localStorage)
        const profileUser = result.user

        // Store profile session (12 hours) in sessionStorage
        sessionStorage.setItem(PROFILE_TOKEN_KEY, result.profileToken)
        sessionStorage.setItem(USER_KEY, JSON.stringify(profileUser))
        sessionStorage.setItem('userId', profileUser.id)
        sessionStorage.setItem(LEGACY_TOKEN_KEY, result.profileToken)

        set({
          profileToken: result.profileToken,
          user: profileUser,
          isAuthenticated: true,
        })
      }

      return result
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to unlock profile',
        remainingAttempts: error.remainingAttempts,
        locked: error.status === 423 || error.locked,
        lockedUntil: error.lockedUntil,
        retryAfterSeconds: error.retryAfterSeconds,
        subscriptionRequired: error.status === 402 || Boolean(error.subscriptionRequired),
      }
    }
  },

  // Learner signs in with Gradia ID + PIN: profile session only, no account session
  loginWithGradiaId: async (gradiaId: string, pin: string) => {
    try {
      const result = await api.profiles.gradiaLogin(gradiaId, pin || undefined)
      if (result.needsSetup && result.setupToken) {
        return { success: false, needsSetup: true, setupToken: result.setupToken, user: result.user }
      }
      const token = result.profileToken || result.token
      if (!token || !result.user) return { success: false, message: 'Could not sign in' }

      clearLearnerLocalState(localStorage)
      sessionStorage.setItem(PROFILE_TOKEN_KEY, token)
      sessionStorage.setItem(USER_KEY, JSON.stringify(result.user))
      sessionStorage.setItem('userId', result.user.id)
      sessionStorage.setItem(LEGACY_TOKEN_KEY, token)

      set({ profileToken: token, user: result.user, isAuthenticated: true })
      return { success: true, user: result.user }
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
        cooldown: error.status === 423,
        retryAfterSeconds: error.retryAfterSeconds,
        remainingAttempts: error.remainingAttempts,
        subscriptionRequired: error.status === 402 || Boolean(error.subscriptionRequired),
      }
    }
  },

  completeChildSetup: async (setupToken: string, pin: string, avatar: string) => {
    try {
      const result = await api.profiles.childSetup(setupToken, pin, avatar)
      const token = result.profileToken || result.token
      if (!token || !result.user) return { success: false, message: 'Could not finish setting up' }

      clearLearnerLocalState(localStorage)
      sessionStorage.setItem(PROFILE_TOKEN_KEY, token)
      sessionStorage.setItem(USER_KEY, JSON.stringify(result.user))
      sessionStorage.setItem('userId', result.user.id)
      sessionStorage.setItem(LEGACY_TOKEN_KEY, token)

      set({ profileToken: token, user: result.user, isAuthenticated: true })
      return { success: true, user: result.user }
    } catch (error: any) {
      return { success: false, message: error.message, alreadySet: error.status === 409 }
    }
  },

  // "Not me": drop the child's session only. The parent's account token stays.
  notMe: () => {
    if (typeof window !== 'undefined') {
      for (const key of [PROFILE_TOKEN_KEY, USER_KEY, 'userId', LEGACY_TOKEN_KEY]) sessionStorage.removeItem(key)
    }
    set({ profileToken: null, user: null, isAuthenticated: false })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      clearAuthSessionStorage(localStorage, sessionStorage)
    }

    set({
      user: null,
      accountUser: null,
      accountToken: null,
      profileToken: null,
      isAuthenticated: false,
      hasAccountSession: false,
    })
  },

  switchProfile: () => {
    // As decided in answered.md Q6: fully logout
    get().logout()
  },

  setSession: (user, token) => {
    sessionStorage.setItem(PROFILE_TOKEN_KEY, token)
    sessionStorage.setItem(USER_KEY, JSON.stringify(user))
    sessionStorage.setItem(LEGACY_TOKEN_KEY, token)
    set({ user, profileToken: token, isAuthenticated: true })
  },

  setUser: (user) => {
    if (!user) {
      sessionStorage.removeItem(USER_KEY)
      set({ user: null, isAuthenticated: false })
      return
    }
    sessionStorage.setItem(USER_KEY, JSON.stringify(user))
    set({ user })
  },
}))
