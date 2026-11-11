import { ConfirmDialog } from '@/components/admin/ui/primitives'

interface DeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  itemName?: string
  isLoading?: boolean
}

export const DeleteModal = ({ isOpen, onClose, onConfirm, title, description, itemName, isLoading = false }: DeleteModalProps) => (
  <ConfirmDialog
    open={isOpen}
    onClose={onClose}
    onConfirm={onConfirm}
    title={title}
    loading={isLoading}
    body={
      <>
        {itemName && <strong className="text-brand-ink">{itemName}. </strong>}
        {description}
      </>
    }
  />
)
