
const ic=n=>`<i data-lucide="${n}"></i>`;
const W={lap:[1280,800],ph:[390,844]};
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={state:'return',av:'engineer',see:'B',pick:null,arrive:false};
const D=()=>({name:'Amani',grade:7,first:S.state==='first',hello:S.state==='first'?'Welcome,':'Welcome back,',stars:S.state==='first'?0:128});
const av=m=>{const s=SLOT[m];return `<div class="av" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px">${avSvg(S.av)}</div>`};
const ghost=(l,t,r,h,txt)=>`<div class="ghost rise" style="--i:4;left:${l}px;top:${t}px;right:${r}px;height:${h}px">${txt}</div>`;
const NAV=[['house','Home'],['book-open','Learn'],['award','Badges']];
const underline=`<svg viewBox="0 0 200 16" preserveAspectRatio="none"><path d="M3 10 C 50 3, 120 14, 197 6" stroke="#05BE55" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
const arrow=`<svg viewBox="0 0 58 34"><path d="M2 8 C 22 2, 40 6, 52 24" stroke="#038A43" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M44 22 L53 26 L54 16" stroke="#038A43" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const C={
 B:{name:'Corner dial',line:'The PIN screen folds into the corner',
  idea:'The green stage from the PIN does not disappear. It folds down into a quarter circle in the top-left corner and holds the avatar like a badge. The three menu buttons ride its curved edge, a short reach from "me". The name is set very large beside it, with the stars right under it.',
  spec:[['Texture','White page. The corner keeps the profiles stage: green gradient, grain, yellow glow, a light inner edge and two soft rings outside'],['Type','Encode Sans 800 at 88px for the name, Lexend 500 for the greeting and labels'],['Icons','Lucide 26px in round white buttons with a press shadow. Active is yellow with a soft halo'],['Depth','The quarter circle casts a green shadow; buttons float above its edge'],['Motion','The full green screen folds into the corner, then the buttons pop out one by one along the curve']],
  note:'Strongest link to the PIN page, since the same green carries over. It changes the end of fly-to-home: the green folds into the corner instead of fading to white. The grade sits inside the green in bold white, which passes contrast on the deep green.',
  draw(m,d){const L=m==='lap',R=L?300:200,ang=[14,45,76];
   const ring=(r,o)=>`<div class="ring" style="left:${-r}px;top:${-r}px;width:${r*2}px;height:${r*2}px;opacity:${o}"></div>`;
   return `${ring(R+46,1)}${ring(R+104,.55)}
   <div class="q" style="left:${-R}px;top:${-R}px;width:${R*2}px;height:${R*2}px"><div class="gl"></div><div class="grain"></div><div class="edge"></div></div>${av(m)}
   <span class="gr rise" style="--i:0;left:${L?40:20}px;top:${L?126:86}px">Grade ${d.grade}</span>
   ${NAV.map(([i,n],k)=>{const a=ang[k]*Math.PI/180;return `<a class="nb ${k?'':'on'}" data-nav style="--i:${k};left:${(R*Math.cos(a)).toFixed(0)}px;top:${(R*Math.sin(a)).toFixed(0)}px" title="${n}">${ic(i)}<em>${n}</em></a>`}).join('')}
   <div class="hello rise" style="--i:1"><small>${d.hello}</small><strong>${d.name}</strong><div class="coin"><span>${ic('star')}</span>${d.stars} stars</div></div>
   <a class="out rise" style="--i:3" title="Log out">${ic('log-out')}${L?'<span>Log out</span>':''}</a>
   ${L?ghost(430,250,40,260,'Section 2: next lesson')+ghost(40,540,40,220,'Section 3: practice'):ghost(20,300,20,240,'Section 2')+ghost(20,560,20,240,'Section 3')}`}},
 C:{name:'Open corner',line:'Avatar in the corner, menu free on the right',
  idea:'Nothing is housed in a bar or a pill. The avatar sits in the corner with the name beside it, and the menu stands on its own on the right: icon and word, with a yellow line under the page you are on that slides when you switch. A soft green and yellow light and the giant outlined grade number give the page depth.',
  spec:[['Texture','White to mint light with soft yellow and green glows, fine grain, a giant outlined grade number on the right'],['Type','Encode Sans 800 at 76px for the welcome, 26px for the name, Lexend 600 for the menu'],['Icons','Lucide 20px beside each menu word, ink; the active one turns deep green'],['Depth','Light glows and the outlined number sit behind; the avatar casts a soft shadow'],['Motion','The white melts into the light, the menu items slide in from the right, and the yellow line slides on tap']],
  note:'Calm and clear, with the most room for the lesson below. On phones the menu moves to the bottom edge, still free-standing with the same yellow line.',
  draw(m,d){const L=m==='lap';
   const nav=`<nav class="onav">${NAV.map(([i,n],k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ic(i)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
   return `<div class="mesh"></div><div class="grain"></div><div class="big7">${d.grade}</div>${av(m)}
   <div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>
   ${L?`<div class="right">${nav}<span class="vr"></span><span class="coin"><span>${ic('star')}</span>${d.stars}</span><a class="ib" title="Log out">${ic('log-out')}</a></div>`
      :`<div class="right"><span class="coin"><span>${ic('star')}</span>${d.stars}</span></div><div class="botnav">${nav}</div>`}
   <h1 class="hl rise" style="--i:2">${d.first?'Welcome to<br>Gradia':'Welcome<br>back'}<span>.</span></h1>
   ${L?ghost(40,380,40,380,'Sections 2 and 3: next lesson and practice'):ghost(20,250,20,230,'Section 2')+ghost(20,500,20,230,'Section 3')}`}}
};

function page(m,k){const d=D();return `<div class="pg ${m} c${k.toLowerCase()} ${S.arrive?'arr':''}">${S.arrive&&k!=='B'?'<div class="wash"></div>':''}${C[k].draw(m,d)}</div>`}
function dev(m,sc,k){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m,k)}</div></div>`}
const seg=(lbl,arr,key)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${S[key]===v?'on':''}" data-${key}="${v}">${n}</button>`).join('')}</span>`;

function pills(){document.querySelectorAll('.onav').forEach(n=>{const a=n.querySelector('a.on'),p=n.querySelector('.bar');if(a&&p){p.style.left=a.offsetLeft+'px';p.style.width=a.offsetWidth+'px'}})}
function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around',1],['2','Next lesson',0],['3','Practice',0],['4','How they connect',0]].map(([n,t,on])=>`<span class="step ${on?'on':'off'}"><span class="n">${n}</span>${t}</span>`).join('');
  const k=S.see,o=C[k],picked=S.pick===k;
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 1 of 3</span><h1 class="h">Who I am and getting around</h1><p>The spot where the avatar lands after the PIN, the greeting, the stars, and the way to Learn, Badges and Log out. Round 2: A is dropped, B is polished, C is reworked with the menu free on the right. The dashed boxes only hold space for sections 2 and 3.</p></div></div>
  <div class="opts">${Object.entries(C).map(([kk,oo])=>`<button class="ot ${k===kk?'on':''}" data-see="${kk}"><span class="L">${kk}</span><span><b>${oo.name}</b><span>${oo.line}</span>${S.pick===kk?`<small>${ic('check')} Your pick</small>`:''}</span></button>`).join('')}</div>
  <div class="stage"><div class="tools">${seg('Preview as',[['return','Returning'],['first','First visit']],'state')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['none','Not picked']],'av')}<button class="rep" id="replay">${ic('play')} Replay arrival</button></div>
   <div class="frames"><div>${dev('lap',.64,k)}<span class="flbl">Laptop</span></div><div>${dev('ph',.64,k)}<span class="flbl">Phone</span></div></div>
   <div class="sys"><div><h4>The idea</h4><p>${o.idea}</p><p class="note">${o.note}</p></div><div><h4>Its system</h4><dl class="spec">${o.spec.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>
   <div class="acts2"><button class="pick ${picked?'done':''}" data-pick="${k}">${picked?ic('check')+' Picked':'Pick concept '+k}</button></div></div></div>`;
  document.getElementById('picktxt').innerHTML=S.pick?`My pick for section 1: <b>Concept ${S.pick}</b> (${C[S.pick].name})`:'Section 1: no pick yet. Look at B and C, then pick one.';
  window.lucide&&lucide.createIcons();pills();
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');
  if(nv){nv.closest('.pg').querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('on',x===nv));pills();return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.state)S.state=d.state;else if(d.av)S.av=d.av;else if(d.see)S.see=d.see;else if(d.pick)S.pick=d.pick;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my pick',1400);return}
  else return;
  render();
});
render();
}
</script>
</body>
</html>
