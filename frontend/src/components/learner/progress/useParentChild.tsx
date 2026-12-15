import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { api } from '@/lib/api'
import type { ParentChild } from '@/types'
import { StatePanel } from './StatePanel'

/** One child order for Home, Progress and Tips: oldest first, then by name. */
export const sortChildren = (children: ParentChild[]) =>
  [...children].sort((a, b) => {
    const aYear = a.birthYear ?? null
    const bYear = b.birthYear ?? null
    if (aYear !== bYear) {
      if (aYear == null) return 1
      if (bYear == null) return -1
      return aYear - bYear
    }
    if (aYear != null) {
      const aMonth = a.birthMonth ?? 0
      const bMonth = b.birthMonth ?? 0
      if (aMonth !== bMonth) return aMonth - bMonth
    }
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) ||
      a.id.localeCompare(b.id)
  })

const STORAGE_KEY = 'gradia_parent_selected_child'

/** For a parent on the Progress and Recommendations pages: their linked children and which one is shown. */
export const useParentChildren = (enabled: boolean) => {
  const [children, setChildren] = useState<ParentChild[]>([])
  const [childId, setChildId] = useState<string | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    if (!enabled) return
    setLoading(true)
    setFailed(false)
    try {
      const { children: unsorted } = await api.parent.getChildren()
      const list = sortChildren(unsorted)
      setChildren(list)
      const saved = sessionStorage.getItem(STORAGE_KEY)
      setChildId(list.find((c) => c.id === saved)?.id ?? list[0]?.id ?? null)
    } catch (error) {
      console.error('Failed to load children:', error)
      setFailed(true)
    }
    setLoading(false)
  }, [enabled])

  useEffect(() => {
    void load()
  }, [load])

  const select = (id: string) => {
    sessionStorage.setItem(STORAGE_KEY, id)
    setChildId(id)
  }

  return { children, child: children.find((c) => c.id === childId) ?? null, select, loading, failed, reload: load }
}

export const ChildPicker = ({ children, selectedId, onSelect }: { children: ParentChild[]; selectedId: string | null; onSelect: (id: string) => void }) =>
  children.length > 1 ? (
    <div className="ls-top" role="group" aria-label="Choose a child">
      {children.map((c) => (
        <button key={c.id} type="button" className="ls-ghost" aria-pressed={c.id === selectedId} onClick={() => onSelect(c.id)}>
          {c.name}
        </button>
      ))}
    </div>
  ) : null

export const NoChildrenPanel = () => (
  <StatePanel
    icon={Users}
    title="No children yet"
    text="Add a child to see their progress."
    action={
      <Link to="/parent" className="ls-ghost">
        Go to parent dashboard
      </Link>
    }
  />
)
