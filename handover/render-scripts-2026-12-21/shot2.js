const { chromium } = require('playwright')
const [,, node, out, w, h, ...steps] = process.argv
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  await p.addInitScript(() => {
    sessionStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Amani', role: 'learner' }))
    sessionStorage.setItem('profileToken', 'x'); sessionStorage.setItem('token', 'x')
  })
  await p.route('**/api/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ access: { allowed: true }, data: [], success: true }) }))
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.goto('http://localhost:5199/learner/player/' + node, { waitUntil: 'networkidle' })
  await p.waitForTimeout(1800)
  let i = 0
  const shot = async (tag) => { await p.waitForTimeout(700); await p.screenshot({ path: `${out}-${i++}${tag ? '-' + tag : ''}.png` }) }
  await shot('start')
  for (const s of steps) {
    try {
      if (s.startsWith('k:')) { for (const ch of s.slice(2)) await p.locator('.tl-pad-btn', { hasText: new RegExp('^' + ch + '$') }).first().click({ timeout: 12000 }) }
      else if (s.startsWith('f:')) { await p.locator('.tl-answer').fill(s.slice(2)) }
      else if (s.startsWith('x:')) { await p.getByRole('button', { name: s.slice(2), exact: true }).first().click({ timeout: 12000 }) }
      else if (s.startsWith('t:')) { await p.locator('.tl-base.tap, .tl-idx.tap, .tl-op.tap').nth(+s.slice(2)).click({ timeout: 12000 }) }
      else if (s.startsWith('back:')) { for (let q = 0; q < +s.slice(5); q++) { await p.getByRole('button', { name: 'Back' }).first().click({ timeout: 5000 }); await p.waitForTimeout(300) } }
      else if (s === 'jumpend2') { await p.evaluate(() => { location.hash = '#end'; window.dispatchEvent(new Event('hashchange')) }) }
      else if (s === 'jumpend') { await p.evaluate(() => { location.hash = '#end'; window.dispatchEvent(new Event('hashchange')) }); await p.getByRole('button', { name: 'Back' }).first().click({ timeout: 2000 }).catch(() => {}) }
      else await p.getByRole('button', { name: s }).first().click({ timeout: 12000 })
    } catch (e) { console.log('no', s) }
    await shot(s.replace(/[^a-z0-9]/gi, ''))
  }
  await b.close()
})()
