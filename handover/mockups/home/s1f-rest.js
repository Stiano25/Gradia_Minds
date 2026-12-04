/* ---------- band colours: deep (where the text sits) to bright ---------- */
const PAL={brand:['#037A3C','#05BE55','Brand green'],engineer:['#037A3C','#05BE55','Green (Engineer)'],coder:['#037A3C','#05BE55','Green (Coder)'],
 astronaut:['#14111F','#40366A','Night (Astronaut)'],parent:['#14111F','#40366A','Night'],ranger:['#5E3C00','#9C6600','Amber, darkened (Ranger)'],
 doctor:['#08584A','#12927A','Teal, darkened (Doctor)'],none:['#08584A','#12927A','Teal, darkened (not picked)']};
const pal=()=>PAL[S.band==='brand'?'brand':S.av]||PAL.brand;
const bandBg=([d,b])=>`radial-gradient(135% 160% at 0 0,${d} 0%,${d} 28%,${b} 100%)`;

/* ---------- motion options ---------- */
const MOT={
 A:{name:'Liquid',line:'The chip stretches like a drop of water, then pulls in',
  idea:'When you tap another page, the green chip stretches towards it, its back edge then catches up, and a small droplet trails behind and melts into it. The edges blend like liquid. The yellow line on the laptop stretches the same way.',
  note:'The most "enjoyable" feel. About 0.5 seconds, so it never slows the child down.'},
 B:{name:'Spring',line:'The chip glides over with a little bounce, the icon pops',
  idea:'The chip slides to the new page with a soft spring, overshooting a touch and settling. The new icon gives a small squash and pop as the chip arrives. The laptop line glides the same way.',
  note:'Crisp and clear. The bounce is small, so it feels lively but not silly.'},
 C:{name:'Drop and fill',line:'The old chip drains away, a drop lands and fills the new one',
  idea:'The old chip shrinks into a drop and disappears. A drop lands under the new icon, sends out a soft ring, and swells into the chip. The laptop line grows out from the middle of the word.',
  note:'Feels like tapping water. A little slower to read than Spring, because the chip leaves before it arrives.'}
};

function phoneNav(){const items=LBL.map((l,k)=>`<a class="${k?'':'on'}" data-nav><span class="ic2">${ico(k,!k)}</span><span class="t">${l}</span></a>`).join('');
  return `<div class="fb2"><div class="goo"><span class="chip2"></span><span class="drop2"></span></div>${items}<span class="vr"></span><a class="so" title="Sign out"><span class="ic2">${ico('so',0)}</span><span class="t">Sign out</span></a></div>`}

/* ---------- the page ---------- */
function page(m){const d=D(),L=m==='lap',R=S.R,p=pal();
  let H={s:L?330:220,m:L?390:250,t:L?450:290}[R.h];if(S.greet==='C')H+=L?90:120;if(S.greet==='B'&&!L)H+=20;
  const coin=`<span class="coin"><span>${ico('star',1)}</span>${d.stars}</span>`;
  const navL=`<nav class="onav">${LBL.map((n,k)=>`<a class="${k?'':'on'} rise" style="--i:${k+1}" data-nav>${ico(k,!k)}<span>${n}</span></a>`).join('')}<span class="bar"></span></nav>`;
  const right=L?`<div class="right">${navL}<span class="vr"></span>${coin}<a class="ib" title="Sign out">${ico('so',0)}</a></div>`:`<div class="right">${coin}</div>${phoneNav()}`;
  const gt=H-(R.ov?(L?60:50):-24);
  const gh=L?ghost(40,gt,40,800-gt-30,'Sections 2 and 3 sit here'):ghost(16,gt,16,230,'Section 2')+ghost(16,gt+250,16,200,'Section 3');
  return `<div class="pg ${m} cc bgC ${S.arrive?'arr':''}" style="--bd:${p[0]};--bb:${p[1]}"><div class="band ${R.shape}" style="height:${H}px;background:${bandBg(p)}"><div class="gl ysoft"></div><div class="grain"></div><div class="b7">${d.grade}</div><div class="lip"></div></div>
   ${av(m)}<div class="who rise" style="--i:0"><b>${d.name}</b><span>Grade ${d.grade} · Mathematics</span></div>${right}
   ${greeting(m,d)}
   ${gh}</div>`}
function dev(m,sc){const [w,h]=W[m];return `<div class="dev" style="width:${w*sc+12}px;height:${h*sc+12}px"><div class="vp" style="width:${w}px;height:${h}px;transform:scale(${sc})">${page(m)}</div></div>`}
const seg=(lbl,arr,get,attr)=>`${lbl} <span class="seg">${arr.map(([v,n])=>`<button class="${get()==v?'on':''}" data-${attr}="${v}">${n}</button>`).join('')}</span>`;


/* ---------- greetings ---------- */
const GR={
 A:{name:'Words that rise',line:'Date, a big welcome with your name underlined, one line about your progress',
  idea:'Three clear levels: a small date line, the big welcome with the child\'s name in yellow, and one short line about where they are ("2 lessons to finish Whole numbers"). The words rise into place one by one out of a soft blur, then a hand-drawn yellow stroke draws itself under the name.',
  note:'Clear hierarchy and a personal touch. Everything lines up on one left edge with the avatar.'},
 B:{name:'Your avatar says hi',line:'The greeting is a speech bubble from the avatar, typed in',
  idea:'The avatar talks. A large white speech bubble pops out of the avatar with a spring, three typing dots show for a moment, then the welcome types itself in. A second line asks about the next lesson. It gives the page a voice and a character.',
  note:'The most soul. The bubble is white on the green band, so it is the brightest thing at the top and pulls the eye.'},
 C:{name:'Welcome with live numbers',line:'The welcome sits above glass tiles where your stars and lessons count up',
  idea:'The welcome and progress line sit above three frosted glass tiles on the band: stars, lessons done and topic progress. On arrival the numbers count up and the progress ring fills, so the child sees their effort add up.',
  note:'Most depth (glass over the band) and the most rewarding. It adds numbers to the top of the page, so the lesson below must stay clearly the main action.'}
};
function greeting(m,d){const L=m==='lap',g=S.greet,nm=`<span class="nm">${d.name}<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M4 13 C 50 5, 110 17, 196 8" /></svg></span>`;
  const words=(txt)=>txt.split(' ').map((w,i)=>`<span class="w" style="--w:${i}">${w}</span>`).join(' ');
  const kick=`<div class="kick">${d.first?'Your first day':'Thursday, 4 December'}</div>`;
  const sup=d.first?'Your first lesson is ready. It takes about 10 minutes.':'2 lessons to finish Whole numbers.';
  if(g==='A')return `<div class="greet gA" style="top:${L?136:92}px">${kick}<h1 class="hl2">${words(d.first?'Welcome to Gradia,':'Welcome back,')} <span class="w" style="--w:3">${nm}.</span></h1><p class="sup">${sup}</p></div>`;
  if(g==='B')return `<div class="greet gB" style="top:${L?132:90}px"><div class="bub"><span class="dots"><i></i><i></i><i></i></span><h1 class="type">${d.first?'Hi '+d.name+', welcome to Gradia!':'Welcome back, '+d.name+'!'}</h1><p>${d.first?'Shall we start your first lesson?':'Ready for Rounding whole numbers?'}</p></div></div>`;
  const tiles=[['star',d.stars,'stars'],['les',d.first?0:12,'lessons done'],['ring',d.first?0:33,'Whole numbers']];
  return `<div class="greet gC" style="top:${L?128:88}px">${kick}<h1 class="hl2">${d.first?'Welcome to Gradia,':'Welcome back,'} ${nm}.</h1><p class="sup">${sup}</p>
   <div class="gls">${tiles.map(([k,v,l],i)=>`<div class="gl2" style="--g:${i}">${k==='ring'?`<span class="rg" style="--p:${v}"><b data-count="${v}">0</b><small>%</small></span>`:`<span class="gi">${k==='star'?ico('star',1):ico(1,0)}</span><b data-count="${v}">0</b>`}<span class="gt">${l}</span></div>`).join('')}</div></div>`}
function counts(){document.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,t0=performance.now()+700;const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* ---------- motion engine ---------- */
const tgt=(a,pad)=>({l:a.offsetLeft+pad,w:a.offsetWidth-pad*2});
function place(el,t){el.style.transition='none';el.style.left=t.l+'px';el.style.width=t.w+'px';el.style.transform='none';el.style.opacity=1}
function setAll(){document.querySelectorAll('.onav').forEach(n=>{const a=n.querySelector('a.on'),b=n.querySelector('.bar');if(a&&b)place(b,tgt(a,0))});
  document.querySelectorAll('.fb2').forEach(n=>{const a=n.querySelector('a.on'),c=n.querySelector('.chip2'),dr=n.querySelector('.drop2');if(a&&c){const t=tgt(a,4);place(c,t);place(dr,{l:t.l+t.w/2-9,w:18})}})}
function move(el,t,drop){const mode=S.mot,l0=el.offsetLeft,r0=l0+el.offsetWidth,tr=t.l+t.w;
  if(mode==='A'){
    el.style.transition='left .18s cubic-bezier(.5,0,.9,.5),width .18s cubic-bezier(.5,0,.9,.5)';
    if(tr>r0){el.style.width=(tr-l0)+'px'}else{el.style.left=t.l+'px';el.style.width=(r0-t.l)+'px'}
    setTimeout(()=>{el.style.transition='left .34s cubic-bezier(.2,.9,.25,1.25),width .34s cubic-bezier(.2,.9,.25,1.25)';el.style.left=t.l+'px';el.style.width=t.w+'px'},170);
    if(drop){drop.style.transition='left .5s .12s cubic-bezier(.3,.9,.3,1.1)';drop.style.left=(t.l+t.w/2-9)+'px'}
  }else if(mode==='B'){
    el.style.transition='left .55s cubic-bezier(.3,1.45,.5,1),width .55s cubic-bezier(.3,1.45,.5,1)';el.style.left=t.l+'px';el.style.width=t.w+'px';
    if(drop)place(drop,{l:t.l+t.w/2-9,w:18});
  }else{
    el.style.transition='transform .15s ease-in,opacity .15s';el.style.transform='scale(.15)';el.style.opacity=0;
    setTimeout(()=>{place(el,t);el.style.transform='scale(.15)';el.style.opacity=0;el.offsetWidth;
      el.style.transition='transform .5s cubic-bezier(.3,1.6,.5,1),opacity .2s';el.style.transform='scale(1)';el.style.opacity=1},160);
    if(drop)place(drop,{l:t.l+t.w/2-9,w:18});
  }}
function tap(a){const pg=a.closest('.pg'),box=a.parentNode;
  box.querySelectorAll('[data-nav]').forEach((x,k)=>{x.classList.toggle('on',x===a);const s=x.querySelector('svg');if(s)s.outerHTML=ico(k,x===a)});
  const bar=box.querySelector('.bar'),chip=box.querySelector('.chip2');
  if(bar)move(bar,tgt(a,0));
  if(chip)move(chip,tgt(a,4),box.querySelector('.drop2'));
  const ic=a.querySelector('.ic2,svg');if(ic){ic.classList.remove('pop','ring');ic.offsetWidth;ic.classList.add(S.mot==='B'?'pop':S.mot==='C'?'ring':'wob')}}
let demo=null;
function playDemo(){clearInterval(demo);let i=0;const seq=[1,2,0,2,1,0];demo=setInterval(()=>{document.querySelectorAll('.onav,.fb2').forEach(n=>{const it=n.querySelectorAll('[data-nav]')[seq[i]];if(it)tap(it)});if(++i>=seq.length)clearInterval(demo)},900)}

/* ---------- board ---------- */
const SUBS=[['greet','Greeting']];
const sb=(k,n,t,pk)=>`<button class="${S.sub===k?'on':''}" data-sub="${k}"><span class="n">${n}</span>${t}${S.pick[pk]?'<small>picked</small>':''}</button>`;
function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around',1],['2','Next lesson',0],['3','Practice',0],['4','How they connect',0]].map(([n,t,on])=>`<span class="step ${on?'on':'off'}"><span class="n">${n}</span>${t}</span>`).join('');
  const key=S.sub,si=SUBS.findIndex(x=>x[0]===key);let body='',sys='';
  const tools=`<div class="tools">${seg('Preview as',[['return','Returning'],['first','First visit']],()=>S.state,'state')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['doctor','Doctor'],['none','Not picked']],()=>S.av,'av')}${key==='mot'?'<button class="rep" id="demo">Play demo</button>':'<button class="rep" id="replay">Replay arrival</button>'}</div>`;
  const frames=`<div class="frames"><div>${dev('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev('ph',key==='mot'?.78:.62)}<span class="flbl">Phone</span></div></div>`;
  body=`<div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(GR).map(([kk,o])=>`<button class="ot ${S.greet===kk?'on':''}" data-greet="${kk}"><span class="L">${kk}</span><span><b>${o.name}</b><span>${o.line}</span>${S.pick.greet===kk?'<small>Your pick</small>':''}</span></button>`).join('')}</div><div class="stage">${tools.replace('id="replay">Replay arrival','id="regreet">Replay greeting')}${frames}</div>`;
  const o=GR[S.greet];sys=`<div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p></div>`;
  const pickLbl='greeting '+S.greet;
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 1 of 3 · <span class="locked">${ph('check','bold')} Open corner + Green shelf · icons, band, phone menu and motion picked</span></span><h1 class="h">Finishing section 1: the greeting</h1>
   <div class="sub"><button disabled style="opacity:.6"><span class="n">1a</span>Icons<small>picked</small></button><button disabled style="opacity:.6"><span class="n">1b</span>Band<small>picked</small></button><button disabled style="opacity:.6"><span class="n">1c</span>Phone menu<small>picked</small></button><button disabled style="opacity:.6"><span class="n">1d</span>Motion<small>Liquid</small></button>${sb('greet','1e','Greeting','greet')}</div></div></div>
   ${body}<div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.6fr) auto">${sys}<div class="acts2"><button class="pick" data-pick="1">Pick ${pickLbl}</button>${false?`<button class="rep" style="margin:0;justify-content:center;background:#fff;color:var(--ink);border:2px solid var(--g200)" data-sub="mot">Next: Motion</button>`:''}</div></div></div>`;
  document.getElementById('picktxt').innerHTML=`Section 1: Greeting <b>${S.pick.greet?S.pick.greet+' ('+GR[S.pick.greet].name+')':'not picked'}</b>`;
  requestAnimationFrame(setAll);counts();
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.state)S.state=d.state;else if(d.av)S.av=d.av;else if(d.sub){S.sub=d.sub;scrollTo(0,0)}
  else if(d.band)S.band=d.band;else if(d.mot)S.mot=d.mot;
  else if(d.pick){S.pick.greet=S.greet}
  else if(d.greet)S.greet=d.greet;
  else if(t.id==='regreet'){render();return}
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='demo'){playDemo();return}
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
