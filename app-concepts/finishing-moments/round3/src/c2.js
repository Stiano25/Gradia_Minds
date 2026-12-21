/* ================= Idea 2: the maths comes alive ================= */
function burst(host,x,y,n=16,cols=[G,Y,GL,'#fff'],R=120){for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.4,r=R*(.6+rnd()*.6),s=6+rnd()*8;
  const p=el(`<i class="pt" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]}"></i>`);host.appendChild(p);
  anim(p,[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r+30}px)) scale(1)`,opacity:0}],{duration:800+rnd()*400,easing:'cubic-bezier(.1,.7,.3,1)'}).then(()=>p.remove())}}
const numHTML=(l,r,sep=':')=>`<div class="tn"><b class="g">${l}</b><i>${sep}</i><b class="y">${r}</b></div>`;
async function swapNum(e,v,col){await anim(e,[{transform:'none',opacity:1},{transform:'translateY(-18px) scale(.7)',opacity:0}],{duration:180,easing:IN});e.innerHTML=v;if(col)e.style.color=col;
  await anim(e,[{transform:'translateY(18px) scale(.7)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:SPRING})}

concept({id:'2a',group:'alive',title:'The objects take the stage',moment:'Learned (or a perfect round) · big',stage:'st-alive',
  why:'The lesson\'s own objects fill the screen and perform the idea with the lesson\'s numbers. For ratio, 12 green and 18 yellow beads sit in loose heaps, shiver, then snap into groups of six, and the numbers fall to 2 : 3. For integers, the counter hops five jumps left from 2 and lands on −3. Afterwards the objects stay live: flick the beads, or tap a number for the counter.',
  try:'Ratio: drag across the beads to flick them. Integers: tap any number on the line.',
  notes:['<b>The numbers are the lesson\'s own example</b> (12 : 18 from RATIO-8.01, 2 + (−5) from INT-8.03), so the celebration restates the idea one last time.',
    '<b>Staged in beats:</b> a shiver (anticipation), the snap into groups (the hit), the numbers changing (follow-through), then a burst (the extra).',
    '<b>The objects are toys afterwards.</b> Each bead is a spring, so a flick scatters it and it finds its group again. This is where "interactive" comes from, not a pulsing badge.',
    '<b>One family rig serves every lesson in the family.</b> Only the numbers change.'],
  pins:[{sel:'.tn b.y, .tn.eq b',side:'b',n:1,d:24,dx:60,f:.8},{sel:'.ring.y',side:'b',n:2,d:120,dx:60,f:.8},{sel:'.ring.g',side:'b',n:3,d:120,dx:-40,f:.3},{sel:'.ctr',side:'b',n:2,d:90,dx:30},{sel:'.nlab.hit',side:'b',n:4,d:60,dx:70}],
  async play(ctx,t){const ph=ctx.ph;
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="ahead hand">${t.key==='ratio'?'Simplest form':'Count the jumps'}</div>${t.key==='ratio'?numHTML(12,18):`<div class="tn eq"><b>2 + (−5)</b><i class="eqr"></i></div>`}<div class="spot sg"></div><div class="stage"></div><div class="afoot"></div>${goBtn('Next')}<div class="hi"></div>`;
    const st=$('.stage',ph);
    if(t.key==='ratio'){const B=Beads(st,ctx);const heap=B.heap();B.place(heap.map(([x,y])=>[x,y+60]));B.bs.forEach(p=>p.ts=0);const sc0=1;
      await ctx.t(100);B.bs.forEach((p,i)=>setTimeout(()=>{p.ts=.85;p.vy=-300},i*25));B.go(heap,25);
      await ctx.t(1300);B.k=520;B.z=.12;B.wiggle(1.4);await ctx.t(450);B.k=190;B.z=.55;
      B.go(B.grid(6),22,p=>p.j+(p.k==='y'?3:0));await ctx.t(700);
      B.rings().forEach((r,i)=>anim(r,[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'none'}],{duration:420,delay:i*110,easing:SPRING}));
      const tag=el(`<span class="dv">÷ 6</span>`);ph.appendChild(tag);anim(tag,[{opacity:0,transform:'translate(-50%,10px) scale(.6)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:420,easing:SPRING});
      await ctx.t(700);const [l,r]=$$('.tn b',ph);swapNum(l,'2');await ctx.t(120);await swapNum(r,'3');
      burst(st,175,210,26);B.bs.forEach(p=>{p.vy-=160+rnd()*120});
      $('.afoot',ph).textContent='12 : 18 and 2 : 3 are the same ratio.';anim($('.afoot',ph),[{opacity:0},{opacity:1}],400);
      B.flickable();
    } else {const N=NumLine(st,ctx,{y:250});await ctx.t(700);
      anim(N.c,[{transform:`translate(${N.X(2)-20}px,${N.Y0-20}px) scale(1.15,.85)`},{transform:`translate(${N.X(2)-20}px,${N.Y0-20}px)`}],{duration:300,iterations:2});await ctx.t(650);
      await N.hop(-3,{ms:340});burst(st,N.X(-3),N.Y0,18);const r=$('.eqr',ph);r.innerHTML='&nbsp;= <b class="gtx">−3</b>';anim(r,[{opacity:0,transform:'translateX(-10px)'},{opacity:1,transform:'none'}],{duration:400,easing:SPRING});
      $('.afoot',ph).textContent='5 jumps left, so 5 less than 2.';anim($('.afoot',ph),[{opacity:0},{opacity:1}],400);
      N.tappable(v=>{const f=$('.afoot',ph);f.textContent=`${N.count} jump${N.count===1?'':'s'} ${v<2?'left':'right'}, from 2 to ${v<0?'−'+(-v):v}.`});}
    await ctx.t(300)}});

concept({id:'2b',group:'alive',title:'Do it with your hands',moment:'Learned (or a perfect round) · big',stage:'st-alive',
  why:'The learner performs the win themselves. A dial under the objects sets the group size (ratio) or the number of jumps (integers). The beads regroup live as the dial moves, leftovers wobble in yellow, and when the dial reaches the lesson\'s answer the groups lock with a snap.',
  try:'Drag the dial under the stage.',
  notes:['<b>The dial is the lesson\'s own step</b> (find the GCD, count the jumps), turned into a physical control.',
    '<b>Leftovers wobble in yellow</b> when a group size doesn\'t fit both amounts. It shows "not this one" without a word of blame.',
    '<b>Groups of 2 and 3 also fit</b>, so the ratio shows (6 : 9, 4 : 6) with a short note that they still share a factor. Only 6 gives the full snap.',
    '<b>A short demo plays first</b>, the thumb sliding to the answer, so nobody stares at a dial wondering what to do.'],
  pins:[{sel:'.dial',side:'t',n:1,d:40,dx:-120,f:.5},{sel:'.stage',side:'t',n:2,d:18,dx:120,f:.5},{sel:'.dlab',side:'t',n:3,d:24,dx:130},{sel:'.thumb',side:'b',n:4,d:34,dx:0}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio';
    const vals=R?[1,2,3,4,5,6,7,8,9]:[0,1,2,3,4,5,6,7],win=R?6:5;
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="ahead hand">${R?'Group them':'Jump left'}</div>${R?numHTML(12,18):`<div class="tn eq"><b>2 + (−5)</b><i class="eqr"></i></div>`}<div class="spot sy"></div><div class="stage"></div>
      <div class="dlab"></div><div class="dial"><div class="dtrack">${vals.map(v=>`<i data-v="${v}"><span>${v}</span></i>`).join('')}</div><b class="thumb"></b></div><div class="dcap">${R?'beads in each group':'jumps'}</div>${goBtn('Next')}<div class="hi"></div>`;
    const st=$('.stage',ph),dial=$('.dial',ph),th=$('.thumb',ph),lab=$('.dlab',ph);let cur=null,won=false;
    const W=310,stp=W/(vals.length-1);const xOf=i=>20+i*stp;
    let B,N;if(R){B=Beads(st,ctx);B.place(B.grid(2))}else{N=NumLine(st,ctx,{y:250})}
    const [l,r]=R?$$('.tn b',ph):[];
    const setV=async(i,fromDemo)=>{const v=vals[i];th.style.transform=`translateX(${xOf(i)-22}px)`;th.textContent=v;$$('.dtrack i',ph).forEach((e,k)=>e.classList.toggle('on',k===i));if(v===cur)return;cur=v;
      if(R){B.go(B.grid(v),6);const L=B.lay;B.bs.forEach(p=>{const N=p.k==='g'?12:18,full=Math.floor(N/v)*v;p.e.classList.toggle('lo',p.j>=full)});
        B.rings(false);if(v===win){won=true;B.rings(true,'win').forEach((e,k)=>anim(e,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:400,delay:k*80,easing:SPRING}));setTimeout(()=>{burst(st,175,210,26);B.bs.forEach(p=>p.vy-=200)},250);
          lab.innerHTML='<b class="gtx">2 : 3</b> simplest form';l.textContent='2';r.textContent='3'}
        else if(L.exact&&v>1){B.rings(true);lab.innerHTML=`${12/v} : ${18/v} <span class="hand yl">still share a factor</span>`;l.textContent=12/v;r.textContent=18/v}
        else{lab.innerHTML=v===1?'12 : 18':`<span class="yl">${12%v?12%v:18%v} left over</span>`;l.textContent='12';r.textContent='18'}}
      else{N.reset();const tgt=2-v;if(v)await N.hop(tgt,{ms:fromDemo?200:110,badge:true});if(cur!==v)return;
        if(v===win){won=true;burst(st,N.X(-3),N.Y0,20);$('.eqr',ph).innerHTML='&nbsp;= <b class="gtx">−3</b>';lab.innerHTML='<b class="gtx">−3</b> five jumps left of 2'}else{$('.eqr',ph).innerHTML='';lab.innerHTML=v?`landed on ${tgt<0?'−'+(-tgt):tgt}`:'start at 2'}}
      anim(lab,[{opacity:.3},{opacity:1}],200)};
    await setV(R?1:0);await ctx.t(900);
    for(let i=(R?1:0);i<vals.indexOf(win);i++){await ctx.t(R?420:520);await setV(i+1,true)}
    let drag=false;const pick=e=>{const rr=dial.getBoundingClientRect(),k=rr.width/350,x=(e.clientX-rr.left)/k;setV(Math.max(0,Math.min(vals.length-1,Math.round((x-20)/stp))))};
    dial.onpointerdown=e=>{drag=true;dial.setPointerCapture(e.pointerId);pick(e)};dial.onpointermove=e=>drag&&pick(e);dial.onpointerup=()=>drag=false;
    await ctx.t(600)}});

concept({id:'2c',group:'alive',title:'Your answer proves itself',moment:'Learned (or a perfect round) · big',stage:'st-alive',
  why:'The learner\'s own answer flies onto the stage and is checked by building it back. For ratio, 2 green and 3 yellow tokens each burst into six beads and the counts climb to 12 and 18. For integers, the counter starts on −3 and hops back five to land on 2. The win is watching their answer hold.',
  try:'Tap the answer chip to run the check again.',
  notes:['<b>The answer chip is what the learner typed</b> ("2 and 3" with the "and" key, as in the lesson\'s keypad).',
    '<b>Checking by going backwards</b> is the lesson\'s own last step ("check that the numbers share no factor", "you moved left, so the answer is less"). The celebration teaches one more time without a lecture.',
    '<b>Counters climb with the beads,</b> so the eye follows the numbers and the objects together.',
    '<b>"It checks out"</b> lands last, in the explainer font, anchored to the numbers it is about.'],
  pins:[{sel:'.ans',side:'r',n:1,d:24},{sel:'.x6, .eqr',side:'r',n:2,d:20},{sel:'.tn b, .tn.eq b',side:'l',n:3,d:30},{sel:'.chk',side:'b',n:4,d:26,dx:-90}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio';
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="ahead hand">Check it</div>${R?numHTML(0,0):`<div class="tn eq"><b class="eqa">−3</b><i class="eqr"></i></div>`}<div class="spot sw"></div><div class="stage"></div><div class="chk hand"></div>
      <div class="ans">${R?'2 and 3':'−3'}</div>${goBtn('Next')}<div class="hi"></div>`;
    const st=$('.stage',ph),ans=$('.ans',ph);
    const run=async()=>{st.innerHTML='';$$('.x6',ph).forEach(e=>e.remove());$('.chk',ph).textContent='';
      await anim(ans,[{transform:'translate(-50%,0) scale(1)'},{transform:'translate(-50%,-430px) scale(.6)',opacity:.0}],{duration:520,easing:'cubic-bezier(.5,0,.3,1)'});
      ans.style.opacity=0;
      if(R){const toks=[];const pos=[[140,120],[210,120],[105,290],[175,290],[245,290]];
        pos.forEach(([x,y],i)=>{const e=el(`<i class="tok ${i<2?'g':'y'}" style="left:${x-30}px;top:${y-30}px"></i>`);st.appendChild(e);toks.push(e);anim(e,[{transform:'scale(0)'},{transform:'none'}],{duration:420,delay:i*80,easing:SPRING})});
        const [l,r]=$$('.tn b',ph);l.textContent='2';r.textContent='3';
        await ctx.t(900);const x6=el(`<span class="x6">× 6</span>`);ph.appendChild(x6);anim(x6,[{transform:'translate(-50%,0) scale(2.4) rotate(-14deg)',opacity:0},{transform:'translate(-50%,0) scale(1) rotate(-6deg)',opacity:1}],{duration:360,easing:'cubic-bezier(.5,0,.6,1.4)'});
        await ctx.t(380);const B=Beads(st,ctx);
        B.place(B.bs.map(p=>{const ti=p.k==='g'?Math.floor(p.j/6):2+Math.floor(p.j/6);return pos[ti]}));B.bs.forEach(p=>{p.s=.2});
        toks.forEach(e=>anim(e,[{transform:'scale(1)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:260}));
        B.go(B.grid(6),18,p=>p.j%6*3+Math.floor(p.j/6));
        let a=0,b=0;for(let i=0;i<=12;i++){a=Math.min(12,Math.round(i));b=Math.round(i*1.5);l.textContent=a;r.textContent=b;await ctx.t(55)}
        B.rings().forEach((e,k)=>anim(e,[{opacity:0},{opacity:1}],{duration:300,delay:k*60}));burst(st,175,210,22);
        $('.chk',ph).innerHTML='Back to 12 : 18. It checks out.';
        B.flickable();
      } else {const N=NumLine(st,ctx,{y:250});N.c.style.transform=`translate(${N.X(-3)-20}px,${N.Y0-20}px)`;N.pos=-3;
        anim(N.c,[{transform:`translate(${N.X(-3)-20}px,${N.Y0-200}px)`},{transform:`translate(${N.X(-3)-20}px,${N.Y0-20}px)`}],{duration:520,easing:'cubic-bezier(.5,0,.6,1.3)'});
        await ctx.t(800);const r=$('.eqr',ph);r.innerHTML='&nbsp;+ 5 = ?';anim(r,[{opacity:0},{opacity:1}],300);
        await ctx.t(600);await N.hop(2,{ms:300,col:Y});r.innerHTML='&nbsp;+ 5 = <b class="gtx">2</b>';burst(st,N.X(2),N.Y0,18);
        $('.chk',ph).innerHTML='Back to 2, where you started. It checks out.'}
      anim($('.chk',ph),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400,easing:SPRING});
      ans.style.opacity=1;anim(ans,[{transform:'translate(-50%,30px)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{duration:400,easing:SPRING})};
    await ctx.t(700);await run();ans.onclick=()=>run();await ctx.t(500)}});
