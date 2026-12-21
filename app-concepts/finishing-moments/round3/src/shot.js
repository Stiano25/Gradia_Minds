const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{window.__noauto=true});
await p.goto('file:///home/user/w/out/site/index.html');await p.waitForTimeout(800);
const jobs=JSON.parse(process.argv[2]);
for(const j of jobs){
  await p.evaluate(([id,t,s])=>{window.__play(id,t,s)},[j.id,j.t,j.s??5]);
  const ph=p.locator(`#c-${j.id} .ph`);await ph.scrollIntoViewIfNeeded();
  let last=0;for(const step of j.at){ if(typeof step==='number'){await p.waitForTimeout(step-last);last=step;await ph.screenshot({path:`/home/user/w/shots/${j.id}-${j.t}-${j.s??5}-${step}.png`});}
    else {await p.evaluate(([id,js])=>{const ph=document.querySelector(`#c-${id} .ph`);eval(js)},[j.id,step.js]);}}
}
console.log('errors:',JSON.stringify(errs));await b.close()})();
