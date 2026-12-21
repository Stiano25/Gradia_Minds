const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  for (const s of ['round-strong','round-mixed','round-tough']) {
    await p.goto('http://localhost:5199/dev/player-preview?s='+s, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500)
    await p.screenshot({ path: '/tmp/h/rd-'+s+'.png' })
  }
  await b.close()
})()
