import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, WarningCircle, Warning, Info, X, type Icon } from '@phosphor-icons/react'
import { useToastStore, type ToastType } from '@/store/useToastStore'

const toastTypeStyles: Record<ToastType, { bgIcon: string; Icon: Icon }> = {
  success: { bgIcon: 'bg-[#E3F5F3] text-[#13766C]', Icon: CheckCircle },
  error: { bgIcon: 'bg-[#FBE6EC] text-[#A11D3C]', Icon: WarningCircle },
  warning: { bgIcon: 'bg-brand-sun-20 text-[#8A5A00]', Icon: Warning },
  info: { bgIcon: 'bg-brand-purple-10 text-brand-purple', Icon: Info },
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
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="adm pointer-events-auto relative flex items-start gap-3 rounded-xl border border-adm-line bg-white p-4 shadow-[0_8px_24px_rgba(30,27,46,0.12)]"
              role="alert"
            >
              <div className={`shrink-0 rounded-lg p-1.5 ${style.bgIcon}`}>
                <Icon size={20} weight="fill" />
              </div>
              <div className="min-w-0 flex-1 pr-6">
                {toast.title && <h4 className="mb-0.5 text-[14px] font-medium leading-tight text-brand-ink">{toast.title}</h4>}
                <p className="break-words text-[13px] leading-relaxed text-adm-muted">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="absolute right-3 top-3 cursor-pointer rounded-lg p-1 text-adm-muted transition-colors hover:bg-brand-purple-10 hover:text-brand-ink"
                aria-label="Close notification"
              >
                <X size={16} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </aside>
  )
}
