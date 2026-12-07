
const ic=n=>`<i data-lucide="${n}"></i>`;
const W={lap:[1280,800],ph:[390,844]};
/* avatar landing spot: must match the PIN fly-to-home target */
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={state:'return',av:'engineer'};
let P={top:'T1',hero:'H1',prac:'P1'};

/* ---------- sample data (real fields: name, grade, next task, progress report, stars) ---------- */
function data(){
  const st=S.state,first=st==='first';
  return {st,name:'Amani',grade:7,stars:first?0:128,
    hello:first?'Welcome,':'Welcome back,',
    strand:'Whole numbers',
    next:first?{t:'Place value',n:1,of:6,lbl:'Your first lesson',btn:'Start'}:st==='done'?null:{t:'Rounding whole numbers',n:3,of:6,lbl:'Up next',btn:'Continue'},
    weak:first?[]:[['Rounding',42],['Number lines',55],['Order of operations',61]],
    recent:first?[]:[['Comparing numbers',70],['Reading big numbers',85],['Place value to millions',90]]};
}
const sk=(w,h,mt=0)=>`<div class="sk" style="width:${w};height:${h}px;margin-top:${mt}px"></div>`;
const av=(m,btn)=>{const s=SLOT[m];return `<div class="av ${btn?'avbtn':''}" style="left:${s.x}px;top:${s.y}px">${avSvg(S.av)}${btn?`<span class="chev">${ic('chevron-down')}</span>`:''}</div>`};

/* ================= SECTION 1: top of the page and the menu ================= */
const NAV=[['house','Home'],['book-open','Learn'],['award','Badges']];
const stars=d=>`<span class="stars">${ic('star')} ${d.stars}</span>`;
const tabs=()=>`<div class="tabs">${NAV.map(([i,n],k)=>`<a class="${k?'':'on'}">${ic(i)}<span>${n}</span></a>`).join('')}</div>`;
const TOP={
 T1:{name:'Open page, menu top-right',why:'No sidebar and no boxes. The avatar and the greeting own the top-left, and the menu is three plain words on the right, with a yellow underline on the page you are on. On a phone the menu moves to a bottom bar.',
  note:'Closest to the fly-to-home mockup. Calm, lots of white.',
  wrap(m,d,inner){const L=m==='lap';
   return av(m)+`<div class="hi rise" style="--i:0;left:${L?136:92}px;top:${L?38:20}px"><small>${d.hello}</small><strong>${d.name}</strong></div>`+
    (L?`<div class="tnav rise" style="--i:1">${NAV.map(([i,n],k)=>`<a class="${k?'':'on'}">${n}</a>`).join('')}${stars(d)}<a title="Log out">${ic('log-out')}</a></div>`
      :`<div class="rise" style="--i:1;position:absolute;right:20px;top:30px">${stars(d)}</div>${tabs()}`)+
    `<div class="main" style="${L?'left:40px;right:40px;top:150px;bottom:0;padding-bottom:30px':'left:20px;right:20px;top:104px;bottom:72px;padding-bottom:24px'}">${inner}</div>`}},
 T2:{name:'Side rail with "me" on top',why:'A slim white rail on the left. The avatar lands at the top of the rail, with the name and grade under it, like a badge. The menu sits under that, and stars and Log out sit at the bottom. The big greeting moves into the page.',
  note:'Feels most like an app. Uses more space on the left on laptops.',
  wrap(m,d,inner){const L=m==='lap';
   if(L)return `<div class="rail">${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade}</span></div><nav class="rise" style="--i:1">${NAV.map(([i,n],k)=>`<a class="${k?'':'on'}">${ic(i)} ${n}</a>`).join('')}</nav><div class="foot rise" style="--i:2">${stars(d)}<a>${ic('log-out')} Log out</a></div></div>`+
    `<div class="main" style="left:196px;right:40px;top:34px;bottom:0;padding-bottom:30px"><p class="h rise" style="--i:0;font-size:22px;margin:22px 0 30px;color:var(--g700)">${d.hello} ${d.name}</p>${inner}</div>`;
   return av(m)+`<div class="hi rise" style="--i:0;left:92px;top:24px"><strong style="font-size:21px">${d.name}</strong><small style="margin:4px 0 0">Grade ${d.grade}</small></div><div class="rise" style="--i:1;position:absolute;right:20px;top:30px">${stars(d)}</div>${tabs()}`+
    `<div class="main" style="left:20px;right:20px;top:96px;bottom:72px;padding-bottom:24px"><p class="h rise" style="--i:0;font-size:18px;margin:0 0 16px;color:var(--g700)">${d.hello} ${d.name}</p>${inner}</div>`}},
 T3:{name:'The avatar is the menu',why:'Nothing on screen but you, your greeting and your stars. Tap your avatar to open the menu (Home, Learn, Badges, Log out). The page stays almost empty, so the next lesson is the only thing to look at. Try tapping the avatar.',
  note:'Honest trade-off: some children will not guess that the avatar opens a menu. The small dark arrow on it helps, and "Pick any lesson" stays on the page.',
  wrap(m,d,inner){const L=m==='lap',s=SLOT[m];
   return av(m,true)+`<div class="menu" style="left:${s.x}px;top:${s.y+s.s+14}px">${NAV.map(([i,n])=>`<a>${ic(i)} ${n}</a>`).join('')}<hr><a>${ic('log-out')} Log out</a></div>`+
    `<div class="hi rise" style="--i:0;left:${L?136:92}px;top:${L?38:20}px"><small>${d.hello}</small><strong>${d.name}</strong></div>`+
    `<div class="rise" style="--i:1;position:absolute;right:${L?40:20}px;top:${L?50:30}px">${stars(d)}</div>`+
    `<div class="main" style="${L?'left:40px;right:40px;top:160px;bottom:0;padding-bottom:30px':'left:20px;right:20px;top:104px;bottom:0;padding-bottom:24px'}">${inner}</div>`}}
};

/* ================= SECTION 2: the next lesson ================= */
const heroLoad=()=>sk('140px',14)+sk('70%',52,14)+sk('40%',10,18)+sk('180px',56,26);
const doneTxt=`<div class="eyebrow">All done for now</div><h2 class="big">You finished today's path.</h2><p class="muted" style="margin:0">Pick any lesson to keep going.</p><div class="acts"><a class="cta">Pick a lesson ${ic('arrow-right')}</a></div>`;
const HERO={
 H1:{name:'One big line',why:'No card. The lesson name is the biggest thing on the page, with a thin progress line and one yellow button. "Pick any lesson" is a plain link beside it.',
  note:'Strongest focus. Very little decoration.',
  draw(m,d){if(d.st==='loading')return heroLoad();if(!d.next)return doneTxt;const n=d.next;
   return `<div class="eyebrow">${n.lbl} · ${d.strand}</div><h2 class="big">${n.t}</h2>${d.st==='first'?`<p class="cap">${n.of} short lessons in this topic</p>`:`<div class="prog"><i style="width:${(n.n-1)/n.of*100}%"></i></div><p class="cap">${n.n-1} of ${n.of} lessons done</p>`}<div class="acts"><a class="cta">${n.btn} ${ic('arrow-right')}</a><a class="lnk">Pick any lesson</a></div>`}},
 H2:{name:'Your path',why:'The topic shown as a path of stops: green ticks for lessons done, a big yellow stop for today, grey for what comes next. The child sees where they are, and the button sits under it.',
  note:'Shows progress at a glance. Needs the lesson list of the topic (we already have it for the Learn page).',
  draw(m,d){if(d.st==='loading')return sk('100%',74,10)+heroLoad();
   const of=6,cur=d.next?d.next.n:of+1;
   const nodes=Array.from({length:of},(_,k)=>{const i=k+1;return i<cur?`<span class="nd done">${ic('check')}</span>`:i===cur?`<span class="nd cur">${ic('play')}</span>`:`<span class="nd">${i}</span>`}).join('');
   const fill=Math.min(cur-1,of-1)/(of-1)*100;
   const path=`<div class="path"><span class="fill" style="width:calc((100% - 40px) * ${fill/100})"></span>${nodes}</div>`;
   if(!d.next)return path+doneTxt;const n=d.next;
   return `<div class="eyebrow">${d.strand} · lesson ${n.n} of ${n.of}</div>${path}<h2 class="big" style="font-size:${m==='lap'?44:32}px">${n.t}</h2><div class="acts" style="margin-top:6px"><a class="cta">${n.btn} ${ic('arrow-right')}</a><a class="lnk">Pick any lesson</a></div>`}},
 H3:{name:'Dark poster',why:'One dark panel on the white page, with the lesson number as a huge faint "03" behind the name, progress dashes and the yellow button. It is the only boxed thing on the page, so it pulls the eye.',
  note:'Bold and grown-up for Grades 7 to 9. It is a box, which you have not liked elsewhere, so it only works if nothing else is boxed.',
  draw(m,d){if(d.st==='loading')return `<div class="sk" style="height:${m==='lap'?250:290}px;border-radius:30px;max-width:900px"></div>`;
   if(!d.next)return `<div class="poster"><span class="num">${ic('check')}</span><div class="eyebrow">All done for now</div><h2 class="big">You finished today's path.</h2><div class="acts" style="margin:0"><a class="cta">Pick a lesson ${ic('arrow-right')}</a></div></div>`;
   const n=d.next;
   return `<div class="poster"><span class="num">0${n.n}</span><div class="eyebrow">${n.lbl} · ${d.strand}</div><h2 class="big">${n.t}</h2><div class="dots">${Array.from({length:n.of},(_,k)=>`<i class="${k<n.n-1?'on':''}"></i>`).join('')}</div><div class="acts" style="margin:0"><a class="cta">${n.btn} ${ic('arrow-right')}</a><a class="lnk" style="color:#fff">Pick any lesson</a></div></div>`}}
};

/* ================= SECTION 3: practice and progress ================= */
const firstPrac=`<p class="muted" style="margin:6px 0 0">After your first lesson, the skills to practise show up here.</p>`;
const pracLoad=()=>sk('200px',22)+`<div style="display:flex;gap:14px;margin-top:16px">${sk('180px',66)}${sk('180px',66)}${sk('180px',66)}</div>`;
const PRAC={
 P1:{name:'Daily 5 and skill rings',why:'A short line for the daily practice ("5 questions, about 4 min") with a Start button, then the weakest skills as rings you can tap to practise. The rings fill up as the child improves.',
  note:'Compact. Rings are easy to read at a glance.',
  draw(m,d){if(d.st==='loading')return pracLoad();
   return `<div class="row1"><div><h3 class="sub" style="margin:0">Daily practice</h3><span class="muted">5 questions · about 4 min</span></div><a class="ghost">${ic('zap')} Start</a></div>`+
    (d.weak.length?`<p class="muted" style="margin:0 0 10px;font-weight:600;color:var(--ink)">Worth another go</p><div class="rings">${d.weak.map(([s,p])=>`<a class="ringc"><span class="ring" style="--p:${p}"><span>${p}%</span></span>${s}</a>`).join('')}</div>`:firstPrac)}},
 P2:{name:'Skill bars',why:'A plain list of the skills to polish, each with a long bar, the score and a "Practise" link. Lines between rows instead of boxes. The daily practice button sits next to the heading.',
  note:'Clearest for comparing skills. Looks more like a report.',
  draw(m,d){if(d.st==='loading')return pracLoad();
   return `<div class="row1"><h3 class="sub" style="margin:0">Skills to polish</h3><a class="ghost">${ic('zap')} Daily 5</a></div>`+
    (d.weak.length?`<div class="bars">${d.weak.map(([s,p])=>`<div class="r"><b>${s}</b><span class="tr"><i style="width:${p}%"></i></span><span class="pc">${p}%</span><a class="lnk">Practise</a></div>`).join('')}</div>`:firstPrac)}},
 P3:{name:'My trail',why:'A line of stops going down: today\'s daily practice on top, then the last lessons with their scores. Green for strong, yellow for "worth another go". It tells the story of the week.',
  note:'Most personal. Shows recent lessons rather than weakest skills.',
  draw(m,d){if(d.st==='loading')return pracLoad();
   return `<h3 class="sub">My trail</h3><div class="trail"><div class="tr1 today"><span><b>Today</b> · Daily practice, 5 questions</span><a class="ghost">${ic('zap')} Start</a></div>`+
    (d.recent.length?d.recent.map(([t,s])=>`<div class="tr1 ${s<80?'mid':''}"><span>${t}</span><span class="sc">${s}%</span></div>`).join(''):`<div class="tr1" style="opacity:.5"><span>Your lessons will show up here</span></div>`)+`</div>`}}
};

/* ================= render ================= */
const SECS=[['top','1. Top and menu','Where the avatar lands, the greeting, stars, and the way to Learn and Badges. Today: grey frame, sidebar, search, and a Lottie boy instead of the child&rsquo;s avatar.',TOP],
 ['hero','2. Next lesson','The one thing the child should do next. Uses the next task the app already works out. Today: a card at the top.',HERO],
 ['prac','3. Practice','Daily practice plus what to work on, from the progress report. Today: a daily exercise card. No streaks, bell or chat.',PRAC]];

function page(m,picks,cls=''){const d=data();
  const inner=`<div class="rise" style="--i:2">${HERO[picks.hero].draw(m,d)}</div><div class="rise" style="--i:3;margin-top:${m==='lap'?44:34}px">${PRAC[picks.prac].draw(m,d)}</div>`;
  return `<div class="pg ${m} ${cls}">${TOP[picks.top].wrap(m,d,inner)}</div>`}
function dev(m,sc,html){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${html}</div></div>`}

let V={sec:'top',view:{...P}};
const ALL={...TOP,...HERO,...PRAC};
const letter=(OPTS,k)=>'ABC'[Object.keys(OPTS).indexOf(k)];
const STATES=[['first','First visit'],['return','Returning'],['done','Nothing to continue'],['loading','Loading']];
const AVS=[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['none','Not picked']];
const tools=()=>`<div class="tools">Preview as <span class="seg">${STATES.map(([k,n])=>`<button class="${S.state===k?'on':''}" data-st="${k}">${n}</button>`).join('')}</span> Avatar <span class="seg">${AVS.map(([k,n])=>`<button class="${S.av===k?'on':''}" data-av="${k}">${n}</button>`).join('')}</span></div>`;
const frames=(pk,cls='')=>`<div class="frames"><div>${dev('lap',.6,page('lap',pk,cls))}<span class="flbl">Laptop</span></div><div>${dev('ph',.62,page('ph',pk,cls))}<span class="flbl">Phone</span></div></div>`;

function render(){
  const secs=[...SECS.map(s=>s[0]),'all'];
  document.getElementById('steps').innerHTML=SECS.map(([key,title,,OPTS],i)=>`<button class="step ${V.sec===key?'on':''}" data-go="${key}"><span class="n">${i+1}</span>${title.replace(/^\d\. /,'')}<span class="lt">${letter(OPTS,P[key])}</span></button>`).join('')+
    `<button class="step ${V.sec==='all'?'on':''}" data-go="all"><span class="n">${ic('check')}</span>All together</button>`;
  let h='';
  if(V.sec==='all'){
    h=`<div class="head"><span class="k">Step 4 of 4</span><h1 class="h">Your picks, joined</h1><p>The whole page with your three picks. Press Replay to watch the avatar land after the PIN.</p></div>
    <div class="sum">${SECS.map(([key,title,,OPTS])=>`<div><span>${title.replace(/^\d\. /,'')}</span><b>${letter(OPTS,P[key])} · ${OPTS[P[key]].name}</b></div>`).join('')}</div>
    <div class="stage">${tools().replace('</div>',` <button class="rep" id="replay" style="margin-left:auto">${ic('rotate-ccw')} Replay arrival</button></div>`)}<div id="joined">${frames(P)}</div>
    <div class="about"><div><h4>Avatar spot, laptop</h4><p>76px, 40px from the left, 34px from the top.</p></div><div><h4>Avatar spot, phone</h4><p>56px, 20px from the left, 18px from the top.</p></div><div></div></div></div>`;
  }else{
    const si=SECS.findIndex(s=>s[0]===V.sec),[key,title,lead,OPTS]=SECS[si],k=V.view[key],o=OPTS[k],picked=P[key]===k;
    h=`<div class="head"><span class="k">Step ${si+1} of 4</span><h1 class="h">${title.replace(/^\d\. /,'')}</h1><p>${lead}</p></div>
    <div class="opts">${Object.entries(OPTS).map(([kk,oo],i)=>`<button class="ot ${k===kk?'on':''}" data-see="${kk}"><span class="L">${'ABC'[i]}</span><span><b>${oo.name}</b>${P[key]===kk?`<small>${ic('check')} Your pick</small>`:''}</span></button>`).join('')}</div>
    <div class="stage">${tools()}${frames({...P,[key]:k})}
    <div class="about"><div><h4>What it is</h4><p>${o.why}</p></div><div><h4>Good to know</h4><p>${o.note}</p></div>
    <div class="acts2"><button class="pick ${picked?'done':''}" data-pick="${k}">${picked?ic('check')+' Picked':'Pick option '+letter(OPTS,k)}</button><button class="nx" data-go="${secs[si+1]}">Next step ${ic('arrow-right')}</button></div></div></div>`;
  }
  document.getElementById('board').innerHTML=h;
  document.getElementById('picktxt').innerHTML='My picks: '+SECS.map(([key,title,,OPTS])=>`${title.replace(/^\d\. /,'')} <b>${letter(OPTS,P[key])}</b> <span style="opacity:.7">(${OPTS[P[key]].name})</span>`).join(' · ');
  window.lucide&&lucide.createIcons();
}
document.addEventListener('click',e=>{const t=e.target.closest('button,.avbtn');if(!t)return;const d=t.dataset;
  if(t.classList.contains('avbtn')){t.closest('.pg').classList.toggle('open');return}
  if(d.st){S.state=d.st}
  else if(d.av){S.av=d.av}
  else if(d.go){V.sec=d.go;scrollTo(0,0)}
  else if(d.see){V.view[V.sec]=d.see}
  else if(d.pick){P[V.sec]=d.pick}
  else if(t.id==='replay'){document.getElementById('joined').innerHTML=frames(P,'arrive');lucide.createIcons();return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my picks',1400);return}
  else return;
  render();
});
render();
</script>
</body>
</html>
