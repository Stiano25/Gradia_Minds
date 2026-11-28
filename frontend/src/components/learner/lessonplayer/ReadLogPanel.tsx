import { useEffect, useState } from 'react'
import { exportJson, labelRows } from '@/pages/learner/player/readLog'

/** Review-only panel for the reading-first pilot. Open it by adding #readlog to the player address. Learners never see a link to it. */
export function ReadLogGate() {
  const [on, setOn] = useState(() => typeof location !== 'undefined' && location.hash === '#readlog')
  useEffect(() => {
    const h = () => setOn(location.hash === '#readlog')
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return on ? <ReadLogPanel onClose={() => { history.replaceState(null, '', location.pathname + location.search); setOn(false) }} /> : null
}

function ReadLogPanel({ onClose }: { onClose: () => void }) {
  const rows = labelRows()
  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `readlog-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(a.href)
  }
  const th = 'border-b border-gray-300 px-2 py-1 text-left font-semibold'
  const td = 'border-b border-gray-100 px-2 py-1'
  return (
    <div className="fixed inset-0 z-[300] overflow-auto bg-white p-4 font-sans text-sm text-[#14111F]" data-testid="readlog">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold">Reading log (review only)</h1>
        <button type="button" className="rounded-lg bg-[#05BE55] px-3 py-2 font-semibold text-white" onClick={download}>
          Export JSON
        </button>
        <button type="button" className="rounded-lg border border-gray-300 px-3 py-2" onClick={onClose}>
          Close
        </button>
        <span className="text-gray-500">{rows.length} rows. Stored in this browser only.</span>
      </div>
      <p className="mt-2 max-w-3xl text-gray-600">
        Labels are for review, not for the child. Rushing needs a lure answer, a fast tap against the child&apos;s own baseline, and a new or changed task type. A slow wrong answer is never rushing. Timing is ignored after a slow load or when the page went to the background.
      </p>
      <table className="mt-3 min-w-full border-collapse text-xs">
        <thead>
          <tr>
            {['Time', 'Session', 'Lesson', 'Screen', 'Kind', 'Lure', 'Twin', 'First tap (ms)', 'First answer', 'Wrong', 'Re-read shown', 'Hear', 'Key words', 'Helper', 'Timing', 'Label'].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td className={td}>{r.at.slice(11, 19)}</td>
              <td className={td}>{r.sid.slice(-4)}</td>
              <td className={td}>{r.lesson}</td>
              <td className={td}>{r.screenIdx + 1}: {r.screenId}</td>
              <td className={td}>{r.kind}</td>
              <td className={td}>{r.lure ? 'lure' : ''}</td>
              <td className={td}>{r.twin ? 'twin' : ''}</td>
              <td className={td}>{r.firstTapMs ?? ''}</td>
              <td className={td}>{r.first === 'none' ? '' : r.first}</td>
              <td className={td}>{r.wrong}</td>
              <td className={td}>{r.rereadShown}</td>
              <td className={td}>{r.hear}</td>
              <td className={td}>{r.gloss}</td>
              <td className={td}>{r.supervised ? 'helping' : ''}</td>
              <td className={td}>{r.slowLoad ? 'slow load' : r.hidden ? 'in background' : ''}</td>
              <td className={td}>{r.label === 'ok' ? '' : r.label}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="mt-3">No rows yet. Play a lesson, then reopen this panel.</p>}
    </div>
  )
}
