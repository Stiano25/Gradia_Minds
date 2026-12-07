
const ph=(n,w='regular',cls='')=>`<svg class="ph ${cls}" viewBox="0 0 256 256" fill="currentColor">${PH[n][w]}</svg>`;
const lu=(n,sw=2)=>`<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${LU[n]}</svg>`;
const W={lap:[1280,800],ph:[390,844]};
const SLOT={lap:{x:40,y:34,s:76},ph:{x:20,y:18,s:56}};
let S={state:'return',av:'engineer',arrive:false,sub:'greet',greet:'A',v:{home:2,learn:0,badge:1,out:0},sw:2,act:'line',R:{shape:'round',h:'m',num:1,glow:1,ov:1},band:'brand',mot:'A',pick:{band:'deep to brand green, subtle yellow glow, always brand',mot:'A',greet:null}};
const D=()=>({name:'Amani',grade:7,first:S.state==='first',stars:S.state==='first'?0:128});
const av=m=>{const s=SLOT[m];return `<div class="av" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px">${avSvg(S.av)}</div>`};
const ghost=(l,t,r,h,txt)=>`<div class="ghost rise" style="--i:4;left:${l}px;top:${t}px;right:${r}px;height:${h}px">${txt}</div>`;
const LBL=['Home','Learn','Badges'];

/* ---------- icon sets: same idea in both libraries ---------- */
const VAR={
 home:{t:'Home',v:[['house','','House'],['house','door','Yellow door'],['house','solid','Solid, door cut out'],['house','tint','Soft yellow fill'],['house-heart','','House with heart'],['house-plus','','House with plus']]},
 learn:{t:'Learn',v:[['brain','','Brain'],['brain-circuit','','Brain circuit'],['brain-cog','','Brain with cog'],['brain','tintall','Brain, soft yellow']]},
 badge:{t:'Badges',v:[['badge-check','','Badge check'],['badge-check','solid','Badge check, solid'],['shield-check','','Shield check'],['shield-check','solid','Shield check, solid'],['circle-check-big','','Circle check'],['bookmark-check','','Bookmark check']]},
 out:{t:'Sign out',v:[['log-out','','Exit arrow'],['arrow-right-from-line','','Arrow from line'],['square-arrow-right','','Arrow in square'],['circle-arrow-out-up-right','','Arrow out of circle'],['square-arrow-out-up-right','','Arrow out of square']]}
};
const KEYS=['home','learn','badge'];
function luv(name,fx,sw){let el=(LU[name].match(/<[^>]+>/g)||[]);
  if(fx==='door')el[0]=el[0].replace('<path ','<path fill="#FFC81E" ');
  if(fx==='solid'){const last=name.startsWith('house')?el.pop():el.shift();el=[last.replace('<path ','<path fill="currentColor" '),...el.map(x=>x.replace('<path ','<path stroke="var(--cut,#fff)" '))]}
  if(fx==='tint')el=el.map((x,i)=>i===el.length-1?x.replace('<path ','<path fill="rgba(255,200,30,.55)" '):x);
  if(fx==='tintall')el=['<circle cx="12" cy="12" r="8.5" fill="rgba(255,200,30,.5)" stroke="none"/>',...el];
  return `<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${el.join('')}</svg>`}
/* k: 0..2 menu items, 'so' sign out, 'star' */
function ico(k,on){if(k==='star')return `<svg class="lu" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${LU.star}</svg>`;
  const g=k==='so'?'out':KEYS[k],[n,fx]=VAR[g].v[S.v[g]];return luv(n,fx,on&&S.act==='bold'?+S.sw+.5:S.sw)}

