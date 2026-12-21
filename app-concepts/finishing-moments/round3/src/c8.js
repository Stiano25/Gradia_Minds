/* ================= 1A "Show me": the question broken down, one idea per screen =================
   Content: the slipped question from the pool (RATIO-8.05 q06, FRAC-8.03 q06) with the learner's real wrong answer,
   and the lessons' own Example A (gold-lessons/RATIO-8.05.md, lessons/FRAC-8.03.md). Steps are the lessons' step tables.
   Mirrors the app's worked fix (useLessonPlayer buildFix: worked steps with the real numbers, the slipped step marked). */
const fr=s=>s.replace(/(\d) : (\d)/g,'$1\u00a0:\u00a0$2').replace(/\{(\d+) (\d+)\/(\d+)\}/g,'$1<span class="sf2"><i>$2</i><i>$3</i></span>').replace(/\{(\d+)\/(\d+)\}/g,'<span class="sf2"><i>$1</i><i>$2</i></span>');
const bar=(segs,o={})=>`<div class="bm">${segs.map((s,i)=>`<span class="${s.c} ${s.cls||''}" style="flex:${s.w||1}">${s.t||''}</span>`).join('')}</div>${o.lab?`<div class="bml">${o.lab}</div>`:''}`;
const blocks=(a,b,o={})=>bar([...Array(a)].map(()=>({c:'g',t:o.ta||'',cls:o.ca||''})).concat([...Array(b)].map(()=>({c:'y',t:o.tb||'',cls:o.cb||''}))),o);
const WALK={
 ratio:{
  q:{title:'Question 2 again',q:'<b data-k="n1">David</b> and <b data-k="n2">Sarah</b> share a prize of <b data-k="total">KSh 780</b> in the ratio <b data-k="ratio">1 : 5</b>. Find <b data-k="asked">the larger share</b>.',slip:2,
   s:[
    {lab:'Question 2 again',ins:'Read it again. Don\'t work it out yet.',note:'You wrote <b class="ytx">130</b> last time. Let\'s find where it went.'},
    {lab:'Break it down',ins:'Tap the total being shared.',tap:'total',after:'KSh 780 is the whole prize.'},
    {lab:'Break it down',ins:'Tap the ratio.',tap:'ratio',after:'1 : 5 means David gets 1 part and Sarah gets 5 parts.'},
    {lab:'Break it down',ins:'Tap what the question asks for.',tap:'asked',dim:1,after:'Only the larger share. The names don\'t change the sum.'},
    {lab:'Quick check',ins:'Who gets the larger share?',check:{o:['David','Sarah'],r:1,ok:'Sarah. She has 5 parts, David has 1.',no:'David has 1 part and Sarah has 5. Which is more?'}},
    {step:0,ins:'Add the ratio numbers.',work:()=>blocks(1,5,{lab:'1 + 5 = <b>6 parts</b>'}),after:'The prize is cut into 6 equal parts.'},
    {step:1,ins:'Find one part.',work:()=>blocks(1,5,{ta:'130',tb:'?',lab:'780 ÷ 6 = <b>130</b>'}),after:'That is your 130. It is one part, not a share yet.',afterY:1},
    {step:2,ins:'How many parts does Sarah get?',work:()=>blocks(1,5,{ta:'130',tb:'?'}),check:{o:['1','5','6'],r:1,ok:'5 parts. So her share is 5 lots of 130.',no:'Look at the ratio 1 : 5. Sarah is the second number.'}},
    {step:2,ins:'Multiply for Sarah\'s share.',work:()=>blocks(1,5,{ta:'130',tb:'130',cb:'lit',lab:'5 × 130 = <b class="g">650</b>'}),ans:'650',after:'Sarah\'s share is KSh 650.'},
    {step:3,ins:'Check the shares add up.',work:()=>blocks(1,5,{ta:'130',tb:'130',lab:'130 + 650 = ?'}),check:{o:['520','780','650'],r:1,ok:'780, the whole prize. It checks out.',no:'Add David\'s 130 and Sarah\'s 650.'}},
    {done:1,head:'Question 2, cracked!',sub:'David gets KSh 130. Sarah gets KSh 650.',fin:()=>blocks(1,5,{ta:'130',tb:'130',cb:'lit',lab:'5 × 130 = <b class="g">650</b>'})}
   ]},
  ex:{title:'Step by step',q:'<b data-k="n1">Mary</b> and <b data-k="n2">Peter</b> share <b data-k="total">KSh 500</b> in the ratio <b data-k="ratio">2 : 3</b>. How much does <b data-k="asked">each get</b>?',
   s:[
    {lab:'Here is an example',ins:'Read it first. Don\'t work it out yet.',after:'Let\'s slow it down.'},
    {lab:'Break it down',ins:'Tap the total being shared.',tap:'total',after:'KSh 500 is the whole amount.'},
    {lab:'Break it down',ins:'Tap the ratio.',tap:'ratio',after:'Mary gets 2 parts for every 3 parts Peter gets.'},
    {lab:'Break it down',ins:'Tap what the question asks for.',tap:'asked',dim:1,after:'Both shares. The names don\'t change the sum.'},
    {step:0,ins:'Add the ratio numbers.',work:()=>blocks(2,3,{lab:'2 + 3 = <b>5 parts</b>'}),after:'KSh 500 is cut into 5 equal parts.'},
    {step:0,chk:1,ins:'How many parts are there in all?',work:()=>blocks(2,3),check:{o:['2','5','500'],r:1,ok:'5 parts: 2 for Mary, 3 for Peter.',no:'Count the blocks: Mary\'s and Peter\'s together.'}},
    {step:1,ins:'Find one part.',work:()=>blocks(2,3,{ta:'100',tb:'100',lab:'500 ÷ 5 = <b>100</b>'}),after:'Every part is worth 100.'},
    {step:1,chk:1,ins:'What is one part worth?',work:()=>blocks(2,3,{ta:'?',tb:'?'}),check:{o:['5','100','250'],r:1,ok:'100. 500 shared into 5 equal parts.',no:'Share 500 into 5 equal parts.'}},
    {step:2,ins:'Multiply for each share.',work:()=>blocks(2,3,{ta:'100',tb:'100',ca:'lit',lab:'Mary: 2 × 100 = <b class="g">200</b>'}),after:'Mary has 2 parts, so 2 × 100.'},
    {step:2,chk:1,ins:'What is Peter\'s share?',work:()=>blocks(2,3,{ta:'100',tb:'100',cb:'lit'}),check:{o:['3','300','100'],r:1,ok:'300. Peter has 3 parts of 100.',no:'Peter has 3 parts, and each part is 100.'}},
    {step:3,ins:'Check the shares add up.',work:()=>blocks(2,3,{ta:'100',tb:'100',lab:'200 + 300 = <b class="g">500</b>'}),ans:'200 and 300',after:'200 + 300 = 500, the whole amount.'},
    {done:1,head:'You\'ve got the steps!',sub:'Mary gets KSh 200. Peter gets KSh 300.',fin:()=>bar([{c:'g',w:2,t:'Mary 200'},{c:'y',w:3,t:'Peter 300'}],{lab:'200 + 300 = <b class="g">500</b>'})}
   ]}},
 frac:{
  q:{title:'Question 2 again',q:'Calculate <b data-k="out">{1 1/3} ×</b> <b data-k="br">({3 1/3} − {1/4})</b>, giving your answer as a mixed number.',slip:1,
   s:[
    {lab:'Question 2 again',ins:'Read it again. Don\'t work it out yet.',note:'You wrote <b class="ytx">4 7/36</b> last time. Let\'s find where it went.'},
    {lab:'Break it down',ins:'Tap the bracket.',tap:'br',after:'The bracket is worked out first.'},
    {lab:'Break it down',ins:'Tap what sits outside the bracket.',tap:'out',after:'The × waits until the bracket is done.'},
    {lab:'Quick check',ins:'What do you work out first?',check:{o:['3⅓ − ¼','1⅓ × 3⅓'],r:0,ok:'The bracket: 3⅓ − ¼.',no:'That multiplies before the bracket. That is how 4 7/36 came.'}},
    {step:0,ins:'Change mixed numbers to improper fractions.',work:()=>`<div class="wl">${fr('{1 1/3} = {4/3}')}</div><div class="wl">${fr('{3 1/3} = {10/3}')}</div>`,after:'Now every number is a plain fraction.'},
    {step:1,ins:'Work out the bracket first.',work:()=>`<div class="wl">${fr('{10/3} − {1/4} = {40/12} − {3/12}')}</div>`,after:'Same bottom first: 12.'},
    {step:1,ins:'What is 40/12 − 3/12?',work:()=>`<div class="wl">${fr('{40/12} − {3/12} = ?')}</div>`,check:{o:['37/12','37/0','43/12'],r:0,ok:'37/12. Take the tops away, keep the bottom.',no:'Keep the bottom, 12. Take 3 from 40.'}},
    {step:2,ins:'Now multiply.',work:()=>`<div class="wl">${fr('{4/3} × {37/12} = {148/36}')}</div>`,after:'Tops times tops, bottoms times bottoms.'},
    {step:4,ins:'Simplify and write a mixed number.',work:()=>`<div class="wl">${fr('{148/36} = {37/9} = <b class="g">{4 1/9}</b>')}</div>`,ans:'4 1/9',after:'The answer is 4 1/9.'},
    {done:1,head:'Question 2, cracked!',sub:'Bracket first, then multiply.',fin:()=>`<div class="wl">${fr('{4/3} × {37/12} = {37/9}')}</div><div class="wl">${fr('= <b class="g">{4 1/9}</b>')}</div>`}
   ]},
  ex:{title:'Step by step',q:'Work out <b data-k="out">{2/3} ×</b> <b data-k="br">({1/2} + {1/4})</b>.',
   s:[
    {lab:'Here is an example',ins:'Read it first. Don\'t work it out yet.',after:'Let\'s slow it down.'},
    {lab:'Break it down',ins:'Tap the bracket.',tap:'br',after:'The bracket is worked out first.'},
    {lab:'Break it down',ins:'Tap what sits outside the bracket.',tap:'out',after:'The × waits until the bracket is done.'},
    {step:0,ins:'Any mixed numbers to change?',work:()=>`<div class="wl dimw">${fr('{2/3}, {1/2}, {1/4}')}</div>`,after:'None here, so step 1 is already done.'},
    {step:1,ins:'Work out the bracket first.',work:()=>`<div class="wl">${fr('{1/2} + {1/4} = {2/4} + {1/4} = {3/4}')}</div>`,after:'Same bottom first: 4.'},
    {step:1,chk:1,ins:'What is 1/2 + 1/4?',work:()=>`<div class="wl">${fr('{1/2} + {1/4} = ?')}</div>`,check:{o:['2/6','3/4','1/8'],r:1,ok:'3/4. Two quarters and one quarter.',no:'Make the bottoms the same first: 1/2 is 2/4.'}},
    {step:2,ins:'Now multiply.',work:()=>`<div class="wl">${fr('{2/3} × {3/4} = {6/12}')}</div>`,after:'Tops times tops, bottoms times bottoms.'},
    {step:2,chk:1,ins:'What is 2/3 × 3/4?',work:()=>`<div class="wl">${fr('{2/3} × {3/4} = ?')}</div>`,check:{o:['5/7','6/12','9/8'],r:1,ok:'6/12. 2 × 3 on top, 3 × 4 below.',no:'Multiply the tops, then the bottoms.'}},
    {step:3,ins:'Anything left to add or take away?',work:()=>`<div class="wl dimw">${fr('{6/12}')}</div>`,after:'No, so step 4 is already done.'},
    {step:4,ins:'Simplify.',work:()=>`<div class="wl">${fr('{6/12} = <b class="g">{1/2}</b>')}</div>`,ans:'1/2',after:'6/12 is the same as 1/2.'},
    {done:1,head:'You\'ve got the steps!',sub:'Bracket first, then multiply.',fin:()=>`<div class="wl">${fr('{2/3} × {3/4} = {6/12} = <b class="g">{1/2}</b>')}</div>`}
   ]}}
};
function walk(ph,ctx,t,mode){const kind=mode==='q'?'q':'ex';ctx.pinsOn=0;const op=$('.pins',ph);if(op)op.remove();
  const W=WALK[t.key][kind],S=W.s.filter(s=>!(s.chk&&s.step!==t.focus&&mode==='step')),N=S.length;let i=0;const marks=new Set();
  const w=el(`<div class="qs wk">${sb()}${lh(t.lesson)}<div class="qbar">${S.map(()=>'<i></i>').join('')}</div>
    <div class="qcard wcard"></div><div class="wsheet"><div class="hd"></div><div class="wbody"></div></div>${goBtn('Next')}<div class="hi"></div></div>`);
  ph.appendChild(w);const card=$('.wcard',w),body=$('.wbody',w),go=$('.go',w);
  anim(w,[{opacity:0},{opacity:1}],{duration:260});anim(card,[{transform:'translateY(120px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:120,easing:SPRING});
  anim($('.wsheet',w),[{transform:'translateY(100%)'},{transform:'none'}],{duration:560,delay:260,easing:OUT});
  const setGo=(on,label='Next',arrow=true)=>{if(label==='Next')go.onclick=()=>next();go.style.visibility=on?'visible':'hidden';go.innerHTML=`<span>${label}</span>${arrow?`<span class="ar">${arr()}</span>`:''}`;go.classList.toggle('c',!arrow)};
  const say2=(html,cls='')=>{body.innerHTML=`<div class="wsay ${cls}">${mx(html)}</div>`;anim(body.firstChild,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320})};
  const render=()=>{const s=S[i];w.dataset.i=i;w.classList.toggle('short',!s.check);card.classList.toggle('nowork',!s.work&&!s.done);$$('.qbar i',w).forEach((b,k)=>b.className=k<i?'on':k===i?'cur':'');
    if(s.done){w.classList.add('short');card.innerHTML=`<div class="wdone"><div class="wbig h">${s.head}</div><div class="wfin">${s.fin()}</div><div class="wsub">${mx(s.sub).replace(/KSh /g,"KSh\u00a0")}</div></div>`;
      $$('.wfin .bm span, .wfin .wl',card).forEach((e,k)=>anim(e,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.08,.9)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:560,delay:300+k*110,easing:'cubic-bezier(.5,0,.6,1)'}));
      const lb=$('.wfin .bml',card);if(lb)anim(lb,[{opacity:0},{opacity:1}],{duration:400,delay:1100});anim($('.wsub',card),[{opacity:0},{opacity:1}],{duration:400,delay:1300});
      anim($('.wbig',card),[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:SPRING});const r=relRect(card,ph);burst(ph,r.x+r.w/2,r.y+90,22,[G,GL,Y,'#fff'],150);
      body.innerHTML='';setGo(true,'Start round 2');go.onclick=()=>qScreen(ph,ctx,t);return}
    const stepTag=s.step!=null?`<div class="wstep ${kind==='q'&&s.step===W.slip||mode==='step'&&s.step===t.focus?'slip':''}">Step ${s.step+1} · ${t.steps[s.step]}${kind==='q'&&s.step===W.slip?'<em>the step that slipped</em>':mode==='step'&&s.step===t.focus?'<em>the step to practise</em>':''}</div>`:`<div class="qlab">${s.lab}</div>`;
    card.innerHTML=`${stepTag}<div class="wins">${fr(s.ins.replace(/(\d+)\/(\d+)/g,'{$1/$2}'))}</div><div class="wq ${s.dim||marks.has('asked')?'dimn':''} ${s.work?'':'big'}">${fr(W.q)}</div><div class="wwork">${s.work?s.work():''}</div>${s.ans?`<div class="wans">${fr(s.ans.replace(/(\d+) (\d+)\/(\d+)/,'{$1 $2/$3}').replace(/^(\d+)\/(\d+)$/,'{$1/$2}'))}</div>`:''}`;
    marks.forEach(k=>{const e=$(`[data-k="${k}"]`,card);if(e)e.classList.add('mk-'+k)});
    anim($('.wins',card),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:340});
    const wk=$('.wwork',card);if(wk.firstChild)$$('.bm span, .wl, .bml',wk).forEach((e,k)=>anim(e,[{opacity:0,transform:'translateY(10px) scale(.9)'},{opacity:1,transform:'none'}],{duration:380,delay:120+k*50,easing:SPRING}));
    if(s.ans)anim($('.wans',card),[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:480,delay:300,easing:SPRING});
    if(s.tap){const e=$(`[data-k="${s.tap}"]`,card);e.classList.add('tapme');say2('Tap it on the card.','mute');setGo(false);
      e.onclick=()=>{if(marks.has(s.tap))return;marks.add(s.tap);e.classList.remove('tapme');e.classList.add('mk-'+s.tap);if(s.dim)$('.wq',card).classList.add('dimn');
        anim(e,[{transform:'scale(1.12)'},{transform:'none'}],{duration:360,easing:SPRING});say2(s.after);setGo(true)};return}
    if(s.check){const c=s.check;body.innerHTML=`<div class="wopts">${c.o.map((o,k)=>`<button data-k="${k}">${fr(o.replace(/^(\d+)\/(\d+)$/,'{$1/$2}'))}</button>`).join('')}</div>`;setGo(false);
      $$('.wopts button',body).forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===c.r;$$('.wopts button',body).forEach(x=>{if(x!==b)x.remove()});b.classList.add(ok?'ok':'no');b.onclick=null;
        const p=el(`<div class="wsay ${ok?'':'y'}">${mx(ok?c.ok:c.no)}</div>`);body.appendChild(p);anim(p,[{opacity:0},{opacity:1}],{duration:300});
        if(ok){setGo(true)}else{setGo(true,'Try again');go.onclick=()=>{render()}}});go.onclick=next;return}
    if(s.note)say2(s.note,'y');else if(s.after)say2(s.after,s.afterY?'y':'');else body.innerHTML='';setGo(true)};
  const next=()=>{if(i<N-1){i++;render()}};go.onclick=next;
  render();w.__s=()=>S[i];
  return w;
}
