/* ---------- shared data, helpers, harness ---------- */
const G='#05BE55',GL='#5BEA9A',GD='#027A3B',Y='#FFC81E',INK='#14111F';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
class Cancel{}
addEventListener('unhandledrejection',e=>{if(e.reason instanceof Cancel)e.preventDefault()});
const anim=(e,kf,o={})=>e?e.animate(kf,Object.assign({duration:400,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'},typeof o=='number'?{duration:o}:o)).finished.catch(()=>{}):Promise.resolve();
const SPRING='cubic-bezier(.34,1.56,.64,1)', OUT='cubic-bezier(.2,.8,.2,1)', IN='cubic-bezier(.5,0,.75,0)';
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const AVS=__AVS__;
let AVN=0;
function av(id,size,extra=''){const p='a'+(AVN++);const s=AVS[id].svg.replace(/id="x/g,`id="${p}`).replace(/url\(#x/g,`url(#${p}`).replace(/href="#x/g,`href="#${p}`);
  return `<div class="av" style="width:${size}px;height:${size}px;flex:none;${extra}">${s}</div>`}
const marksRow=(m,cls='mk')=>`<span class="${cls}">${[...m].map(c=>`<i class="${c}"></i>`).join('')}</span>`;
const sb=()=>`<div class="sb"><span>9:41</span><i><s></s><b></b></i></div>`;
const xI=`<svg class="x" width="20" height="20" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const lh=t=>`<div class="lh">${xI}<span>${t}</span></div>`;
const arr=(c=G)=>`<svg width="22" height="22" viewBox="0 0 20 20" fill="none"><path d="M4 10h11M10.5 5l5 5-5 5" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const goBtn=(t,cls='')=>`<div class="go ${cls}"><span>${t}</span><span class="ar">${arr()}</span></div>`;

/* ---------- harness ---------- */
const REG=[];
function concept(c){REG.push(c)}
const STATE={topic:'ratio',score:5};
function mkCtx(c,ph){
  const ctx={c,ph,run:0,topic:STATE.topic,T:null,busy:false};
  ctx.t=ms=>{const my=ctx.run;return new Promise((res,rej)=>setTimeout(()=>my===ctx.run?res():rej(new Cancel),ms))};
  ctx.alive=()=>{const my=ctx.run;return()=>my===ctx.run};
  ctx.loop=fn=>{const ok=ctx.alive();let last=performance.now();const f=now=>{if(!ok())return;const dt=Math.min(.033,(now-last)/1000);last=now;if(fn(dt,now)!==false)requestAnimationFrame(f)};requestAnimationFrame(f)};
  ctx.stop=()=>{ctx.run++};
  ctx.play=async()=>{ctx.run++;ctx.pinsOn=0;ctx.T=c.scored?getT(ctx.topic,ctx.score??STATE.score):T[ctx.topic];AVN=0;ph.innerHTML='';ph.className='ph '+(c.stage||'');
    try{await c.play(ctx,ctx.T);await ctx.t(250);drawPins(ctx)}catch(e){if(!(e instanceof Cancel))console.error(c.id,e)}};
  return ctx;
}
function drawPins(ctx){
  const ph=ctx.ph,pr=ph.getBoundingClientRect(),k=pr.width/390;
  const pins=(ctx.c.pins||[]).filter(p=>!p.topic||p.topic===ctx.topic);
  let s='';
  for(const p of pins){
    const t=$(p.sel,ph);if(!t||t.closest('.sf:not(.on)')||t.closest('.hid'))continue;const r=t.getBoundingClientRect();
    const L=(r.left-pr.left)/k,R=(r.right-pr.left)/k,Tp=(r.top-pr.top)/k,B=(r.bottom-pr.top)/k,cx=(L+R)/2,cy=(Tp+B)/2;
    const d=p.d||34,side=p.side||'r';const f=p.f??.5;
    let tx,ty,px,py;
    if(side==='r'){tx=R;ty=Tp+(B-Tp)*f;px=R+d;py=ty+(p.dy||0)}
    if(side==='l'){tx=L;ty=Tp+(B-Tp)*f;px=L-d;py=ty+(p.dy||0)}
    if(side==='t'){tx=L+(R-L)*f;ty=Tp;px=tx+(p.dx||0);py=Tp-d}
    if(side==='b'){tx=L+(R-L)*f;ty=B;px=tx+(p.dx||0);py=B+d}
    px=Math.max(16,Math.min(374,px));py=Math.max(62,Math.min(826,py));
    const ang=Math.atan2(ty-py,tx-px),len=Math.hypot(tx-px,ty-py);
    const sx=px+Math.cos(ang)*13,sy=py+Math.sin(ang)*13,ex=tx-Math.cos(ang)*3,ey=ty-Math.sin(ang)*3;
    const ah=7,a1=ang+2.6,a2=ang-2.6;
    if(len>16)s+=`<path d="M${sx} ${sy}L${ex} ${ey}" stroke="${Y}" stroke-width="2.4" stroke-linecap="round"/><path d="M${ex} ${ey}L${ex+Math.cos(a1)*ah} ${ey+Math.sin(a1)*ah}L${ex+Math.cos(a2)*ah} ${ey+Math.sin(a2)*ah}Z" fill="${Y}" stroke="${Y}" stroke-width="1.5" stroke-linejoin="round"/>`;
    s+=`<circle cx="${px}" cy="${py}" r="12" fill="${Y}" stroke="${INK}" stroke-width="2"/><text x="${px}" y="${py+4.3}" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="12.5" fill="${INK}">${p.n}</text>`;
  }
  const old=$('.pins',ph);if(old)old.remove();
  const o=el(`<svg class="pins" viewBox="0 0 390 844">${s}</svg>`);ph.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
}
function buildPage(){
  const ORD=['1a','1b','1c','3c','5b'];REG.sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id));
  const MOM={'1a':'round','1b':'round','1c':'round','3c':'learned','5b':'deck'};
  const groups={};for(const c of REG){c.group=MOM[c.id];(groups[c.group]=groups[c.group]||[]).push(c)}
  const page=$('#concepts');
  for(const g of GROUPS){
    const sec=el(`<section class="idea" id="g-${g.id}"><h2>${g.title}</h2><p>${g.text}</p></section>`);page.appendChild(sec);
    for(const c of groups[g.id]||[]){
      const notes=c.notes.map((n,i)=>`<li><i>${i+1}</i><span>${n}</span></li>`).join('');
      const node=el(`<div class="cc" id="c-${c.id}"><div class="cphone"><div class="phs"><div class="ph"></div></div></div>
        <div class="cnotes"><h3><span class="id">${c.label||c.id.toUpperCase()}</span>${c.title}</h3><div class="mom">${c.was?'Was '+c.was+' · ':''}${c.scored?'Changes with the score':'Same for every score'}</div><p class="why">${c.why}</p><ol>${notes}</ol>
        <div class="ctl"><button class="rp">Replay</button>${c.try?`<span style="font-size:13.5px;color:#4b4759;align-self:center">${c.try}</span>`:''}</div>${c.grade?`<div class="grade">${c.grade}</div>`:''}</div></div>`);
      sec.appendChild(node);
      const ctx=mkCtx(c,$('.ph',node));c.ctx=ctx;
      $('.rp',node).onclick=()=>ctx.play();
    }
  }
  const fit=()=>{const w=Math.min(390,innerWidth-40),k=w/390;for(const c of REG){const ph=c.ctx.ph;ph.style.transform=k<1?`scale(${k})`:'';ph.parentElement.style.width=w+'px';ph.parentElement.style.height=844*k+'px'}};
  addEventListener('resize',fit);fit();
  const io=new IntersectionObserver(es=>{for(const e of es){const c=REG.find(c=>c.ctx.ph===e.target);if(!c||window.__noauto)continue;if(e.isIntersecting){if(!c.ctx.on){c.ctx.on=1;c.ctx.play()}}else{c.ctx.on=0;c.ctx.stop()}}},{threshold:.45});
  for(const c of REG)io.observe(c.ctx.ph);
  for(const b of $$('.seg button'))b.onclick=()=>{$$('button',b.parentElement).forEach(x=>x.classList.toggle('on',x===b));if(b.dataset.t)STATE.topic=b.dataset.t;if(b.dataset.s)STATE.score=+b.dataset.s;
    for(const c of REG){if(b.dataset.s&&!c.scored)continue;c.ctx.topic=STATE.topic;c.ctx.score=STATE.score;if(c.ctx.on)c.ctx.play()}};
  $('#np').onchange=e=>document.body.classList.toggle('nopins',!e.target.checked);
}
window.__play=(id,topic,score=5)=>{const c=REG.find(c=>c.id===id);for(const o of REG)o.ctx.stop();c.ctx.topic=topic;c.ctx.score=score;return c.ctx.play()};
