import {
  SquaresFour,
  GraduationCap,
  CreditCard,
  Exam,
  UsersThree,
  ChartLineUp,
  ClipboardText,
  Shapes,
  ChatText,
  type Icon,
} from '@phosphor-icons/react'

export type AdminNavItem = {
  label: string
  path: string
  icon: Icon
  /** Exact match only (home). Default: path prefix. */
  exact?: boolean
  description: string
}

export type AdminNavGroup = {
  /** No label for the top group (Overview). */
  label?: string
  items: AdminNavItem[]
}

/** Grouped by job: build content, look after people, read the numbers. */
export const adminNavGroups: AdminNavGroup[] = [
  {
    items: [
      {
        label: 'Overview',
        path: '/admin',
        icon: SquaresFour,
        exact: true,
        description: 'Where things stand and what to do next',
      },
    ],
  },
  {
    label: 'Content',
    items: [
      {
        label: 'Subjects',
        path: '/admin/subjects',
        icon: GraduationCap,
        description: 'Add subjects and read in curriculum PDFs',
      },
      {
        label: 'Exam bank',
        path: '/admin/knowledge',
        icon: Exam,
        description: 'Upload past papers to ground AI quizzes',
      },
      {
        label: 'Engine',
        path: '/admin/engine',
        icon: Shapes,
        description: 'Try the teaching engine',
      },
      {
        label: 'Step content',
        path: '/admin/step-content',
        icon: ChatText,
        description: 'Write and approve the words for each skill step',
      },
    ],
  },
  {
    label: 'People',
    items: [
      {
        label: 'Users',
        path: '/admin/users',
        icon: UsersThree,
        description: 'Learners, parents and admins',
      },
      {
        label: 'WhatsApp',
        path: '/admin/whatsapp',
        icon: ChatText,
        description: 'Send a message to selected opted-in parents',
      },
      {
        label: 'Reports',
        path: '/admin/reports',
        icon: ClipboardText,
        description: 'Learner strengths and weaknesses',
      },
    ],
  },
  {
    label: 'Insight',
    items: [
      {
        label: 'Analytics',
        path: '/admin/analytics',
        icon: ChartLineUp,
        description: 'Usage and engagement',
      },
      {
        label: 'Plans',
        path: '/admin/plans',
        icon: CreditCard,
        description: 'Manage subscription plan prices and availability',
      },
    ],
  },
]

export const adminNavItems: AdminNavItem[] = adminNavGroups.flatMap((g) => g.items)

/** Content workflow shown on the overview page. */
export const adminWorkflowSteps = [
  {
    step: 1,
    title: 'Add a subject',
    path: '/admin/subjects',
    detail: 'Create the subject and upload its curriculum PDF so strands can be read in.',
  },
  {
    step: 2,
    title: 'Add past papers',
    path: '/admin/knowledge',
    detail: 'Optional. Past papers help quizzes match real exam style.',
  },
  {
    step: 3,
    title: 'Approve step content',
    path: '/admin/step-content',
    detail: 'Review the words written for each step, then approve them.',
  },
]

export const isAdminNavActive = (pathname: string, item: AdminNavItem) => {
  if (item.exact) return pathname === item.path
  return pathname === item.path || pathname.startsWith(`${item.path}/`)
}
