/* ================= section 3: practice ================= */
Object.assign(S,{st2:'next',c3:'A',wk:1,pic:0,pick3:null});
const PIC=[['zap','Lightning'],['dumbbell','Workout'],['shuffle','Mix'],['dices','Dice'],['gallery-vertical-end','Cards']];
const pIc=()=>lu(PIC[S.pic][0],2.2);
const TODAY=4,TARGET=4;
const PQ={
 first:{lock:1,wk:[0,0,0,0,0,0,0]},
 next:{at:0,q:'What is the 7 worth in 472?',ch:['7','70','700'],ok:1,sub:"5 questions on what you've learned",tm:'about 5 min',btn:'Start round',wk:[1,0,1,0,0,0,0]},
 half:{at:3,q:'Which digit is in the hundreds place in 5,284?',ch:['5','2','8'],ok:1,sub:'3 of 5 done. 2 to go.',tm:'2 min left',btn:'Finish round',wk:[1,0,1,0,0,0,0]},
 done:{at:0,q:'Round 347 to the nearest ten.',ch:['340','350','300'],ok:1,sub:'5 questions on all of Whole numbers',tm:'about 5 min',btn:'Start round',wk:[1,1,0,1,0,0,0]}
};
const P3=()=>PQ[S.st2==='load'?'next':S.st2];
const LOCKTXT='Practice opens after your first lesson.';

/* shared bits */
const kick=P=>`<div class="p3k"><span class="p3i">${pIc()}</span>Practice${P.lock?'':`<span class="tmc">${lu('clock')}${P.tm}</span>`}</div>`;
const ttl=P=>`<h3 class="p3t">Quick round</h3><p class="p3s">${P.lock?LOCKTXT:P.sub}</p>`;
const r5=P=>`<div class="r5">${[0,1,2,3,4].map(i=>`<i class="${P.lock?'':i<P.at?'d':i===P.at?'c':''}"></i>`).join('')}</div>`;
function week(P){if(!S.wk)return '';const n=P.wk.reduce((a,b)=>a+b,0);
  return `<div class="wk7">${'MTWTFSS'.split('').map((c,i)=>`<span class="d ${P.wk[i]?'y':''} ${i===TODAY?'t':''}">${P.wk[i]?lu('check',3):c}</span>`).join('')}<span class="wl">${P.lock?'This week':n+' of '+TARGET+' days'}</span></div>`}
const goB=(P,cls='')=>`<button class="btn3 p3go ${cls}" data-go3>${P.at?lu('arrow-right',2.5):luf('play')}${P.btn}</button>`;
const lockT=()=>`<p class="lkt">${lu('lock',2.2)}Opens after your first lesson</p>`;
const curlUp=c=>`<svg viewBox="0 0 26 22"><path d="M22 18 Q6 18 6 4" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M2 8 L6 3 L10 8" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* A: answer to start */
function cA(m,P){
  if(P.lock)return `<div class="p3c" data-p3>${kick(P)}${ttl(P)}<div class="qa lk"><div class="bars"><i style="width:80%"></i><i style="width:55%"></i><div class="row"><i></i><i></i><i></i></div></div><span class="lkb">${lu('lock',2.2)}</span></div><div class="p3b">${r5(P)}${week(P)}</div></div>`;
  return `<div class="p3c" data-p3>${kick(P)}${ttl(P)}<div class="qa"><span class="qtag">Question ${P.at+1} of 5</span><p class="qq">${P.q}</p><div class="qch">${P.ch.map((c,i)=>`<button data-ans="${i}">${c}</button>`).join('')}</div><div class="qn cav">${curlUp('#038A43')}tap an answer to start</div></div><div class="p3b">${r5(P)}${week(P)}</div></div>`}

/* B: the round ring */
const arc=(cx,cy,r,a0,a1)=>{const p=a=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
function ring(P,size){let s='';for(let k=0;k<5;k++){const d=arc(100,100,80,-90+k*72+9,-90+(k+1)*72-9),c=P.lock?'lk':k<P.at?'d':k===P.at?'c':'';s+=`<path class="tr" d="${d}"/><path class="a ${c}" style="--k:${k}" d="${d}" pathLength="1"/>`}
  const mid=P.lock?lu('lock',2.2):`<b>${5-P.at}</b><small>${P.at?'to go':'questions'}</small>`;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 200 200">${s}</svg><div class="rm">${mid}</div></div>`}
function cB(m,P){const L=m==='lap',act=P.lock?lockT():goB(P);
  if(L)return `<div class="p3c" data-p3>${kick(P)}${ttl(P)}<div class="rb">${ring(P,150)}</div>${act}${S.wk?`<div class="p3b">${week(P)}</div>`:''}</div>`;
  return `<div class="p3c" data-p3>${kick(P)}<div class="rbp">${ring(P,104)}<div>${ttl(P)}</div></div>${act}${S.wk?`<div class="p3b">${week(P)}</div>`:''}</div>`}

/* C: deal me five */
function deck(m,P){const L=m==='lap',u=L?1:.6,rem=5-P.at;let h='';
  for(let i=0;i<5;i++){const dn=!P.lock&&i<P.at;let t,hv,z;
    if(dn){const j=i;t=`translate(${((L?-104:-80)+j*5)*u}px,${(26-j*5)*u}px) scale(.72) rotateY(180deg)`;hv=t;z=1+j}
    else{const r=i-P.at;t=`translate(${(r*11+(P.at?30:0))*u}px,${-r*9*u}px)`;hv=`translate(${((r-(rem-1)/2)*(L?58:34)+(P.at?30:0)*u)}px,${-6*u}px)`;z=20-r}
    const face=dn?`<span class="ck">${lu('check',3)}</span>`:(i===P.at?P.q:'');
    h+=`<div class="cd ${dn?'dn':'r'} ${P.lock?'lk':''} ${!dn&&i===P.at?'fr':''}" style="--k:${i};--t:${t};--h:${hv};z-index:${z}"><div class="fc fb"><b>${i+1}</b></div><div class="fc fq">${face}</div></div>`}
  const note=P.lock?'':P.at?`<span class="dn3 l cav">${P.at} done!</span>`:`<span class="dn3 cav">one card,<br>one question</span>`;
  return `<div class="deck">${h}${note}${P.lock?`<span class="lkb">${lu('lock',2.2)}</span>`:''}</div>`}
function cC(m,P){const L=m==='lap',act=P.lock?lockT():goB(P,'yel');
  if(L)return `<div class="p3c ink" data-p3><div class="grain"></div>${kick(P)}${ttl(P)}${deck(m,P)}${act}${S.wk?`<div class="p3b">${week(P)}</div>`:''}</div>`;
  return `<div class="p3c ink" data-p3><div class="grain"></div>${kick(P)}<div class="dp">${deck(m,P)}<div>${ttl(P)}</div></div>${act}${S.wk?`<div class="p3b">${week(P)}</div>`:''}</div>`}

function load3(m){const L=m==='lap';return `<div class="p3c ld" data-p3><div class="shim" style="width:50%;height:30px"></div><div class="shim" style="width:70%;height:${L?28:22}px;margin-top:14px"></div><div class="shim" style="width:90%;height:14px;margin-top:8px"></div><div class="shim" style="height:${L?150:90}px;margin-top:16px;border-radius:20px;${L?'flex:1':''}"></div><div class="shim" style="height:${L?58:52}px;margin-top:14px;border-radius:18px"></div></div>`}

const C3={
 A:{name:'Answer to start',line:'The first question is right there. Answering it starts the round.',f:cA,
  idea:'The panel shows the real first question of the round with three answers. There is no Start button: tapping an answer is the start. Right answer: the chip turns green, the first piece of the bar fills, then the round opens on question 2. Wrong answer: a gentle "not quite, we\'ll look at it together", and the round opens on that question to explain it. Half done shows the question the child stopped on.',
  note:'The most inviting: the child is practising before they decide to. It is the same idea as Step right in (the real thing inside the card), so sections 2 and 3 feel like a pair. The first question has to load with the home page.'},
 B:{name:'The round ring',line:'A ring of five pieces, one per question, that fills as you go.',f:cB,
  idea:'A ring split into five pieces, one for each question, with the number left in the middle. Done pieces are green, the one you are on is yellow and pulses, later ones are pale, exactly like the lesson card\'s screen bar. The pieces draw themselves in on arrival, and Start makes them light up in turn before the round opens.',
  note:'The calmest and clearest, and it shares the lesson card\'s colour language, so the page reads as one system. The least playful of the three.'},
 C:{name:'Deal me five',line:'A dark panel with five question cards. Start flips the first one.',f:cC,
  idea:'A dark ink panel holds a deck of five green cards, numbered 1 to 5, stacked straight (no tilt). Hover spreads them out in a row. Start lifts the front card and flips it to show the question, then the round opens. Half done, the finished cards lie face up on a small pile with a green tick and a handwritten "3 done!".',
  note:'The most playful and the most different from the lesson card: practice gets its own dark look. Honest trade-off: a yellow button on ink is very loud, so it can pull the eye away from the next lesson, which should stay the main action.'}
};

/* phone page scrolls under the fixed menu; launches fill the screen */
function page3(m){const d=D(),L=m==='lap',H=L?390:270,p=['#037A3C','#05BE55'],LL=L2(),P=P3();
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>`;
  const card=S.st2==='load'?loadCard(m):b1(m,LL);
  const prac=`<div class="p3">${S.st2==='load'?load3(m):C3[S.c3].f(m,P)}</div>`;
  return `<div class="pg ${m} cc bgC ${S.arrive?'arr':''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band round" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greeting(m,d)}${card}${prac}</div>`}
function dev3(m,sc){const [w,h]=W[m];const inner=m==='lap'?page3(m):`<div class="scl">${page3(m)}</div><div class="cc navw" style="--bd:#037A3C;--bb:#05BE55">${phoneNav()}</div>`;
  return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp ${m}" style="width:${w}px;height:${h}px;transform:scale(${sc})">${inner}</div></div>`}
function sync3(){document.querySelectorAll('.pg').forEach(pg=>{const c=pg.querySelector('.s2'),p=pg.querySelector('.p3');if(!c||!p)return;
  if(pg.classList.contains('lap'))p.style.height=c.offsetHeight+'px';
  else{p.style.top=(c.offsetTop+c.offsetHeight+36)+'px';pg.style.height=(p.offsetTop+p.offsetHeight+112)+'px'}})}

/* the opening move, inside the screen (works for the scrolling phone too) */
function launch(el,sel,body,cls){const box=el.closest('.vp');if(box.querySelector('.launch'))return;
  const br=box.getBoundingClientRect(),sc=br.width/box.offsetWidth,w=el.closest('.pg').querySelector(sel).getBoundingClientRect();
  const c=v=>Math.max(0,v).toFixed(1);
  const t=(w.top-br.top)/sc,l=(w.left-br.left)/sc,rr=box.offsetWidth-(w.right-br.left)/sc,b=box.offsetHeight-(w.bottom-br.top)/sc;
  box.insertAdjacentHTML('beforeend',`<div class="launch ${cls}" style="--from:inset(${c(t)}px ${c(rr)}px ${c(b)}px ${c(l)}px round 28px);--to:inset(0px 0px 0px 0px round 0px)"><div class="grain"></div>${body}</div>`);
  const ln=box.lastElementChild;ln.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>ln.classList.add('go')))}
const lbody=(n,at,small,h2,note)=>`<div class="lin"><div class="lt"><button class="lx" data-close title="Back to home">${lu('x')}</button><div class="lsg">${Array.from({length:n},(_,i)=>`<i class="${i<at?'d':i===at?'c':''}"></i>`).join('')}</div></div><div class="lb"><small>${small}</small><h2>${h2}</h2><span class="cav">${note}</span></div></div>`;
function goLesson(el){const L=L2();launch(el,'[data-card]',lbody(12,L.at,L.lk,L.lt,L.lnote),'wt2')}
function goPrac(el,at,note){const P=P3();at=at==null?P.at:at;
  const h2=at===P.at?P.q:'Question '+(at+1)+' of 5';
  launch(el,'[data-p3]',lbody(5,at,'Quick round · question '+(at+1)+' of 5',h2,note||(P.at?'welcome back!':'here we go!')),S.c3==='C'?'':'wt2')}
function startPrac(btn){const pg=btn.closest('.pg');btn.disabled=true;
  if(S.c3==='B'){const r=pg.querySelector('.ring');r.classList.add('go');setTimeout(()=>goPrac(btn),620)}
  else if(S.c3==='C'){const f=pg.querySelector('.cd.fr');if(f)f.classList.add('flip');setTimeout(()=>goPrac(btn),900)}
  else goPrac(btn)}
function answer(b){const box=b.parentNode;if(box.dataset.done)return;box.dataset.done=1;const P=P3(),ok=+b.dataset.ans===P.ok,pg=b.closest('.pg');
  b.classList.add(ok?'ok':'no');const n=box.nextElementSibling;
  n.classList.toggle('bad',!ok);n.innerHTML=ok?'yes! on to the next one':"not quite, we'll look at it together";
  if(ok){const s=pg.querySelector('.p3 .r5 i.c');if(s)s.className='d'}
  setTimeout(()=>goPrac(b,ok?P.at+1:P.at,ok?'next one!':"let's look at it together"),950)}

function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','done'],['3','Practice','on'],['4','How they connect','off']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['load','Loading']],()=>S.st2,'st2')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['doctor','Doctor']],()=>S.av,'av')}${seg('My week',[[1,'Show'],[0,'Hide']],()=>S.wk,'wk')}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button></div>`;
  const frames=`<div class="frames"><div>${dev3('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev3('ph',.62)}<span class="flbl">Phone<small>scroll inside it to reach practice</small></span></div></div>`;
  const icp=`<div class="icp"><div class="hd"><h4>Practice icon (in the yellow square, on every option)</h4></div><div class="row"><div class="rl"><b>Practice</b><small>Quick round</small></div><div class="tiles">${PIC.map(([n,lbl],i)=>`<button class="ict ${S.pic===i?'on':''}" data-pic="${i}">${lu(n)}${lbl}</button>`).join('')}</div></div></div>`;
  const o=C3[S.c3];
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 3 of 3 · <span class="locked">${lu('check',2.5)} Sections 1 and 2 agreed</span></span><h1 class="h">Section 3: practice</h1>
    <p>Three fresh ideas for practice. A practice round is 5 short questions on what the child has already learned. It sits beside the lesson card on the laptop (same height, same top) and under it on the phone. Try every state, tap the answers, hover the cards, press Start.</p></div></div>
   <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(C3).map(([k,c])=>`<button class="ot ${S.c3===k?'on':''}" data-c3="${k}"><span class="L">${k}</span><span><b>${c.name}</b><span>${c.line}</span>${S.pick3===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}<p class="hint3">${lu('calendar-check')} <b>My week</b> shows the days practised this week against the proposed target of 4 days from the parent report plan (not final yet). It never shows when questions come back, and nothing in a round is labelled "review", as agreed. Hide it if it feels like pressure.</p></div>${icp}
   <div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.4fr) auto"><div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p></div><div class="acts2"><button class="pick ${S.pick3===S.c3?'done':''}" data-pick3="1">${S.pick3===S.c3?lu('check',3)+' Picked':'Pick '+S.c3}</button></div></div></div>`;
  document.getElementById('picktxt').innerHTML=`Section 3: practice · <b>${S.pick3?S.pick3+' ('+C3[S.pick3].name+')':'not picked yet'}</b> · icon <b>${PIC[S.pic][1]}</b> · my week <b>${S.wk?'shown':'hidden'}</b>`;
  requestAnimationFrame(()=>{setAll();fitT();sync3()});
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const g=e.target.closest('[data-go]');if(g){goLesson(g);return}
  const g3=e.target.closest('[data-go3]');if(g3){startPrac(g3);return}
  const an=e.target.closest('[data-ans]');if(an){answer(an);return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>{ln.remove();render()},300);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.av)S.av=d.av;else if(d.c3)S.c3=d.c3;else if(d.wk!=null)S.wk=+d.wk;else if(d.pic!=null)S.pic=+d.pic;
  else if(d.pick3)S.pick3=S.c3;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my pick',1400);return}
  else return;
  render();
});
render();document.fonts&&document.fonts.ready.then(()=>{fitT();sync3()});
