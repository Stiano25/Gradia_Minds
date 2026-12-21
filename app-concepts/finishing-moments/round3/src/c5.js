const DECKS={ratio:{short:'Ratio',ls:['Express a ratio in simplest form','Express a fraction as a ratio and a ratio as a fraction','Compare ratios','Identify and work out rates','Divide a quantity in a given ratio','Increase or decrease a quantity in a given ratio'],say:"All 6. That's the whole Ratio deck for Grade 8."},
  frac:{short:'Fractions',ls:['Reciprocals of whole numbers and mixed numbers','Combined operations on fractions without brackets','Combined operations on fractions with brackets'],say:"All 3. Brackets and the farmer's land were the last."}};
concept({id:'5b',label:'3A',was:'5B',group:'big',title:'Deck complete: the whole deck performs',moment:'Deck complete · the biggest',stage:'st-deck',
  why:'Every lesson in a family is learned. The deck fans out, and each card performs its own lesson in turn like a wave, then the whole fan glows gold and beads rain down. The learner\'s avatar appears to say it, because this is the one moment big enough for a character.',
  try:'Tap any card in the fan to make it perform again.',
  notes:['<b>The real deck:</b> the Grade 8 decks from the Lessons tab, 6 cards for Ratio and 3 for Fractions, with the real lesson names. On Fractions, the card inked in 2A is the last one, so this moment follows straight after it. The fan adapts to the deck size.',
    '<b>Each card performs in a wave</b>, one after another, so the learner sees every lesson they learned, not one big trophy.',
    '<b>Gold means the whole family is done.</b> It is the only gold edge in the app, saved for this.',
    '<b>The avatar comes in last</b> with one line. Per the research, a character that reacts lifts the moment; it stays short and gets out of the way.'],
  pins:[{sel:'.fan .gc:first-child',side:'l',n:1,d:12,dy:-60},{sel:'.fan .gc:nth-child(3)',side:'t',n:2,d:40,dx:60},{sel:'.dhead',side:'t',n:3,d:12,dx:150},{sel:'.dav',side:'r',n:4,d:20}],
  async play(ctx,t){const ph=ctx.ph,D=DECKS[t.key],n=D.ls.length;
    ph.innerHTML=`${sb()}<div class="dhead h">Whole deck done!</div><div class="dsub">All ${n} ${D.short} lessons learned.</div><div class="fan"></div><div class="rain"></div>
      <div class="dav">${av('scientist-f',64,'border-radius:20px;overflow:hidden')}<div class="dsay">${D.say}</div></div>${goBtn('See my deck')}<div class="hi"></div>`;
    const fan=$('.fan',ph);$$('.dhead,.dsub,.dav,.go',ph).forEach(e=>e.style.opacity=0);
    const cards=D.ls.map((l,i)=>{const c=el(cardHTML({...t,lesson:l},{w:n<=3?128:116,level:1,cls:'mini',ctx:false}));fan.appendChild(c);return c});
    const spread=n<=3?12:Math.min(12,48/(n-1)),RR=n<=3?380:190,pos=i=>{const a=(i-(n-1)/2)*spread;return{a,x:Math.sin(a*Math.PI/180)*RR,y:(1-Math.cos(a*Math.PI/180))*RR}};
    cards.forEach((c,i)=>{c.style.transform=`translate(-50%,0) translate(${(i-n/2)*1.5}px,${-i*2}px) rotate(${(i-n/2)}deg)`});
    await ctx.t(500);
    cards.forEach((c,i)=>{const p=pos(i);c.style.zIndex=i;anim(c,[{transform:`translate(-50%,0) translate(${(i-n/2)*1.5}px,${-i*2}px) rotate(${(i-n/2)}deg)`},{transform:`translate(-50%,0) translate(${p.x}px,${p.y}px) rotate(${p.a}deg)`}],{duration:700,delay:i*60,easing:SPRING})});
    await ctx.t(900);
    const perform=async(c,i)=>{const p=pos(i);const base=`translate(-50%,0) translate(${p.x}px,${p.y}px) rotate(${p.a}deg)`;
      await anim(c,[{transform:base},{transform:base+' translateY(-50px) scale(1.12)'}],{duration:240,easing:OUT});
      await anim(c,[{transform:base+' translateY(-50px) scale(1.12) rotateY(0)'},{transform:base+' translateY(-50px) scale(1.12) rotateY(360deg)'}],{duration:520,easing:'ease-in-out'});
      c.classList.add('gold');const r=relRect(c,ph);burst(ph,r.x+r.w/2,r.y+r.h/3,8,[Y,'#fff'],60);
      await anim(c,[{transform:base+' translateY(-50px) scale(1.12)'},{transform:base}],{duration:420,easing:SPRING})};
    for(let i=0;i<n;i++){perform(cards[i],i);await ctx.t(260)}
    await ctx.t(1000);fan.classList.add('done');
    anim($('.dhead',ph),[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'none'}],{duration:560,easing:SPRING});anim($('.dsub',ph),[{opacity:0},{opacity:1}],{duration:400,delay:250});
    const rain=$('.rain',ph);seed=3;for(let i=0;i<46;i++){const k=rnd()<.5?'g':'y',s=10+rnd()*12;const b=el(`<i class="bd ${k}" style="width:${s}px;height:${s}px;left:${rnd()*390}px;top:-30px"></i>`);rain.appendChild(b);
      anim(b,[{transform:'translateY(0) rotate(0)'},{transform:`translateY(${880+rnd()*100}px) rotate(${rnd()*720}deg)`}],{duration:1600+rnd()*1400,delay:rnd()*1400,easing:'cubic-bezier(.4,0,.8,.6)',fill:'none'})}
    await ctx.t(1200);anim($('.dav',ph),[{opacity:0,transform:'translateY(60px) scale(.6)'},{opacity:1,transform:'none'}],{duration:560,easing:SPRING});
    await ctx.t(500);anim($('.go',ph),[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:450,easing:SPRING});
    cards.forEach((c,i)=>c.onclick=()=>perform(c,i));await ctx.t(600)}});
