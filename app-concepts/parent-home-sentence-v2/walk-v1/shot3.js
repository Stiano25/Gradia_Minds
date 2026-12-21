const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[390,844],[360,800]]){
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/user/wt/index.html');await p.waitForTimeout(1500);
const sh=async(tag,wait)=>{await p.waitForTimeout(wait||700);const ph=await p.$('#phone');await ph.screenshot({path:`/home/user/wt/shots/${tag}-${w}.png`});
 const r=await p.evaluate(()=>{const ph=document.getElementById('phone').getBoundingClientRect();const o=[];
  for(const e of document.querySelectorAll('#phone *')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>ph.right+1)o.push('offX:'+(e.textContent||'').trim().slice(0,20));if(r.bottom>ph.bottom+1&&!e.closest('.hi'))o.push('below:'+(e.textContent||'').trim().slice(0,20))}
  return [...new Set(o)].slice(0,8)});if(r.length)console.log(tag,w,JSON.stringify(r))};
const click=async s=>{await p.waitForTimeout(450);await p.click('#phone '+s)};
const reset=async()=>{await p.click('#reset');await p.waitForTimeout(500)};
const nxt=async()=>{await click('[data-w="next"]')};
await sh('home');
// frac
await click('[data-go="guide:maths"]');await sh('frac-st0');
await nxt();await sh('frac-st1',2600);
await nxt();await sh('frac-st2-before');
await click('[data-opt="a"]');await sh('frac-st2-wrong',400);
await click('[data-opt="b"]');await sh('frac-st2-right',500);
await nxt();await sh('frac-st3',2600);
await nxt();await sh('frac-st4');
await click('[data-w="ask"]');await sh('ask');
await click('[data-w="done"]');await sh('walkend');
await reset();
// together from remind later
await click('[data-go="guide:maths"]');await nxt();await nxt();await click('[data-opt="b"]');await nxt();await nxt();
await click('[data-w="later"]');await sh('together');
await click('[data-setgo]');await sh('walkend-set');
await reset();
// int
await click('[data-go="guide:maths"]');await nxt();await nxt();await click('[data-opt="b"]');await nxt();await nxt();
await click('[data-w="later"]');await click('[data-setgo]');await p.waitForTimeout(500);
await click('[data-w="nextles"]');await sh('int-st0');
await nxt();await sh('int-st1');await nxt();await sh('int-st2');
await reset();
// eng
await click('[data-go="guide:eng"]');await nxt();await sh('eng-st1',2600);
await nxt();await click('[data-opt="b"]');await sh('eng-st2-right',500);
await nxt();await sh('eng-st3',2600);await nxt();await sh('eng-st4');
await p.close()}
console.log('errors',errs);await b.close()})();
