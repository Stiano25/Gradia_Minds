/* ================= section 3b: the A panel, three calmer looks ================= */
Object.assign(S,{c3:'A',pic:2,wk:1,a3:'book',pickA:null});
const ALOOK={
 book:{k:'A1',name:'Exercise book',line:'A ruled page with a yellow margin and a handwritten title',cls:'book',col:'#038A43',
  idea:'Practice looks like a page from an exercise book: ruled lines, a yellow margin line with the icon in it, and "Quick round" handwritten in Caveat. The answers are circled like in a workbook, and the right one fills green. Square-ish corners and a little stack of pages underneath.',
  note:'The most different in feel: the lesson is a screen, practice is paper. Quiet colours, so the lesson card stays the main action. Caveat is the handwriting you already approved for notes.'},
 sun:{k:'A2',name:'Sunny note',line:'A yellow panel, ink text, white answers',cls:'sun',col:'#14111F',
  idea:'The whole panel is warm yellow with a little grain, ink text and white answer buttons. The icon sits in an ink circle. Nothing else on it.',
  note:'The strongest colour difference: white lesson, yellow practice. But yellow is the page\'s accent (stars, the step you are on, the band glow), so a big yellow block pulls a lot of attention next to the lesson card.'},
 chalk:{k:'A3',name:'Chalkboard',line:'A dark board, white question, outlined answers',cls:'chalk ink',col:'#FFC81E',
  idea:'A dark ink board with grain. The question is in white, the answers are outlined in white and fill green when right, and the handwritten note is yellow. No button on it, so it stays calm.',
  note:'Clear contrast without a loud button. Dark next to white is heavier on the phone, where the two cards sit one above the other.'}
};
function cA2(m,P){const v=ALOOK[S.a3];
  const top=`<div class="pah"><span class="pai">${pIc()}</span><h3>Quick round</h3><span class="pan">${P.lock?'':P.at?P.at+' of 5 done':'5 questions'}</span></div>`;
  const body=P.lock?`<div class="pam lk"><span class="lkb">${lu('lock',2.2)}</span><p>${LOCKTXT}</p></div>`
   :`<div class="pam"><p class="pq">${P.q}</p><div class="qch">${P.ch.map((c,i)=>`<button data-ans="${i}">${c}</button>`).join('')}</div><div class="qn cav">${curlUp(v.col)}tap an answer to start</div></div>`;
  return `<div class="p3c pa ${v.cls}" data-p3>${S.a3==='book'?'':'<div class="grain"></div>'}${top}${body}${S.wk?`<div class="paw">${week(P)}</div>`:''}</div>`}
C3.A.f=cA2;

function render(){
  document.getElementById('steps').innerHTML=[['1','Who I am and getting around','done'],['2','Next lesson','done'],['3','Practice','on'],['4','How they connect','off']].map(([n,t,c])=>`<span class="step ${c}"><span class="n">${c==='done'?lu('check',3):n}</span>${t}</span>`).join('');
  const tools=`<div class="tools">${seg('Preview as',[['first','First visit'],['next','Next lesson'],['half','Half done'],['done','Topic finished'],['load','Loading']],()=>S.st2,'st2')}${seg('Avatar',[['engineer','Engineer'],['astronaut','Astronaut'],['ranger','Ranger'],['doctor','Doctor']],()=>S.av,'av')}${seg('My week',[[1,'Show'],[0,'Hide']],()=>S.wk,'wk')}<button class="rep" id="replay">${lu('rotate-ccw')}Replay arrival</button></div>`;
  const frames=`<div class="frames"><div>${dev3('lap',.62)}<span class="flbl">Laptop</span></div><div>${dev3('ph',.62)}<span class="flbl">Phone<small>scroll inside it to reach practice</small></span></div></div>`;
  const o=ALOOK[S.a3];
  document.getElementById('board').innerHTML=`<div class="head"><div><span class="k">Section 3 of 3 · <span class="locked">${lu('check',2.5)} A, Answer to start, picked</span></span><h1 class="h">Section 3: shaping the practice card</h1>
    <p>Three looks for "Answer to start", each made to look clearly different from the lesson card and kept uncluttered: no time chip, no extra line, no progress bar. Just the title, the question, three answers and your week. Icon: Mix.</p></div></div>
   <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(ALOOK).map(([k,c])=>`<button class="ot ${S.a3===k?'on':''}" data-a3="${k}"><span class="L">${c.k}</span><span><b>${c.name}</b><span>${c.line}</span>${S.pickA===k?`<small>${lu('check',3)} Your pick</small>`:''}</span></button>`).join('')}</div>
   <div class="stage">${tools}${frames}<p class="hint3">${lu('calendar-check')} Tap an answer to see the start. <b>My week</b> uses the proposed target of 4 days (not final yet).</p></div>
   <div class="stage" style="padding-top:4px"><div class="sys" style="border:0;grid-template-columns:minmax(0,1.4fr) minmax(0,1.4fr) auto"><div><h4>The idea</h4><p>${o.idea}</p></div><div><h4>Good to know</h4><p class="note">${o.note}</p></div><div class="acts2"><button class="pick ${S.pickA===S.a3?'done':''}" data-picka="1">${S.pickA===S.a3?lu('check',3)+' Picked':'Pick '+o.k}</button></div></div></div>`;
  document.getElementById('picktxt').innerHTML=`Section 3: A (Answer to start) · look <b>${S.pickA?ALOOK[S.pickA].k+' ('+ALOOK[S.pickA].name+')':'not picked yet'}</b> · icon <b>Mix</b> · my week <b>${S.wk?'shown':'hidden'}</b>`;
  requestAnimationFrame(()=>{setAll();fitT();sync3()});
}
document.addEventListener('click',e=>{
  const nv=e.target.closest('[data-nav]');if(nv){tap(nv);return}
  const g=e.target.closest('[data-go]');if(g){goLesson(g);return}
  const an=e.target.closest('[data-ans]');if(an){answer(an);return}
  const cl=e.target.closest('[data-close]');if(cl){const ln=cl.closest('.launch');ln.style.transition='opacity .3s';ln.style.opacity=0;setTimeout(()=>{ln.remove();render()},300);return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.st2)S.st2=d.st2;else if(d.av)S.av=d.av;else if(d.a3)S.a3=d.a3;else if(d.wk!=null)S.wk=+d.wk;
  else if(d.picka)S.pickA=S.a3;
  else if(t.id==='replay'){S.arrive=true;render();S.arrive=false;return}
  else if(t.id==='copy'){navigator.clipboard.writeText(document.getElementById('picktxt').innerText).catch(()=>{});t.textContent='Copied';setTimeout(()=>t.textContent='Copy my pick',1400);return}
  else return;
  render();
});
render();document.fonts&&document.fonts.ready.then(()=>{fitT();sync3()});
