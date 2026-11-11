import { ReactNode, useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, CaretLeft, CaretRight, CaretUpDown } from '@phosphor-icons/react'
import { Skel } from './primitives'

export type Column<T> = {
  key: string
  header: string
  /** Value used for sorting. Omit to make the column unsortable. */
  sortValue?: (row: T) => string | number
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
  className?: string
  /** Hide below the lg breakpoint to keep phone tables readable. */
  hideOnSmall?: boolean
}

type Props<T> = {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  defaultSort?: { key: string; dir: 'asc' | 'desc' }
  pageSize?: number
  loading?: boolean
  empty?: ReactNode
  onRowClick?: (row: T) => void
  /** Rendered in the last column, right-aligned. */
  actions?: (row: T) => ReactNode
  caption: string
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  defaultSort,
  pageSize = 15,
  loading,
  empty,
  onRowClick,
  actions,
  caption,
}: Props<T>) {
  const [sort, setSort] = useState(defaultSort ?? null)
  const [page, setPage] = useState(0)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col?.sortValue) return rows
    const get = col.sortValue
    const out = [...rows].sort((a, b) => {
      const x = get(a)
      const y = get(b)
      return typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y))
    })
    return sort.dir === 'desc' ? out.reverse() : out
  }, [rows, columns, sort])

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  useEffect(() => setPage((p) => Math.min(p, pages - 1)), [pages])
  useEffect(() => setPage(0), [rows.length])
  const visible = sorted.slice(page * pageSize, page * pageSize + pageSize)

  const toggle = (key: string) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))

  if (!loading && rows.length === 0) return <>{empty}</>

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-adm-line text-[12px] uppercase tracking-[0.06em] text-adm-muted">
              {columns.map((c) => {
                const active = sort?.key === c.key
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={`px-4 py-3 font-medium ${c.align === 'right' ? 'text-right' : ''} ${c.hideOnSmall ? 'hidden lg:table-cell' : ''} ${c.className ?? ''}`}
                  >
                    {c.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggle(c.key)}
                        className={`press -mx-2 inline-flex items-center gap-1 rounded-md px-2 py-1 uppercase tracking-[0.06em] hover:text-brand-ink ${active ? 'text-brand-ink' : ''}`}
                      >
                        {c.header}
                        {active ? (
                          sort!.dir === 'asc' ? <ArrowUp size={12} weight="bold" /> : <ArrowDown size={12} weight="bold" />
                        ) : (
                          <CaretUpDown size={12} className="opacity-60" />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                )
              })}
              {actions && <th scope="col" className="w-12 px-4 py-3"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-adm-line last:border-0">
                    {columns.map((c) => (
                      <td key={c.key} className={`px-4 py-4 ${c.hideOnSmall ? 'hidden lg:table-cell' : ''}`}>
                        <Skel className="h-4 w-3/4" />
                      </td>
                    ))}
                    {actions && <td />}
                  </tr>
                ))
              : visible.map((row) => (
                  <tr
                    key={rowKey(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`border-b border-adm-line last:border-0 hover:bg-adm-surface ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={`px-4 py-3.5 align-middle ${c.align === 'right' ? 'text-right tnum' : ''} ${c.hideOnSmall ? 'hidden lg:table-cell' : ''} ${c.className ?? ''}`}
                      >
                        {c.render(row)}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-2 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                        {actions(row)}
                      </td>
                    )}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {!loading && pages > 1 && (
        <div className="flex items-center justify-between border-t border-adm-line px-4 py-3 text-[13px] text-adm-muted">
          <p className="tnum">
            {page * pageSize + 1} to {Math.min(sorted.length, page * pageSize + pageSize)} of {sorted.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="press rounded-lg p-2 hover:bg-brand-purple-10 disabled:opacity-30"
            >
              <CaretLeft size={16} />
            </button>
            <span className="tnum px-2">
              {page + 1} / {pages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="press rounded-lg p-2 hover:bg-brand-purple-10 disabled:opacity-30"
            >
              <CaretRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
