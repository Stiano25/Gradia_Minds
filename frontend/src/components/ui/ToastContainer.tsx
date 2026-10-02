import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useToastStore, type ToastType } from '@/store/useToastStore'

const toastTypeStyles: Record<
  ToastType,
  {
    border: string
    bgIcon: string
    iconColor: string
    titleColor: string
    Icon: typeof CheckCircle2
  }
> = {
  success: {
    border: 'border-emerald-200 bg-white/95 text-slate-800 shadow-emerald-500/10',
    bgIcon: 'bg-emerald-100 text-emerald-600',
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-950',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-200 bg-white/95 text-slate-800 shadow-rose-500/10',
    bgIcon: 'bg-rose-100 text-rose-600',
    iconColor: 'text-rose-600',
    titleColor: 'text-rose-950',
    Icon: AlertCircle,
  },
  warning: {
    border: 'border-amber-200 bg-white/95 text-slate-800 shadow-amber-500/10',
    bgIcon: 'bg-amber-100 text-amber-600',
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-950',
    Icon: AlertTriangle,
  },
  info: {
    border: 'border-indigo-200 bg-white/95 text-slate-800 shadow-indigo-500/10',
    bgIcon: 'bg-indigo-100 text-indigo-600',
    iconColor: 'text-indigo-600',
    titleColor: 'text-indigo-950',
    Icon: Info,
  },
}

export const ToastContainer = () => {
  const { toasts, dismissToast } = useToastStore()

  return (
    <aside
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = toastTypeStyles[toast.type] || toastTypeStyles.info
          const Icon = style.Icon

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`pointer-events-auto rounded-2xl border-2 p-3.5 sm:p-4 shadow-xl backdrop-blur-md flex items-start gap-3 relative ${style.border}`}
              role="alert"
            >
              <div className={`p-1.5 rounded-xl shrink-0 ${style.bgIcon}`}>
                <Icon className="w-5 h-5" strokeWidth={2.2} />
              </div>

              <div className="flex-1 min-w-0 pr-6">
                {toast.title && (
                  <h4
                    className={`text-sm font-bold leading-tight mb-0.5 ${style.titleColor}`}
                    style={{ fontFamily: 'Manrope, sans-serif' }}
                  >
                    {toast.title}
                  </h4>
                )}
                <p
                  className="text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed break-words"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </aside>
  )
}
