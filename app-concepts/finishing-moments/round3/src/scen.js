/* ---------- score scenarios for round done (lines from round-done-lines-v1.md) ---------- */
const SC={
 5:{marks:'rrrrr',moment:'Perfect',head:'Five for five!',sub:'5 of 5 right on the first try.'},
 4:{marks:'rwrrr',moment:'Strong finish',head:'Strong finish!',sub:'Last 3 right in a row.'},
 3:{marks:'rrwrw',moment:'Good',head:'Good going!',sub:'Next round practises step 2.'},
 2:{marks:'wrwwr',moment:'Ended on a right one',head:'Ended on a high!',sub:'That last one was spot on.'},
 1:{marks:'wwrww',moment:'Tough',head:'We\'ll crack this together!',sub:'Here\'s the idea once more.'},
 0:{marks:'wwwww',moment:'Tough',head:'Stick with it, you\'ve got this!',sub:'Here\'s the idea once more.'}
};
const STEPN={ratio:'finding the GCD',int:'the sign of the number you add'};
function getT(topic,score){const b=T[topic],s=SC[score];const stepOk=score===5?[1,1,1,1]:score===0?[1,0,0,1]:[1,0,1,1];
  return Object.assign({},b,s,{score,stepOk,slipStep:score===5?0:2,round:topic==='ratio'?1:2})}
/* what the avatar says, by score */
function talk(t){const n=t.score,R=t.key==='ratio',nx=`round ${t.round+1}`,cap=s=>s[0].toUpperCase()+s.slice(1);
  if(n===5)return{b2:R?`You found the biggest number that divides both amounts exactly. 12 : 18 became <b class="gtx">2 : 3</b>.`:`You counted jumps, not the dots they land on. Every sign right.`,b3:`Ready for ${nx}?`,chips:[`Start ${nx}`,'Back to lessons'],v2:t.why,v3:`Ready for ${nx}?`};
  if(n===4)return{b2:`Last 3 right in a row. ${t.why}`,b3:`Question 2 slipped on ${STEPN[t.key]}. Next round practises it.`,chips:['Show me question 2',`Start ${nx}`],v2:`Last 3 right in a row.`,v3:`Question 2 slipped on ${STEPN[t.key]}.`};
  if(n===3)return{b2:`3 right first try. ${cap(STEPN[t.key])} slipped twice.`,b3:`Next round practises step 2. Want to see it first?`,chips:['Show me step 2',`Start ${nx}`],v2:`3 right first try.`,v3:`Next round practises step 2.`};
  if(n===2)return{b2:`Your last answer was right. ${t.why}`,b3:`Step 2, ${STEPN[t.key]}, is where the others slipped. Let's look at it.`,chips:['Show me step 2',`Start ${nx}`],v2:`Your last answer was right.`,v3:`Step 2 is where the others slipped.`};
  if(n===1)return{b2:`You got question 3. This idea takes a few goes for most people.`,b3:`Want to see step 2 once more, slowly?`,chips:['Show me again','Back to lessons'],v2:`You got question 3.`,v3:`Let's see step 2 once more, slowly.`};
  return{b2:`This idea takes a few goes for most people. Let's slow it down.`,b3:`I'll show you step 2 first, then you try one.`,chips:['Show me again','Back to lessons'],v2:`Let's slow it down.`,v3:`Step 2 first, then you try one.`}}
