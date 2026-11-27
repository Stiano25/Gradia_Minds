import { Dialog } from '@/components/admin/ui/primitives'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** When true, backdrop click and X are disabled (long-running ops). */
  preventClose?: boolean
  /** Optional footer pinned below scrollable body */
  footer?: React.ReactNode
}

/** Admin modal. Thin wrapper over the shared Dialog so older forms pick up the brand look. */
export const Modal = ({ isOpen, onClose, title, children, size = 'md', preventClose = false, footer }: ModalProps) => (
  <Dialog open={isOpen} onClose={onClose} title={title} width={size} locked={preventClose} footer={footer}>
    {children}
  </Dialog>
)
