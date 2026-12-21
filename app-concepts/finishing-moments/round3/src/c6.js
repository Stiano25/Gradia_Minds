/* ================= Template options (rough) ================= */
const RR={lesson:'Divide a quantity in a given ratio',key:'ratio',
 steps:['Add the ratio numbers','Find one part','Multiply for each share','Check they add up'],
 qs:[{l:'Q1',t:'KSh 350 shared 5 : 2',s:[0,1,2],m:'r'},{l:'Q2',t:'KSh 780 in 1 : 5, larger share',s:[0,1,2],m:'r'},{l:'Q3',t:'KSh 1,500 among A, B, C in 3 : 5 : 2',s:[0,1,2],m:'w'},
     {l:'Q4 (a)',t:'180 kg of maize in 2 : 1',s:[0,1,2],m:'r'},{l:'Q4 (b)',t:'How much more does Grace get?',s:[2,3],m:'r'}]};
concept({id:'ta',group:'tpl',title:'Template A · the family card performs',moment:'',stage:'st-card',
  why:'One picture per lesson family, drawn once (beads for ratio, the number line for integers, and so on). The same motion template plays on every card: it inks in, then its picture moves. New lessons in the family reuse it with no new drawing.',
  notes:['<b>Cost:</b> one drawing and one small motion per family (about 10 families in Grades 7 to 9), not per question.','<b>Limit:</b> it shows the topic, not what happened in this round.'],pins:[],
  async play(ctx){const ph=ctx.ph;const t={...T.ratio,lesson:RR.lesson};
    ph.innerHTML=`${sb()}${lh(RR.lesson)}<div class="chead h">Card earned!</div><div class="cwrap ink">${cardHTML(t,{w:296,level:1})}</div><div class="inote hand">Same motion on every card. Only the picture changes.</div><div class="hi"></div>`;
    const art=$('.gc-art',ph);art.innerHTML=`<div class="lay sk">${artSVG('ratio',{sketch:true})}</div><div class="lay col">${artSVG('ratio')}</div>`;
    const col=$('.col',art),A=relRect(art,ph);let r=0;const paint=()=>{col.style.webkitMaskImage=col.style.maskImage=`radial-gradient(circle ${r}px at ${A.w*.3}px ${A.h*.6}px,#000 92%,transparent 100%)`};paint();
    await ctx.t(500);const t0=performance.now();ctx.loop((dt,now)=>{const q=Math.min(1,(now-t0)/1400);r=380*(1-Math.pow(1-q,3));paint();return q<1});
    await ctx.t(1500);
    const g=$('.gc',ph);anim(g,[{transform:'none'},{transform:'rotate(-2deg) scale(1.03)'},{transform:'none'}],{duration:700,easing:SPRING});await ctx.t(1200)}});

concept({id:'tb',group:'tpl',title:'Template B · the steps track (my pick)',moment:'',stage:'st-alive',
  why:'The lesson\'s own steps become a track. Each question of the round is a token that races down it, stopping at every step it really used (the question bank already records this). Each pass makes a step glow brighter and its count climb, so the steps used most this round end up shining. A multi-step exam question visibly travels further. A step that slipped flashes yellow.',
  notes:['<b>Cost:</b> none per topic. It reads the steps and the round\'s questions, so it works for any lesson that has step boxes.','<b>Real round:</b> Divide a quantity in a given ratio, round 1, from the question bank (easy to exam questions, plus a two-part exam question).'],pins:[],
  async play(ctx){const ph=ctx.ph;
    ph.innerHTML=`${sb()}${lh(RR.lesson)}<div class="chead h">Strong round!</div><div class="csub">4 of 5 right on the first try.</div><div class="trk"><i class="rail"></i>${RR.steps.map((s,i)=>`<div class="st" style="top:${i*112}px"><b class="nd"><span>0</span></b><em>${s}</em></div>`).join('')}</div><div class="qrow">${RR.qs.map(q=>`<span class="qt ${q.m}">${q.l}</span>`).join('')}</div><div class="qcap"></div><div class="hi"></div>`;
    const tr=$('.trk',ph),nds=$$('.st',ph),cnt=[0,0,0,0],cap=$('.qcap',ph),qts=$$('.qt',ph);await ctx.t(500);
    for(const [k,q] of RR.qs.entries()){const tok=el(`<i class="tok2 ${q.m}">${q.l.replace(' ','')}</i>`);tr.appendChild(tok);qts[k].classList.add('on2');cap.textContent=q.t;
      let y=-60;for(const s of q.s){const ty=s*112+8;await anim(tok,[{transform:`translate(0,${y}px)`},{transform:`translate(0,${ty}px)`}],{duration:240+Math.abs(ty-y)*1.2,easing:'cubic-bezier(.5,0,.3,1.3)'});y=ty;
        const slip=q.m==='w'&&s===2;cnt[s]+=slip?0:1;const nd=nds[s];nd.classList.add(slip?'slip':'hit');$('span',nd).textContent=cnt[s];nd.style.setProperty('--g',Math.min(1,cnt[s]/4));
        anim($('.nd',nd),[{transform:'scale(1.5)'},{transform:'none'}],{duration:380,easing:SPRING});setTimeout(()=>nd.classList.remove('slip'),600)}
      await anim(tok,[{transform:`translate(0,${y}px)`,opacity:1},{transform:`translate(220px,${y}px)`,opacity:0}],{duration:300,easing:IN});tok.remove();qts[k].classList.add('done')}
    cap.textContent='Step 3 slipped once (Q3). Next round practises it.';await ctx.t(300)}});

concept({id:'tc',group:'tpl',title:'Template C · the round\'s questions stack into the card',moment:'',stage:'st-card',
  why:'The round\'s real questions become short labelled tiles, written from their own wording ("KSh 1,500 among A, B, C"). They fly in one by one and stack into the card like cards into a deck. Right ones land green-edged, not-yet ones yellow-edged.',
  notes:['<b>Cost:</b> none per topic. The tile text is the question\'s own wording, shortened.','<b>Limit:</b> it is mostly text, so it is the least visual of the three.'],pins:[],
  async play(ctx){const ph=ctx.ph;const t={...T.ratio,lesson:RR.lesson};
    ph.innerHTML=`${sb()}${lh(RR.lesson)}<div class="chead h">Strong round!</div><div class="csub">4 of 5 right on the first try.</div><div class="tstack"></div><div class="cwrap" style="margin-top:300px">${cardHTML(t,{w:200,level:1})}</div><div class="hi"></div>`;
    const st=$('.tstack',ph);await ctx.t(400);
    for(const [k,q] of RR.qs.entries()){const e=el(`<div class="tile ${q.m}"><b>${q.l}</b>${q.t}</div>`);st.appendChild(e);
      await anim(e,[{transform:`translate(${k%2?220:-220}px,${k*6}px) rotate(${k%2?12:-12}deg)`,opacity:0},{transform:`translate(0,${k*6}px) rotate(${(k-2)*2}deg)`,opacity:1}],{duration:420,easing:SPRING});await ctx.t(220)}
    await ctx.t(500);$$('.tile',ph).forEach((e,k)=>anim(e,[{transform:`translate(0,${k*6}px) rotate(${(k-2)*2}deg)`},{transform:'translate(0,330px) scale(.4)',opacity:0}],{duration:520,delay:k*90,easing:IN}));
    await ctx.t(1100);anim($('.gc',ph),[{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:500,easing:SPRING});await ctx.t(600)}});
