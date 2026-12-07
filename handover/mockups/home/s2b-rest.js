/* ================= section 2b: the B card ================= */
Object.assign(S,{c2:'B',card:'B1',ic:{show:2,try:3,own:0},look:'plain',pick:'B1'});
const STEPI={show:[['lightbulb','Lightbulb'],['presentation','Board'],['monitor-play','Screen'],['scan-eye','Look'],['glasses','Glasses']],
 try:[['hand-helping','Helping hand'],['users','Together'],['handshake','Handshake'],['mouse-pointer-click','Tap'],['puzzle','Puzzle']],
 own:[['user-round-check','Me, done'],['person-standing','Standing tall'],['target','Target'],['footprints','Footprints'],['graduation-cap','Cap']]};
const PH3=[['show','Show me','I show you the idea'],['try','Try it','We do one together'],['own','On my own','You do one yourself']];
const phI=k=>lu(STEPI[k][S.ic[k]][0]);
const curPh=L=>Math.floor(L.at/4);
const segsH=L=>`<div class="segs lad">${[0,1,2].map(g=>`<span class="sgp g${g}">${[0,1,2,3].map(s=>{const i=g*4+s;return `<i class="${i<L.at?'d':i===L.at?'c':''}"></i>`}).join('')}</span>`).join('')}</div>`;
const phsH=L=>{const c=curPh(L);return `<div class="phs lad">${PH3.map(([k,t],i)=>`<span class="g${i} ${i===c?'on':i<c?'dn':''}"><b class="pi">${i<c?lu('check',2.6):phI(k)}</b>${t}</span>`).join('')}</div>`};
const bLbl=(m,L)=>m==='lap'?L.btn:(L.btnS||L.btn);
const goBtn=(m,L,cls='')=>`<button class="btn3 ${cls}" data-go="b">${btnIc(L)}${bLbl(m,L)}</button>`;
function loadCard(m){const P=m==='lap';return `<div class="s2 wb"><div class="sh s2b"></div><div class="sh"></div><div class="win"><div class="shim" style="width:40%;height:14px"></div><div class="shim" style="width:65%;height:${P?34:24}px;margin-top:10px"></div><div class="shim" style="height:8px;margin-top:20px"></div><div class="shim" style="height:${P?166:170}px;margin-top:${P?42:34}px;border-radius:22px"></div><div class="wf" style="justify-content:flex-end"><div class="shim" style="width:${P?'230px':'100%'};height:${P?58:52}px;border-radius:18px"></div></div></div></div>`}

/* B1: the current card, new icons, no extra line */
const b1=(m,L)=>`<div class="s2 wb"><div class="sh s2b"></div><div class="sh"></div><div class="win" data-card><div class="wh"><div><div class="wk">${L.bk}${m==='ph'?' · '+L.min:''}</div><h2 class="wt">${L.bt}</h2></div>${m==='lap'?`<span class="tmc">${lu('clock')}${L.min}</span>`:''}</div>
  ${segsH(L)}${phsH(L)}<div class="scr"><span class="tag">${L.tag}</span><div class="vis">${vis(L.vis)}</div></div><div class="wf" style="justify-content:flex-end">${goBtn(m,L)}</div></div></div>`;
/* B2: the screen is the card, title on a tab */
const b2=(m,L)=>`<div class="s2 b2" data-card><div class="b2tab"><div class="wk">${L.bk}${m==='ph'?' · '+L.min:''}</div><h2 class="wt">${L.bt}</h2></div><span class="tmc b2tm">${lu('clock')}${L.min}</span>
  <span class="tag">${L.tag}</span><div class="b2vis vis">${vis(L.vis)}</div><div class="b2bar"><div class="b2p">${segsH(L)}${phsH(L)}</div>${goBtn(m,L)}</div></div>`;
/* B3: ink side with the three steps */
function b3(m,L){const P=m==='lap',c=curPh(L);
  const stp=`<ol class="stp">${PH3.map(([k,t,s],i)=>`<li class="g${i} ${i===c?'on':i<c?'dn':''}"><span class="sc">${i<c?lu('check',2.6):phI(k)}</span><span><b>${t}</b><small>${s}</small></span></li>`).join('')}</ol>`;
  return `<div class="s2 b3" data-card><div class="b3l"><div class="grain"></div><div class="wk">${L.bk}${P?'':' · '+L.min}</div><h2 class="wt">${L.bt}</h2>${P?`<span class="tmc">${lu('clock')}${L.min}</span>`:''}${stp}${P?goBtn(m,L,'yel'):''}</div>
   <div class="b3r">${segsH(L)}<span class="tag">${L.tag}</span><div class="vis">${vis(L.vis)}</div></div>${P?'':`<div class="b3f">${goBtn(m,L,'yel')}</div>`}</div>`}
/* B4: the lesson's screens stacked, the one you start on in front */
function b4(m,L){const P=m==='lap',c=curPh(L),rest=PH3.slice(c);
  const scr=`Screen ${L.at+1} of 12`;
  const stack=`<div class="b4s">${rest.map(([k,t],i)=>({k,t,i})).reverse().map(({k,t,i})=>i===0?`<div class="fs k0"><div class="fh"><b class="pi g${PH3.findIndex(x=>x[0]===k)}">${phI(k)}</b>${t}<em>${scr}</em></div><div class="fb"><div class="vis">${vis(L.vis)}</div></div></div>`:`<div class="fs k${i}"><div class="fh"><b class="pi g${PH3.findIndex(x=>x[0]===k)}">${phI(k)}</b>${t}<em>${i===1?'next':'last'}</em></div></div>`).join('')}</div>`;
  if(P)return `<div class="s2 b4" data-card><div class="b4l"><div class="wk">${L.bk}</div><h2 class="wt">${L.bt}</h2><span class="tmc">${lu('clock')}${L.min}</span><div style="margin-top:22px">${segsH(L)}</div><div class="scn">${L.at?'Screen 5 of 12, '+L.tag.toLowerCase():'12 short screens, one idea at a time'}</div>${goBtn(m,L)}</div>${stack}</div>`;
  return `<div class="s2 b4" data-card><div class="b4top"><div class="wk">${L.bk} · ${L.min}</div><h2 class="wt">${L.bt}</h2></div>${stack}<div class="b4f">${segsH(L)}${goBtn(m,L)}</div></div>`}

const CARDS={
 B1:{name:'Current card, new icons',line:'The card you picked, with new step icons and no extra line',f:b1,
  idea:'The card you picked, kept as it is: title and time on top, the screen bar with its three steps, the moving first idea, and Start. The step icons are new (pick them below) and the "One idea at a time" line is gone, so Start sits alone on the right.',
  note:'The safest choice: nothing new to learn. The bottom row is now only the button, so the card is a little calmer.'},
 B2:{name:'The screen is the card',line:'The moving picture fills the card, the title sits on a tab',f:b2,
  idea:'The whole card is the lesson screen, edge to edge, with its dotted paper. The title sits on a white tab that sticks up into the green band, and a frosted bar along the bottom holds the screen bar, the three steps and Start.',
  note:'The most immersive: the child sees the lesson, not a card about the lesson. The tab ties the card to the band above it.'},
 B3:{name:'Steps on the dark side',line:'A dark panel lists the three steps, the screen sits beside it',f:b3,
  idea:'The card splits in two. On the left, a dark ink panel with the title, the time and the three steps as a short path ("I show you the idea", "We do one together", "You do one yourself"), the one you are on in yellow, and a yellow Start. On the right, the moving screen.',
  note:'Strongest hierarchy: yellow on ink is the clearest button on the page. It is the only place ink is used as a big surface, so it will stand out from section 3.'},
 B4:{name:'Stacked screens',line:'The three steps are real screens stacked up, the first in front',f:b4,
  idea:'The lesson\'s three steps are shown as screens stacked on top of each other: Show me in front with the idea moving, Try it and On my own peeking out behind with their names. Half done, Try it moves to the front. Hovering lifts the back screens a little.',
  note:'The most depth, and it shows how the lesson is built without words. The left side keeps the title, the screen bar and Start.'}
};

/* one-line titles: shrink until the title fits, wrap only below the minimum */
function fitT(){document.querySelectorAll('.pg .wt').forEach(el=>{el.style.fontSize='';el.style.whiteSpace='nowrap';const ph=!!el.closest('.ph'),min=ph?18:22;let f=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth+1&&f>min){f-=.5;el.style.fontSize=f+'px'}if(el.scrollWidth>el.clientWidth+1)el.style.whiteSpace='normal'})}
/* lesson opening (finds the card) */
function go(el){const pg=el.closest('.pg');if(pg.querySelector('.launch'))return;const L=L2();
  const pr=pg.getBoundingClientRect(),sc=pr.width/pg.offsetWidth,w=pg.querySelector('[data-card]').getBoundingClientRect();
  const t=(w.top-pr.top)/sc,l=(w.left-pr.left)/sc,rr=pg.offsetWidth-(w.right-pr.left)/sc,b=pg.offsetHeight-(w.bottom-pr.top)/sc;
  const from=`inset(${t.toFixed(1)}px ${rr.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round 28px)`,to='inset(0px 0px 0px 0px round 0px)';
  const segs=Array.from({length:12},(_,i)=>`<i class="${i<L.at?'d':i===L.at?'c':''}"></i>`).join('');
  pg.insertAdjacentHTML('beforeend',`<div class="launch wt2" style="--from:${from};--to:${to}"><div class="lin"><div class="lt"><button class="lx" data-close title="Back to home">${lu('x')}</button><div class="lsg">${segs}</div></div><div class="lb"><small>${L.lk}</small><h2>${L.lt}</h2><span class="cav">${L.lnote}</span></div></div></div>`);
  const ln=pg.lastElementChild;ln.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>ln.classList.add('go')))}

function page(m){const d=D(),L=m==='lap',H=L?390:270,p=['#037A3C','#05BE55'],LL=L2();
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>${phoneNav()}`;
  const card=S.st2==='load'?loadCard(m):CARDS[S.card].f(m,LL);
  const g3=L?[905,330,40,420]:[16,{B1:640,B2:636,B3:620,B4:648}[S.card],16,96];
  return `<div class="pg ${m} cc bgC ${S.arrive?'arr':''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band round" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greeting(m,d)}${card}${ghost(...g3,'Section 3: practice')}</div>`}
function dev(m,sc){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m)}</div></div>`}
const seg=(lbl,arr,get,attr)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${get()==v?'on':''}" data-${attr}="${v}">${n}</button>`).join('')}</span>`;
const icNames=()=>PH3.map(([k,t])=>`${t} = ${STEPI[k][S.ic[k]][1]}`).join(', ');

function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','on'],['3','Practice','off'],['4','How they connect','off']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['load','Loading']],()=>S.st2,'st2')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['doctor','Doctor']],()=>S.av,'av')}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button></div>`;
  const frames=`<div class="frames"><div>${dev('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev('ph',.62)}<span class="flbl">Phone</span></div></div>`;
  const icp=`<div class="icp"><div class="hd"><h4>Step icons (used on every card). Each step has its own colour: yellow, green, ink.</h4></div>
    ${PH3.map(([k,t,s])=>`<div class="row"><div class="rl"><b>${t}</b><small>${s}</small></div><div class="tiles">${STEPI[k].map(([n,lbl],i)=>`<button class="ict ${S.ic[k]===i?'on':''}" data-ic="${k}:${i}">${lu(n)}${lbl}</button>`).join('')}</div></div>`).join('')}</div>`;
  const o=CARDS[S.card];
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 2 of 3 · <span class="locked">${lu('check',2.5)} B, Step right in, picked</span></span><h1 class="h">Section 2: shaping the lesson card</h1>
    <p>Four takes on the B card. B1 is the card you picked with new step icons and the "One idea at a time" line removed. B2 to B4 are new layouts of the same idea. The step icons below apply to every card. Every button works.</p></div></div>
   <div class="opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">${Object.entries(CARDS).map(([k,c])=>`<button class="ot ${S.card===k?'on':''}" data-card2="${k}"><span class="L">${k}</span><span><b>${c.name}</b><span>${c.line}</span>${S.pick===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}</div>${icp}
   <div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.4fr) auto"><div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p></div><div class="acts2"><button class="pick ${S.pick===S.card?'done':''}" data-pick="1">${S.pick===S.card?lu('check',3)+' Picked':'Pick '+S.card}</button></div></div></div>`;
  document.getElementById('picktxt').innerHTML=`Section 2: B · card <b>${S.pick?S.pick+' ('+CARDS[S.pick].name+')':'not picked yet'}</b> · step icons <b>${icNames()}</b>, titles on one line, coloured steps and bar`;
  requestAnimationFrame(()=>{setAll();fitT()});
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const g=e.target.closest('[data-go]');if(g){go(g);return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>ln.remove(),300);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.av)S.av=d.av;else if(d.card2)S.card=d.card2;else if(d.look)S.look=d.look;
  else if(d.ic){const [k,i]=d.ic.split(':');S.ic[k]=+i}
  else if(d.pick)S.pick=S.card;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my picks',1400);return}
  else return;
  render();
});
render();document.fonts&&document.fonts.ready.then(fitT);
}
</script>
<svg width="0" height="0" style="position:absolute"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></svg>
</body>
</html>
