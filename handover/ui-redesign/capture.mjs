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
const PORT = Number(process.env.CAPTURE_PORT || 9333)
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const SCRATCH = 'C:\\Users\\ADMIN\\AppData\\Local\\Temp\\claude\\s\\655563795438\\scratchpad'
const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, 'screens')
const CREDS = join(HERE, '..', 'test-learner.txt')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const fail = (msg) => {
  throw new Error(msg)
}

// ---------- arguments ----------
const pages = []
let login = 'none'
let waitOverride = null
let hideSel = null
let clicks = []
for (const a of process.argv.slice(2)) {
  if (a.startsWith('--login=')) login = a.slice(8)
  else if (a.startsWith('--wait=')) waitOverride = Number(a.slice(7))
  else if (a.startsWith('--hide=')) hideSel = a.slice(7)
  else if (a.startsWith('--click=')) clicks = a.slice(8).split('|').filter(Boolean)
  else {
    const i = a.indexOf(':')
    if (i < 1 || !a.slice(i + 1).startsWith('/')) fail(`Bad page argument "${a}". Use name:/path`)
    pages.push({ name: a.slice(0, i), path: a.slice(i + 1) })
  }
}
if (!['learner', 'parent', 'none'].includes(login)) fail('--login must be learner, parent or none')
if (waitOverride !== null && !(waitOverride >= 0)) fail('--wait must be a number of seconds')
if (pages.length === 0) fail('Usage: node capture.mjs <name:/path> ... [--login=learner|parent|none] [--wait=<seconds>]')

function readCreds() {
  const text = readFileSync(CREDS, 'utf8')
  const get = (label) => {
    const m = text.match(new RegExp(`^${label}:\\s*(.+?)\\s*$`, 'mi'))
    return m ? m[1] : null
  }
  const child = text.match(/^Child:\s*(.+?)\s*\(Grade\s*\d+\)/mi)
  const creds = {
    email: get('Email'),
    password: get('Password'),
    parentPin: get('Parent PIN'),
    childPin: get('Child PIN'),
    childName: child ? child[1] : null,
  }
  for (const [k, v] of Object.entries(creds)) if (!v) fail(`Missing "${k}" in test-learner.txt`)
  return creds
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
      this.pending.set(id, { resolve, reject, method })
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

// ---------- helpers ----------
let defaultUA = ''

async function setViewport(cdp, kind) {
  if (kind === 'phone') {
    await cdp.send('Emulation.setUserAgentOverride', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    })
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    })
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  } else {
    await cdp.send('Emulation.setUserAgentOverride', { userAgent: defaultUA })
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
  }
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

async function goto(cdp, path) {
  await cdp.send('Page.navigate', { url: BASE + path })
  await sleep(300)
  await waitReady(cdp)
}

async function waitPath(cdp, prefix, timeoutMs = 30000) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    try {
      const p = await cdp.eval('location.pathname')
      if (p === prefix || p.startsWith(prefix + '/')) return
    } catch {}
    await sleep(300)
  }
  fail(`Did not reach ${prefix}`)
}

async function waitFor(cdp, expression, what, timeoutMs = 20000) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    try {
      if (await cdp.eval(expression)) return
    } catch {}
    await sleep(250)
  }
  fail(`Timed out waiting for ${what}`)
}

async function typeInto(cdp, selector, text) {
  const ok = await cdp.eval(
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.focus(); if (el.select) el.select(); return true })()`,
  )
  if (!ok) fail(`Field not found: ${selector}`)
  await cdp.send('Input.insertText', { text })
}

async function clickButtonByText(cdp, matchSrc, what) {
  // matchSrc is a JS expression of (text) => boolean, as a source string
  const expr = `(() => {
    const test = ${matchSrc};
    const b = [...document.querySelectorAll('button')].find((x) => test((x.innerText || '').trim()));
    if (!b) return false; b.click(); return true })()`
  await waitFor(cdp, expr.replace('b.click(); return true', 'return true'), what)
  await cdp.eval(expr)
}

async function doLogin(cdp, creds, mode) {
  await setViewport(cdp, 'laptop')
  await goto(cdp, '/login')
  await waitFor(cdp, `!!document.querySelector('input[type=email]')`, 'login form')
  await typeInto(cdp, 'input[type=email]', creds.email)
  await typeInto(cdp, 'input[type=password]', creds.password)
  const clicked = await cdp.eval(
    `(() => { const b = document.querySelector('form button[type=submit]'); if (b) { b.click(); return true } return false })()`,
  )
  if (!clicked) fail('Login submit button not found')
  await waitPath(cdp, '/profiles')
  await waitFor(cdp, `document.querySelectorAll('button').length > 2 && !document.querySelector('[aria-busy=true]')`, 'profiles to load')
  await sleep(800)

  if (mode === 'parent') {
    await clickButtonByText(cdp, `(t) => t.split('\\n').pop().trim() === 'Parent'`, 'parent tile')
    await waitFor(cdp, `!!document.querySelector('input[aria-label=PIN]')`, 'PIN screen')
    await typeInto(cdp, 'input[aria-label=PIN]', creds.parentPin)
    await waitPath(cdp, '/parent')
  } else {
    await clickButtonByText(cdp, `(t) => t.includes(${JSON.stringify(creds.childName)})`, 'child tile')
    await waitFor(cdp, `!!document.querySelector('input[aria-label=PIN]')`, 'PIN screen')
    await typeInto(cdp, 'input[aria-label=PIN]', creds.childPin)
    await waitPath(cdp, '/learner')
  }
  await sleep(1500)
}

async function shot(cdp, file) {
  if (hideSel) await cdp.eval(`document.querySelectorAll(${JSON.stringify(hideSel)}).forEach(e => e.style.display = 'none')`)
  const r = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true })
  writeFileSync(file, Buffer.from(r.data, 'base64'))
}

// ---------- main ----------
async function main() {
  try {
    const res = await fetch(BASE, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) fail(`Dev server at ${BASE} returned ${res.status}`)
  } catch (e) {
    fail(`Dev server not reachable at ${BASE}`)
  }

  const creds = login === 'none' ? null : readCreds()
  mkdirSync(OUT, { recursive: true })

  const wsUrl = await startEdge()
  const cdp = await connect(wsUrl)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  const ver = await cdp.send('Browser.getVersion')
  defaultUA = ver.userAgent.replace('HeadlessChrome', 'Chrome')

  if (creds) await doLogin(cdp, creds, login)

  const saved = []
  for (const p of pages) {
    const isHome = p.path === '/learner' || p.path === '/learner/'
    const waitSec = waitOverride !== null ? waitOverride : isHome ? 9 : 2.5
    for (const kind of ['laptop', 'phone']) {
      await setViewport(cdp, kind)
      await goto(cdp, p.path)
      await sleep(waitSec * 1000)
      for (const text of clicks) {
        const ok = await cdp.eval(
          `(() => { const b = [...document.querySelectorAll('button')].find((x) => x.getClientRects().length > 0 && (x.innerText || '').includes(${JSON.stringify(text)})); if (!b) return false; b.click(); return true })()`,
        )
        if (!ok) {
          const seen = await cdp.eval(`[...document.querySelectorAll('button')].map((x) => (x.innerText || '').trim()).filter(Boolean).join(' | ') + ' @ ' + location.pathname`)
          console.warn(`Button not found to click: ${text} (${kind}; buttons: ${seen})`)
          continue
        }
        await sleep(1200)
      }
      const file = join(OUT, `${p.name}-${kind}.png`)
      await shot(cdp, file)
      saved.push(file)
    }
  }
  try {
    cdp.ws.close()
  } catch {}
  for (const f of saved) console.log(f)
}

let code = 0
try {
  await main()
} catch (e) {
  console.error(`capture failed: ${e.message}`)
  code = 1
}
killEdge()
process.exit(code)
