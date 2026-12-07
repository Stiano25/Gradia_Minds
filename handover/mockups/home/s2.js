const lu=(n,sw=2,cls='')=>`<svg class="lu ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${LU[n]}</svg>`;
const luf=n=>`<svg class="lu" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${LU[n]}</svg>`;
const W={lap:[1280,800],ph:[390,844]};
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={st2:'next',av:'engineer',arrive:false,c2:'A',v:{home:2,learn:0,badge:1,out:0},sw:2,act:'line',pick:null};
const D=()=>({name:'Amani',grade:7,first:S.st2==='first',stars:S.st2==='first'?0:128});
const av=m=>{const s=SLOT[m];return `<div class="av" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px">${avSvg(S.av)}</div>`};
const ghost=(l,t,r,h,txt)=>`<div class="ghost rise" style="--i:4;left:${l}px;top:${t}px;right:${r}px;height:${h}px">${txt}</div>`;
const LBL=['Home','Learn','Badges'];

/* ---------- section 1 (agreed): icons, nav, greeting ---------- */
const VAR={home:{v:[['house','solid']]},learn:{v:[['brain','']]},badge:{v:[['badge-check','solid']]},out:{v:[['log-out','']]}};
const KEYS=['home','learn','badge'];
function luv(name,fx,sw){let el=(LU[name].match(/<[^>]+>/g)||[]);
  if(fx==='solid'){const last=name.startsWith('house')?el.pop():el.shift();el=[last.replace('<path ','<path fill="currentColor" '),...el.map(x=>x.replace('<path ','<path stroke="var(--cut,#fff)" '))]}
  return `<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${el.join('')}</svg>`}
function ico(k,on){if(k==='star')return `<svg class="lu" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${LU.star}</svg>`;
  const g=k==='so'?'out':KEYS[k],[n,fx]=VAR[g].v[0];return luv(n,fx,S.sw)}
const bandBg=([d,b])=>`radial-gradient(135% 160% at 0 0,${d} 0%,${d} 28%,${b} 100%)`;
function phoneNav(){const items=LBL.map((l,k)=>`<a class="${k?'':'on'}" data-nav><span class="ic2">${ico(k,!k)}</span><span class="t">${l}</span></a>`).join('');
  return `<div class="fb2"><div class="goo"><span class="chip2"></span><span class="drop2"></span></div>${items}<span class="vr"></span><a class="so" title="Sign out"><span class="ic2">${ico('so',0)}</span><span class="t">Sign out</span></a></div>`}
const GP={first:'Shall we start your first lesson?',next:'Ready for Rounding whole numbers?',half:'Want to finish Rounding whole numbers?',done:'You finished Whole numbers! Ready for Fractions?',load:'Finding your next lesson…'};
function greeting(m,d){const L=m==='lap';return `<div class="greet gB" style="top:${L?132:90}px"><div class="bub"><span class="dots"><i></i><i></i><i></i></span><h1 class="type">${d.first?'Hi '+d.name+', welcome to Gradia!':'Welcome back, '+d.name+'!'}</h1><p>${GP[S.st2]}</p></div></div>`}

/* liquid nav motion (agreed: A) */
const tgt=(a,pad)=>({l:a.offsetLeft+pad,w:a.offsetWidth-pad*2});
function place(el,t){el.style.transition='none';el.style.left=t.l+'px';el.style.width=t.w+'px';el.style.transform='none';el.style.opacity=1}
function setAll(){document.querySelectorAll('.onav').forEach(n=>{const a=n.querySelector('a.on'),b=n.querySelector('.bar');if(a&&b)place(b,tgt(a,0))});
  document.querySelectorAll('.fb2').forEach(n=>{const a=n.querySelector('a.on'),c=n.querySelector('.chip2'),dr=n.querySelector('.drop2');if(a&&c){const t=tgt(a,4);place(c,t);place(dr,{l:t.l+t.w/2-9,w:18})}})}
function move(el,t,drop){const l0=el.offsetLeft,r0=l0+el.offsetWidth,tr=t.l+t.w;
  el.style.transition='left .18s cubic-bezier(.5,0,.9,.5),width .18s cubic-bezier(.5,0,.9,.5)';
  if(tr>r0){el.style.width=(tr-l0)+'px'}else{el.style.left=t.l+'px';el.style.width=(r0-t.l)+'px'}
  setTimeout(()=>{el.style.transition='left .34s cubic-bezier(.2,.9,.25,1.25),width .34s cubic-bezier(.2,.9,.25,1.25)';el.style.left=t.l+'px';el.style.width=t.w+'px'},170);
  if(drop){drop.style.transition='left .5s .12s cubic-bezier(.3,.9,.3,1.1)';drop.style.left=(t.l+t.w/2-9)+'px'}}
function tap(a){const box=a.parentNode;box.querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('on',x===a));
  const bar=box.querySelector('.bar'),chip=box.querySelector('.chip2');if(bar)move(bar,tgt(a,0));if(chip)move(chip,tgt(a,4),box.querySelector('.drop2'));
  const ic=a.querySelector('.ic2,svg');if(ic){ic.classList.remove('wob');ic.offsetWidth;ic.classList.add('wob')}}

/* ---------- lesson data for each preview state ---------- */
const TOP=[['Place value','Place value'],['Numbers in words','In words'],['Rounding whole numbers','Rounding'],['Even and odd numbers','Even and odd'],['Squares of numbers','Squares']];
const LS={
 first:{i:0,done:0,at:0,vis:'pv',ask:'What will I learn?',yes:"Yes, let's start",about:['Every digit has a value.','In 472 the 7 sits in the tens place, so it is worth 70.'],facts:'Lesson 1 of 5 · Whole numbers · about 10 min',
  bk:'Your first lesson · Whole numbers',bt:'Place value',min:'10 min',tag:'Screen 1: the first idea',bnote:'One idea at a time. You tap Next when you are ready.',btn:'Start my first lesson',btnS:'Start',ic:'play',
  cic:'map-pin',ck:'Your first lesson',ct:'Place value',cm:'About 10 min · 12 short screens',cn:'start here!',lk:'Lesson 1 of 5 · Whole numbers',lt:'Place value',lnote:'here we go!'},
 next:{i:2,done:2,at:0,vis:'rd',ask:"What's it about?",yes:"Yes, let's go!",about:['Rounding means picking a close, easy number.','347 is closer to 350 than to 340, so 347 rounds to 350.'],facts:'Lesson 3 of 5 · Whole numbers · about 10 min',
  bk:'Lesson 3 of 5 · Whole numbers',bt:'Rounding whole numbers',min:'10 min',tag:'Screen 1: the first idea',bnote:'One idea at a time. You tap Next when you are ready.',btn:'Start lesson',ic:'play',
  cic:'map-pin',ck:'Next up · lesson 3 of 5',ct:'Rounding whole numbers',cm:'About 10 min · 12 short screens',cn:'next up!',lk:'Lesson 3 of 5 · Whole numbers',lt:'Rounding whole numbers',lnote:'here we go!'},
 half:{i:2,done:2,at:4,vis:'h5',ask:'Where was I?',yes:'Yes, carry on',about:['You stopped at screen 5 of 12.','You were rounding 862 to the nearest ten. 8 short screens to go.'],facts:'Screen 5 of 12 · about 5 min left',
  bk:'Lesson 3 of 5 · screen 5 of 12',bt:'Rounding whole numbers',min:'5 min left',tag:'Where you stopped',bnote:'Pick up right where you left off.',btn:'Pick up at screen 5',btnS:'Carry on',ic:'arrow-right',
  cic:'hourglass',ck:'Half done · screen 5 of 12',ct:'Rounding whole numbers',cm:'About 5 min left',cn:'half done!',lk:'Screen 5 of 12',lt:'Rounding whole numbers',lnote:'welcome back!'},
 done:{i:5,done:5,at:0,topicDone:1,vis:'fr',ask:'What are fractions?',yes:'Yes, show me',about:['A fraction is a part of a whole.','Cut a bar into 4 equal parts. One part is one quarter.'],facts:'Whole numbers done · next: Fractions',
  bk:'New topic · lesson 1 of 6',bt:'What is a fraction?',min:'10 min',tag:'Whole numbers done!',bnote:'A new topic starts from the very beginning.',btn:'Start Fractions',ic:'play',
  cic:'flag',ck:'Whole numbers finished',ct:'Next topic: Fractions',cm:'6 lessons, starting with What is a fraction?',cn:'next topic!',lk:'Lesson 1 of 6 · Fractions',lt:'What is a fraction?',lnote:'a new topic!'}
};
const L2=()=>LS[S.st2==='load'?'next':S.st2];
const btnIc=L=>L.ic==='play'?luf('play'):lu(L.ic,2.5);

/* ---------- tiny live pictures of the lesson's first idea ---------- */
function vis(k){const I='#14111F',G='#038A43';
 const tk=(x0,step,y,n,mid)=>Array.from({length:n+1},(_,i)=>{const h=i===0||i===n?14:i===mid?10:6;return `<line x1="${x0+i*step}" y1="${y-h}" x2="${x0+i*step}" y2="${y+h}" stroke="${I}" stroke-width="${h>10?3:2}" stroke-linecap="round"/>`}).join('');
 if(k==='rd')return `<svg viewBox="0 0 520 165"><line x1="40" y1="112" x2="480" y2="112" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${tk(40,44,112,10,5)}
  <path class="dr" pathLength="1" d="M348 98 Q414 30 480 98" stroke="#05BE55" stroke-width="4" fill="none" stroke-linecap="round"/>
  <text class="cv ap" x="414" y="50" text-anchor="middle" font-size="27" fill="${G}" style="animation-delay:.3s">3 steps</text>
  <path class="dr" pathLength="1" d="M348 98 Q194 -10 40 98" stroke="#B9B5C9" stroke-width="3" fill="none" stroke-linecap="round" style="animation-delay:.9s"/>
  <text class="cv ap" x="194" y="30" text-anchor="middle" font-size="25" fill="#8A86A0" style="animation-delay:1.2s">7 steps</text>
  <text x="40" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="${I}">340</text><text class="gr" x="480" y="152" text-anchor="middle" font-size="18" font-weight="800">350</text>
  <g class="bob"><circle cx="348" cy="112" r="11" fill="#FFC81E" stroke="${I}" stroke-width="3"/></g><text x="348" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="${I}">347</text></svg>`;
 if(k==='pv')return `<svg viewBox="0 0 520 175">${[['Hundreds',145,'4'],['Tens',260,'7'],['Ones',375,'2']].map(([t,x,dg],i)=>`<text x="${x}" y="34" text-anchor="middle" font-size="15" font-weight="600" fill="#4A465C" style="font-family:Lexend">${t}</text><rect ${i===1?'class="hi"':''} x="${x-50}" y="46" width="100" height="92" rx="16" fill="#fff" stroke="${I}" stroke-width="2.5"/><text x="${x}" y="111" text-anchor="middle" font-size="52" font-weight="800" fill="${I}">${dg}</text>`).join('')}
  <text class="cv ap" x="260" y="168" text-anchor="middle" font-size="28" fill="${G}" style="animation-delay:1.6s">worth 70!</text></svg>`;
 if(k==='fr')return `<svg viewBox="0 0 520 165"><rect x="60" y="34" width="400" height="74" rx="14" fill="#fff"/><rect class="fill" x="60" y="34" width="100" height="74" fill="#FFC81E"/>
  <rect x="60" y="34" width="400" height="74" rx="14" fill="none" stroke="${I}" stroke-width="2.5"/>${[160,260,360].map(x=>`<line x1="${x}" y1="34" x2="${x}" y2="108" stroke="${I}" stroke-width="2.5"/>`).join('')}
  <g class="ap" style="animation-delay:1.1s"><text x="110" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="${I}">1</text><line x1="98" y1="74" x2="122" y2="74" stroke="${I}" stroke-width="2.5"/><text x="110" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="${I}">4</text></g>
  <text class="cv ap" x="260" y="150" text-anchor="middle" font-size="28" fill="${G}" style="animation-delay:1.5s">1 of 4 equal parts</text></svg>`;
 return `<svg viewBox="0 0 520 165"><text x="260" y="24" text-anchor="middle" font-size="21" font-weight="700" fill="${I}">Round 862 to the nearest ten.</text>
  <line x1="60" y1="88" x2="460" y2="88" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${tk(60,40,88,10,5)}
  <text x="60" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="${I}">860</text><text x="460" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="${I}">870</text>
  <g class="bob"><circle cx="140" cy="88" r="10" fill="#FFC81E" stroke="${I}" stroke-width="3"/></g><text x="140" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="${I}">862</text>
  ${[[170,'860'],[280,'870']].map(([x,t])=>`<rect x="${x}" y="130" width="74" height="32" rx="16" fill="#fff" stroke="#D6D3E0" stroke-width="2"/><text x="${x+37}" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="${I}">${t}</text>`).join('')}
  <text class="cv" x="212" y="58" font-size="25" fill="${G}">you stopped here</text><path d="M206 50 Q170 40 150 70" fill="none" stroke="${G}" stroke-width="2.5" stroke-linecap="round"/><path d="M145 61 L150 71 L158 63" fill="none" stroke="${G}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`}

/* ---------- concept A: say yes ---------- */
function cA(m,d,L){
  if(S.st2==='load')return `<div class="s2 ra ld"><span class="sk1 shimg"></span><span class="sk2 shimg"></span></div>`;
  const ring=L.at?`<span class="rg5" style="--p:${Math.round(L.at/12*100)}"></span>`:'';
  const dots=Array.from({length:5},(_,i)=>`<i class="${i<L.done?'d':i===L.i?'c':''}"></i>`).join('');
  return `<div class="s2 ra"><button class="ask" data-ask>${lu('message-circle-question')}${L.ask}</button><button class="yes" data-go="a">${ring}<span>${L.yes}</span><span class="go">${lu('arrow-right',2.6)}</span></button></div>
   <div class="s2 fa"><span class="tdots">${dots}</span><span>${L.facts}</span></div>`}
const exHTML=L=>`<div class="s2 exw"><div class="mini">${avSvg(S.av)}</div><div class="ex"><span class="dts"><i></i><i></i><i></i></span><button class="x" data-exx title="Close">${lu('x')}</button><div class="vis">${vis(L.vis)}</div><div class="tx"><h3>${L.about[0]}</h3><p>${L.about[1]}</p></div></div></div>`;

/* ---------- concept B: step right in ---------- */
function cB(m,d,L){const P=m==='lap';
  if(S.st2==='load')return `<div class="s2 wb"><div class="sh s2b"></div><div class="sh"></div><div class="win"><div class="shim" style="width:40%;height:14px"></div><div class="shim" style="width:65%;height:${P?34:24}px;margin-top:10px"></div><div class="shim" style="height:8px;margin-top:20px"></div><div class="shim" style="height:${P?166:170}px;margin-top:${P?42:34}px;border-radius:22px"></div><div class="wf"><span></span><div class="shim" style="width:${P?'230px':'100%'};height:${P?58:52}px;border-radius:18px"></div></div></div></div>`;
  const segs=Array.from({length:12},(_,i)=>`<i class="${i<L.at?'d':i===L.at?'c':''}"></i>`).join('');
  const cur=Math.floor(L.at/4);
  const phs=[['eye','Show me'],['hand','Try it'],['pencil-line','On my own']].map(([ic,t],i)=>`<span class="${i===cur?'on':''}">${lu(ic)}${t}</span>`).join('');
  return `<div class="s2 wb"><div class="sh s2b"></div><div class="sh"></div><div class="win"><div class="wh"><div><div class="wk">${L.bk}</div><h2 class="wt">${L.bt}</h2></div><span class="tmc">${lu('clock')}${L.min}</span></div>
   <div class="segs">${segs}</div><div class="phs">${phs}</div>
   <div class="scr"><span class="tag">${L.tag}</span><div class="vis">${vis(L.vis)}</div></div>
   <div class="wf"><p>${lu('lightbulb')}${L.bnote}</p><button class="btn3" data-go="b">${btnIc(L)}${P?L.btn:(L.btnS||L.btn)}</button></div></div></div>`}

/* ---------- concept C: on the trail ---------- */
function cC(m,d,L){const P=m==='lap',done=S.st2==='done',ld=S.st2==='load';
  const zone=P?810:358,y0=P?150:100,x0=P?86:34,x1=zone-(P?86:34),H=P?272:352;
  const list=done?[...TOP.map(t=>({s:t[1],k:'d'})),{s:'Fractions',k:'c',flag:1}]:TOP.map((t,i)=>({s:t[1],k:i<L.done?'d':i===L.i?'c':'f',n:i+1}));
  const n=list.length,step=(x1-x0)/(n-1),amp=P?14:8;
  const pts=list.map((s,i)=>[Math.round(x0+i*step),Math.round(y0+(i%2?-amp:amp*.6))]);
  if(ld)return `<div class="s2 tr"><div class="shim" style="position:absolute;left:${P?30:16}px;top:${P?24:16}px;width:${P?220:150}px;height:20px"></div>${pts.slice(0,5).map(([x,y])=>`<div class="shim" style="position:absolute;left:${x-(P?26:16)}px;top:${y-(P?26:16)}px;width:${P?52:32}px;height:${P?52:32}px;border-radius:50%"></div>`).join('')}
    <div class="tdet" style="animation:none"><div class="shim" style="width:50%;height:14px"></div><div class="shim" style="width:85%;height:30px;margin:12px 0"></div><div class="shim" style="width:60%;height:14px;margin-bottom:18px"></div><div class="shim" style="width:${P?'180px':'100%'};height:${P?58:52}px;border-radius:18px"></div></div></div>`;
  let segs='';for(let i=0;i<n-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],k=list[i+1].k==='f'?'f':'d';
    segs+=`<path class="sg ${k}" ${k==='d'?`pathLength="1" style="animation-delay:${(.6+i*.3).toFixed(2)}s"`:''} d="M${a[0]} ${a[1]} C${a[0]+dx/2} ${a[1]} ${b[0]-dx/2} ${b[1]} ${b[0]} ${b[1]}"/>`}
  let ci=list.findIndex(s=>s.k==='c');
  const stops=list.map((s,i)=>{const [x,y]=pts[i],dl=s.k==='c'?(.6+Math.max(0,i)*.3):(.45+i*.3);
    const inner=s.k==='d'?lu('check',3):s.k==='c'?(s.flag?lu('flag',2.4):(L.at?lu('arrow-right',2.6):luf('play'))):s.n;
    const pr=s.k==='c'&&L.at?`<svg class="pr" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(20,17,31,.12)" stroke-width="5"/><circle cx="50" cy="50" r="46" fill="none" stroke="#14111F" stroke-width="5" stroke-linecap="round" pathLength="12" stroke-dasharray="${L.at} 12"/></svg>`:'';
    return `<div class="stop ${s.k} ${s.flag?'flg':''}" style="left:${x}px;top:${y}px;animation-delay:${dl.toFixed(2)}s" ${s.k==='c'?'data-go="c" title="Start"':''}>${pr}${inner}<span class="nm">${s.s}</span></div>`}).join('');
  const [cx,cy]=pts[ci];let note;
  if(P){const flip=cx+190>zone;note=`<div class="tnote" style="${flip?`right:${1200-(cx-40)}px`:`left:${cx+40}px`};top:${cy-104}px"><b>${L.cn}</b><svg width="36" height="40" style="${flip?'right:-30px;transform:scaleX(-1)':'left:-30px'};top:20px"><path d="M28 4 Q6 6 8 34" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M2 27 L8 35 L15 28" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`}
  else{const lx=Math.min(cx+24,358-120);note=`<div class="tnote" style="left:${lx}px;top:${cy+30}px"><b>${L.cn}</b></div>`}
  return `<div class="s2 tr"><div class="th">${done?'Whole numbers':'Whole numbers'}<span>${L.done} of 5 done</span></div>
   <svg class="pth" width="${zone}" height="${H}">${segs}</svg>${stops}${note}
   <div class="tdet"><span class="k">${lu(L.cic)}${L.ck}</span><h3>${L.ct}</h3><p>${L.cm}</p><button class="btn3" data-go="c">${btnIc(L)}${P?L.btn:(L.btnS||L.btn)}</button></div></div>`}

/* ---------- lesson opening ---------- */
function go(el){const pg=el.closest('.pg');if(pg.querySelector('.launch'))return;const L=L2(),c=el.dataset.go;
  const pr=pg.getBoundingClientRect(),sc=pr.width/pg.offsetWidth,r=el.getBoundingClientRect();
  const x=Math.round((r.left+r.width/2-pr.left)/sc),y=Math.round((r.top+r.height/2-pr.top)/sc);
  let from,to,cls='';
  if(c==='b'){const w=pg.querySelector('.win').getBoundingClientRect(),t=(w.top-pr.top)/sc,l=(w.left-pr.left)/sc,rr=pg.offsetWidth-(w.right-pr.left)/sc,b=pg.offsetHeight-(w.bottom-pr.top)/sc;
    from=`inset(${t.toFixed(1)}px ${rr.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round 28px)`;to='inset(0px 0px 0px 0px round 0px)';cls='wt2'}
  else{from=`circle(0px at ${x}px ${y}px)`;to=`circle(1700px at ${x}px ${y}px)`}
  const segs=Array.from({length:12},(_,i)=>`<i class="${i<L.at?'d':i===L.at?'c':''}"></i>`).join('');
  if(c==='a')el.classList.add('sent');
  setTimeout(()=>{pg.insertAdjacentHTML('beforeend',`<div class="launch ${cls}" style="--from:${from};--to:${to}"><div class="grain"></div><div class="lin"><div class="lt"><button class="lx" data-close title="Back to home">${lu('x')}</button><div class="lsg">${segs}</div></div><div class="lb"><small>${L.lk}</small><h2>${L.lt}</h2><span class="cav">${L.lnote}</span></div></div></div>`);
    const ln=pg.lastElementChild;ln.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>ln.classList.add('go')))},c==='a'?330:60)}

/* ---------- the page ---------- */
function page(m){const d=D(),L=m==='lap',H=L?390:270,p=['#037A3C','#05BE55'],LL=L2();
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>${phoneNav()}`;
  const s2=S.c2==='A'?cA(m,d,LL):S.c2==='B'?cB(m,d,LL):cC(m,d,LL);
  const g3={A:L?[40,476,40,294]:[16,340,16,392],B:L?[905,330,40,420]:[16,640,16,100],C:L?[40,626,40,144]:[16,598,16,132]}[S.c2];
  return `<div class="pg ${m} cc bgC ${S.arrive?'arr':''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band round" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greeting(m,d)}${s2}${ghost(...g3,'Section 3: practice')}</div>`}
function dev(m,sc){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m)}</div></div>`}
const seg=(lbl,arr,get,attr)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${get()==v?'on':''}" data-${attr}="${v}">${n}</button>`).join('')}</span>`;

/* ---------- the three concepts ---------- */
const C2={
 A:{name:'Say yes',line:'The lesson is your answer to the avatar\'s question',
  idea:'The avatar has just asked "Ready for Rounding whole numbers?", so the next lesson is simply the child\'s answer. A big yellow reply bubble, "Yes, let\'s go!", slides in on the child\'s side of the chat. Beside it, "What\'s it about?" makes the avatar answer with one line and a tiny moving picture before they start. Pressing Yes sends the bubble up to the avatar and the lesson opens.',
  note:'The lightest and most personal: no card, the page keeps talking. The lesson name lives in the avatar\'s question, and the lesson facts sit as one quiet line under the band. "What\'s it about?" is understand-first in miniature.',
  tryit:'Tap "What\'s it about?", then the yellow Yes.'},
 B:{name:'Step right in',line:'A window into the lesson itself, already moving',
  idea:'The panel is a small copy of the lesson player. It has the lesson\'s screen bar split into Show me, Try it and On my own, and the first idea is already moving inside it (347 hopping to 350). Half done, it shows the exact screen they stopped on. Pressing Start grows the window to full screen, so home opens straight into the lesson.',
  note:'The biggest, clearest main action and the most depth (screens stacked behind the window). It takes the most room, so practice (section 3) sits beside it on the laptop and below it on the phone.',
  tryit:'Tap Start lesson, then the X to come back.'},
 C:{name:'On the trail',line:'Where this lesson sits in the topic, with the next stop lit up',
  idea:'The topic\'s lessons are stops on a trail. Done stops are green with a tick, the next one is a big yellow stop with a handwritten "next up!", and the rest wait with dashed edges. The trail draws itself up to the next stop when the page opens. The lesson name and Start sit beside it. When a topic is finished, the trail ends at a flag that opens the next topic.',
  note:'The best sense of progress and what comes next. Trails are common in learning apps; the hand-drawn path and notes keep it ours. On the phone only the next lesson is named, the other stops show a tick or a number.',
  tryit:'Tap the yellow stop or Start.'}
};

/* ---------- board ---------- */
function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','on'],['3','Practice','off'],['4','How they connect','off']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['load','Loading']],()=>S.st2,'st2')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['doctor','Doctor']],()=>S.av,'av')}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button></div>`;
  const frames=`<div class="frames"><div>${dev('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev('ph',.62)}<span class="flbl">Phone</span></div></div>`;
  const o=C2[S.c2];
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 2 of 3 · <span class="locked">${lu('check',2.5)} Section 1 agreed: Open corner, Green shelf, your avatar says hi</span></span><h1 class="h">Section 2: the next lesson</h1>
    <p>The avatar asks "Ready for Rounding whole numbers?". Here are three different ways for the page to answer it. Use "Preview as" for a first visit, a half-done lesson, a finished topic and loading. Every button works.</p></div></div>
   <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(C2).map(([k,c])=>`<button class="ot ${S.c2===k?'on':''}" data-c2="${k}"><span class="L">${k}</span><span><b>${c.name}</b><span>${c.line}</span>${S.pick===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}</div>
   <div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.4fr) auto"><div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p><h4 style="margin-top:14px">Try it</h4><p>${o.tryit}</p></div><div class="acts2"><button class="pick ${S.pick===S.c2?'done':''}" data-pick="1">${S.pick===S.c2?lu('check',3)+' Picked':'Pick '+S.c2+': '+o.name}</button></div></div></div>`;
  document.getElementById('picktxt').innerHTML=`Section 1: <b>agreed</b> · Section 2, next lesson: <b>${S.pick?S.pick+' ('+C2[S.pick].name+')':'not picked yet'}</b>`;
  requestAnimationFrame(setAll);
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const g=e.target.closest('[data-go]');if(g){go(g);return}
  const ak=e.target.closest('[data-ask]');if(ak){const pg=ak.closest('.pg'),ex=pg.querySelector('.exw');if(ex)ex.remove();else pg.insertAdjacentHTML('beforeend',exHTML(L2()));return}
  const xx=e.target.closest('[data-exx]');if(xx){xx.closest('.exw').remove();return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch'),pg=ln.closest('.pg');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>ln.remove(),300);pg.querySelectorAll('.sent').forEach(x=>x.classList.remove('sent'));return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.av)S.av=d.av;else if(d.c2)S.c2=d.c2;else if(d.pick)S.pick=S.c2;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my picks',1400);return}
  else return;
  render();
});
render();
}
</script>
<svg width="0" height="0" style="position:absolute"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></svg>
</body>
</html>
