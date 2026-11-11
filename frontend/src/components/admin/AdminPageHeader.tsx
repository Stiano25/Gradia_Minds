import type { ReactNode, ComponentType } from 'react'
import { PageHeader } from '@/components/admin/ui/PageHeader'

/** Compatibility wrapper: older pages keep their props, the look is the new PageHeader. */
export const AdminPageHeader = ({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  icon?: ComponentType<{ className?: string }>
  iconClassName?: string
  actions?: ReactNode
  showWorkflow?: boolean
}) => <PageHeader title={title} description={subtitle} actions={actions} />
