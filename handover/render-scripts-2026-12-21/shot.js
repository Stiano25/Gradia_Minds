const { chromium } = require('playwright')
const [,, node='RAT-7.05', out='/tmp/h/out', w='390', h='844', ...steps] = process.argv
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
  await p.waitForTimeout(800)
  await p.screenshot({ path: out + '-0.png' })
  let i = 1
  for (const s of steps) {
    try { await p.getByRole('button', { name: s }).first().click({ timeout: 3000 }) } catch (e) { console.log('no', s) }
    await p.waitForTimeout(600)
    await p.screenshot({ path: out + '-' + i++ + '.png' })
  }
  await b.close()
})()
