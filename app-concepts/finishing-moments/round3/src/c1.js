/* ================= Idea 1: Avatar chat ================= */
const REPLY=c=>/^Start/.test(c)?'Five new ones. Go.':c==='Back to lessons'?'Saved. See you soon.':c==='Show me again'?'Here it is, slowly. No rush.':'Here it is. Watch the step that slipped.';
const typing=()=>el(`<div class="b typ"><i></i><i></i><i></i></div>`);
async function say(ctx,box,html,cls='',wait=700){
  const ty=typing();box.appendChild(ty);anim(ty,[{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:260,easing:SPRING});
  await ctx.t(wait);const b=el(`<div class="b ${cls}">${html}</div>`);ty.replaceWith(b);
  anim(b,[{transform:'translateY(10px) scale(.86)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:SPRING});return b}

concept({scored:true,id:'1a',group:'chat',title:'The thread',moment:'Round done · light and quick',stage:'st-chat',
  why:'Round done opens straight into a chat with the learner\'s own avatar. Typing dots set the pace, three short bubbles say what happened in the whole round of 5 real questions, and the next moves arrive as replies the learner taps. "Start round 2" now starts round 2: the chat lifts away and round 2\'s first question rises into place, with no reply bubble in between.',
  try:'Tap any green reply. Switch the score to 4/5 for "Show me question 2", 3/5 for "Show me step 3", 0/5 for "Show me again". Tap the marked words and answer the checks.',
  notes:['<b>The learner\'s own avatar</b> from sign-up, a still picture. It reacts by talking, so nothing on the avatar needs animating.',
    '<b>A small context chip</b> names the lesson and the round, like the date chip in WhatsApp. It answers "what is this about?" without a heading.',
    '<b>Bubble 1 is the line from the agreed list</b> with the 5 marks underneath. Bubble 2 names the round\'s real work (at 5/5: "You shared KSh 1,500 three ways: 450, 750 and 300"), and a slip names the question and the step it slipped at.',
    '<b>Every reply leads somewhere.</b> "Start round 2" opens round 2\'s first question (a real exam question). "Show me question 2" (4/5) opens that question broken down one idea per screen: read it, tap the total, the ratio and what is asked, a quick check, then each step with the learner\'s own wrong answer (130) and the slipped step slowed down. "Show me step 3" (3/5, 2/5) and "Show me again" (1/5, 0/5) do the same on the lesson\'s own example. All end on "Start round 2".'],
  pins:[{sel:'.chero .av',side:'r',n:1,d:40},{sel:'.sys',side:'t',n:2,d:26,dx:120},{sel:'.b.big',side:'r',n:3,d:30},{sel:'.chip.pri',side:'l',n:4,d:50}],
  async play(ctx,t){const ph=ctx.ph,C=talk(t);
    ph.innerHTML=`${sb()}<div class="ch">${xI.replace('class="x"','class="x" style="position:static"')}${av('scientist-f',42,'border-radius:50%;overflow:hidden')}<div><b>Scientist</b><span>your avatar</span></div></div>
    <div class="msgs"><div class="chero">${av('scientist-f',132,'border-radius:42px;overflow:hidden')}<b>Scientist</b><span>Your avatar</span></div></div><div class="chips"></div><div class="hi"></div>`;
    const m=$('.msgs',ph),ch=$('.chips',ph);anim($('.chero',ph),[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:500,easing:SPRING});
    await ctx.t(300);const sys=el(`<div class="sys">${t.lesson} · round ${t.round} done</div>`);m.appendChild(sys);anim(sys,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],300);
    await ctx.t(350);
    const b1=await say(ctx,m,`<span class="h">${t.head}</span>${marksRow(t.marks)}`,'big',550);
    $$('.mk i',b1).forEach((d,i)=>anim(d,[{transform:'translateY(-14px) scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:250+i*110,easing:SPRING}));
    const fitC=()=>{if(m.scrollHeight>m.clientHeight+2)$('.chero',ph).classList.add('sm')};await ctx.t(900);await say(ctx,m,C.b2,'',700);fitC();await ctx.t(450);await say(ctx,m,C.b3,'',600);fitC();await ctx.t(200);
    C.chips.forEach((c,i)=>{const e=el(`<button class="chip ${i===0?'pri':''}">${c}</button>`);ch.appendChild(e);anim(e,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:380,delay:i*90,easing:SPRING});
      e.onclick=async()=>{const sm=/^Show me/.test(c);if(/^Start round/.test(c)||sm){if(ph.querySelector('.qs'))return;anim(e,[{transform:'scale(.94)'},{transform:'none'}],{duration:160});await ctx.t(140);
          anim($('.msgs',ph),[{transform:'none',opacity:1},{transform:'translateY(-80px)',opacity:0}],{duration:380,easing:IN,fill:'forwards'});anim(ch,[{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});
          await ctx.t(200);if(sm)walk(ph,ctx,t,/question/.test(c)?'q':/again/.test(c)?'again':'step');else qScreen(ph,ctx,t);return}
        ch.innerHTML='';const me=el(`<div class="b me">${c}</div>`);m.appendChild(me);anim(me,[{opacity:0,transform:'translateY(14px) scale(.9)'},{opacity:1,transform:'none'}],{duration:340,easing:SPRING});
        await ctx.t(400);await say(ctx,m,REPLY(c),'',650)}});
    await ctx.t(500)}});

/* ---------- 1B voice note ---------- */
const TIP={r:'right first try',c:'so close',w:'not yet'};
concept({scored:true,id:'1b',group:'chat',title:'The voice note',moment:'Round done · light and quick',stage:'st-voice',
  why:'The avatar sends one voice note. Its waveform is drawn from the round itself: each of the 5 real questions is one cluster of bars, tall and green when right, low and yellow when not yet. Harder questions make bigger clusters, and a 2-part exam question shows as a split cluster, so the shape of the round is visible at a glance.',
  try:'Tap a cluster in the waveform, or tap play again.',
  notes:['<b>The avatar is big and still;</b> only the ring around it moves, and only while it is "speaking". The ring stops when the note ends.',
    '<b>The waveform is the round.</b> Five clusters in answer order. Easy questions are small, exam questions are big, and the last one (180 kg of maize, parts a and b) is split in two.',
    '<b>Captions light word by word</b> in time with the playhead. A sound version can come later; the captions work on mute in class.',
    '<b>Tap any cluster</b> to see that question: "Question 4 · KSh 1,500 in 3 : 5 : 2 · Right first try", or the real wrong answer and the step it slipped at. Yellow means not yet, never red.'],
  pins:[{sel:'.vav',side:'r',n:1,d:70},{sel:'.wave',side:'t',n:2,d:30,dx:60,f:.7},{sel:'.cap',side:'r',n:3,d:20,f:.2},{sel:'.wave .cl:nth-child(2)',side:'b',n:4,d:22,dx:-40}],
  async play(ctx,t){const ph=ctx.ph;seed=5;
    const NB={easy:4,standard:5,exam:7},AMP={easy:.62,standard:.8,exam:1};
    const cl=[...t.marks].map((m,i)=>{const q=t.qs[i],n=NB[q.band],A=AMP[q.band];return `<span class="cl ${m}" data-i="${i}">${[...Array(n).keys()].map(j=>`${q.parts&&j===Math.floor(n/2)?'<em class="pgap"></em>':''}<i style="height:${m==='r'?(14+rnd()*26)*A+6:5+rnd()*6}px"></i>`).join('')}</span>`}).join('');
    const C=talk(t);const words=[t.head,C.v2,C.v3].map((l,k)=>`<span class="ln l${k}">${l.split(' ').map(w=>`<i>${w}</i>`).join(' ')}</span>`).join('');
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="vtop"><div class="vring"></div><div class="vring r2"></div><div class="vav">${av('coder-m',128,'border-radius:40px;overflow:hidden')}</div><div class="vname">Coder</div></div>
    <div class="vn"><button class="vplay"><svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 2l14 8-14 8z" fill="${INK}"/></svg></button><div class="wave">${cl}<b class="ph-head"></b></div><span class="vt">0:06</span></div>
    <div class="cap">${words}</div><div class="tip"></div>
    <div class="chips st">${C.chips.map((c,i)=>`<button class="chip ${i?'':'pri'}">${c}</button>`).join('')}</div><div class="hi"></div>`;
    const vn=$('.vn',ph);anim(vn,[{opacity:0,transform:'translateY(20px) scale(.9)'},{opacity:1,transform:'none'}],{duration:500,easing:SPRING});
    anim($('.vav',ph),[{transform:'scale(.7)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:SPRING});
    $$('.chips button',ph).forEach(b=>b.style.opacity=0);
    const ws=$$('.cap i',ph),bars=$$('.wave i',ph),lns=$$('.cap .ln',ph);
    const playNote=async()=>{const ok=ctx.alive();ph.classList.add('talk');const D=5200,t0=performance.now();
      const per=lns.map(l=>$$('i',l).length),tot=per.reduce((a,b)=>a+b);
      await new Promise(res=>{const f=now=>{if(!ok())return res();const p=Math.min(1,(now-t0)/D);
        bars.forEach((b,i)=>b.classList.toggle('on',i/bars.length<p));$('.ph-head',ph).style.left=(p*100)+'%';
        const wi=Math.floor(p*tot*1.08);ws.forEach((w,i)=>w.classList.toggle('on',i<wi));
        let acc=0;lns.forEach((l,k)=>{l.classList.toggle('show',wi>=acc);acc+=per[k]});
        $('.vt',ph).textContent='0:0'+Math.min(6,Math.floor(p*6.99));
        if(p<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
      ph.classList.remove('talk')};
    await ctx.t(600);await playNote();
    $$('.chips button',ph).forEach((b,i)=>anim(b,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:360,delay:i*90,easing:SPRING}));
    $('.vplay',ph).onclick=()=>{ws.forEach(w=>w.classList.remove('on'));playNote()};
    $$('.cl',ph).forEach(c=>c.onclick=()=>{const i=+c.dataset.i,m=t.marks[i],q=t.qs[i],tip=$('.tip',ph);
      tip.innerHTML=`<b class="${m}">Question ${i+1}</b> · ${q.s}<br>${m==='r'?'Right first try':`Not yet: ${q.wrong}. Slipped at step ${q.slip+1}`}`;const r=c.getBoundingClientRect(),pr=ph.getBoundingClientRect(),k=pr.width/390;
      tip.style.left='195px';anim(tip,[{opacity:0,transform:'translate(-50%,8px) scale(.9)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:300,easing:SPRING})});
    await ctx.t(400)}});

/* ---------- 1C status story ---------- */
concept({scored:true,id:'1c',group:'chat',title:'The story',moment:'Round done · light and quick',stage:'st-story',
  why:'The avatar posts a three-frame story, the way a WhatsApp or Instagram status plays. Frame 1 is the win, frame 2 is the whole round (the 5 real questions, then the lesson\'s steps with how many of the 5 got each step right), frame 3 is the next move. Each frame has its own colour and its own motion.',
  try:'Tap the right side to skip ahead, the left side to go back.',
  notes:['<b>Three bars, three frames.</b> Learners already know how stories move: tap right, tap left. Nothing needs explaining.',
    '<b>Frame 1: the marks drop in as real beads</b> and the avatar sticker slides up from the bottom. Big win, few words.',
    '<b>Frame 2 is the round, not one question.</b> The 5 real questions sit on top (yellow where not yet), then the lesson\'s own steps light up with a count, like "Multiply for each share · 4 of 5". The step that slipped most is yellow with a note, never red.',
    '<b>Frame 3 is the next move.</b> The lesson\'s card waits in pencil (it is inked in at Learned, see 2A), and "Start round 2" starts round 2, the same as in 1A.'],
  pins:[{sel:'.sbars',side:'b',n:1,d:46,dx:40,f:.15},{sel:'.f1 .dr',side:'t',n:2,d:40,dx:60,f:.9},{sel:'.f2 .f2q',side:'t',n:3,d:24,dx:120,f:.5},{sel:'.f3 .go',side:'t',n:4,d:40,dx:60,f:.6}],
  async play(ctx,t){const ph=ctx.ph;
    const k=t.focus,arrow=`<svg width="22" height="26" viewBox="0 0 22 26"><path d="M14 24C9 18 7 12 8 3" stroke="${Y}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M3 8l5-6 5 6" stroke="${Y}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const steps=t.steps.map((s,i)=>`<div class="sr ${t.fails[i]?'no':'ok'}"><i></i><span>${s}${i===k?`<em class="snote hand">${arrow}next round practises this</em>`:''}</span><b class="sc">${t.stepRight[i]} of 5</b></div>`).join('');
    ph.innerHTML=`<div class="sbars"><i><b></b></i><i><b></b></i><i><b></b></i></div><div class="shd">${av('pilot-m',34,'border-radius:50%;overflow:hidden')}<b>Pilot</b><span>${t.lesson}</span></div>
      <div class="sf f1 ${t.score<=2?'low':''}"><div class="h sh1">${t.head}</div><div class="dr">${[...t.marks].map(m=>`<i class="${m}"></i>`).join('')}</div><div class="ssub">${t.sub}</div><div class="stk">${av('pilot-m',250,'border-radius:62px;overflow:hidden')}</div></div>
      <div class="sf f2"><div class="lab">Round ${t.round} · 5 questions</div><div class="f2q">${t.qs.map((q,i)=>`<span class="${t.marks[i]}">${q.s}</span>`).join('')}</div><div class="srs">${steps}</div></div>
      <div class="sf f3"><div class="f3card">${cardHTML(T[t.key],{w:200,level:1,sketch:true,ctx:false})}<span class="hand f3n"><svg width="20" height="24" viewBox="0 0 22 26"><path d="M14 24C9 18 7 12 8 3" stroke="${GD}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M3 8l5-6 5 6" stroke="${GD}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>Inked in when the lesson is learned</span></div><div class="h sh3">${t.score>=3?`Round ${t.round+1} is ready`:`Step ${k+1} first`}</div><div class="ssub2">${t.score===5?'Five new ones, a little harder.':t.score>=3?`It practises step ${k+1}.`:'A slow look, then five new ones.'}</div>${goBtn(t.score>=3?`Start round ${t.round+1}`:`Show me step ${k+1}`)}<div class="lnk">Back to lessons</div></div>
      <div class="tapL"></div><div class="tapR"></div><div class="hi"></div>`;
    if(t.score<=2)ph.classList.add('lowr');const fr=$$('.sf',ph),bars=$$('.sbars b',ph);let cur=-1,timer=null;const ok=ctx.alive();
    const show=async k=>{if(k<0||k>2)return;cur=k;bars.forEach((b,i)=>{b.getAnimations().forEach(a=>a.cancel());b.style.width=i<k?'100%':'0%'});
      fr.forEach((f,i)=>f.classList.toggle('on',i===k));ph.dataset.f=k;
      const D=[3000,3400,4000][k];const a=bars[k].animate([{width:'0%'},{width:'100%'}],{duration:D,fill:'forwards'});
      if(ctx.pinsOn)setTimeout(()=>ok()&&cur===k&&drawPins(ctx),1400);clearTimeout(timer);timer=setTimeout(()=>{if(ok()&&cur===k&&k<2)show(k+1)},D);
      const f=fr[k];
      if(k===0){anim($('.sh1',f),[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:SPRING});
        $$('.dr i',f).forEach((d,i)=>anim(d,[{transform:'translateY(-260px)',opacity:0},{transform:'translateY(0) scale(1.15,.8)',opacity:1,offset:.75},{transform:'none',opacity:1}],{duration:620,delay:300+i*130,easing:'cubic-bezier(.5,0,.6,1)'}));
        anim($('.stk',f),[{transform:'translate(-40px,260px) rotate(-14deg)'},{transform:'translate(0,0) rotate(-7deg)'}],{duration:800,delay:900,easing:SPRING});
        anim($('.ssub',f),[{opacity:0},{opacity:1}],{duration:400,delay:1100})}
      if(k===1){$$('.sr',f).forEach((r,i)=>{r.classList.remove('lit');setTimeout(()=>{if(ok()&&cur===1)r.classList.add('lit')},350+i*480)});const n=$('.snote',f);if(n)anim(n,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400,delay:350+4*480})}
      if(k===2){anim($('.f3card',f),[{transform:'translateY(-30px) scale(.85) rotate(-4deg)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:SPRING});anim($('.sh3',f),[{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],{duration:500,easing:SPRING});anim($('.go',f),[{transform:'translateY(90px)'},{transform:'none'}],{duration:600,delay:200,easing:SPRING})}};
    $('.tapR',ph).onclick=()=>show(cur+1);$('.f3 .go',ph).onclick=()=>{if(!ph.querySelector('.qs')){clearTimeout(timer);t.score>=3?qScreen(ph,ctx,t):walk(ph,ctx,t,'step')}};$('.tapL',ph).onclick=()=>show(cur-1);
    show(0);await ctx.t(3000);await ctx.t(3400);await ctx.t(2200);ctx.pinsOn=1}});
