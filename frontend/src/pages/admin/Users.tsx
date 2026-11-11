import { useState, useEffect, useMemo } from 'react'
import { ClipboardText, UsersThree } from '@phosphor-icons/react'
import { api } from '@/lib/api'
import type { User } from '@/types'
import {
  DataTable, EmptyState, LinkButton, Notice, PageHeader, Panel, SelectInput, StatusPill, Toolbar,
  type Column,
} from '@/components/admin/ui'

const roleLabel = (r: string) => (r === 'admin' ? 'Admin' : r === 'parent' ? 'Parent' : 'Learner')
const gradeRank = (g?: string) => (g === 'K' ? 0 : g ? Number(g) : -1)

const roleTheme: Record<string, { tint: string; deep: string }> = {
  learner: { tint: '#E3EFFB', deep: '#2B6CB0' },
  parent: { tint: '#DDF3F0', deep: '#0F6B5E' },
  admin: { tint: '#EFECF6', deep: '#5B3FA8' },
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')

  useEffect(() => {
    ;(async () => {
      try {
        setUsers((await api.admin.getUsers()) as User[])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load users.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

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
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-[14px] font-semibold"
            style={{ background: roleTheme[u.role]?.tint, color: roleTheme[u.role]?.deep }}
          >
            {(u.name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')}
          </span>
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
      render: (u) => <StatusPill tone={u.role === 'admin' ? 'neutral' : u.role === 'learner' ? 'info' : 'success'}>{roleLabel(u.role)}</StatusPill>,
    },
    {
      key: 'grade',
      header: 'Grade',
      sortValue: (u) => gradeRank(u.grade),
      render: (u) => (u.grade ? <span className="tnum">{u.grade === 'K' ? 'Kindergarten' : `Grade ${u.grade}`}</span> : <span className="text-adm-muted">None</span>),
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
        ) : null,
    },
  ]

  return (
    <div className="adm-rise">
      <PageHeader title="Users" description="Everyone with an account on EduVibe." />
      {error && (
        <div className="mb-6">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}
      <Panel padded={false}>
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
