/** Chart exports: PNG from the chart's own SVG, CSV from its data, and a one-page printable report. No child names anywhere. */

const download = (name: string, blob: Blob) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export const downloadCsv = (name: string, rows: Record<string, unknown>[]) => {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const text = [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n')
  download(`${slug(name)}.csv`, new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }))
}

/** Draws title + the chart SVG + footer onto a white canvas at 2x so it is sharp on slides and posters. */
export const downloadPng = async (name: string, host: HTMLElement, footer: string) => {
  const svg = host.querySelector('svg.recharts-surface') as SVGSVGElement | null
  if (!svg) return
  const { width, height } = svg.getBoundingClientRect()
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  const xml = new XMLSerializer().serializeToString(clone)
  const img = new Image()
  await new Promise<void>((ok, bad) => {
    img.onload = () => ok()
    img.onerror = () => bad(new Error('Could not draw chart'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`
  })
  const pad = 28, head = 56, foot = 40, scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = (width + pad * 2) * scale
  canvas.height = (height + head + foot + pad) * scale
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#5B3FA8'
  ctx.font = '700 20px Outfit, Lexend, sans-serif'
  ctx.fillText(name, pad, pad + 14)
  ctx.drawImage(img, pad, head, width, height)
  ctx.fillStyle = '#6B6780'
  ctx.font = '12px Lexend, sans-serif'
  ctx.fillText(footer, pad, height + head + 26)
  await new Promise<void>((ok) =>
    canvas.toBlob((b) => {
      if (b) download(`${slug(name)}.png`, b)
      ok()
    }, 'image/png')
  )
}

export type ReportInput = {
  org: string
  demo: boolean
  filterText: string
  kpis: { label: string; value: string }[]
  bars: { title: string; items: { label: string; value: number; text: string }[] }[]
  notes: string[]
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Opens a one-page A4 report in a new window and starts printing (choose "Save as PDF"). */
export const printReport = (r: ReportInput) => {
  const w = window.open('', '_blank', 'width=900,height=1200')
  if (!w) return false
  const bar = (it: { label: string; value: number; text: string }) =>
    `<div class="row"><span class="l">${esc(it.label)}</span><span class="b"><i style="width:${Math.max(0, Math.min(100, it.value))}%"></i></span><span class="t">${esc(it.text)}</span></div>`
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.org)} learning report</title><style>
@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Lexend,Arial,sans-serif;color:#1E1B2E;margin:0;font-size:11px}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #5B3FA8;padding-bottom:8px;margin-bottom:12px}
h1{font-size:22px;margin:0;color:#5B3FA8}h2{font-size:13px;margin:14px 0 6px}.sub{color:#6B6780}
.demo{background:#F5A524;color:#1E1B2E;font-weight:700;padding:3px 8px;border-radius:6px;display:inline-block;margin-top:4px}
.k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.k div{background:#EFECF6;border-radius:10px;padding:8px}
.k b{display:block;font-size:20px;color:#5B3FA8}.row{display:grid;grid-template-columns:150px 1fr 70px;gap:8px;align-items:center;margin:3px 0}
.b{background:#EFECF6;height:10px;border-radius:5px;overflow:hidden}.b i{display:block;height:100%;background:#5B3FA8}
.t{text-align:right}.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}ul{margin:4px 0 0;padding-left:16px}footer{margin-top:14px;color:#6B6780;font-size:10px;border-top:1px solid #E3DEF1;padding-top:6px}
</style></head><body><header><div><h1>${esc(r.org)}</h1><div class="sub">Learning report · ${esc(r.filterText)} · ${new Date().toLocaleDateString('en-KE', { dateStyle: 'long' })}</div>${r.demo ? '<div class="demo">DEMO DATA, not real children</div>' : ''}</div><div class="sub">EduVibe Ke</div></header>
<div class="k">${r.kpis.map((k) => `<div><b>${esc(k.value)}</b>${esc(k.label)}</div>`).join('')}</div>
<div class="cols">${r.bars.map((g) => `<section><h2>${esc(g.title)}</h2>${g.items.map(bar).join('')}</section>`).join('')}</div>
<h2>Notes</h2><ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
<footer>No child names are included. Learners are counted, never listed. Probabilities are estimates from the BKT model, not guarantees.</footer>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`)
  w.document.close()
  return true
}
