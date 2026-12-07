import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useToastStore, type ToastType } from '@/store/useToastStore'
import '@/styles/learner-states.css'

/** Check = green square, alert = yellow square, error = soft red square. */
const toastIcons: Record<ToastType, LucideIcon> = {
  success: Check,
  error: X,
  warning: TriangleAlert,
  info: Info,
}

export const ToastContainer = () => {
  const { toasts, dismissToast } = useToastStore()
  const calm = useReducedMotion()

  return (
    <aside aria-label="Notifications" className="ls-toasts">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const type: ToastType = toastIcons[toast.type] ? toast.type : 'info'
          const Icon = toastIcons[type]

          return (
            <motion.div
              key={toast.id}
              layout={!calm}
              initial={{ opacity: 0, y: calm ? 0 : 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: calm ? 0 : 14, transition: { duration: 0.2 } }}
              transition={{ duration: calm ? 0 : 0.28, ease: [0.2, 0.8, 0.3, 1] }}
              className="ls-toast"
              role="alert"
            >
              <span className={`ls-toast-ic ${type}`}>
                <Icon strokeWidth={2.5} aria-hidden />
              </span>
              <div className="ls-toast-b">
                {toast.title && <h4>{toast.title}</h4>}
                <p>{toast.message}</p>
              </div>
              <button type="button" onClick={() => dismissToast(toast.id)} className="ls-toast-x" aria-label="Close notification">
                <X strokeWidth={2.25} aria-hidden />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </aside>
  )
}
