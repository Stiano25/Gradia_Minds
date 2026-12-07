
const ph=(n,w='regular')=>`<svg class="ph" viewBox="0 0 256 256" fill="currentColor">${PH[n][w]}</svg>`;
const W={lap:[1280,800],ph:[390,844]};
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={state:'return',av:'engineer',arrive:false,sub:'ic',see:{ic:'A',bg:'A',nav:'A'},pick:{ic:null,bg:null,nav:null}};
const D=()=>({name:'Amani',grade:7,first:S.state==='first',stars:S.state==='first'?0:128});
const av=m=>{const s=SLOT[m];return `<div class="av" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px">${avSvg(S.av)}</div>`};
const ghost=(l,t,r,h,txt)=>`<div class="ghost rise" style="--i:4;left:${l}px;top:${t}px;right:${r}px;height:${h}px">${txt}</div>`;
const LBL=['Home','Learn','Badges'];

/* ---------- 1a: icons ---------- */
const IC={
 A:{name:'Duotone, word beside',line:'Soft two-tone icons, yellow line under the page you are on',
  set:['house','book-open-text','medal'],off:'duotone',on:'duotone',so:'duotone',pres:'line',
  idea:'Phosphor duotone: a solid outline with a soft filled layer behind it, so each icon has a little depth. Home is a house, Learn is an open book with text, Badges is a medal. The word sits beside the icon and the active page gets the sliding yellow line.',
  note:'Closest to what you picked in round 2, now with Phosphor and depth in the icons themselves.'},
 B:{name:'Outline that fills in',line:'Light outlines that turn solid when chosen, icon above the word',
  set:['house-simple','compass','trophy'],off:'regular',on:'fill',so:'regular',pres:'stack',
  idea:'Phosphor regular outlines for pages you are not on, and the solid fill version for the page you are on, so the change is easy to see. Learn becomes a compass (finding your way), Badges a trophy. The icon sits above a small word, with a yellow dot under the active one.',
  note:'Very clear "where am I" signal. The compass is a new metaphor for Learn; the classic book is easier to guess.'},
 C:{name:'Colour tiles',line:'Each page has its own colour tile, solid when chosen',
  set:['house-line','path','seal-check'],off:'duotone',on:'fill',so:'duotone',pres:'tiles',
  idea:'Each menu item gets a soft rounded tile in its own colour: green for Home, yellow for Learn, ink for Badges. The chosen page\'s tile turns solid. Learn is a path (your learning path) and Badges a seal with a tick, like an earned stamp.',
  note:'Most colourful and easiest for younger eyes. Uses more space, and three colours in the menu compete a little with the yellow button below.'}
};
/* ---------- 1b: background ---------- */
const BG={
 A:{name:'Soft light and big grade',line:'Mint and yellow light, grain, the grade as a giant outline',
  idea:'White fading from mint at the top, with a soft yellow light top-right and a green light left, fine grain over it, and the child\'s grade drawn as a giant outlined number on the right.',
  note:'Calm. The giant number makes the page feel like "my level".'},
 B:{name:'Graph paper and corner glow',line:'A faint maths dot grid that fades out from the avatar',
  idea:'A faint dot grid, like maths graph paper, that is strongest around the avatar corner and fades away across the page. A green glow sits behind the avatar, so the spot where it lands feels lit up. A small yellow light top-right.',
  note:'Ties the page to Maths without drawing objects. Very light, so lessons and text stay easy to read.'},
 C:{name:'Green shelf',line:'The PIN green stays as a deep band at the top',
  idea:'The green stage from the PIN stays as a deep band across the top with grain, a yellow glow and the outlined grade. The avatar, name, menu and welcome sit on it in white. The lesson and practice below are white panels that overlap the band\'s edge, which gives real depth.',
  note:'Strongest link to the PIN screen (the green slides up into the band on arrival). Uses white text on deep green, which passes contrast. It is the boldest of the three.'}
};
/* ---------- 1c: phone menu ---------- */
const NAV={
 A:{name:'Free along the bottom',line:'Icons and words standing free, Sign out top-right',
  idea:'Same as the laptop: the three menu items stand free along the bottom edge on a soft white fade, with the same active mark as the icon style you pick. Sign out is a small round icon button at the top-right, next to the stars.',
  note:'Sign out is always visible, but it sits near the stars, so a child could tap it by mistake (we can add a "Sign out?" check).'},
 B:{name:'Ink island',line:'A floating dark bar, the chosen page opens into a yellow chip',
  idea:'A dark floating bar with rounded corners at the bottom. Pages you are not on show only their icon; the chosen page opens into a yellow chip with its name. Sign out is the last icon, after a thin divider, so it is visible but set apart.',
  note:'Feels like a modern phone app and gives the most room to the page. It is housed in a bar, unlike the laptop menu.'},
 C:{name:'Raised Learn',line:'Learn is a big yellow button in the middle; Sign out under your avatar',
  idea:'A white bar with Home on the left, Badges on the right and Learn as a big raised yellow button in the middle, because learning is the main job. Tap your avatar (it has a small arrow) to open a sheet with Switch profile and Sign out. Try it.',
  note:'Sign out is safest from mistaps here, but children must learn that the avatar opens it. The arrow on the avatar helps.'}
};

function navItems(cls){const I=IC[S.see.ic];return LBL.map((n,k)=>{const on=k===0;const icon=ph(I.set[k],on?I.on:I.off);
  const inner=I.pres==='tiles'?`<span class="tl k${k}">${icon}</span><span>${n}</span>`:`${icon}<span>${n}</span>`;
  return `<a class="${on?'on':''} rise" style="--i:${k+1}" data-nav>${inner}</a>`}).join('')}
const lapNav=()=>`<nav class="onav p-${IC[S.see.ic].pres}">${navItems()}${IC[S.see.ic].pres==='line'?'<span class="bar"></span>':''}</nav>`;
function phoneNav(d){const I=IC[S.see.ic],n=S.see.nav;
  if(n==='A')return `<div class="botnav"><nav class="onav p-${I.pres}">${navItems()}${I.pres==='line'?'<span class="bar"></span>':''}</nav></div>`;
  if(n==='B')return `<div class="island">${LBL.map((l,k)=>`<a class="${k?'':'on'}" data-nav>${ph(I.set[k],k?I.off:I.on)}<span>${l}</span></a>`).join('')}<span class="vr"></span><a class="so" title="Sign out">${ph('sign-out',I.so)}</a></div>`;
  return `<div class="raised">${[0,1,2].map(k=>k===1?`<a class="mid" data-nav><span class="cir">${ph(I.set[1],'fill')}</span>Learn</a>`:`<a class="${k?'':'on'}" data-nav>${ph(I.set[k],k?I.off:I.on)}${LBL[k]}</a>`).join('')}</div>
   <div class="scrim" data-sheet></div><div class="sheet"><div class="grab"></div><b style="display:block;font:700 20px 'Encode Sans';margin:0 6px 8px">${d.name}</b><a>${ph('user-switch',I.so)} Switch profile</a><a class="red">${ph('sign-out',I.so)} Sign out</a></div>`}

function page(m){const d=D(),L=m==='lap',I=IC[S.see.ic],g=S.see.bg,n=S.see.nav;
  const bg=g==='A'?`<div class="mesh"></div><div class="grain"></div><div class="big7">${d.grade}</div>`
    :g==='B'?`<div class="cglow"></div><div class="yglow"></div><div class="dots"></div><div class="grain"></div>`
    :`<div class="band"><div class="gl"></div><div class="grain"></div><div class="b7">${d.grade}</div></div>`;
  const coin=`<span class="coin"><span>${ph('star','fill')}</span>${d.stars}</span>`;
  const s=SLOT[m];
  const right=L?`<div class="right">${lapNav()}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ph('sign-out',I.so)}</a></div>`
    :`<div class="right">${coin}${n==='A'?`<a class="soph" title="Sign out">${ph('sign-out',I.so)}</a>`:''}</div>${phoneNav(d)}`;
  const hint=!L&&n==='C'?`<span class="avhint" data-sheet style="left:${s.x+s.s-14}px;top:${s.y+s.s-14}px">${ph('caret-down','bold')}</span>`:'';
  const gh=g==='C'?(L?ghost(40,330,40,440,'Sections 2 and 3 sit here, overlapping the green'):ghost(16,200,16,260,'Section 2')+ghost(16,476,16,240,'Section 3'))
    :(L?ghost(40,380,40,380,'Sections 2 and 3: next lesson and practice'):ghost(20,250,20,230,'Section 2')+ghost(20,500,20,200,'Section 3'));
  return `<div class="pg ${m} cc bg${g} ${S.arrive?'arr':''}">${S.arrive&&g!=='C'?'<div class="wash"></div>':''}${bg}
   <div class="${!L&&n==='C'?'':''}" ${!L&&n==='C'?'data-sheet':''}>${av(m)}</div>${hint}
   <div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>
   ${right}
   <h1 class="hl rise" style="--i:2${g==='C'&&L?';top:150px':''}${g==='C'&&!L?';top:100px':''}">${d.first?'Welcome to<br>Gradia':'Welcome<br>back'}<span>.</span></h1>
   ${gh}</div>`}
function dev(m,sc){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m)}</div></div>`}
const seg=(lbl,arr,key)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${S[key]===v?'on':''}" data-${key}="${v}">${n}</button>`).join('')}</span>`;
function bars(){document.querySelectorAll('.onav').forEach(n=>{const a=n.querySelector('a.on'),p=n.querySelector('.bar');if(a&&p){p.style.left=a.offsetLeft+'px';p.style.width=a.offsetWidth+'px'}})}

const SUBS=[['ic','Icons',IC],['bg','Background',BG],['nav','Phone menu',NAV]];
function specimen(){const I=IC[S.see.ic];
  return `<h4 style="margin-top:14px">The icons, off and on</h4><div class="spec2">${I.set.map((n,k)=>`<div class="sp"><div class="pair"><span class="ic">${ph(n,I.off)}</span><span class="ic on">${ph(n,I.on)}</span></div>${LBL[k]}</div>`).join('')}<div class="sp"><div class="pair"><span class="ic">${ph('sign-out',I.so)}</span></div>Sign out</div><div class="sp"><div class="pair"><span class="ic" style="color:#E0A400">${ph('star','fill')}</span></div>Stars</div></div>`}
function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around',1],['2','Next lesson',0],['3','Practice',0],['4','How they connect',0]].map(([n,t,on])=>`<span class="step ${on?'on':'off'}"><span class="n">${n}</span>${t}</span>`).join('');
  const [key,title,OPTS]=SUBS.find(x=>x[0]===S.sub),k=S.see[key],o=OPTS[k],picked=S.pick[key]===k,si=SUBS.findIndex(x=>x[0]===S.sub);
  const phoneOnly=key==='nav';
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 1 of 3 · <span class="locked">${ph('check','bold')} Layout: C, Open corner</span></span><h1 class="h">Finishing section 1: ${title.toLowerCase()}</h1><p>Now we tune the open corner. Icons are Phosphor. Each part has three options, and the previews always show your current choice for the other two parts.</p>
   <div class="sub">${SUBS.map(([kk,t,OO],i)=>`<button class="${S.sub===kk?'on':''}" data-sub="${kk}"><span class="n">1${'abc'[i]}</span>${t}${S.pick[kk]?`<small>${S.pick[kk]}</small>`:''}</button>`).join('')}</div></div></div>
  <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(OPTS).map(([kk,oo])=>`<button class="ot ${k===kk?'on':''}" data-see="${kk}"><span class="L">${kk}</span><span><b>${oo.name}</b><span>${oo.line}</span>${S.pick[key]===kk?`<small>Your pick</small>`:''}</span></button>`).join('')}</div>
  <div class="stage"><div class="tools">${seg('Preview as',[['return','Returning'],['first','First visit']],'state')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['none','Not picked']],'av')}<button class="rep" id="replay">Replay arrival</button></div>
   <div class="frames">${phoneOnly?'':`<div>${dev('lap',.64)}<span class="flbl">Laptop</span></div>`}<div>${dev('ph',phoneOnly?.9:.64)}<span class="flbl">Phone${phoneOnly?' (shown bigger)':''}</span></div></div>
   <div class="sys" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1.6fr) auto"><div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p>${key==='ic'?specimen():''}</div>
   <div class="acts2"><button class="pick ${picked?'done':''}" data-pick="${k}">${picked?'Picked':'Pick option '+k}</button>${si<2?`<button class="rep" style="margin:0;justify-content:center;background:#fff;color:var(--ink);border:2px solid var(--g200)" data-sub="${SUBS[si+1][0]}">Next: ${SUBS[si+1][1]}</button>`:''}</div></div></div>`;
  document.getElementById('picktxt').innerHTML='Section 1 (Open corner): '+SUBS.map(([kk,t,OO])=>`${t} <b>${S.pick[kk]||'not picked'}</b>${S.pick[kk]?` <span style="opacity:.7">(${OO[S.pick[kk]].name})</span>`:''}`).join(' · ');
  bars();
}
document.addEventListener('click',e=>{
  const sh=e.target.closest('[data-sheet]');if(sh){sh.closest('.pg').classList.toggle('sheeton');return}
  const nv=e.target.closest('[data-nav]');
  if(nv){nv.closest('.pg').querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('on',x===nv));bars();return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.state)S.state=d.state;else if(d.av)S.av=d.av;else if(d.sub){S.sub=d.sub;scrollTo(0,0)}else if(d.see)S.see[S.sub]=d.see;else if(d.pick)S.pick[S.sub]=d.pick;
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
