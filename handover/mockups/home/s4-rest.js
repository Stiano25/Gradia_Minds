/* ================= section 4: how they connect ================= */
Object.assign(S,{a3:'sun',wk:0,pic:2,lay:'H1',arr2:'chain',pickH:null});
const LAY={H1:['Stacked','Phone: practice under the lesson, scroll down'],H2:['Swipe pair','Phone: swipe from the lesson to practice'],H3:['Practice strip','Phone: a yellow strip opens practice from below']};
const strip=P=>`<button class="stp3" data-sheet><span class="pai">${pIc()}</span><span class="st"><b>Quick round</b><small>${P.lock?'Opens after your first lesson':P.at?P.at+' of 5 done':'5 questions'}</small></span>${P.lock?lu('lock',2.2):lu('chevron-right',2.5)}</button>`;
function page4(m){const d=D(),L=m==='lap',H=L?390:270,p=['#037A3C','#05BE55'],LL=L2(),P=P3();
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>`;
  const card=S.st2==='load'?loadCard(m):b1(m,LL),pc=S.st2==='load'?load3(m):cA2(m,P);
  let main;
  if(L||S.lay==='H1')main=card+`<div class="p3">${pc}</div>`;
  else if(S.lay==='H2')main=`<div class="pr2"><div class="pr2t"><div class="pr2i">${card}</div><div class="pr2i"><div class="p3">${pc}</div></div></div><div class="pr2d"><i class="on"></i><i></i></div></div>`;
  else main=card+`<div class="p3 strip">${S.st2==='load'?'<div class="shim" style="height:62px;border-radius:20px"></div>':strip(P)}</div>`;
  return `<div class="pg ${m} cc bgC lay-${S.lay} ${S.arrive?'arr arr4 '+S.arr2:''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band round" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greeting(m,d)}${main}</div>`}
function dev4(m,sc){const [w,h]=W[m];const inner=m==='lap'?page4(m):`<div class="scl">${page4(m)}</div><div class="cc navw" style="--bd:#037A3C;--bb:#05BE55">${phoneNav()}</div>`;
  return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp ${m}" style="width:${w}px;height:${h}px;transform:scale(${sc})">${inner}</div></div>`}
function sync4(){document.querySelectorAll('.pg').forEach(pg=>{const c=pg.querySelector('.s2'),p=pg.querySelector('.p3');if(!c||!p)return;
  if(pg.classList.contains('lap')){p.style.height=c.offsetHeight+'px';return}
  const sw=pg.querySelector('.pr2');let bot;
  if(sw){p.style.height=c.offsetHeight+'px';bot=sw.offsetTop+sw.offsetHeight}
  else{p.style.top=(c.offsetTop+c.offsetHeight+(S.lay==='H3'?30:36))+'px';bot=p.offsetTop+p.offsetHeight}
  pg.style.height=Math.max(844,bot+112)+'px'});
  document.querySelectorAll('.pr2t').forEach(t=>t.onscroll=()=>{const i=Math.round(t.scrollLeft/(t.firstElementChild.offsetWidth+12));t.nextElementSibling.querySelectorAll('i').forEach((d,k)=>d.classList.toggle('on',k===i))})}
/* launches that also work from the sheet */
function launch4(el,sel,body,cls){const box=el.closest('.vp');if(box.querySelector('.launch'))return;const scope=el.closest('.sheet')||el.closest('.pg');
  const br=box.getBoundingClientRect(),sc=br.width/box.offsetWidth,w=scope.querySelector(sel).getBoundingClientRect(),c=v=>Math.max(0,v).toFixed(1);
  const t=(w.top-br.top)/sc,l=(w.left-br.left)/sc,rr=box.offsetWidth-(w.right-br.left)/sc,b=box.offsetHeight-(w.bottom-br.top)/sc;
  box.insertAdjacentHTML('beforeend',`<div class="launch ${cls}" style="--from:inset(${c(t)}px ${c(rr)}px ${c(b)}px ${c(l)}px round 28px);--to:inset(0px 0px 0px 0px round 0px)"><div class="grain"></div>${body}</div>`);
  const ln=box.lastElementChild;ln.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>ln.classList.add('go')))}
function goPrac4(el,at,note){const P=P3();launch4(el,'[data-p3]',lbody(5,at,'Quick round · question '+(at+1)+' of 5',at===P.at?P.q:'Question '+(at+1)+' of 5',note),'wt2')}
function answer4(b){const box=b.parentNode;if(box.dataset.done)return;box.dataset.done=1;const P=P3(),ok=+b.dataset.ans===P.ok;
  b.classList.add(ok?'ok':'no');const n=box.nextElementSibling;n.classList.toggle('bad',!ok);n.innerHTML=ok?'yes! on to the next one':"not quite, we'll look at it together";
  setTimeout(()=>goPrac4(b,ok?P.at+1:P.at,ok?'next one!':"let's look at it together"),950)}
function sheet(el){const vp=el.closest('.vp');if(vp.querySelector('.sheet'))return;
  vp.insertAdjacentHTML('beforeend',`<div class="sheet"><div class="shb" data-shclose></div><div class="shp"><span class="shg"></span>${cA2('ph',P3())}</div></div>`)}

function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','done'],['3','Practice','done'],['4','How they connect','on']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['load','Loading']],()=>S.st2,'st2')}${seg('Cards arrive',[['chain','One after another'],['together','Together']],()=>S.arr2,'arr2')}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button><button class="pick pk4 ${S.pickH===S.lay?'done':''}" data-pickh="1">${S.pickH===S.lay?lu('check',3)+' Picked':'Pick '+S.lay}</button></div>`;
  const frames=`<div class="frames"><div>${dev4('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev4('ph',.62)}<span class="flbl">Phone</span></div></div>`;
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 4 · <span class="locked">${lu('check',2.5)} Sections 1, 2 and 3 agreed</span></span><h1 class="h">Section 4: how they connect</h1></div></div>
   <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(LAY).map(([k,[n,l]])=>`<button class="ot ${S.lay===k?'on':''}" data-lay="${k}"><span class="L">${k}</span><span><b>${n}</b><span>${l}</span>${S.pickH===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}</div>`;
  document.getElementById('picktxt').innerHTML=`Section 4: <b>${S.pickH?S.pickH+' ('+LAY[S.pickH][0]+')':'not picked yet'}</b> · cards arrive <b>${S.arr2==='chain'?'one after another':'together'}</b>`;
  requestAnimationFrame(()=>{setAll();fitT();sync4()});
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const g=e.target.closest('[data-go]');if(g){goLesson(g);return}
  const an=e.target.closest('[data-ans]');if(an){answer4(an);return}
  const sh=e.target.closest('[data-sheet]');if(sh){sheet(sh);return}
  const sc=e.target.closest('[data-shclose]');if(sc){sc.closest('.sheet').remove();return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>{ln.remove();render()},300);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.arr2)S.arr2=d.arr2;else if(d.lay)S.lay=d.lay;
  else if(d.pickh)S.pickH=S.lay;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my pick',1400);return}
  else return;
  render();
});
render();document.fonts&&document.fonts.ready.then(()=>{fitT();sync4()});
