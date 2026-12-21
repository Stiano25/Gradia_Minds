const {chromium}=require('playwright');
(async()=>{const [topic,score,chip,tag]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noauto=true});await p.goto('file:///home/user/w/out/site/index.html');await p.waitForTimeout(600);
await p.evaluate(([t,s])=>window.__play('1a',t,+s),[topic,score]);const ph=p.locator('#c-1a .ph');await ph.scrollIntoViewIfNeeded();await p.waitForTimeout(9000);
await p.evaluate(c=>[...document.querySelectorAll('#c-1a .chip')].find(x=>new RegExp(c).test(x.textContent)).click(),chip);await p.waitForTimeout(1400);
for(let n=0;n<16;n++){
  const info=await p.evaluate(()=>{const w=document.querySelector('#c-1a .wk');const s=w.__s();return {done:!!s.done,tap:s.tap,r:s.check?s.check.r:null}});
  if(info.tap){await ph.screenshot({path:`/home/user/w/walk/${tag}-${String(n).padStart(2,'0')}a.png`});await p.evaluate(k=>document.querySelector(`#c-1a .wk [data-k="${k}"]`).click(),info.tap);await p.waitForTimeout(500)}
  if(info.r!=null){if(n===4&&tag.endsWith('q')){await p.evaluate(()=>document.querySelectorAll('#c-1a .wopts button')[0].click());await p.waitForTimeout(500);await ph.screenshot({path:`/home/user/w/walk/${tag}-${String(n).padStart(2,'0')}x.png`});await p.evaluate(()=>document.querySelector('#c-1a .wk .go').click());await p.waitForTimeout(400)}
    await p.evaluate(r=>document.querySelectorAll('#c-1a .wopts button')[r].click(),info.r);await p.waitForTimeout(500)}
  await p.waitForTimeout(400);await ph.screenshot({path:`/home/user/w/walk/${tag}-${String(n).padStart(2,'0')}.png`});
  if(info.done){await p.waitForTimeout(1800);await ph.screenshot({path:`/home/user/w/walk/${tag}-${String(n).padStart(2,'0')}z.png`});break}
  await p.evaluate(()=>document.querySelector('#c-1a .wk .go').click());await p.waitForTimeout(700);
}
console.log('errors',JSON.stringify(errs));await b.close()})();
