import { useRef, useState, type ReactNode } from 'react'
import { DownloadSimple, FileCsv } from '@phosphor-icons/react'
import { Panel } from '@/components/admin/ui'
import { downloadCsv, downloadPng } from './exporters'

/** A titled chart panel with PNG and CSV download. `footer` is stamped on the PNG (org, filters, demo label). */
export const ChartCard = ({
  title,
  help,
  csv,
  footer,
  children,
  className = '',
  empty,
}: {
  title: string
  help?: string
  csv?: Record<string, unknown>[]
  footer: string
  children: ReactNode
  className?: string
  empty?: boolean
}) => {
  const host = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const hasSvg = () => Boolean(host.current?.querySelector('svg.recharts-surface'))
  return (
    <Panel className={className}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          {help && <p className="mt-0.5 max-w-prose text-[13px] text-adm-muted">{help}</p>}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            disabled={busy || empty}
            onClick={async () => {
              if (!hasSvg()) return
              setBusy(true)
              try { await downloadPng(title, host.current!, footer) } finally { setBusy(false) }
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-brand-purple hover:bg-brand-purple-10 disabled:opacity-40"
            aria-label={`Download ${title} as PNG`}
          >
            <DownloadSimple size={15} aria-hidden /> PNG
          </button>
          <button
            type="button"
            disabled={empty || !csv?.length}
            onClick={() => csv && downloadCsv(title, csv)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-brand-purple hover:bg-brand-purple-10 disabled:opacity-40"
            aria-label={`Download ${title} data as CSV`}
          >
            <FileCsv size={15} aria-hidden /> CSV
          </button>
        </div>
      </div>
      <div ref={host}>
        {empty ? <p className="rounded-xl bg-brand-purple-10 px-4 py-8 text-center text-[14px] text-adm-muted">No data for these filters yet.</p> : children}
      </div>
    </Panel>
  )
}
