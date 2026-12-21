/* ================= Idea 4: highlight replay ================= */
const RP={
 ratio:{q:'Write 600 g : 2 kg in simplest form',ans:'3 and 10',why:'You put both amounts in the same unit before comparing them.',step:'Same unit first'},
 int:{q:'It is −6 °C. The temperature rises by 9 degrees. What is it now?',ans:'3',why:'A plus moved you right and a minus moved you left.',step:'Plus moves right'}
};
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
const seg=(p,a,b)=>ease((p-a)/(b-a));

concept({scored:true,id:'4a',group:'replay',title:'Instant replay',moment:'Round done · light and quick',stage:'st-replay',
  why:'Like a sports replay. The round\'s best move (the hardest question they got right first time) plays back at half speed on the lesson\'s own question card: the key step happens, their answer types itself in, and the strategy is named in the lesson\'s own words. The learner can scrub it.',
  try:'Drag along the bar at the bottom to scrub the replay.',
  notes:['<b>"Best move" is the hardest question right first time</b> (highest band in the round). It picks itself from the round data, so it works for any lesson. If no hard question was right (try 3/5 or 0/5), the replay plays the method instead, with no score.',
    '<b>The replay happens on the real question card,</b> in the approved lesson layout, so the learner sees their own work again rather than a summary.',
    '<b>The strategy is named in the lesson\'s why line</b> ("You put both amounts in the same unit…"). Specific praise for the method, not "you\'re smart".',
    '<b>Scrub bar and 0.5×:</b> the learner can drag back and watch their move again, like a highlight.'],
  pins:[{sel:'.rtag',side:'r',n:1,d:40},{sel:'.rcard',side:'r',n:2,d:16,f:.25},{sel:'.rwhy',side:'b',n:3,d:24,dx:-110},{sel:'.scrub',side:'t',n:4,d:28,dx:-100,f:.6}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio',D=RP[t.key];
    const Z=t.marks[t.key==='ratio'?2:3]!=='r';ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="rtop"><span class="rtag">${Z?'Replay · how it goes':'● Replay · best move'}</span><span class="rsp">0.5×</span></div>
      <div class="rcard"><div class="rq">${D.q}</div><div class="rstage"></div></div>
      <div class="rans"><span class="rlab">${Z?'The answer':'Your answer'}</span><b class="rtyped"></b><i class="caret"></i></div>
      <div class="rwhy hand">${Z?t.score===0?'No right answer to replay yet, so it plays the method once, slowly.':'This one slipped, so it plays the method once, slowly.':D.why}</div>
      <div class="scrub"><button class="pp2"><svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1l12 7-12 7z" fill="#fff"/></svg></button><div class="strk"><b class="sfill"></b><i class="sth"></i></div></div>${goBtn('Next round')}<div class="hi"></div>`;
    const rs=$('.rstage',ph),typed=$('.rtyped',ph),why=$('.rwhy',ph);let render;
    if(R){rs.innerHTML=`<div class="rx"><span class="a">600 g</span><span class="c">:</span><span class="bx"><em class="o">2 kg</em><em class="n">2000 g</em></span></div><svg class="rarc" viewBox="0 0 300 50"><path d="M60 6Q150 60 240 6" pathLength="1" stroke="${G}" stroke-width="3" fill="none" stroke-dasharray="1"/></svg><span class="rdv">÷ 200 → 3 : 10</span>`;
      const o=$('.o',rs),n=$('.n',rs),arc=$('.rarc path',rs),dv=$('.rdv',rs);
      render=p=>{const a=seg(p,.12,.3);o.style.opacity=1-a;o.style.transform=`translateY(${-a*16}px)`;n.style.opacity=a;n.style.transform=`translateY(${(1-a)*16}px)`;
        arc.style.strokeDashoffset=1-seg(p,.36,.52);dv.style.opacity=seg(p,.48,.56);dv.style.transform=`scale(${.8+.2*seg(p,.48,.6)})`}}
    else{rs.innerHTML='<div class="rnl"></div>';const host=$('.rnl',rs);
      const X=v=>16+(v+6)*(268/10),Y0=54;let s=`<path d="M6 ${Y0}H294" stroke="${INK}" stroke-width="2"/>`;for(let v=-6;v<=4;v++)s+=`<path d="M${X(v)} ${Y0-6}V${Y0+6}" stroke="${INK}" stroke-width="${v?1.4:2.2}"/><text x="${X(v)}" y="${Y0+22}" text-anchor="middle" font-family="Lexend" font-size="11" fill="#6b6779">${v<0?'−'+(-v):v}</text>`;
      for(let i=0;i<9;i++){const a=X(-6+i),b=X(-5+i);s+=`<path class="ha" d="M${a} ${Y0-8}Q${(a+b)/2} ${Y0-30} ${b} ${Y0-8}" stroke="${G}" stroke-width="2.4" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`}
      host.innerHTML=`<svg viewBox="0 0 300 84" width="300" height="84">${s}<circle cx="${X(-6)}" cy="${Y0}" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle class="hc" cx="${X(-6)}" cy="${Y0}" r="9" fill="url(#bg)" stroke="${INK}"/></svg>`;
      const has=$$('.ha',host),hc=$('.hc',host);
      render=p=>{const q=Math.max(0,Math.min(1,(p-.1)/.45))*9;has.forEach((h,i)=>h.style.strokeDashoffset=1-Math.max(0,Math.min(1,q-i)));const k=Math.min(8.999,q),i=Math.floor(k),f=k-i;
        const x=X(-6+i)+(X(-5+i)-X(-6+i))*f;hc.setAttribute('cx',q>=9?X(3):x);hc.setAttribute('cy',q>=9?Y0:Y0-Math.sin(f*Math.PI)*20)}}
    const thumb=$('.sth',ph),fill=$('.sfill',ph);let P=0,playing=true;
    const draw=p=>{P=p;render(p);const nt=Math.round(seg(p,.6,.78)*D.ans.length);typed.textContent=D.ans.slice(0,nt);typed.classList.toggle('ok',p>.8);
      why.style.opacity=seg(p,.82,.92);why.style.transform=`translateY(${(1-seg(p,.82,.95))*10}px)`;thumb.style.left=(p*100)+'%';fill.style.width=(p*100)+'%'};
    draw(0);await ctx.t(500);
    const go=()=>{playing=true;const t0=performance.now()-P*7000;ctx.loop((dt,now)=>{if(!playing)return false;const p=Math.min(1,(now-t0)/7000);draw(p);if(p>=1){playing=false;return false}})};
    go();const trk=$('.strk',ph);let drag=false;
    const at=e=>{const r=trk.getBoundingClientRect();draw(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)))};
    trk.onpointerdown=e=>{playing=false;drag=true;trk.setPointerCapture(e.pointerId);at(e)};trk.onpointermove=e=>drag&&at(e);trk.onpointerup=()=>drag=false;
    $('.pp2',ph).onclick=()=>{if(P>=1)P=0;go()};
    await ctx.t(7300)}});

const SLIP={
 ratio:{q:'Simplify 8 : 20',mine:'4 and 10',steps:[['Your answer','8 : 20 → 4 : 10','You divided both by 2.'],['Look closer','4 : 10','4 and 10 still share 2.'],['The fix','8 : 20 → 2 : 5','The GCD of 8 and 20 is 4. Divide both by 4.']],fin:'2 : 5'},
 int:{q:'Work out −5 + 3',mine:'8',steps:[['Your answer','5 + 3 = 8','You added the sizes.'],['Look closer','−5','−5 sits left of zero. Start there.'],['The fix','−5 → −2','Plus 3 moves right 3 jumps. You land on −2.']],fin:'−2'}
};
concept({scored:true,id:'4b',group:'replay',title:'The slip, slowed down',moment:'Round done · tough round (0 to 2 right)',stage:'st-replay',
  why:'For a tough round. Instead of a score, the question that slipped replays slowly, in three beats: what the learner did, a spotlight on the exact spot it went off, then the fix playing out. It is the help, staged like a replay. At 0 to 2 right it is the main screen; at 3 or 4 it opens from the "Show me" reply; after a perfect round it never appears.',
  try:'Tap the three beats under the card to step through.',
  notes:['<b>The line is from the agreed "Tough" list,</b> warm and on their side. No score on screen.',
    '<b>Beat 1 replays their own answer</b> as they gave it, in yellow ("not yet"), never crossed out, never red.',
    '<b>Beat 2 is a spotlight:</b> everything dims except the exact spot that went off, with one short note anchored to it.',
    '<b>Beats are tappable and play slowly by default.</b> The learner controls the pace, like stepping through a replay frame by frame.'],
  pins:[{sel:'.thead',side:'t',n:1,d:14,dx:150},{sel:'.tmine',side:'r',n:2,d:20},{sel:'.tspot',side:'r',n:3,d:30},{sel:'.beats',side:'b',n:4,d:20,dx:-120,f:.2}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio',S=SLIP[t.key];
    if(t.score===5){ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="skip"><b class="h">No slip this round</b><span>So this screen never appears after a perfect round. The highlight replay (4A) or the chat plays instead.</span></div><div class="hi"></div>`;await ctx.t(300);return}
    const hd=t.score<=2?t.head:'Let\'s look at question 2',sbt=t.score<=2?t.sub:'Opened from "Show me question 2" after the round.';
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="thead h">${hd}</div><div class="tsub">${sbt}</div>
      <div class="rcard tcard"><div class="rq">${S.q}</div><div class="tview"></div><div class="tmine">You wrote <b>${S.mine}</b></div></div>
      <div class="tnote hand"></div><div class="beats">${S.steps.map((s,i)=>`<button data-i="${i}"><i>${i+1}</i>${s[0]}</button>`).join('')}</div>${goBtn('Next round')}<div class="hi"></div>`;
    const v=$('.tview',ph),note=$('.tnote',ph),bs=$$('.beats button',ph);
    const show=async i=>{bs.forEach((b,k)=>b.classList.toggle('on',k===i));bs.forEach((b,k)=>b.classList.toggle('done',k<i));const s=S.steps[i];
      if(R){if(i===0)v.innerHTML=`<div class="tx"><span>8 : 20</span><em class="ar2">÷ 2</em><span class="yl2">4 : 10</span></div>`;
        if(i===1)v.innerHTML=`<div class="tx dim"><span>8 : 20</span><em class="ar2">÷ 2</em><span class="tspot">4 : 10</span></div>`;
        if(i===2)v.innerHTML=`<div class="tx"><span>8 : 20</span><em class="ar2 g">÷ 4</em><span class="gtx2">2 : 5</span></div>`}
      else{if(i===0)v.innerHTML=`<div class="tx"><span class="yl2">5 + 3 = 8</span></div>`;
        if(i===1)v.innerHTML=`<div class="tx dim"><span class="tspot">−5</span><span>+ 3</span></div><div class="mini"></div>`;
        if(i===2)v.innerHTML=`<div class="tx"><span>−5 + 3 =</span><span class="gtx2">−2</span></div><div class="mini"></div>`;
        const m=$('.mini',v);if(m){const N=NumLine(m,ctx,{from:-6,to:1,start:-5,y:62});if(i===2){await ctx.t(500);await N.hop(-2,{ms:620,badge:true})}}}
      const parts=$$('.tx > *',v);parts.forEach((p,k)=>anim(p,[{opacity:0,transform:'translateY(14px)'},{opacity:p.closest('.dim')&&!p.classList.contains('tspot')?.25:1,transform:'none'}],{duration:600,delay:k*520,easing:OUT}));
      note.textContent=s[2];anim(note,[{opacity:0},{opacity:1}],{duration:500,delay:parts.length*520})};
    bs.forEach((b,i)=>b.onclick=()=>{ctx.run++;const nr=ctx.run;show(i)});
    await ctx.t(400);await show(0);await ctx.t(2600);await show(1);await ctx.t(2600);await show(2);await ctx.t(3200)}});

const CLIPS={ /* [question, right answer, why line when right, a typical not-yet answer, the fix line] */
 ratio:[['Simplify 6 : 9','2 and 3','You found the biggest number that divides both amounts exactly.','3 and 6','Divide, never subtract. 6 and 9 both divide by 3.'],
  ['Simplify 12 : 18','2 and 3','You divided both parts by the GCD, so the ratio kept its value.','6 and 9','6 and 9 still share 3. Divide by the GCD, 6.'],
  ['Write 600 g : 2 kg in simplest form','3 and 10','You put both amounts in the same unit before comparing them.','300 and 1','Change 2 kg to 2000 g first, then divide.'],
  ['Simplify 15 : 25','3 and 5','You found the biggest number that divides both amounts exactly.','5 and 15','Divide both by 5, the GCD. Don\'t take away.'],
  ['Simplify 14 : 21','2 and 3','You checked the two new numbers shared no factor except 1.','7 and 14','14 and 21 share 7. Divide both by 7.']],
 int:[['Work out −2 + 5','3','A plus moved you right and a minus moved you left.','7','Start on −2, left of zero, then move right 5.'],
  ['Work out 4 + (−6)','−2','You counted jumps, not the dots they land on.','2','Adding −6 moves left 6 jumps, past zero.'],
  ['Work out −1 + (−3)','−4','A plus moved you right and a minus moved you left.','4','The minus moves you left, so you land below zero.'],
  ['Work out −6 + 9','3','You started on the first number\'s own side of zero.','−3','Plus 9 moves right 9 jumps, past zero.'],
  ['Work out 3 + (−7)','−4','You read the landing point with the sign it had.','4','You land left of zero, so keep the minus.']]
};
const HARD={ratio:[2,1,4,3,0],int:[3,4,1,2,0]};
concept({scored:true,id:'4c',group:'replay',title:'The round as five clips',moment:'Round done · light and quick',stage:'st-replay',
  why:'The round becomes five short clips, one per question, stacked like a highlights list. The best one opens and plays by itself. Tap any other clip and it opens and plays; the not-yet clip replays their answer, then the fix. The not-yet answers and fix lines here are drafts, to be written properly per lesson.',
  try:'Tap another clip to open it.',
  notes:['<b>Five rows, one per question, in order.</b> The bead on each row is the mark, so the round is readable at a glance.',
    '<b>The best clip opens first</b> with its label, "hardest, first try", and plays: their answer types in, then the lesson\'s why line.',
    '<b>The not-yet clip is help, not a verdict:</b> it shows their answer in yellow, then the right one, with one line on why.',
    '<b>Opening a clip pushes the others down</b> with a spring; only one is open at a time, so the screen never gets crowded.'],
  pins:[{sel:'.clip .cm',side:'l',n:1,d:12,dy:-30},{sel:'.clip.open .cbest',side:'r',n:2,d:16},{sel:'.clip.w:not(.open) .cq',side:'r',n:3,d:24},{sel:'.clips',side:'b',n:4,d:20,dx:-110,f:.2}],
  async play(ctx,t){const ph=ctx.ph,C=CLIPS[t.key];let best=HARD[t.key].find(i=>t.marks[i]==='r');const none=best==null;if(none)best=t.marks.indexOf('w');
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="chead h" style="font-size:28px">${t.head}</div><div class="csub">${t.sub}</div><div class="clips">${C.map((c,i)=>`<div class="clip ${t.marks[i]}" data-i="${i}">
      <div class="crow"><i class="cm"></i><span class="cn">Q${i+1}</span><span class="cq">${c[0]}</span><span class="cd">${i===best?`<b class="cbest">${none?'look again':'hardest, first try'}</b>`:''}</span></div>
      <div class="cbody"><div class="cbig">${c[0]}</div><div class="cans"><span>Your answer</span><b></b></div><div class="cwhy hand"></div></div></div>`).join('')}</div>${goBtn('Next round')}<div class="hi"></div>`;
    const clips=$$('.clip',ph);clips.forEach((c,i)=>anim(c,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:400,delay:i*80,easing:SPRING}));
    let tok=0;
    const open=async i=>{const my=++tok;clips.forEach((c,k)=>c.classList.toggle('open',k===i));const c=clips[i],b=$('.cans b',c),w=$('.cwhy',c),[q,a,why,bad,fix]=C[i],m=t.marks[i];
      b.textContent='';b.className='';w.textContent='';await new Promise(r=>setTimeout(r,450));
      const mine=m==='w'?bad:a;for(let k=1;k<=mine.length;k++){if(my!==tok)return;b.textContent=mine.slice(0,k);await new Promise(r=>setTimeout(r,160))}
      if(m==='w'){b.className='y';await new Promise(r=>setTimeout(r,700));if(my!==tok)return;b.className='';b.innerHTML=`<span class="y">${bad}</span> → <span class="g">${a}</span>`}else b.className='g';
      await new Promise(r=>setTimeout(r,300));if(my!==tok)return;w.textContent=m==='w'?fix:why;w.classList.toggle('yw',m==='w');anim(w,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:400})};
    clips.forEach((c,i)=>$('.crow',c).onclick=()=>open(i));
    await ctx.t(700);await open(best);await ctx.t(2600)}});
