/* ================= shared: round 2, question 1 (approved round-5 lesson layout) ================= */
function qScreen(ph,ctx,t){ctx.pinsOn=0;const op=$('.pins',ph);if(op)op.remove();
  const N=t.next,keys=N.keys==='frac'?['1','2','3','4','5','6','7','8','9','0','a/b','⌫']:['1','2','3','4','5','6','7','8','9','0','.','⌫'];
  const q=el(`<div class="qs">${sb()}${lh(t.lesson)}<div class="qbar"><i class="on"></i><i></i><i></i><i></i><i></i></div>
    <div class="qcard"><div class="qlab">${N.label}</div><div class="qband">${N.band}</div><div class="qstem">${N.stem}</div><div class="qask"><em>${N.part}</em>${N.ask}</div><div class="qmk">${N.marks}</div></div>
    <div class="qsheet"><div class="hd"></div><div class="qin"><span class="qv"></span><u></u></div><div class="qkeys">${keys.map(k=>`<b>${k}</b>`).join('')}</div><div class="qwhy"></div></div>
    ${goBtn('Check','c')}<div class="hi"></div></div>`);
  $('.go',q).innerHTML='<span>Check</span>';ph.appendChild(q);
  const card=$('.qcard',q),sheet=$('.qsheet',q),go=$('.go',q),v=$('.qv',q);let typed='';
  anim(q,[{opacity:0},{opacity:1}],{duration:260});
  anim(card,[{transform:'translateY(120px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:120,easing:SPRING});
  anim(sheet,[{transform:'translateY(100%)'},{transform:'none'}],{duration:560,delay:260,easing:OUT});
  anim(go,[{transform:'translateY(140px)'},{transform:'none'}],{duration:560,delay:320,easing:OUT});
  $$('.qbar i',q).forEach((b,i)=>anim(b,[{transform:'scaleX(0)'},{transform:'none'}],{duration:400,delay:200+i*60,easing:OUT}));
  /* the keypad works, so the screen can be tried */
  $$('.qkeys b',q).forEach(b=>b.onclick=()=>{const k=b.textContent;if(k==='⌫')typed=typed.slice(0,-1);else if(k==='a/b')typed+='/';else typed+=k;v.textContent=typed});
  go.onclick=()=>{const want=N.ans.replace(/½/,' 1/2');if(typed.replace(/\s/g,'')===want.replace(/\s/g,'')||typed===N.ans){$('.qin',q).classList.add('ok');v.textContent=N.ans;$('.qwhy',q).textContent=N.why;q.classList.add('done');go.innerHTML=`<span>Next</span><span class="ar">${arr()}</span>`;go.classList.remove('c')}
    else anim($('.qin',q),[{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:240})};
  return q;
}

/* ================= Moment 2: Learned. 2A (was 3C) the card is inked, added to the deck, then the Lessons tab ================= */
const SHELF={
  ratio:{cur:'ratio',tiles:[['ratio','Ratio',4,6,'Increase or decrease a quantity in a given ratio'],['int','Integers',4,4],['frac','Fractions',2,3,'Combined operations on fractions with brackets'],['pow','Powers and roots',2,2]],
    sheet:{title:'Ratio, rates, proportion, percentages',ls:[['Express a ratio in simplest form','Remembering'],['Express a fraction as a ratio and a ratio as a fraction','Learned'],['Compare ratios','Learned'],['Identify and work out rates','Learned'],['Divide a quantity in a given ratio','Learned','new'],['Increase or decrease a quantity in a given ratio','','nx']],btn:'Start the next lesson'}},
  frac:{cur:'frac',tiles:[['ratio','Ratio',5,6,'Increase or decrease a quantity in a given ratio'],['int','Integers',4,4],['frac','Fractions',2,3,''],['pow','Powers and roots',2,2]],
    sheet:{title:'Fractions',ls:[['Reciprocals of whole numbers and mixed numbers','Remembering'],['Combined operations on fractions without brackets','Learned'],['Combined operations on fractions with brackets','Learned','new']],btn:'See your whole deck'}}
};
function tileArt(k){
  if(k==='ratio'||k==='frac')return artSVG(k,{bg:false});
  if(k==='int'){const x=v=>30+(v+4)*22.5;let s=`<path d="M14 100H226" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;for(let v=-4;v<=4;v++)s+=`<path d="M${x(v)} 92V108" stroke="${INK}" stroke-width="${v?1.8:2.6}"/><text x="${x(v)}" y="128" text-anchor="middle" font-family="Lexend" font-size="12" fill="${INK}">${v<0?'−'+(-v):v}</text>`;
    s+=`<path d="M${x(-3)} 88Q${x(-2)} 50 ${x(-1)} 88" stroke="${G}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x(-1)-7} 80l7 9 5-10" stroke="${G}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(-3)}" cy="100" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x(-1)}" cy="100" r="7" fill="${G}" stroke="${INK}" stroke-width="2"/>`;
    return `<svg viewBox="0 0 240 170" width="100%" height="100%">${s}</svg>`}
  let s='';for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=120+(c-r)*30,y=50+(c+r)*17;s+=`<path d="M${x} ${y}l30 17-30 17-30-17z" fill="${(r+c)%2?'#FFD84D':'#FFC81E'}" stroke="${INK}" stroke-width="1.4"/>`}
  s+=`<path d="M30 101l90 52 90-52v10l-90 52-90-52z" fill="#D99A00" stroke="${INK}" stroke-width="1.4"/>`;
  return `<svg viewBox="0 0 240 170" width="100%" height="100%">${s}</svg>`;
}
const TILEBG={ratio:'linear-gradient(180deg,#EEFBF3,#CFEFDC)',frac:'linear-gradient(180deg,#FFF8E2,#FBE7B5)',int:'linear-gradient(180deg,#FFF8DE,#FFE79B)',pow:'linear-gradient(180deg,#FFF8DE,#FFE9A8)'};
const NIB=`<svg class="nib" viewBox="0 0 30 30"><path d="M3 27l4-11L20 3l7 7-13 13z" fill="#1E1A2B" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 27l7-7" stroke="#fff" stroke-width="1.2"/><circle cx="12" cy="18" r="1.8" fill="#fff"/><path d="M17 6l7 7" stroke="${GL}" stroke-width="2"/></svg>`;

concept({id:'3c',label:'2A',was:'3C',group:'card',title:'The card is inked, then added to the deck',moment:'Learned · big',stage:'st-forge',
  why:'The Learned moment. The lesson\'s card already exists in pencil (the Lessons tab shows unlearned lessons that way). Now a pen inks it in: the edge, then the art row by row, then the name and the level. The card shows the lesson\'s method and the kinds of question the learner worked through, not one question. "Add to my deck" sends it into the deck, and the screen carries on to the Lessons tab, where the card lands on its deck and the next lesson is waiting.',
  try:'Tilt the card with your pointer, then press "Add to my deck".',
  notes:['<b>Pencil first, then ink.</b> This uses the approved card rule (sketch until learned, colours in when learned) as the reveal itself. The pen inks in four beats: edge, art, name, level.',
    '<b>The art is the lesson\'s method</b>, not one question: for Ratio the whole amount, cut into equal parts, one part marked, then pulled apart into shares and checked. For Fractions: bracket first (1), then divide (2), then a mixed number with units.',
    '<b>One line under the name sums up the rounds</b> the learner played: "Money, paint and maize, shared by ratio" comes from the real question contexts in the pool.',
    '<b>The card goes somewhere:</b> into the deck on this screen, then the Lessons tab opens, the card lands on top of the Ratio deck, the count goes from 4 to 5 of 6, and the deck opens with the next lesson ready.'],
  pins:[{sel:'.fwrap2 .gc-art',side:'l',n:2,d:30,f:.5},{sel:'.fwrap2 .gc-c',side:'r',n:3,d:24},{sel:'.fwrap2 .gc-l',side:'l',n:1,d:30},{sel:'.deckp2 .stk2',side:'l',n:4,d:44}],
  async play(ctx,t){const ph=ctx.ph,S=SHELF[t.key],tile=S.tiles.find(x=>x[0]===S.cur);
    ph.innerHTML=`${sb()}<div class="rays"></div><div class="fhead2 h">You earned this one!</div>
      <div class="fwrap2"><svg class="fline2" width="298" height="397" viewBox="0 0 298 397"><rect x="4" y="4" width="290" height="389" rx="24" fill="none" stroke="${GL}" stroke-width="3" stroke-linecap="round"/></svg>${cardHTML(t,{w:290,level:1,ink:true,hk:1.34})}</div>${NIB}
      <div class="deckp2"><span class="stk2"><i></i><i></i><i></i></span><span>${tile[1]} deck</span><b>${tile[2]} of ${tile[3]}</b></div>${goBtn('Add to my deck')}<div class="hi"></div>`;
    const card=$('.fwrap2 .gc',ph),wrap=$('.fwrap2',ph),nib=$('.nib',ph),line=$('.fline2 rect',ph),L=line.getTotalLength();
    $$('.fhead2,.go,.deckp2',ph).forEach(e=>e.style.opacity=0);line.style.strokeDasharray=L;line.style.strokeDashoffset=L;
    const P=(x,y)=>{nib.style.transform=`translate(${x-3}px,${y-27}px)`};
    const ride=(ms,fn)=>new Promise(res=>{const ok=ctx.alive(),t0=performance.now();const f=now=>{if(!ok())return res();const p=Math.min(1,(now-t0)/ms);fn(p);if(p<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
    anim(card,[{opacity:0,transform:'translateY(16px) scale(.97)'},{opacity:1,transform:'none'}],{duration:500,easing:OUT});
    await ctx.t(700);
    /* beat 1: the edge */
    const W=relRect(wrap,ph);nib.style.opacity=1;
    await ride(950,p=>{const e=1-Math.pow(1-p,2),pt=line.getPointAtLength(e*L);line.style.strokeDashoffset=L*(1-e);P(W.x-4+pt.x,W.y-4+pt.y)});
    card.classList.add('inked');anim(card,[{filter:'brightness(1.6)'},{filter:'none'}],{duration:600});anim($('.fline2',ph),[{opacity:1},{opacity:0}],{duration:500,fill:'forwards'});
    /* beat 2: the art, row by row */
    const bands=$$('.gc-art .ab',card),A=relRect($('.gc-art',card),ph),cuts=[[0,.34],[.34,.68],[.68,1]];
    for(let i=0;i<3;i++){const [a,b]=cuts[i],y=A.y+A.h*(a+b)/2;
      await ride(430,p=>{const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;bands[i].style.clipPath=`inset(${a*100}% ${100-e*100}% ${(1-b)*100}% 0)`;P(A.x+A.w*e,y)})}
    /* beat 3: the name and the line, beat 4: the level */
    for(const sel of ['.gc-t','.gc-c','.gc-l']){const e=$(sel+' .ink',card);if(!e)continue;const R=relRect($(sel,card),ph);
      await ride(sel==='.gc-l'?380:520,p=>{const q=1-Math.pow(1-p,2);e.style.clipPath=`inset(0 ${100-q*100}% 0 0)`;P(R.x+R.w*q,R.y+R.h*.6)})}
    anim(nib,[{opacity:1,transform:nib.style.transform},{opacity:0,transform:nib.style.transform+' translate(30px,-40px) rotate(20deg)'}],{duration:400,fill:'forwards'});
    anim($('.gc-l .ink .pp i.on',card),[{transform:'scale(3)',background:'#fff'},{transform:'none'}],{duration:500,easing:SPRING});
    const r=relRect(card,ph);burst(ph,r.x+r.w/2,r.y+r.h/2,30,[Y,G,GL,'#fff'],220);
    $('.rays',ph).classList.add('on');anim($('.fhead2',ph),[{transform:'scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:SPRING});
    anim($('.gc-sheen',card),[{backgroundPosition:'130% 0'},{backgroundPosition:'-30% 0'}],{duration:1100,delay:200,easing:'ease-in-out'});
    await ctx.t(700);['.deckp2','.go'].forEach((s,i)=>anim($(s,ph),[{opacity:0,transform:(s==='.go'?'':'translateX(-50%) ')+'translateY(30px)'},{opacity:1,transform:(s==='.go'?'none':'translateX(-50%)')}],{duration:450,delay:i*100,easing:SPRING}));
    /* the card is the learner's to hold */
    const foil=$('.gc-foil',card),sheen=$('.gc-sheen',card);
    ph.onpointermove=e=>{if(wrap.dataset.gone)return;const p=ph.getBoundingClientRect(),x=(e.clientX-p.left)/p.width-.5,y=(e.clientY-p.top)/p.height-.45;
      card.style.transform=`perspective(900px) rotateY(${x*28}deg) rotateX(${-y*22}deg)`;sheen.style.backgroundPosition=`${50-x*120}% 0`;foil.style.setProperty('--fx',`${50+x*140}%`)};
    ph.onpointerleave=()=>{card.style.transform=''};
    $('.go',ph).onclick=()=>addToDeck(ctx,t,ph,card,wrap,S,tile);
    ctx.pinsOn=1;await ctx.t(400)}});

async function addToDeck(ctx,t,ph,card,wrap,S,tile){if(wrap.dataset.gone)return;wrap.dataset.gone=1;ctx.pinsOn=0;const op=$('.pins',ph);if(op)op.remove();
  const dp=$('.deckp2',ph),stk=$('.stk2',dp),d=relRect(stk,ph),c=relRect(card,ph);card.style.transform='';
  anim($('.go',ph),[{opacity:1},{opacity:0}],{duration:250,fill:'forwards'});anim($('.fhead2',ph),[{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
  /* into the deck on this screen */
  await anim(card,[{transform:'none'},{transform:'translateY(-26px) rotate(-3deg) scale(1.03)',offset:.22},{transform:`translate(${d.x+d.w/2-c.x-c.w/2}px,${d.y+d.h/2-c.y-c.h/2}px) scale(.11) rotate(9deg)`}],{duration:720,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
  card.style.visibility='hidden';const nb=el(`<i style="background:linear-gradient(160deg,#fff,#CDEEDB)"></i>`);stk.appendChild(nb);
  anim(stk,[{transform:'scale(1.35) rotate(-6deg)'},{transform:'none'}],{duration:500,easing:SPRING});
  const b=$('b',dp);b.textContent=`${tile[2]+1} of ${tile[3]}`;anim(b,[{transform:'translateY(-10px)',opacity:0,color:GL},{transform:'none',opacity:1,color:'#fff'}],{duration:420,easing:SPRING});
  burst(ph,d.x+d.w/2,d.y+d.h/2,14,[Y,G,'#fff'],70);await ctx.t(750);
  /* then the Lessons tab: the card lands on its deck */
  const done=tile[2]+1===tile[3];
  const lt=el(`<div class="lt">${sb()}<h4>Lessons</h4><div class="gtabs"><span>Grade 7</span><span class="on">Grade 8</span><span>Grade 9</span></div>
    <div class="dgrid">${S.tiles.map(([k,n,a,tot,nx])=>`<div class="dk ${k===S.cur?'cur':''}" data-k="${k}"><div class="sk3"><i></i><i></i><div class="top"><div style="background:${TILEBG[k]}">${tileArt(k)}</div></div></div><b>${n}</b><span>${a} of ${tot} learned${nx?` · next: ${nx}`:''}</span></div>`).join('')}</div>
    <div class="tabbar"><span><i style="border-radius:7px 7px 3px 3px"></i>Home</span><span class="on"><i></i>Lessons</span><span><i style="border-radius:4px"></i>Cards</span></div>
    <div class="lsheet"><div class="hd"></div><h5>${S.sheet.title}</h5><div class="ls">${done?`${tile[3]} of ${tile[3]} learned · deck complete`:`${tile[2]+1} of ${tile[3]} learned`}</div>
      <div class="lrows">${S.sheet.ls.map(([n,lv,f])=>`<div class="lrow ${f||''} ${!lv&&!f?'dim':''}"><div class="lth ${lv?(t.key==='frac'?'cf':'c'):''}">${lv?artSVG(t.key,{bg:false}):artSVG(t.key,{sketch:true})}</div><p>${n}${lv?`<small>${lv}</small>`:''}</p></div>`).join('')}</div></div>
    ${goBtn(S.sheet.btn)}<div class="hi"></div></div>`);
  ph.appendChild(lt);const go2=$('.go',lt);go2.style.opacity=0;go2.style.zIndex=6;
  lt.classList.add('on');await anim(lt,[{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:420,easing:OUT});
  const dk=$(`.dk[data-k="${S.cur}"]`,lt),top=$('.top',dk),T2=relRect(top,ph),span=$('span',dk);
  span.textContent=`${tile[2]} of ${tile[3]} learned${tile[4]?` · next: ${t.lesson}`:''}`;
  const fly=el(cardHTML(t,{w:116,level:1,cls:'mini',ctx:false}));fly.style.cssText+=`;position:absolute;left:${d.x+d.w/2-58}px;top:${d.y-40}px;z-index:40`;lt.appendChild(fly);
  await anim(fly,[{transform:'scale(.3) rotate(10deg)',opacity:0},{transform:'scale(1.15) rotate(-6deg) translateY(-120px)',opacity:1,offset:.45},{transform:`translate(${T2.x+T2.w/2-(d.x+d.w/2)}px,${T2.y-(d.y-40)-8}px) scale(${T2.w/116}) rotate(0deg)`,opacity:1}],{duration:900,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'});
  fly.remove();$('div',top).style.background=TILEBG[t.key];
  anim($('.sk3',dk),[{transform:'translateY(8px) scale(.97)'},{transform:'none'}],{duration:500,easing:SPRING});
  burst(lt,T2.x+T2.w/2,T2.y+T2.h/2,16,done?[Y,'#fff',Y]:[G,GL,'#fff'],90);
  if(done){dk.classList.add('gold');span.innerHTML=`<em>${tile[3]} of ${tile[3]} learned · deck complete</em>`}
  else span.innerHTML=`<em>${tile[2]+1} of ${tile[3]} learned</em> · next: ${tile[4]}`;
  anim(span,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:400});
  await ctx.t(1100);
  /* the deck opens with the next lesson ready */
  anim($('.lsheet',lt),[{transform:'translateY(110%)'},{transform:'none'}],{duration:620,easing:OUT,fill:'forwards'});
  anim(go2,[{opacity:0,transform:'translateY(60px)'},{opacity:1,transform:'none'}],{duration:500,delay:300,easing:SPRING,fill:'forwards'});
  const nr=$('.lrow.new',lt);if(nr)anim(nr,[{background:'rgba(91,234,154,.35)'},{background:'rgba(5,190,85,.1)'}],{duration:1400,delay:600});
}
