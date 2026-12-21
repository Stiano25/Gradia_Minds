/* ---------- lesson objects: card art, beads, number line ---------- */
const DEFS=`<svg width="0" height="0" style="position:absolute"><defs>
<radialGradient id="bg" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#B6FAD0"/><stop offset=".3" stop-color="#2BD874"/><stop offset=".62" stop-color="#05BE55"/><stop offset="1" stop-color="#026E35"/></radialGradient>
<radialGradient id="by" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#FFF6CC"/><stop offset=".3" stop-color="#FFD84D"/><stop offset=".62" stop-color="#FFC81E"/><stop offset="1" stop-color="#B07A00"/></radialGradient>
<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6BF0A6"/><stop offset=".45" stop-color="#16D466"/><stop offset="1" stop-color="#03994A"/></linearGradient><linearGradient id="ty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE68A"/><stop offset=".45" stop-color="#FFC81E"/><stop offset="1" stop-color="#D99A00"/></linearGradient><linearGradient id="tk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A4560"/><stop offset="1" stop-color="#1E1A2B"/></linearGradient><linearGradient id="tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6E3EE"/></linearGradient><linearGradient id="artR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEFBF3"/><stop offset="1" stop-color="#CDEFDB"/></linearGradient>
<linearGradient id="artI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8DE"/><stop offset="1" stop-color="#FFE79B"/></linearGradient>
</defs></svg>`;
const bead=(x,y,r,c)=>`<circle cx="${x}" cy="${y+r*.28}" r="${r}" fill="#000" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#b${c})" stroke="${INK}" stroke-width=".9"/><circle cx="${x-r*.34}" cy="${y-r*.38}" r="${r*.26}" fill="#fff" opacity=".85"/>`;

/* card art: the lesson's method, not one question. viewBox 240x170 */
function artSVG(key,{sketch=false,bg=true}={}){
  let s='';const blk=(x,y,w,h,c)=>`<rect x="${x}" y="${y+3}" width="${w}" height="${h}" rx="5" fill="#000" opacity=".13"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#t${c})" stroke="${INK}" stroke-opacity=".75" stroke-width="1"/><rect x="${x+3}" y="${y+2.5}" width="${w-6}" height="4" rx="2" fill="#fff" opacity=".5"/>`;
  if(key==='ratio'){
    const X0=34,W=180,n=7,g=4,bw=(W-g*(n-1))/n;
    // the whole amount
    s+=`<rect x="${X0}" y="${25}" width="${W}" height="24" rx="6" fill="#000" opacity=".13"/><rect x="${X0}" y="22" width="${W}" height="24" rx="6" fill="url(#tk)" stroke="${INK}" stroke-width="1"/><rect x="${X0+4}" y="24.5" width="${W-8}" height="4" rx="2" fill="#fff" opacity=".16"/><text x="${X0+W/2}" y="38.5" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="10.5" letter-spacing="1.4" fill="#fff" opacity=".92">THE WHOLE AMOUNT</text>`;
    // cut into equal parts
    for(let i=0;i<n;i++)s+=blk(X0+i*(bw+g),66,bw,22,i<5?'g':'y');
    s+=`<path d="M${X0+1} 95q0 5 5 5h${bw/2-7}q4 0 5 5q1-5 5-5h${bw/2-7}q5 0 5-5" stroke="${GD}" stroke-width="1.8" fill="none" stroke-linecap="round"/><text x="${X0+bw/2+1}" y="118" text-anchor="middle" font-family="Shantell" font-weight="700" font-size="12" fill="${GD}">1 part</text>`;
    // pulled apart into shares
    const y3=128;for(let i=0;i<5;i++)s+=blk(X0+24+i*(bw*.8+3),y3,bw*.8,20,'g');for(let i=0;i<2;i++)s+=blk(X0+W-2*(bw*.8)-3-4+i*(bw*.8+3),y3,bw*.8,20,'y');
    s+=`<path d="M${X0+W/2-28} 94l-14 30M${X0+W/2+40} 94l18 30" stroke="${INK}" stroke-opacity=".35" stroke-width="1.4" stroke-dasharray="2 3" stroke-linecap="round"/>`;
    s+=`<circle cx="${X0+W+12}" cy="${y3+10}" r="9" fill="${G}" stroke="${INK}" stroke-width="1"/><path d="M${X0+W+7.5} ${y3+10}l3 3 5.5-6" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    // a fraction tile: two stacked boxes and a bar
    const fr=(x,y,c='p')=>`<rect x="${x}" y="${y}" width="18" height="16" rx="4" fill="url(#t${c})" stroke="${INK}" stroke-opacity=".7"/><path d="M${x-2} ${y+21}h22" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><rect x="${x}" y="${y+26}" width="18" height="16" rx="4" fill="url(#t${c})" stroke="${INK}" stroke-opacity=".7"/>`;
    const T_=(x,y,t,sz=26,c=INK)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Encode Sans" font-weight="700" font-size="${sz}" fill="${c}">${t}</text>`;
    const badge=(x,y,n,c)=>`<circle cx="${x}" cy="${y}" r="9.5" fill="${c}" stroke="${INK}" stroke-width="1"/><text x="${x}" y="${y+4}" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="11" fill="${INK}">${n}</text>`;
    s+=`<rect x="26" y="34" width="122" height="62" rx="14" fill="${G}" opacity=".16"/><rect x="26" y="34" width="122" height="62" rx="14" fill="none" stroke="${G}" stroke-width="1.6"/>`;
    s+=T_(42,76,'(',34)+fr(54,44)+T_(88,74,'+',24)+fr(102,44)+T_(134,76,')',34);
    s+=`<rect x="156" y="48" width="30" height="34" rx="9" fill="${Y}" opacity=".28"/>`+T_(171,72,'÷',26)+fr(196,44);
    s+=badge(26,34,1,G)+badge(171,44,2,Y);
    s+=`<path d="M118 104v14" stroke="${INK}" stroke-opacity=".4" stroke-width="1.6" stroke-dasharray="2 3" stroke-linecap="round"/>`;
    s+=T_(82,152,'=',24)+`<rect x="98" y="124" width="26" height="34" rx="6" fill="url(#tg)" stroke="${INK}" stroke-opacity=".7"/>`+fr(130,120,'g')+`<text x="164" y="150" font-family="Shantell" font-weight="700" font-size="15" fill="${GD}">ha</text>`;
  }
  const f=sketch?' style="filter:grayscale(1) contrast(.6);opacity:.34"':'';
  return `<svg viewBox="0 0 240 170" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"${f}>${s}</svg>`;
}
const LEVELS=['Learned','Remembering','Holding','Strong','Mastered'];
const FRAME=['linear-gradient(155deg,#FFFFFF 0,#EAF8F0 45%,#CDEEDB 100%)','#DDF6E7','#05BE55','#FFC81E','conic-gradient(from 0deg,#FFC81E,#5BEA9A,#9BD8FF,#E3A7FF,#FFC81E)'];
function pips(n,cls='pp'){return `<span class="${cls}">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`}
const GRADE={ratio:'Grade 8',frac:'Grade 8'};
/* the card: one design for every moment. ink:true adds a pencil copy under each part so it can be inked in */
function cardHTML(T,{w=250,level=1,cls='',sketch=false,ink=false,ctx=true,hk=1.4}={}){
  const h=Math.round(w*hk),art=artSVG(T.key,{bg:false});
  const dual=(c,inner)=>ink?`<div class="${c}"><div class="pen">${inner}</div><div class="ink">${inner}</div></div>`:`<div class="${c}">${inner}</div>`;
  const artIn=ink?`<div class="pen">${artSVG(T.key,{sketch:true})}</div>${[[0,.34],[.34,.68],[.68,1]].map(([a,b])=>`<div class="ab" style="clip-path:inset(${a*100}% 100% ${(1-b)*100}% 0)">${art}</div>`).join('')}`:(sketch?artSVG(T.key,{sketch:true}):art);
  return `<div class="gc gc-${T.key} ${sketch?'sk':''} ${ink?'inkable':''} ${cls}" style="width:${w}px;height:${h}px;--fr:${FRAME[level-1]}">
    <div class="gc-in"><div class="gc-top"><span class="gc-fam"><i></i>${T.fam||T.name}</span><span class="gc-gr">${GRADE[T.key]||''}</span></div>
    <div class="gc-art">${artIn}</div>
    ${dual('gc-t',T.lesson)}${ctx&&T.ctxLine?dual('gc-c',T.ctxLine):''}
    ${dual('gc-l',`<span>${sketch?'In pencil':LEVELS[level-1]}</span>${pips(sketch?0:level)}`)}</div><div class="gc-foil"></div><div class="gc-sheen"></div></div>`;
}

/* ---------- bead rig (ratio): every bead is a spring, so it can be flicked ---------- */
function Beads(host,ctx,{a=12,b=18,d=32}={}){
  const W=host.clientWidth,H=host.clientHeight,bs=[];
  for(let i=0;i<a+b;i++){const k=i<a?'g':'y';const e=el(`<i class="bd ${k}" style="width:${d}px;height:${d}px"></i>`);host.appendChild(e);
    bs.push({e,k,j:k==='g'?i:i-a,x:W/2,y:H/2,vx:0,vy:0,tx:W/2,ty:H/2,at:0,ntx:null,nty:null,s:0,ts:1})}
  const api={bs,W,H,d,k:190,z:.55};
  ctx.loop((dt,now)=>{for(const p of bs){if(p.ntx!=null&&now>=p.at){p.tx=p.ntx;p.ty=p.nty;p.ntx=null}
      const K=api.k,C=2*Math.sqrt(K)*api.z;p.vx+=(K*(p.tx-p.x)-C*p.vx)*dt;p.vy+=(K*(p.ty-p.y)-C*p.vy)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.s+=(p.ts-p.s)*Math.min(1,dt*14);
      const sp=Math.min(.18,Math.hypot(p.vx,p.vy)/4000);
      p.e.style.transform=`translate(${p.x-d/2}px,${p.y-d/2}px) scale(${p.s*(1+sp)},${p.s*(1-sp)})`}});
  api.go=(pts,stagger=0,order)=>{const now=performance.now();bs.forEach((p,i)=>{const q=pts[i];if(!q)return;p.ntx=q[0];p.nty=q[1];p.at=now+(order?order(p,i):i)*stagger})};
  api.place=pts=>bs.forEach((p,i)=>{p.x=p.tx=pts[i][0];p.y=p.ty=pts[i][1];p.vx=p.vy=0});
  api.heap=()=>{seed=11;return bs.map(p=>{const g=p.k==='g',cx=W/2,cy=g?H*.3:H*.7,R=g?62:78,an=rnd()*6.283,rr=Math.sqrt(rnd())*R;return [cx+Math.cos(an)*rr*1.5,cy+Math.sin(an)*rr*.75]})};
  api.grid=(n)=>{const pt=Math.min(d+8,(W-24)/n),rA=Math.ceil(a/n),rB=Math.ceil(b/n),gap=26,rp=Math.min(d+12,(H-100-gap)/(rA+rB)),tot=(rA+rB-1)*rp+gap,y0=H/2-tot/2;
    const sc=Math.min(1,rp/(d+3),pt/(d+3));
    const out=bs.map(p=>{const g=p.k==='g',N=g?a:b,row=Math.floor(p.j/n),col=p.j%n,inRow=Math.min(n,N-row*n);p.ts=sc;
      return [W/2-(inRow-1)*pt/2+col*pt,g?y0+row*rp:y0+rA*rp+gap+row*rp]});
    api.lay={n,pt,rp,rA,rB,y0,gap,sc,exact:a%n===0&&b%n===0};return out};
  api.rings=(show=true,cls='')=>{$$('.ring',host).forEach(r=>r.remove());if(!show)return[];const L=api.lay,rs=[],dd=d*L.sc;
    for(const [k,N,rows,base] of [['g',a,L.rA,L.y0],['y',b,L.rB,L.y0+L.rA*L.rp+L.gap]])for(let r=0;r<rows;r++){if((r+1)*L.n>N)continue;
      const wv=L.n*L.pt+12,e=el(`<b class="ring ${k} ${cls}" style="left:${W/2-wv/2}px;top:${base+r*L.rp-dd/2-7}px;width:${wv}px;height:${dd+14}px"></b>`);host.insertBefore(e,host.firstChild);rs.push(e)}
    return rs};
  api.kick=(px,py,vx,vy,rad=60)=>{for(const p of bs){const dx=p.x-px,dy=p.y-py,dd=Math.hypot(dx,dy);if(dd<rad){const f=(1-dd/rad);p.vx+=vx*f+dx/(dd+1)*260*f;p.vy+=vy*f+dy/(dd+1)*260*f}}};
  api.flickable=()=>{let last=null;const pr=()=>host.getBoundingClientRect();
    host.onpointerdown=e=>{const r=pr(),k=r.width/W;last={x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k,t:performance.now()};api.kick(last.x,last.y,0,0,54);host.setPointerCapture(e.pointerId)};
    host.onpointermove=e=>{if(!last)return;const r=pr(),k=r.width/W,x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k,t=performance.now(),dt=Math.max(8,t-last.t)/1000;
      api.kick(x,y,(x-last.x)/dt*.5,(y-last.y)/dt*.5,48);last={x,y,t}};
    host.onpointerup=host.onpointercancel=()=>last=null};
  api.wiggle=(f=1)=>bs.forEach(p=>{p.vx+=(rnd()-.5)*220*f;p.vy+=(rnd()-.5)*220*f});
  return api;
}

/* ---------- number line rig (integers): the counter hops, counting jumps ---------- */
function NumLine(host,ctx,{from=-5,to=3,start=2,y=null}={}){
  const W=host.clientWidth,H=host.clientHeight,Y0=y??H*.62,pad=24,sp=(W-2*pad)/(to-from),X=v=>pad+(v-from)*sp;
  let s=`<path d="M8 ${Y0}H${W-8}" stroke="#fff" stroke-opacity=".9" stroke-width="2.4" stroke-linecap="round"/>`;
  for(let v=from;v<=to;v++)s+=`<path d="M${X(v)} ${Y0-9}V${Y0+9}" stroke="#fff" stroke-width="${v===0?2.6:1.8}"/>`;
  const svg=el(`<svg class="nl" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;overflow:visible">${s}<g class="arcs"></g></svg>`);host.appendChild(svg);
  const labs=[];for(let v=from;v<=to;v++){const e=el(`<span class="nlab" style="left:${X(v)}px;top:${Y0+16}px">${v<0?'−'+(-v):v}</span>`);host.appendChild(e);labs.push([v,e])}
  const ring=el(`<i class="sring" style="left:${X(start)}px;top:${Y0}px"></i>`);host.appendChild(ring);
  const c=el(`<i class="ctr" style="left:0;top:0"></i>`);host.appendChild(c);
  const api={X,Y0,pos:start,c,labs,svg,sp,count:0};
  const put=v=>{c.style.transform=`translate(${X(v)-20}px,${Y0-20}px)`};put(start);
  api.reset=()=>{api.pos=start;api.count=0;put(start);$('.arcs',svg).innerHTML='';$$('.jb',host).forEach(e=>e.remove());labs.forEach(([v,e])=>e.classList.remove('hit'))};
  api.hop=async(v2,{ms=300,badge=true,col=GL}={})=>{const v1=api.pos,dir=Math.sign(v2-v1);
    for(let v=v1;v!==v2;v+=dir){const a=X(v),b=X(v+dir),h=Math.min(46,sp*.85);api.count++;
      const p=el(`<svg><path d="M${a} ${Y0-12}Q${(a+b)/2} ${Y0-12-h*1.5} ${b} ${Y0-12}" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`).firstElementChild;
      $('.arcs',svg).appendChild(p);anim(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:ms*.9,easing:'ease-out'});
      anim(c,[{transform:`translate(${a-20}px,${Y0-20}px) scale(1.06,.9)`},{transform:`translate(${(a+b)/2-20}px,${Y0-20-h*.78}px) scale(.94,1.08)`,offset:.5},{transform:`translate(${b-20}px,${Y0-20}px) scale(1.12,.84)`,offset:.92},{transform:`translate(${b-20}px,${Y0-20}px) scale(1)`}],{duration:ms,easing:'ease-in-out'});
      if(badge){const jb=el(`<span class="jb" style="left:${(a+b)/2}px;top:${Y0-12-h*.75-30}px">${api.count}</span>`);host.appendChild(jb);anim(jb,[{transform:'translate(-50%,6px) scale(.4)',opacity:0},{transform:'translate(-50%,0) scale(1)',opacity:1}],{duration:260,delay:ms*.45,easing:SPRING})}
      await ctx.t(ms+30)}
    api.pos=v2;const L=labs.find(([v])=>v===v2);if(L)L[1].classList.add('hit');};
  api.tappable=(onLand)=>{host.onpointerdown=async e=>{if(api.busy)return;const r=host.getBoundingClientRect(),k=r.width/W,x=(e.clientX-r.left)/k;const v=Math.round((x-pad)/sp)+from;if(v<from||v>to||v===api.pos)return;
    api.busy=1;api.reset();api.pos=start;put(start);if(v!==start)await api.hop(v,{ms:240});api.busy=0;onLand&&onLand(v)}};
  return api;
}
