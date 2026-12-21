const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[390,844],[360,800]]){
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///tmp/p2/index.html');await p.waitForTimeout(2000);
const chk=async(tag)=>{await p.waitForTimeout(1200);const ph=await p.$('#phone');await ph.screenshot({path:`/tmp/p2/${tag}-${w}.png`});
 const r=await p.evaluate(()=>{const ph=document.getElementById('phone').getBoundingClientRect();const o=[];
  for(const e of document.querySelectorAll('#phone *')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>ph.right+1)o.push('offX:'+(e.textContent||'').trim().slice(0,20));if(r.bottom>ph.bottom+1&&!e.closest('.hi'))o.push('below:'+(e.textContent||'').trim().slice(0,20))}
  return [...new Set(o)].slice(0,8)});if(r.length)console.log(tag,w,JSON.stringify(r))};
for(const idle of [0,1]){await p.click(`#tog [data-i="${idle}"]`);await chk('home'+idle)}
await p.click('#tog [data-i="0"]');await p.click('#phone [data-kid="Zuri"]');await chk('zuri');await p.click('#phone [data-kid="Amani"]');
await p.waitForTimeout(500);await p.click('#phone .pace');await chk('pace');
await p.click('#reset');await p.waitForTimeout(400);await p.click('#phone .all');await chk('all');
await p.click('#reset');await p.waitForTimeout(400);await p.click('#phone .btn2');await chk('tog');
await p.close()}
console.log('errors',errs);await b.close()})();
