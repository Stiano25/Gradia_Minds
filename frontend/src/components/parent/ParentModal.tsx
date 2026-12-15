import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'

interface ParentModalProps {
  title: string
  subtitle?: string
  /** "danger" adds a red top edge to the ink header. */
  tone?: 'default' | 'danger'
  onClose: () => void
  children: ReactNode
}

/** Bottom sheet on phones, centred straight panel on laptops, ink header. */
export const ParentModal = ({ title, subtitle, tone = 'default', onClose, children }: ParentModalProps) => {
  const titleId = useId()
  const reduce = useReducedMotion()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Rendered on the page root so the fixed bottom bar can never sit above it.
  return createPortal(
    <motion.div
      className="gp-modal-wrap"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="gp-modal"
        initial={{ y: reduce ? 0 : 32 }}
        animate={{ y: 0 }}
        exit={{ y: reduce ? 0 : 32 }}
        transition={{ duration: reduce ? 0 : 0.22, ease: 'easeOut' }}
      >
        <div className={`gp-modal-head ${tone === 'danger' ? 'is-danger' : ''}`}>
          <div>
            <h3 id={titleId} className="gp-h">{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="gp-modal-close" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="gp-modal-body">{children}</div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

export default ParentModal
