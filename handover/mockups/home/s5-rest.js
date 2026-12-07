/* ================= section 5: states and the welcome bubble ================= */
Object.assign(S,{lay:'H3',arr2:'chain',w:'W2',ld:'L2',pickW0:0,visit:'first',pickW:null,tm:0});
Object.assign(GP,{err:"I can't reach your lessons right now.",none:"You've done every lesson for now!"});
Object.assign(PQ,{err:{lock:1,lt:'Practice needs the internet too.',lts:'Needs the internet',wk:[0,0,0,0,0,0,0]},none:Object.assign({},PQ.done,{sub:"5 questions on all you've learned"})});
const WB={W0:['Always there','The bubble stays'],W1:['Tucks into the avatar','Says hi, then hides in a yellow dot'],W2:['Folds away','Says hi, then the band folds up'],W3:['First visit of the day','Later visits skip it']};
const LDS=[['L1','Shimmer'],['L2','Calm pulse'],['L3','Yellow line']];
const strip5=P=>`<button class="stp3 ${S.st2==='err'?'off':''}" data-sheet><span class="pai">${pIc()}</span><span class="st"><b>Quick round</b><small>${P.lock?(P.lts||'Opens after your first lesson'):P.at?P.at+' of 5 done':'5 questions'}</small></span>${P.lock?lu('lock',2.2):lu('chevron-right',2.5)}</button>`;
const stCard=(ic,cls,t,p,btn)=>`<div class="s2 wb"><div class="sh s2b"></div><div class="sh"></div><div class="win stc" data-card><span class="sti ${cls}">${lu(ic,2.2)}</span><h2 class="wt">${t}</h2><p class="stp">${p}</p>${btn?`<div class="wf">${btn}</div>`:''}</div></div>`;
function greet5(m,d){const L=m==='lap';
  if(S.st2==='load'&&S.ld==='L2')return `<div class="greet gB" style="top:${L?132:90}px"><div class="bub ldb"><span class="tdots"><i></i><i></i><i></i></span></div></div>`;
  const D3='<span class="dots"><i></i><i></i><i></i></span>';return `<div class="greet gB conv" style="top:${L?132:90}px"><div class="bub">${D3}${D3.replace('dots','dots d2')}<h1 class="type">${d.first?'Hi '+d.name+', welcome to Gradia!':'Welcome back, '+d.name+'!'}</h1><p>${GP[S.st2]}</p></div></div>`}
function page5(m){const d=D(),L=m==='lap',H=L?390:270,p=['#037A3C','#05BE55'],st=S.st2,P=P3(),s=SLOT[m];
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>`;
  let card;
  if(st==='load')card=loadCard(m);
  else if(st==='err')card=stCard('wifi-off','err',"Couldn't load your lesson",'Check your internet, then try again.',`<button class="btn3" data-retry>${lu('refresh-cw',2.5)}Try again</button>`);
  else if(st==='none')card=stCard('party-popper','ok','All caught up!','New lessons are on the way. A quick round keeps it sharp.');
  else card=b1(m,L2());
  let pr;
  if(st==='load')pr=L?load3(m):'<div class="shim" style="height:62px;border-radius:20px"></div>';
  else if(L)pr=cA2(m,P).replace(LOCKTXT,P.lt||LOCKTXT);
  else pr=strip5(P);
  const cls=`wb-${S.w} ${S.w==='W3'&&S.visit==='again'?'again':''} ${st==='load'?'ld-'+S.ld:''}`;
  return `<div class="pg ${m} cc bgC lay-H3 ${cls} ${S.arrive?'arr arr4 chain':''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band round" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${st==='load'&&S.ld==='L3'?`<div class="ldline" style="top:0"></div>`:''}
   ${av(m)}<span class="avdot" style="left:${s.x+s.s-14}px;top:${s.y-4}px"></span><div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greet5(m,d)}${card}<div class="p3 ${L?'':'strip'}">${pr}</div></div>`}
function dev5(m,sc){const [w,h]=W[m];const inner=m==='lap'?page5(m):`<div class="scl">${page5(m)}</div><div class="cc navw" style="--bd:#037A3C;--bb:#05BE55">${phoneNav()}</div>`;
  return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp ${m}" style="width:${w}px;height:${h}px;transform:scale(${sc})">${inner}</div></div>`}
function away(pg,ms){clearTimeout(pg._t);if(S.w!=='W1'&&S.w!=='W2')return;pg._t=setTimeout(()=>pg.classList.add('away'),ms)}

function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','done'],['3','Practice','done'],['4','How they connect','done'],['5','States','on']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['none','All caught up'],['err','No internet'],['load','Loading']],()=>S.st2,'st2')}${seg('Loading look',LDS,()=>S.ld,'ld')}${S.w==='W3'?seg('Visit',[['first','First today'],['again','Again today']],()=>S.visit,'visit'):''}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button><button class="pick pk4 ${S.pickW===S.w?'done':''}" data-pickw="1">${S.pickW===S.w?lu('check',3)+' Picked':'Pick '+S.w}</button></div>`;
  const frames=`<div class="frames"><div>${dev5('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev5('ph',.62)}<span class="flbl">Phone</span></div></div>`;
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">States · <span class="locked">${lu('check',2.5)} Layout agreed</span></span><h1 class="h">States and the welcome bubble</h1></div></div>
   <div class="opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">${Object.entries(WB).map(([k,[n,l]])=>`<button class="ot ${S.w===k?'on':''}" data-w="${k}"><span class="L">${k}</span><span><b>${n}</b><span>${l}</span>${S.pickW===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}</div>`;
  document.getElementById('picktxt').innerHTML=`Welcome bubble: <b>${S.pickW?S.pickW+' ('+WB[S.pickW][0]+')':'not picked yet'}</b> · loading look <b>${S.ld} (${LDS.find(x=>x[0]===S.ld)[1]})</b>`;
  requestAnimationFrame(()=>{setAll();fitT();sync4();document.querySelectorAll('.pg').forEach(pg=>away(pg,8800))});
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const a=e.target.closest('.av');if(a){const pg=a.closest('.pg');pg.classList.remove('away');away(pg,4500);return}
  const g=e.target.closest('[data-go]');if(g){goLesson(g);return}
  const rt=e.target.closest('[data-retry]');if(rt){S.st2='load';render();setTimeout(()=>{S.st2='next';render()},1800);return}
  const an=e.target.closest('[data-ans]');if(an){answer4(an);return}
  const sh=e.target.closest('[data-sheet]');if(sh){if(S.st2!=='err'&&S.st2!=='load')sheet(sh);return}
  const sc=e.target.closest('[data-shclose]');if(sc){sc.closest('.sheet').remove();return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>{ln.remove();render()},300);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.ld){S.ld=d.ld;S.st2='load'}else if(d.w)S.w=d.w;else if(d.visit)S.visit=d.visit;
  else if(d.pickw)S.pickW=S.w;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my pick',1400);return}
  else return;
  render();
});
render();document.fonts&&document.fonts.ready.then(()=>{fitT();sync4()});
