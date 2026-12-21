/* ---------- real rounds ----------
   Questions, answers, slips and steps come from backend/question-generation/pools/RATIO-8.05.json and FRAC-8.03.json
   and the step tables in concept-brain/gold-lessons/RATIO-8.05.md and lessons/FRAC-8.03.md.
   Each question's slip is the failingStep of its first listed wrong answer in the pool.
   Headings and sub lines come from round-done-lines-v1.md. */
const FR={'1/2':'½','1/4':'¼','3/4':'¾','1/3':'⅓','2/3':'⅔','1/8':'⅛','1/9':'⅑','2/5':'⅖'};
const mx=s=>s.replace(/(\d+) (\d+\/\d+)/g,(m,w,f)=>FR[f]?w+FR[f]:m).replace(/(^|[^\d])(\d+\/\d+)/g,(m,p,f)=>FR[f]?p+FR[f]:m);
const T={
 ratio:{key:'ratio',name:'Ratio',node:'RATIO-8.05',fam:'Ratio',lesson:'Divide a quantity in a given ratio',round:1,
  steps:['Add the ratio numbers','Divide to find one part','Multiply for each share','Check the shares add up'],
  ctxLine:'Money, paint and maize, shared by ratio',
  qs:[
   {s:'KSh 350 in 5 : 2',name:'KSh 350 for Mary and Peter',band:'easy',slip:3,wrong:'255 and 102',ans:'250 and 100'},
   {s:'KSh 780 in 1 : 5',name:'the KSh 780 prize',band:'standard',slip:2,wrong:'130',ans:'650',what:'<b class="ytx">130</b> is one part, not the larger share.'},
   {s:'168 litres in 1 : 6',name:'168 litres of paint',band:'standard',slip:2,wrong:'24',ans:'144',what:'<b class="ytx">24</b> is one part, not the white paint.'},
   {s:'KSh 1,500 in 3 : 5 : 2',name:'KSh 1,500 three ways',band:'exam',slip:0,wrong:'3, 5 and 2',ans:'450, 750 and 300',what:'<b class="ytx">3, 5 and 2</b> are the ratio numbers, not the shares.'},
   {s:'180 kg in 2 : 1, (a) and (b)',name:'180 kg of maize',band:'exam',parts:2,slip:3,wrong:'(b) 61',ans:'(a) 120 and 60, (b) 60'}],
  hero:'You shared KSh 1,500 three ways: <b class="gtx">450, 750 and 300</b>.',heroV:'You shared KSh 1,500 three ways.',
  hero2:'Then 180 kg of maize, parts (a) and (b).',
  next:{label:'Round 2 · Question 1',band:'Exam question · 2 parts',stem:'Mary keeps goats and sheep. For every 5 goats there are 6 sheep. There are 176 animals altogether.',
   part:'(a)',ask:'How many sheep are there?',marks:'1 mark',keys:'dec',ans:'96',why:'5 + 6 = 11 parts, so one part is 176 ÷ 11 = 16.'}},
 frac:{key:'frac',name:'Fractions',node:'FRAC-8.03',fam:'Fractions',lesson:'Combined operations on fractions with brackets',lessonLong:'Combined operations on fractions with brackets and mixed numbers, in real life',round:1,
  steps:['Mixed numbers to improper fractions','Brackets first','Then multiply or divide','Then add or subtract','Simplify, put the units back'],
  ctxLine:'Brackets, a water tank and a farmer’s land',
  qs:[
   {s:'(1/3 + 1/8) ÷ 1/3',name:'(1/3 + 1/8) ÷ 1/3',band:'easy',slip:2,wrong:'11/72',ans:'1 3/8',what:'<b class="ytx">11/72</b> came from multiplying by 1/3 instead of flipping it.'},
   {s:'1 1/3 × (3 1/3 − 1/4)',name:'1 1/3 × (3 1/3 − 1/4)',band:'standard',slip:1,wrong:'4 7/36',ans:'4 1/9',what:'<b class="ytx">4 7/36</b> came from multiplying before the bracket was done.'},
   {s:'(3 1/2 − 1 2/5) ÷ 2/3',name:'(3 1/2 − 1 2/5) ÷ 2/3',band:'standard',slip:2,wrong:'20/63',ans:'3 3/20',what:'<b class="ytx">20/63</b> is the answer upside down: the wrong fraction was flipped.'},
   {s:'The 14-litre tank',name:'the 14-litre tank',band:'standard',slip:1,wrong:'12 7/8',ans:'6 1/4'},
   {s:'The farmer’s 8 1/2 hectares, (a) and (b)',name:'the farmer’s 8 1/2 hectares',band:'exam',parts:2,slip:2,wrong:'(b) 5 1/4',ans:'(a) 3 1/2, (b) 2 1/3'}],
  hero:'You worked out the farmer’s 8 1/2 hectares: <b class="gtx">3 1/2 left, then 2 1/3 plots</b>.',heroV:'You worked out the farmer’s 8 1/2 hectares.',
  hero2:'Brackets first, every time.',
  next:{label:'Round 2 · Question 1',band:'Exam question · 2 parts',stem:'Imagine Wanjiru has 6 1/2 m of ribbon. She uses 1 3/4 m for one gift and 1 1/4 m for another. The rest is cut into pieces of 1/4 m.',
   part:'(a)',ask:'How much ribbon is left?',marks:'2 marks',keys:'frac',ans:'3 1/2',why:'You worked the bracket 1 3/4 + 1 1/4 out first and got 3.'}}
};
/* fix the display of mixed numbers once */
for(const k in T){const t=T[k];t.qs.forEach(q=>{for(const f of ['s','name','wrong','ans','what'])if(q[f])q[f]=mx(q[f])});for(const f of ['hero','heroV','hero2'])t[f]=mx(t[f]);
  for(const f of ['stem','ask','ans','why'])t.next[f]=mx(t.next[f])}
const SC={
 5:{marks:'rrrrr',moment:'Perfect',head:'Five for five!',sub:'5 of 5 right on the first try.'},
 4:{marks:'rwrrr',moment:'Strong finish',head:'Strong finish!',sub:'Last 3 right in a row.'},
 3:{marks:'rrwrw',moment:'Good',head:'Good going!',sub:'Next round practises step __.'},
 2:{marks:'wrwwr',moment:'Ended on a right one',head:'Ended on a high!',sub:'That last one was spot on.'},
 1:{marks:'wwrww',moment:'Tough',head:'We\'ll crack this together!',sub:'Here\'s the idea once more.'},
 0:{marks:'wwwww',moment:'Tough',head:'Stick with it, you\'ve got this!',sub:'Here\'s the idea once more.'}
};
function getT(topic,score){const b=T[topic],s=SC[score];const marks=s.marks;
  const wrongQ=[...marks].map((m,i)=>m==='w'?i:-1).filter(i=>i>=0);
  const fails=b.steps.map((_,k)=>wrongQ.filter(i=>b.qs[i].slip===k).length);
  let focus=-1,best=0;fails.forEach((n,k)=>{if(n>best){best=n;focus=k}});
  const stepRight=fails.map(n=>5-n);
  const o=Object.assign({},b,s,{score,wrongQ,fails,focus,stepRight,stepOk:fails.map(n=>n?0:1),slipStep:focus});
  o.sub=o.sub.replace('__',focus+1);return o}
const low=s=>s[0].toLowerCase()+s.slice(1),cap=s=>s[0].toUpperCase()+s.slice(1);
/* what the avatar says, by score: every line names the round's real work */
function talk(t){const n=t.score,nx=`round ${t.round+1}`,q=t.qs,W=t.wrongQ,k=t.focus,sn=k>=0?`step ${k+1}, ${low(t.steps[k])}`:'';
  const who=k>=0?(t.fails[k]>1?`${t.fails[k]} questions`:`question ${W.find(i=>q[i].slip===k)+1}`):'';
  if(n===5)return{b2:`${t.hero} ${t.hero2}`,b3:`Ready for ${nx}?`,chips:[`Start ${nx}`,'Back to lessons'],v2:t.heroV,v3:`Ready for ${nx}?`};
  if(n===4){const w=q[W[0]];return{b2:`Last 3 right in a row, including ${q[3].name} and ${q[4].name}.`,b3:`Question ${W[0]+1} slipped at ${sn}.${w.what?' '+w.what:''} Next round practises it.`,chips:[`Show me question ${W[0]+1}`,`Start ${nx}`],v2:`Last 3 right in a row, up to ${q[4].name}.`,v3:`Question ${W[0]+1} slipped at step ${k+1}.`}}
  if(n===3)return{b2:`3 right first try, including ${q[3].name}.`,b3:`Questions ${W.map(i=>i+1).join(' and ')} slipped. Next round practises ${sn}. Want to see it first?`,chips:[`Show me step ${k+1}`,`Start ${nx}`],v2:`3 right first try, including ${q[3].name}.`,v3:`Next round practises step ${k+1}.`};
  if(n===2)return{b2:`Your last answer was right: ${q[4].name}, both parts.`,b3:`${cap(sn)}, is where ${who} slipped. Let's look at it.`,chips:[`Show me step ${k+1}`,`Start ${nx}`],v2:`Your last answer was right: ${q[4].name}.`,v3:`Step ${k+1} is where ${who} slipped.`};
  if(n===1)return{b2:`You got question 3, ${q[2].name}. This idea takes a few goes for most people.`,b3:`Want to see ${sn}, once more?`,chips:['Show me again','Back to lessons'],v2:`You got question 3, ${q[2].name}.`,v3:`Let's see step ${k+1} once more, slowly.`};
  return{b2:`This idea takes a few goes for most people. Let's slow it down.`,b3:`I'll show you ${sn}. Then you try one.`,chips:['Show me again','Back to lessons'],v2:`Let's slow it down.`,v3:`Step ${k+1} first, then you try one.`}}

const GROUPS=[
 {id:'round',n:1,title:'1 · Round done',text:'<b>When:</b> after every 5 questions, so many times in one lesson. <b>Size:</b> small and quick, then straight on. These change with the score: use the <b>Score</b> switch at the top to see 5 of 5 down to 0 of 5. Every line, mark and step count comes from the whole round of 5 real questions, not from one question.'},
 {id:'learned',n:2,title:'2 · Learned (card earned)',text:'<b>When:</b> once per lesson, when the app is sure the learner has got it (the 0.95 estimate plus 5 answers in one sitting). It does not depend on one round\'s score, so the score switch does not change it. <b>Size:</b> big.'},
 {id:'deck',n:3,title:'3 · Deck complete',text:'<b>When:</b> every lesson in a deck is learned (a deck is a family\'s lessons for the grade, as on the Lessons tab). <b>Size:</b> the biggest moment in the app. Not tied to a round score.'}
];
