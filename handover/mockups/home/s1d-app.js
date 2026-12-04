
const ph=(n,w='regular',cls='')=>`<svg class="ph ${cls}" viewBox="0 0 256 256" fill="currentColor">${PH[n][w]}</svg>`;
const lu=(n,sw=2)=>`<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${LU[n]}</svg>`;
const W={lap:[1280,800],ph:[390,844]};
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={state:'return',av:'engineer',arrive:false,sub:'ic',v:{home:0,learn:0,badge:0,out:0},sw:2,act:'line',R:{shape:'round',h:'m',num:1,glow:1,ov:1},nav:'B',pick:{ic:null,bg:'C (Green shelf)',nav:null}};
const D=()=>({name:'Amani',grade:7,first:S.state==='first',stars:S.state==='first'?0:128});
const av=m=>{const s=SLOT[m];return `<div class="av" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px">${avSvg(S.av)}</div>`};
const ghost=(l,t,r,h,txt)=>`<div class="ghost rise" style="--i:4;left:${l}px;top:${t}px;right:${r}px;height:${h}px">${txt}</div>`;
const LBL=['Home','Learn','Badges'];

/* ---------- icon sets: same idea in both libraries ---------- */
const VAR={
 home:{t:'Home',v:[['house','','House'],['house','door','Yellow door'],['house','solid','Solid, door cut out'],['house','tint','Soft yellow fill'],['house-heart','','House with heart'],['house-plus','','House with plus']]},
 learn:{t:'Learn',v:[['brain','','Brain'],['brain-circuit','','Brain circuit'],['brain-cog','','Brain with cog'],['brain','tintall','Brain, soft yellow']]},
 badge:{t:'Badges',v:[['badge-check','','Badge check'],['badge-check','solid','Badge check, solid'],['shield-check','','Shield check'],['shield-check','solid','Shield check, solid'],['circle-check-big','','Circle check'],['bookmark-check','','Bookmark check']]},
 out:{t:'Sign out',v:[['log-out','','Exit arrow'],['arrow-right-from-line','','Arrow from line'],['square-arrow-right','','Arrow in square'],['circle-arrow-out-up-right','','Arrow out of circle'],['square-arrow-out-up-right','','Arrow out of square']]}
};
const KEYS=['home','learn','badge'];
function luv(name,fx,sw){let el=(LU[name].match(/<[^>]+>/g)||[]);
  if(fx==='door')el[0]=el[0].replace('<path ','<path fill="#FFC81E" ');
  if(fx==='solid'){const last=name.startsWith('house')?el.pop():el.shift();el=[last.replace('<path ','<path fill="currentColor" '),...el.map(x=>x.replace('<path ','<path stroke="var(--cut,#fff)" '))]}
  if(fx==='tint')el=el.map((x,i)=>i===el.length-1?x.replace('<path ','<path fill="rgba(255,200,30,.55)" '):x);
  if(fx==='tintall')el=['<circle cx="12" cy="12" r="8.5" fill="rgba(255,200,30,.5)" stroke="none"/>',...el];
  return `<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${el.join('')}</svg>`}
/* k: 0..2 menu items, 'so' sign out, 'star' */
function ico(k,on){if(k==='star')return `<svg class="lu" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${LU.star}</svg>`;
  const g=k==='so'?'out':KEYS[k],[n,fx]=VAR[g].v[S.v[g]];return luv(n,fx,on&&S.act==='bold'?+S.sw+.5:S.sw)}

/* ---------- phone menus ---------- */
const NAV={
 A:{name:'Free, green chip',line:'No bar. The chosen page opens into a green chip',
  idea:'Nothing holds the menu: the icons stand free on a soft white fade at the bottom. The page you are on opens into a chip in the same deep green as the top band, with its name in white. Sign out is the last icon, after a thin line.',
  note:'Keeps the open feel of the laptop menu and repeats the band green, so top and bottom match.'},
 B:{name:'Green dock',line:'The band green returns as a dock at the bottom edge',
  idea:'The deep green of the top band comes back at the bottom as a dock that sits on the screen edge (not floating, not a pill). The chosen page opens into a yellow chip with its name, like the one you liked, now on the band green. Sign out is the last icon, after a divider.',
  note:'Bookends the page in green, top and bottom. The yellow chip is the same yellow as the Continue button, so it stays one colour family.'},
 C:{name:'Lift and glow',line:'The chosen icon lifts into a yellow circle, its name appears',
  idea:'The icons stand free on a white fade. The chosen one lifts up into a glowing yellow circle and its name fades in under it. Others show only their icon. Sign out is the last icon, with its word always shown so it is never a guess.',
  note:'Playful and light. Takes the least space, but the names of the other pages are hidden until tapped.'}
};
function phoneNav(){const n=S.nav,items=LBL.map((l,k)=>`<a class="${k?'':'on'}" data-nav><span class="ic2">${ico(k,!k)}</span><span class="t">${l}</span></a>`).join('');
  const so=`<a class="so" title="Sign out"><span class="ic2">${ico('so',0)}</span>${n==='C'?'<span class="t">Sign out</span>':''}</a>`;
  if(n==='A')return `<div class="fbar chip">${items}<span class="vr"></span>${so}</div>`;
  if(n==='B')return `<div class="dock"><div class="grain"></div>${items}<span class="vr"></span>${so}</div>`;
  return `<div class="lift">${items}${so}</div>`}

/* ---------- the page (Open corner + Green shelf) ---------- */
function page(m){const d=D(),L=m==='lap',R=S.R;
  const H={s:L?330:220,m:L?390:250,t:L?450:290}[R.h];
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>${phoneNav()}`;
  const gt=H-(R.ov?(L?60:50):-24);
  const gh=L?ghost(40,gt,40,800-gt-30,'Sections 2 and 3 sit here'):ghost(16,gt,16,250,'Section 2')+ghost(16,gt+270,16,240,'Section 3');
  return `<div class="pg ${m} cc bgC ${S.arrive?'arr':''}"><div class="band ${R.shape} ${R.num?'':'nob7'} ${R.glow?'':'noglow'}" style="height:${H}px"><div class="gl"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   <h1 class="hl rise" style="--i:2;top:${L?150:100}px">${d.first?'Welcome to<br>Gradia':'Welcome<br>back'}<span>.</span></h1>
   ${R.ov?gh:gh.replace(/class="ghost/g,'style="box-shadow:none" class="ghost')}</div>`}
function dev(m,sc){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m)}</div></div>`}
const seg=(lbl,arr,get,attr)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${get()==v?'on':''}" data-${attr}="${v}">${n}</button>`).join('')}</span>`;
function bars(){document.querySelectorAll('.onav').forEach(n=>{const a=n.querySelector('a.on'),p=n.querySelector('.bar');if(a&&p){p.style.left=a.offsetLeft+'px';p.style.width=a.offsetWidth+'px'}})}

function vt(g,i){const [n,fx,lbl]=VAR[g].v[i],on=S.v[g]===i;const ic=luv(n,fx,S.sw);
  return `<button class="cell vtile ${on?'on':''}" data-v="${g}|${i}"><div class="gs"><span class="it on"><span class="ic2">${ic}</span></span></div><div class="ws"><span class="it"><span class="ic2">${ic}</span></span></div><span class="vl">${lbl}</span></button>`}

const SUBS=[['ic','Icons'],['bg','Background'],['nav','Phone menu']];
function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around',1],['2','Next lesson',0],['3','Practice',0],['4','How they connect',0]].map(([n,t,on])=>`<span class="step ${on?'on':'off'}"><span class="n">${n}</span>${t}</span>`).join('');
  const key=S.sub,si=SUBS.findIndex(x=>x[0]===key);
  let body='',sys='';
  const tools=`<div class="tools">${seg('Preview as',[['return','Returning'],['first','First visit']],()=>S.state,'state')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['none','Not picked']],()=>S.av,'av')}<button class="rep" id="replay">Replay arrival</button></div>`;
  const frames=(phoneOnly)=>`<div class="frames">${phoneOnly?'':`<div>${dev('lap',.62)}<span class="flbl">Laptop</span></div>`}<div>${dev('ph',phoneOnly?.9:.62)}<span class="flbl">Phone</span></div></div>`;
  if(key==='ic'){
    body=`<div class="stage"><div class="tools refine">${seg('Line weight',[[1.5,'Thin 1.5'],[2,'Regular 2'],[2.5,'Bold 2.5']],()=>S.sw,'sw')}${seg('Chosen page',[['line','Yellow line only'],['bold','Yellow line + bolder icon']],()=>S.act,'act')}</div>
     <p style="margin:0 0 12px;font-size:15px;color:var(--g700)">All Lucide. Each row shows variations of one icon, on the green band and on white. Click one to use it in the page below.</p>
     ${Object.entries(VAR).map(([g,o])=>`<div class="vrow"><span class="rl">${o.t}</span><div class="vts">${o.v.map((_,i)=>vt(g,i)).join('')}</div></div>`).join('')}</div>
     <div class="stage">${tools}${frames(false)}</div>`;
    sys=`<div><h4>Your selection</h4><p>${Object.entries(VAR).map(([g,o])=>`${o.t}: <b>${o.v[S.v[g]][2]}</b>`).join(' · ')}. Line weight ${S.sw}.</p></div><div><h4>Good to know</h4><p class="note">The yellow door, the solid versions and the soft yellow fills are our own touches on the plain Lucide icons, so the set feels like ours.</p></div>`;
  }else if(key==='bg'){
    const R=S.R,sw=(lbl,k,arr)=>seg(lbl,arr,()=>R[k],'r-'+k);
    body=`<div class="stage"><div class="tools refine">${sw('Edge',['round','Rounded corners'].length?'shape':'',[['round','Rounded corners'],['arc','Soft arc'],['straight','Straight']])}${sw('Height','h',[['s','Short'],['m','Medium'],['t','Tall']])}${sw('Big grade','num',[[1,'On'],[0,'Off']])}${sw('Yellow glow','glow',[[1,'On'],[0,'Off']])}${sw('Panels overlap','ov',[[1,'Yes'],[0,'No']])}</div>${tools}${frames(false)}</div>`;
    sys=`<div><h4>Green shelf, picked</h4><p>Tune the band here: the shape of its bottom edge, its height, the big outlined grade, the yellow glow, and whether the lesson panels overlap its edge.</p></div><div><h4>Good to know</h4><p class="note">Overlapping panels give the most depth. A soft arc feels friendliest; straight feels most grown-up.</p></div>`;
  }else{
    body=`<div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(NAV).map(([kk,o])=>`<button class="ot ${S.nav===kk?'on':''}" data-navopt="${kk}"><span class="L">${kk}</span><span><b>${o.name}</b><span>${o.line}</span>${S.pick.nav===kk?'<small>Your pick</small>':''}</span></button>`).join('')}</div><div class="stage">${tools}${frames(true)}</div>`;
    const o=NAV[S.nav];sys=`<div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p></div>`;
  }
  const pickLbl=key==='ic'?'these icons':key==='bg'?'these settings':'option '+S.nav;
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 1 of 3 · <span class="locked">${ph('check','bold')} Open corner + Green shelf</span></span><h1 class="h">Finishing section 1: ${SUBS[si][1].toLowerCase()}</h1>
   <div class="sub">${SUBS.map(([kk,t],i)=>`<button class="${key===kk?'on':''}" data-sub="${kk}"><span class="n">1${'abc'[i]}</span>${t}${S.pick[kk]?'<small>picked</small>':''}</button>`).join('')}</div></div></div>
   ${body}<div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.6fr) auto">${sys}<div class="acts2"><button class="pick" data-pick="1">Pick ${pickLbl}</button>${si<2?`<button class="rep" style="margin:0;justify-content:center;background:#fff;color:var(--ink);border:2px solid var(--g200)" data-sub="${SUBS[si+1][0]}">Next: ${SUBS[si+1][1]}</button>`:''}</div></div></div>`;
  const R=S.R;
  document.getElementById('picktxt').innerHTML=`Section 1: Icons <b>${S.pick.ic||'not picked'}</b> · Background <b>${S.pick.bg}</b> · Phone menu <b>${S.pick.nav?S.pick.nav+' ('+NAV[S.pick.nav].name+')':'not picked'}</b>`;
  bars();
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');
  if(nv){nv.closest('.pg').querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('on',x===nv));
    nv.closest('.pg').querySelectorAll('[data-nav]').forEach(x=>{const k=[...x.parentNode.querySelectorAll('[data-nav]')].indexOf(x);const ic=x.querySelector('.ic2')||x;const svg=ic.querySelector('svg');if(svg)svg.outerHTML=ico(k,x===nv)});bars();return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  const rk=Object.keys(d).find(x=>x.startsWith('r'));
  if(d.state)S.state=d.state;else if(d.av)S.av=d.av;else if(d.sub){S.sub=d.sub;scrollTo(0,0)}
  else if(d.v){const [a,b]=d.v.split('|');S.v[a]=+b}else if(d.sw)S.sw=+d.sw;else if(d.act)S.act=d.act;
  else if(d.navopt)S.nav=d.navopt;
  else if(rk){const k=rk.slice(1).replace(/^-?/,'').toLowerCase();const v=d[rk];S.R[k]=isNaN(+v)?v:+v}
  else if(d.pick){if(S.sub==='ic')S.pick.ic=Object.entries(VAR).map(([g,o])=>o.t+' '+o.v[S.v[g]][2]).join(', ')+', weight '+S.sw+', '+S.act;else if(S.sub==='nav')S.pick.nav=S.nav;else{const R=S.R;S.pick.bg=`C (Green shelf: ${R.shape}, height ${R.h}, grade ${R.num?'on':'off'}, glow ${R.glow?'on':'off'}, overlap ${R.ov?'yes':'no'})`}}
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my picks',1400);return}
  else return;
  render();
});
render();
}
</script>
</body>
</html>
