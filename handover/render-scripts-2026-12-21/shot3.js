const { chromium } = require('playwright')
const [,, node, out, w, h, mode] = process.argv
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  await p.addInitScript(() => { sessionStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Amani', role: 'learner' })); sessionStorage.setItem('profileToken', 'x'); sessionStorage.setItem('token', 'x') })
  await p.route('**/api/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ access: { allowed: true }, data: [], success: true }) }))
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.goto('http://localhost:5199/learner/player/' + node, { waitUntil: 'networkidle' })
  await p.waitForTimeout(600)
  let i = 0
  const shot = async (t) => { await p.waitForTimeout(700); await p.screenshot({ path: `${out}-${i++}-${t}.png` }) }
  const click = async (n) => p.getByRole('button', { name: n }).first().click({ timeout: 12000 })
  await click('Start'); await p.waitForTimeout(500)
  await p.evaluate(() => { location.hash = '#end'; window.dispatchEvent(new Event('hashchange')) })
  await p.waitForTimeout(500)
  await click('Your turn'); await click('All clear')
  const gcd = (a, b) => b ? gcd(b, a % b) : a
  const solve = async (wrong) => {
    const txt = await p.locator('.tl-prompt').innerText()
    const m = txt.match(/(\d+(?:\s*:\s*\d+)+)/)
    if (!m) return wrong ? '1 and 1' : '1 and 5'
    const nums = m[1].split(':').map(x => +x.trim())
    const g = nums.reduce(gcd)
    return wrong ? '1 and 1' : nums.map(n => n / g).join(' and ')
  }
  await p.locator('.tl-answer').fill('3 and 10'); await click('Check'); await click('Quite sure'); await click('Continue')
  await shot('q')
  await p.locator('.tl-answer').fill(await solve(false)); await click('Check'); await shot('right')
  const nx = p.locator('.tl-yes-next').first(); await nx.click(); await p.waitForTimeout(500)
  await shot('q2')
  await p.locator('.tl-answer').fill(await solve(true)); await click('Check'); await shot('wrong')
  await click('Try again'); await shot('retry')
  await b.close()
})()
