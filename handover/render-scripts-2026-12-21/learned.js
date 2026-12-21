const { chromium } = require('playwright')
const fs = require('fs')
const [,, scenario, w, h, out] = process.argv
const D = JSON.parse(fs.readFileSync('/home/user/EduVibe-Ke/frontend/public/player-data/RATIO-8.01.json', 'utf8'))
const qs = []
for (const b of Object.values(D.bands)) qs.push(...b)
qs.push(...D.weDo, D.youDoCheck)
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const F = 'Ratio, rates, proportion, percentages'
const L = (nodeId, title, o = {}) => ({ nodeId, title, grade: '8', familyId: 'RATIO', familyName: F, isRecommended: false, inProgress: false, started: false, mastered: false, prerequisites: [], ...o })
let learnedNow = false
const lessons = () => {
  const others = scenario === 'deck' ? { started: true, mastered: true } : {}
  return [
    L('RATIO-8.00', 'Earlier ratio lesson', { started: true, mastered: true }),
    L('RATIO-8.01', 'Express a ratio in simplest form', learnedNow ? { started: true, inProgress: false } : {}),
    L('RATIO-8.02', 'Express a fraction as a ratio', others),
    L('RATIO-8.03', 'Compare ratios', others),
  ]
}
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  await p.addInitScript(() => {
    sessionStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Amani', role: 'learner', grade: '8' }))
    sessionStorage.setItem('profileToken', 'x'); sessionStorage.setItem('token', 'x')
  })
  await p.route('**/api/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ access: { allowed: true }, data: [], success: true, saved: [], rejected: [] }) }))
  let cat = 0
  await p.route('**/api/learner/lesson-catalog**', r => { cat++; console.log('catalog call', cat, 'learnedNow', learnedNow); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ownGrade: '8', grades: ['7','8','9'], lessons: lessons(), recommendedNodeId: 'RATIO-8.01' }) }) })
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.goto('http://localhost:5199/learner/player/RATIO-8.01', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1500)
  const click = async (name) => { const l = p.getByRole('button', { name, exact: true }).first(); if (await l.isVisible().catch(() => false)) { await l.click({ timeout: 3000 }).catch(() => {}); return true } return false }
  await click('Start')
  await p.waitForTimeout(600)
  await p.evaluate(() => { location.hash = '#end'; window.dispatchEvent(new Event('hashchange')) })
  let i = 0, shots = 0
  for (let n = 0; n < 80; n++) {
    await p.waitForTimeout(450)
    const body = norm(await p.evaluate(() => document.body.innerText))
    if (/Back to lessons/.test(body) && /(Start round|Show me)/.test(body)) break
    const ans = p.locator('.tl-answer')
    if (await ans.isVisible().catch(() => false)) {
      const q = qs.find((x) => x.prompt && body.includes(norm(x.prompt.split('\n')[0]).slice(0, 60)))
      if (q) { if (await ans.isEnabled().catch(() => false)) { await ans.fill(q.answer, { timeout: 2000 }).catch(() => {}); await p.waitForTimeout(150) } } else console.log('no q match', body.slice(0, 120))
    }
    let did = false
    for (const nm of ['Check', 'Quite sure', 'Continue', 'Next', 'See results', 'Your turn', 'All clear', 'Skip']) { if (await click(nm)) { did = true; break } }
    if (!did) { const t = p.locator('.tl-base.tap, .tl-idx.tap, .tl-op.tap').first(); if (await t.isVisible().catch(() => false)) await t.click().catch(() => {}) }
  }
  learnedNow = true
  await p.waitForTimeout(500)
  await p.screenshot({ path: `${out}-1rounddone.png` })
  await p.waitForTimeout(6000)
  await p.screenshot({ path: `${out}-1rounddone-later.png` })
  console.log('body', (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 300))
  await p.getByRole('button', { name: /Back to lessons/ }).first().click()
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `${out}-2learned.png` })
  const sec = p.getByRole('button', { name: 'Start the next lesson' })
  console.log('secondary visible', await sec.isVisible().catch(() => false))
  await p.getByRole('button', { name: 'Add to my deck' }).click().catch((e) => console.log('add fail'))
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `${out}-3after.png` })
  console.log('url', p.url())
  await b.close()
})()
