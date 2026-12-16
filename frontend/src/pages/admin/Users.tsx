import { useState, useEffect, useMemo } from 'react'
import { ClipboardText, UsersThree } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import type { User } from '@/types'
import {
  Button, DataTable, EmptyState, LinkButton, Notice, PageHeader, Panel, SelectInput, StatusPill, Toolbar,
  type Column,
} from '@/components/admin/ui'

const roleLabel = (r: string) => (r === 'admin' ? 'Admin' : r === 'parent' ? 'Parent' : 'Learner')
const gradeRank = (g?: string) => (g === 'K' ? 0 : g ? Number(g) : -1)

const subscriptionBadge = (u: User) => {
  if (u.role !== 'parent') return <span className="text-adm-muted">—</span>
  const status = u.subscriptionStatus || (u.isPilot ? 'pilot' : 'none')
  const tone =
    status === 'active'
      ? 'success'
      : status === 'pilot' || status === 'trial'
        ? 'info'
        : status === 'grace'
          ? 'warning'
          : status === 'expired'
            ? 'danger'
            : 'muted'
  const label =
    status === 'pilot'
      ? 'Pilot'
      : status === 'active'
        ? 'Active'
        : status === 'trial'
          ? 'Trial'
          : status === 'grace'
            ? '1h grace'
            : status === 'expired'
              ? 'Expired'
              : 'No plan'
  const date = u.subscriptionEndsAt ? new Date(u.subscriptionEndsAt).toLocaleDateString('en-KE') : null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill tone={tone}>{label}</StatusPill>
      {date && <span className="text-[12px] text-adm-muted">{date}</span>}
    </div>
  )
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [togglingPilotId, setTogglingPilotId] = useState<string | null>(null)

  const loadUsers = async () => {
    try {
      setUsers((await api.admin.getUsers()) as User[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  const togglePilot = async (u: User) => {
    setTogglingPilotId(u.id)
    setError('')
    try {
      const currentlyPilot = u.subscriptionStatus === 'pilot' || Boolean(u.isPilot)
      const nextPilot = !currentlyPilot
      await api.admin.updateUserPilot(u.id, {
        is_pilot: nextPilot,
        ...(nextPilot ? {} : { pilot_until: null }),
      })
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update pilot access.')
    } finally {
      setTogglingPilotId(null)
    }
  }

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter(
      (u) =>
        (role === 'all' || u.role === role) &&
        (!q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
    )
  }, [users, search, role])

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (u) => u.name ?? '',
      render: (u) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{u.name}</p>
            <p className="truncate text-[13px] text-adm-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortValue: (u) => u.role,
      render: (u) => <StatusPill tone="muted">{roleLabel(u.role)}</StatusPill>,
    },
    {
      key: 'grade',
      header: 'Grade',
      sortValue: (u) => gradeRank(u.grade),
      render: (u) => (u.grade ? <span className="tnum">{u.grade === 'K' ? 'Kindergarten' : `Grade ${u.grade}`}</span> : <span className="text-adm-muted">None</span>),
    },
    {
      key: 'subscription',
      header: 'Access',
      sortValue: (u) => u.subscriptionStatus ?? '',
      render: subscriptionBadge,
    },
    {
      key: 'report',
      header: '',
      align: 'right',
      render: (u) =>
        u.role === 'learner' ? (
          <LinkButton to={`/admin/reports?learnerId=${u.id}`} size="sm" variant="secondary" icon={ClipboardText}>
            Report
          </LinkButton>
        ) : u.role === 'parent' ? (
          <Button
            size="sm"
            variant={u.subscriptionStatus === 'pilot' || u.isPilot ? 'danger' : 'secondary'}
            loading={togglingPilotId === u.id}
            onClick={() => void togglePilot(u)}
          >
            {u.subscriptionStatus === 'pilot' || u.isPilot ? 'Remove pilot' : 'Grant pilot'}
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="adm-rise">
      <PageHeader title="Users" description="Everyone with an account on Gradia Minds." />
      {error && (
        <div className="mb-6">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}
      <Toolbar
        search={search}
        onSearch={setSearch}
        placeholder="Search by name or email"
        count={`${rows.length} ${rows.length === 1 ? 'user' : 'users'}`}
        filters={
          <SelectInput aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)} className="w-40">
            <option value="all">All roles</option>
            <option value="learner">Learners</option>
            <option value="parent">Parents</option>
            <option value="admin">Admins</option>
          </SelectInput>
        }
      />
      <Panel padded={false}>
        <DataTable
          caption="Users"
          rows={rows}
          columns={columns}
          rowKey={(u) => u.id}
          loading={loading}
          defaultSort={{ key: 'name', dir: 'asc' }}
          empty={<EmptyState icon={UsersThree} title="No users found" body="Try a different search or role." />}
        />
      </Panel>
    </div>
  )
}
