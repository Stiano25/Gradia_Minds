/* ================= Idea 3: build your card ================= */
const DEFS_IN=DEFS.match(/<defs>[\s\S]*<\/defs>/)[0];
const artURI=(key,o={})=>"url('data:image/svg+xml;utf8,"+encodeURIComponent(artSVG(key,o).replace('preserveAspectRatio','xmlns="http://www.w3.org/2000/svg" preserveAspectRatio').replace(/(<svg[^>]*>)/,'$1'+DEFS_IN))+"')";
function relRect(e,ph){const p=ph.getBoundingClientRect(),k=p.width/390,r=e.getBoundingClientRect();return{x:(r.left-p.left)/k,y:(r.top-p.top)/k,w:r.width/k,h:r.height/k}}

concept({scored:true,id:'3a',group:'card',title:'Pieces you place',moment:'Round done (adds pieces) · Learned finishes the card',stage:'st-card',
  why:'The lesson\'s card is cut into 12 pieces. Each right answer this round gives one piece, and the learner drags it into its gap; pieces from earlier rounds are already in place. Gaps still to earn are soft outlines marked for the next round.',
  try:'Drag a piece from the tray into its gap (or wait and they fly in).',
  notes:['<b>Pieces from earlier rounds are already in.</b> The card visibly grows across rounds, so a round feels like progress toward the Learned card.',
    '<b>One piece per right answer,</b> popping into the tray in answer order. A not-yet answer leaves a soft yellow outline, "next round", with no cross and no red.',
    '<b>The learner places each piece by hand.</b> It snaps with a small bounce when it lands near its gap. If they don\'t touch, the pieces fly in by themselves after a moment.',
    '<b>Learned finishes the card.</b> The last gaps fill when the server says the lesson is learned (build item), not by counting pieces.'],
  pins:[{sel:'.pslot.prev',side:'l',n:1,d:34},{sel:'.pc-piece.ghost, .pslot.in',side:'b',n:2,d:34,dx:-40},{sel:'.pslot.new',side:'r',n:3,d:120,f:.4,dy:-20},{sel:'.pcount',side:'b',n:4,d:26,dx:-100}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio';
    const prev=R?[0,5,10]:[0,1,2,6,7,11],free=[...Array(12).keys()].filter(i=>!prev.includes(i)),nr=t.score,nw=5-t.score,nowSlots=free.slice(0,nr),missed=free.slice(nr,nr+nw);
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="chead h" style="font-size:${t.head.length>22?26:32}px">${t.head}</div><div class="csub">${t.score===0?'No new pieces this round':t.score===1?'1 new piece for your card':t.score+' new pieces for your card'}</div>
      <div class="cwrap">${cardHTML(t,{w:292,level:1,cls:'pc'})}</div><div class="pcount"></div><div class="tray"></div>${goBtn('Next round')}<div class="hi"></div>`;
    const art=$('.gc-art',ph);art.innerHTML='';const A=relRect(art,ph);const pw=A.w/4,phh=A.h/3,url=artURI(t.key);
    const slot=i=>({x:A.x+(i%4)*pw,y:A.y+Math.floor(i/4)*phh});
    const tile=(i,cls)=>`<i class="${cls}" style="width:${pw}px;height:${phh}px;background-image:${url};background-size:${A.w}px ${A.h}px;background-position:${-(i%4)*pw}px ${-Math.floor(i/4)*phh}px"></i>`;
    for(let i=0;i<12;i++){const s=slot(i),st=prev.includes(i)?'prev':missed.includes(i)?'miss':nowSlots.includes(i)?'new':'empty';
      const e=el(`<div class="pslot ${st}" data-i="${i}" style="left:${s.x}px;top:${s.y}px;width:${pw}px;height:${phh}px">${st==='prev'?tile(i,'pf'):''}${st==='miss'?'<span class="hand">next<br>round</span>':''}</div>`);ph.appendChild(e)}
    let placed=prev.length;const cnt=$('.pcount',ph);const upd=()=>cnt.innerHTML=`<b>${placed}</b> of 12 pieces`;upd();
    await ctx.t(600);
    const tray=$('.tray',ph),pieces=[];let k=0;
    for(const [qi,m] of [...t.marks].entries()){let e;
      if(m==='r'){const i=nowSlots[k++];e=el(`<div class="pc-piece" data-i="${i}">${tile(i,'pf')}</div>`)}else e=el(`<div class="pc-piece ghost"><span class="hand">Q${qi+1}</span></div>`);
      tray.appendChild(e);if(m==='r')pieces.push(e);anim(e,[{transform:'translateY(40px) scale(.3) rotate(-20deg)',opacity:0},{transform:`rotate(${(qi-2)*3}deg)`,opacity:1}],{duration:460,delay:qi*120,easing:SPRING})}
    await ctx.t(900);
    const land=async(p)=>{if(p.dataset.done)return;p.dataset.done=1;const i=+p.dataset.i,s=slot(i),r=relRect(p,ph);
      const f=el(`<div class="fly" style="left:${r.x}px;top:${r.y}px">${tile(i,'pf')}</div>`);ph.appendChild(f);p.style.visibility='hidden';
      await anim(f,[{transform:'none'},{transform:`translate(${(s.x-r.x)*.5}px,${(s.y-r.y)*.5-60}px) scale(1.15) rotate(8deg)`,offset:.5},{transform:`translate(${s.x-r.x}px,${s.y-r.y}px)`}],{duration:520,easing:'cubic-bezier(.4,0,.3,1)'});
      f.remove();const sl=$(`.pslot[data-i="${i}"]`,ph);sl.innerHTML=tile(i,'pf');sl.classList.add('in');anim(sl,[{transform:'scale(1.18)'},{transform:'none'}],{duration:380,easing:SPRING});
      burst(ph,s.x+pw/2,s.y+phh/2,8,[G,GL,'#fff'],50);placed++;upd();anim(cnt,[{transform:'scale(1.2)'},{transform:'none'}],{duration:300,easing:SPRING})};
    let touched=false;
    pieces.forEach(p=>{p.onpointerdown=e=>{touched=true;if(p.dataset.done)return;p.setPointerCapture(e.pointerId);const k2=ph.getBoundingClientRect().width/390,sx=e.clientX,sy=e.clientY;p.classList.add('drag');
      p.onpointermove=ev=>{p.style.translate=`${(ev.clientX-sx)/k2}px ${(ev.clientY-sy)/k2}px`};
      p.onpointerup=ev=>{p.onpointermove=null;p.classList.remove('drag');const i=+p.dataset.i,s=slot(i),r=relRect(p,ph);
        if(Math.hypot(r.x-s.x,r.y-s.y)<70){p.style.translate='';land(p)}else{anim(p,[{translate:p.style.translate},{translate:'0px 0px'}],{duration:400,easing:SPRING,fill:'none'});p.style.translate=''}}}});
    await ctx.t(1800);if(!touched)for(const p of pieces){if(!p.dataset.done){await land(p);await ctx.t(140)}}
    await ctx.t(400)}});

concept({scored:true,id:'3b',group:'card',title:'Ink it in',moment:'Round done (colours parts) · Learned finishes the card',stage:'st-card',
  why:'The lesson\'s card starts as a pencil sketch. The round\'s five marks hang above it like drops of ink; each right answer falls onto the card and its colour spreads through one part of the drawing. Not-yet answers stay up top, softly outlined.',
  try:'Tap a green drop to drop it again.',
  notes:['<b>The marks are the droppers.</b> The round\'s result and the reward are the same object, so nothing needs a label.',
    '<b>Colour spreads like ink</b> from where each drop lands; it reuses the deck rule "sketched until learned, colours in when learned".',
    '<b>A not-yet drop stays up</b> as a soft yellow outline. Its patch of the card stays pencil, for the next round.',
    '<b>Earlier rounds\' colour is already there,</b> so the learner sees the card filling across rounds; Learned colours the rest.'],
  pins:[{sel:'.drops',side:'l',n:1,d:10,dy:-26},{sel:'.ink .gc-art',side:'r',n:2,d:22,f:.4},{sel:'.drops i.w',side:'t',n:3,d:24,dx:40},{sel:'.inote',side:'b',n:4,d:22,dx:-90}],
  async play(ctx,t){const ph=ctx.ph,R=t.key==='ratio';
    ph.innerHTML=`${sb()}${lh(t.lesson)}<div class="chead h" style="font-size:${t.head.length>22?26:32}px">${t.head}</div><div class="drops">${[...t.marks].map(m=>`<i class="${m}"></i>`).join('')}</div>
      <div class="cwrap ink">${cardHTML(t,{w:296,level:1})}</div><div class="inote hand"></div>${goBtn('Next round')}<div class="hi"></div>`;
    const art=$('.gc-art',ph);art.innerHTML=`<div class="lay sk">${artSVG(t.key,{sketch:true})}</div><div class="lay col">${artSVG(t.key)}</div>`;
    const col=$('.col',art),A=relRect(art,ph);
    const pts=[];for(let r=0;r<2;r++)for(let c=0;c<5;c++)pts.push([A.w*(.1+c*.2),A.h*(.27+r*.48),0]);
    const order=[0,6,2,8,4,5,1,7,3,9];const prev=R?[]:[0,6,2];const rads=pts.map((p,i)=>prev.includes(i)?72:0);
    const paint=()=>{col.style.webkitMaskImage=col.style.maskImage=pts.map((p,i)=>`radial-gradient(circle ${Math.max(.1,rads[i])}px at ${p[0]}px ${p[1]}px,#000 92%,transparent 100%)`).join(',')};paint();
    const grow=(i)=>{const t0=performance.now();ctx.loop((dt,now)=>{const q=Math.min(1,(now-t0)/700);rads[i]=72*(1-Math.pow(1-q,3))+(q<1?0:0);paint();return q<1})};
    const drops=$$('.drops i',ph);drops.forEach((d,i)=>anim(d,[{transform:'scale(0)'},{transform:'none'}],{duration:400,delay:200+i*90,easing:SPRING}));
    await ctx.t(1100);let n=prev.length;const ink=$('.inote',ph);
    const drop=async(d,zi)=>{const r=relRect(d,ph),[px,py]=pts[zi],tx=A.x+px-r.x-r.w/2,ty=A.y+py-r.y-r.h/2;
      const f=el(`<i class="fdrop" style="left:${r.x}px;top:${r.y}px"></i>`);ph.appendChild(f);d.classList.add('used');
      await anim(f,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${tx*.15}px,-24px) scale(1.1,.9)`,offset:.2},{transform:`translate(${tx}px,${ty}px) scale(.8,1.3)`}],{duration:560,easing:'cubic-bezier(.5,0,.8,.6)'});
      f.remove();rads[zi]=0;grow(zi);burst(ph,A.x+px,A.y+py,9,[G,GL,Y],46)};
    let zi=prev.length;const zmap=[];
    for(const [i,m] of [...t.marks].entries()){if(m!=='r'){anim(drops[i],[{transform:'none'},{transform:'translateY(-6px)'},{transform:'none'}],{duration:400});continue}
      const z=order[zi++];zmap[i]=z;await drop(drops[i],z);n++;await ctx.t(180)}
    ink.textContent=t.score===0?'Still in pencil. Here\'s the idea once more.':`${n} of 10 parts in colour. Learned colours the rest.`;anim(ink,[{opacity:0},{opacity:1}],400);
    drops.forEach((d,i)=>{if(zmap[i]!=null)d.onclick=()=>drop(d,zmap[i])});
    await ctx.t(700)}});

concept({id:'3c',group:'card',title:'The card is forged',moment:'Learned · big',stage:'st-forge',
  why:'The Learned moment. A line of light draws the card\'s edge, the frame fills, the lesson\'s art wipes in, the name and the first level pip slam into place, and a sheen runs across. Then the card is the learner\'s to hold: it tilts with their finger, and "Add to my deck" sends it flying into the deck.',
  try:'Move your pointer over the card to tilt it, then press the button.',
  notes:['<b>Staged in four beats</b> (outline, fill, name and level, sheen) so the card feels made, not shown.',
    '<b>The line comes from the agreed list</b> ("You earned this one!") and the sub line names the lesson.',
    '<b>The card tilts under the finger</b> with the light moving across it, like holding a real trading card. Something to play with, not a still badge.',
    '<b>"Add to my deck" is the follow-through:</b> the card flies into the deck and the count goes up, linking the win to the Cards tab.'],
  pins:[{sel:'.fhead',side:'t',n:2,d:20,dx:130},{sel:'.fwrap .gc',side:'r',n:3,d:28,f:.35},{sel:'.fwrap .gc-l',side:'l',n:1,d:44},{sel:'.go',side:'t',n:4,d:24,dx:120}],
  async play(ctx,t){const ph=ctx.ph;
    ph.innerHTML=`${sb()}<div class="rays"></div><div class="fhead h">You earned this one!</div><div class="fsub">${t.learned}</div>
      <div class="fwrap"><svg class="fline" width="290" height="380" viewBox="0 0 290 380"><rect x="3" y="3" width="284" height="374" rx="26" fill="none" stroke="#FFE7A0" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>${cardHTML(t,{w:284,level:1})}</div>
      <div class="deckp"><i></i><i></i><i></i><b>12 cards</b></div>${goBtn('Add to my deck')}<div class="hi"></div>`;
    const card=$('.fwrap .gc',ph),wrap=$('.fwrap',ph);card.style.opacity=0;$$('.fhead,.fsub,.go,.deckp',ph).forEach(e=>e.style.opacity=0);
    await ctx.t(300);await anim($('.fline rect',ph),[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:800,easing:'cubic-bezier(.6,0,.3,1)'});
    card.style.opacity=1;anim(card,[{transform:'scale(.92)',filter:'brightness(3)'},{transform:'none',filter:'none'}],{duration:500,easing:SPRING});anim($('.fline',ph),[{opacity:1},{opacity:0}],500);
    anim($('.gc-art',card),[{clipPath:'inset(100% 0 0 0 round 13px)'},{clipPath:'inset(0 0 0 0 round 13px)'}],{duration:600,delay:200,easing:OUT});
    $$('.gc-t,.gc-l',card).forEach((e,i)=>anim(e,[{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:600+i*140,easing:SPRING}));
    anim($('.gc-l i.on',card),[{transform:'scale(3)',background:'#fff'},{transform:'none'}],{duration:500,delay:900,easing:SPRING});
    await ctx.t(1000);const r=relRect(card,ph);burst(ph,r.x+r.w/2,r.y+r.h/2,30,[Y,G,GL,'#fff'],220);
    $('.rays',ph).classList.add('on');anim($('.fhead',ph),[{transform:'scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:SPRING});
    anim($('.fsub',ph),[{opacity:0},{opacity:1}],{duration:400,delay:250});
    anim($('.gc-sheen',card),[{backgroundPosition:'130% 0'},{backgroundPosition:'-30% 0'}],{duration:1100,delay:200,easing:'ease-in-out'});
    await ctx.t(900);['.go','.deckp'].forEach((s,i)=>anim($(s,ph),[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:450,delay:i*100,easing:SPRING}));
    const sheen=$('.gc-sheen',card);
    ph.onpointermove=e=>{if(wrap.dataset.gone)return;const p=ph.getBoundingClientRect(),x=(e.clientX-p.left)/p.width-.5,y=(e.clientY-p.top)/p.height-.45;
      card.style.transform=`perspective(900px) rotateY(${x*28}deg) rotateX(${-y*22}deg)`;sheen.style.backgroundPosition=`${50-x*120}% 0`};
    ph.onpointerleave=()=>{card.style.transform='';};
    $('.go',ph).onclick=async()=>{if(wrap.dataset.gone)return;wrap.dataset.gone=1;const d=relRect($('.deckp',ph),ph),c=relRect(card,ph);
      await anim(card,[{transform:'none'},{transform:`translate(0,-30px) rotate(-4deg) scale(1.04)`,offset:.25},{transform:`translate(${d.x+20-c.x-c.w*.06}px,${d.y-c.y-c.h*.42}px) scale(.12) rotate(8deg)`,opacity:.9}],{duration:700,easing:'cubic-bezier(.5,0,.3,1)'});
      card.style.visibility='hidden';const b=$('.deckp b',ph);b.textContent='13 cards';anim($('.deckp',ph),[{transform:'scale(1.25)'},{transform:'none'}],{duration:450,easing:SPRING});burst(ph,d.x+20,d.y+20,14,[Y,G,'#fff'],70)};
    await ctx.t(400)}});
