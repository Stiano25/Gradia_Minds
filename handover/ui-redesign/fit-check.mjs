// Screenshot helper for the running app. No dependencies: drives Microsoft Edge over the Chrome DevTools Protocol.
//
// Usage:
//   node capture.mjs <name1:/path1> <name2:/path2> ... [--login=learner|parent|none] [--wait=<seconds>]
//
// Examples:
//   node capture.mjs login:/login signup:/signup --login=none
//   node capture.mjs home:/learner badges:/learner/badges --login=learner
//   node capture.mjs parent:/parent settings:/parent/settings --login=parent
//
// Output: screens/<name>-laptop.png (1280x800) and screens/<name>-phone.png (390x844 @2x, mobile UA).
// Login credentials come from handover/test-learner.txt and are never printed.

import { spawn, spawnSync } from 'node:child_process'
import { readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = 'http://localhost:5173'
const PORT = Number(process.env.CAPTURE_PORT || 9471)
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const SCRATCH = 'C:\\Users\\ADMIN\\AppData\\Local\\Temp\\claude\\s\\481163820390\\scratchpad'
const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, 'screens')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const fail = (msg) => {
  throw new Error(msg)
}

// ---------- CDP client ----------
class Cdp {
  constructor(ws) {
    this.ws = ws
    this.id = 0
    this.pending = new Map()
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString())
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject, method } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        if (msg.error) reject(new Error(`CDP ${method} failed: ${msg.error.message}`))
        else resolve(msg.result)
      }
    })
  }
  send(method, params = {}) {
    const id = ++this.id
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP ' + method + ' timed out')) }, 20000)
      this.pending.set(id, { resolve: (v) => { clearTimeout(t); resolve(v) }, reject: (e) => { clearTimeout(t); reject(e) }, method })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.exceptionDetails) fail('Page script error')
    return r.result.value
  }
}

// ---------- browser ----------
let edge = null
let profileDir = null

function killEdge() {
  if (edge && edge.pid) spawnSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' })
  edge = null
  if (profileDir) {
    for (let i = 0; i < 3; i++) {
      try {
        rmSync(profileDir, { recursive: true, force: true })
        break
      } catch {
        spawnSync('ping', ['-n', '2', '127.0.0.1'], { stdio: 'ignore' })
      }
    }
  }
}

async function startEdge() {
  profileDir = join(SCRATCH, `edge-profile-${Date.now()}`)
  mkdirSync(profileDir, { recursive: true })
  edge = spawn(
    EDGE,
    [
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profileDir}`,
      '--headless=new',
      '--no-first-run',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  edge.on('error', () => {})
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
      if (page) return page.webSocketDebuggerUrl
    } catch {}
    await sleep(500)
  }
  return fail('Edge did not start (debug port 9333 not reachable)')
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', () => reject(new Error('Could not connect to Edge DevTools')), { once: true })
  })
  return new Cdp(ws)
}

async function waitReady(cdp, timeoutMs = 30000) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    try {
      if ((await cdp.eval('document.readyState')) === 'complete') return
    } catch {}
    await sleep(250)
  }
  fail('Page did not finish loading')
}


const STATES = ['right','right3','streak5','streak10','close','close-round','close-whole','check-right','check-wrong','wrong-lead','wrong-plain','answer-typed','choices','round','summary','summary-ask','notes','show','intro','save','prob-saving','prob-offline','prob-online','leave']
const SIZES = [[360,640],[390,844]]
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null
const onlySize = process.argv[3] || null

const PROBE = `(() => {
  const out = { doc: document.documentElement.scrollHeight, body: document.body.scrollHeight, ih: innerHeight, iw: innerWidth, sw: document.documentElement.scrollWidth, scrollers: [], bottom: 0 }
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1)
      out.scrollers.push((el.className && el.className.toString().slice(0,50)) + ' ' + el.scrollHeight + '>' + el.clientHeight)
  }
  for (const el of document.querySelectorAll('.tl-root.fixed, .tl-root.fixed > div')) {
    if (el.scrollHeight > el.clientHeight + 1) out.scrollers.push('clip:' + el.className.toString().slice(0,30) + ' ' + el.scrollHeight + '>' + el.clientHeight)
  }
  let max = 0
  for (const b of document.querySelectorAll('button, a.tl-exit')) {
    const r = b.getBoundingClientRect()
    if (r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden') max = Math.max(max, r.bottom)
  }
  out.bottom = Math.round(max)
  return out
})()`

async function main() {
  mkdirSync(OUT, { recursive: true })
  const wsUrl = await startEdge()
  const cdp = await connect(wsUrl)
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
  // Final states, no animation in flight, so sheets and notes are measured where they come to rest.
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  let allOk = true
  for (const [w, h] of SIZES) {
    if (onlySize && onlySize !== w + 'x' + h) continue
    await cdp.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1' })
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true })
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    for (const s of STATES) {
      if (only && !only.includes(s)) continue
      for (let k = 0; ; k++) {
        try {
          await cdp.send('Page.navigate', { url: BASE + '/dev/player-preview?s=' + s })
          await sleep(300)
          await waitReady(cdp, 15000)
          break
        } catch (e) { if (k >= 2) throw e; console.log('retry load ' + s) }
      }
      await sleep(1200)
      let r, ok
      for (let k = 0; k < 4; k++) {
        r = await cdp.eval(PROBE)
        ok = r.doc <= r.ih && r.scrollers.length === 0 && r.bottom <= r.ih && r.sw <= r.iw
        if (ok) break
        await sleep(800)
      }
      if (!ok) allOk = false
      console.log((ok ? 'PASS ' : 'FAIL ') + s.padEnd(12) + w + 'x' + h + ' doc=' + r.doc + ' ih=' + r.ih + ' btnBottom=' + r.bottom + ' sw=' + r.sw + ' scrollers=' + JSON.stringify(r.scrollers))
      const shotr = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true })
      writeFileSync(join(OUT, 'fit-' + s + '-' + w + 'x' + h + '.png'), Buffer.from(shotr.data, 'base64'))
    }
  }
  try { cdp.ws.close() } catch {}
  console.log(allOk ? 'ALL PASS' : 'SOME FAIL')
}
let code = 0
try { await main() } catch (e) { console.error('fit failed: ' + e.message); code = 1 }
killEdge()
process.exit(code)
