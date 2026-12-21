const { chromium } = require('playwright')
const [,, w, h, out] = process.argv
const L = (nodeId, title, familyId, familyName, o = {}) => ({ nodeId, title, grade: '8', familyId, familyName, isRecommended: false, inProgress: false, mastered: false, prerequisites: [], ...o })
const lessons = [
  L('r1','Express a ratio in simplest form','RATIO','Ratio, rates, proportion, percentages',{mastered:true}),
  L('r2','Express a fraction as a ratio and a ratio as a fraction','RATIO','Ratio, rates, proportion, percentages',{mastered:true}),
  L('r3','Compare ratios','RATIO','Ratio, rates, proportion, percentages',{isRecommended:true,prerequisites:[{nodeId:'f1',title:'Compare fractions'}]}),
  L('r4','Identify and work out rates','RATIO','Ratio, rates, proportion, percentages'),
  L('r5','Divide a quantity in a given ratio','RATIO','Ratio, rates, proportion, percentages'),
  L('r6','Increase or decrease a quantity in a given ratio','RATIO','Ratio, rates, proportion, percentages'),
  ...[1,2,3,4].map(i=>L('i'+i,'Integers lesson '+i,'INT','Integers',{mastered:true})),
  L('f1','Compare fractions','FRAC','Fractions',{mastered:true}), L('f2','Combined operations','FRAC','Fractions'), L('f3','Fractions of quantities','FRAC','Fractions'),
  L('p1','Squares and roots','POW','Powers and roots',{mastered:true}), L('p2','Cubes','POW','Powers and roots',{mastered:true}),
  ...[1,2,3,4,5,6,7].map(i=>L('d'+i,'Decimal lesson '+i,'DEC','Decimals')),
]
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  await p.addInitScript(() => {
    sessionStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Amani', role: 'learner', grade: '8' }))
    sessionStorage.setItem('profileToken', 'x'); sessionStorage.setItem('token', 'x')
  })
  await p.route('**/api/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ access: { allowed: true }, data: [], success: true }) }))
  await p.route('**/api/learner/lesson-catalog**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ownGrade: '8', grades: ['7','8','9'], lessons, recommendedNodeId: 'r3' }) }))
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.goto('http://localhost:5199/learner/lessons', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1500)
  const ov = () => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  await p.screenshot({ path: `${out}-1list.png` }); console.log('overflow list', await ov())
  await p.locator('.ld-deck').first().click(); await p.waitForTimeout(800)
  await p.screenshot({ path: `${out}-2deck.png` })
  await p.getByRole('button', { name: /^Start Compare ratios/ }).click(); await p.waitForTimeout(800)
  await p.screenshot({ path: `${out}-3pre.png` }); console.log('overflow pre', await ov())
  await b.close()
})()
