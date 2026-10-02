import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  type: ToastType
  title?: string
  message: string
  duration?: number
  createdAt: number
}

interface ToastState {
  toasts: Toast[]
  addToast: (toast: { type: ToastType; message: string; title?: string; duration?: number }) => string
  dismissToast: (id: string) => void
  clearAll: () => void
}

let toastCounter = 0

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: ({ type, message, title, duration = 4000 }) => {
    const id = `toast-${Date.now()}-${++toastCounter}`
    const newToast: Toast = {
      id,
      type,
      title,
      message,
      duration,
      createdAt: Date.now(),
    }

    set((state) => ({
      // Limit to 5 simultaneous toasts to avoid screen clutter
      toasts: [...state.toasts.slice(-4), newToast],
    }))

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }))
      }, duration)
    }

    return id
  },

  dismissToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  clearAll: () => {
    set({ toasts: [] })
  },
}))

// Convenient imperative toast helper
export const toast = {
  success: (message: string, title?: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'success', message, title, duration }),
  error: (message: string, title?: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'error', message, title: title || 'Error', duration: duration || 5000 }),
  info: (message: string, title?: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'info', message, title, duration }),
  warning: (message: string, title?: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'warning', message, title: title || 'Attention', duration }),
  dismiss: (id: string) => useToastStore.getState().dismissToast(id),
  clear: () => useToastStore.getState().clearAll(),
}
