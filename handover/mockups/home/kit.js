let uid=0;
const rg=(id,a,b,cx='35%',cy='30%')=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const lg=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function eye(x,y,r,p){const px=x-r*.14,py=y-r*.16;return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}ew)"/><circle cx="${px}" cy="${py}" r="${r*.64}" fill="url(#${p}ep)"/><circle cx="${px-r*.24}" cy="${py-r*.26}" r="${r*.17}" fill="#fff"/><path d="M${px+r*.26} ${py+r*.06} l${r*.06} ${r*.14} l${r*.14} ${r*.06} l-${r*.14} ${r*.06} l-${r*.06} ${r*.14} l-${r*.06} -${r*.14} l-${r*.14} -${r*.06} l${r*.14} -${r*.06}z" fill="#fff"/>`}
const ripples=(x,y,r,c,o)=>[r+44,r+24].map(R=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${c}" opacity="${o}"/>`).join('');
const dots=c=>[[30,40,2],[60,22,1.5],[24,96,1.5],[176,30,2],[150,58,1.2],[48,64,1]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
function tile(a,b,body,defs,p){return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${lg(p+'bg',a,b)}${rg(p+'ew','#fff','#E4E1EE','40%','35%')}${rg(p+'ep','#3A3360','#0E0B18','40%','35%')}<linearGradient id="${p}gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${p}c"><rect width="200" height="200" rx="52"/></clipPath>${defs}</defs><g clip-path="url(#${p}c)"><rect width="200" height="200" fill="url(#${p}bg)"/>${body}<rect width="200" height="200" fill="url(#${p}gl)"/></g></svg>`}
const SK={a:['#B57A52','#7E4D31'],b:['#9A6240','#643B24'],c:['#C9915F','#8C5A35'],d:['#7E5036','#4E2E1C']};
function kid(p,o){
  const s2=SK[o.skin][1],hairC=o.hairC||'#1B1212';
  const back={scarf:`<path d="M62 128 Q60 52 128 50 Q196 52 194 128 Q194 176 152 190 L104 190 Q62 176 62 128Z" fill="${o.scarfC}"/>`,locs:[70,80,90,166,176,186].map(x=>`<rect x="${x-5}" y="96" width="10" height="74" rx="5" fill="${hairC}"/>`).join(''),puffs:`<circle cx="80" cy="76" r="24" fill="${hairC}"/><circle cx="176" cy="76" r="24" fill="${hairC}"/>`}[o.hair]||'';
  const front={short:`<path d="M74 116 Q72 62 128 60 Q184 62 182 116 Q170 90 128 88 Q88 90 74 116Z" fill="${hairC}"/>`,puffs:`<path d="M76 110 Q80 70 128 68 Q176 70 180 110 Q160 92 128 92 Q96 92 76 110Z" fill="${hairC}"/>`,locs:`<path d="M72 118 Q70 62 128 60 Q186 62 184 118 Q172 88 128 86 Q86 88 72 118Z" fill="${hairC}"/>`,scarf:`<path d="M76 112 Q128 66 180 112 Q128 92 76 112Z" fill="${o.scarfC}"/>`}[o.hair]||'';
  return `${back}
  <path d="M30 236 Q34 184 128 180 Q222 184 226 236Z" fill="${o.shirt}"/>${o.shirtExtra||''}
  <rect x="114" y="164" width="28" height="22" fill="${s2}"/>
  ${o.hair==='scarf'?'':`<circle cx="74" cy="126" r="10" fill="${s2}"/><circle cx="182" cy="126" r="10" fill="${s2}"/>`}
  <circle cx="128" cy="120" r="${o.hair==='scarf'?50:54}" fill="url(#${p}sk)"/>
  ${front}
  ${eye(108,122,13,p)}${eye(149,122,13,p)}
  <ellipse cx="94" cy="142" rx="9" ry="5" fill="#FF7A8A" opacity=".4"/><ellipse cx="162" cy="142" rx="9" ry="5" fill="#FF7A8A" opacity=".4"/>
  <path d="M125 136 q3 3 6 0" stroke="${s2}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M117 150 Q128 159 139 150" stroke="#3A1E14" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="104" cy="92" rx="14" ry="6" fill="#fff" opacity=".18" transform="rotate(-25 104 92)"/>
  ${o.gear||''}`;
}
const skinDef=(p,k)=>rg(p+'sk',SK[k][0],SK[k][1]);
const AV={
 engineer:{n:'Engineer',draw(p){return tile('#3BE38A','#038A43',
  `<g fill="#fff" opacity=".2"><rect x="6" y="120" width="16" height="80"/><rect x="24" y="96" width="14" height="104"/><rect x="40" y="110" width="12" height="90"/><circle cx="31" cy="92" r="9"/><rect x="2" y="150" width="60" height="50"/></g>${ripples(128,124,60,'#fff',.08)}`+
  kid(p,{skin:'a',hair:'short',shirt:'#FF7A1A',shirtExtra:'<rect x="94" y="182" width="9" height="30" fill="#ECEAF2"/><rect x="154" y="182" width="9" height="30" fill="#ECEAF2"/>',
   gear:`<path d="M74 100 Q76 50 128 48 Q180 50 182 100Z" fill="url(#${p}ht)"/><rect x="122" y="48" width="12" height="50" rx="6" fill="#FFE07A"/><rect x="64" y="94" width="128" height="13" rx="6.5" fill="#F0B000"/>`}),
  skinDef(p,'a')+rg(p+'ht','#FFE27A','#FFB800'),p)}},
 doctor:{n:'Doctor',draw(p){return tile('#F2FCF6','#B5ECCC',
  `<g fill="#fff"><rect x="26" y="34" width="22" height="66" rx="6"/><rect x="4" y="56" width="66" height="22" rx="6"/></g>${ripples(128,124,60,'#9EE2BB',.3)}`+
  kid(p,{skin:'b',hair:'puffs',shirt:'#FFFFFF',shirtExtra:'<path d="M108 182 L128 206 L148 182" fill="#7FE0A8"/><path d="M108 182 L122 212 M148 182 L134 212" stroke="#C9C6D6" stroke-width="2"/><path d="M100 184 Q96 204 118 206 M156 184 Q160 200 146 202" stroke="#14111F" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="146" cy="202" r="6" fill="#C9C6D6" stroke="#14111F" stroke-width="2.5"/>'}),
  skinDef(p,'b'),p)}},
 astronaut:{n:'Astronaut',draw(p){return tile('#3A3358','#14111F',
  `${dots('#fff')}<circle cx="36" cy="150" r="16" fill="#FFC81E" opacity=".85"/><ellipse cx="36" cy="150" rx="26" ry="5" fill="none" stroke="#FFC81E" stroke-width="2" opacity=".7"/>${ripples(128,122,64,'#fff',.05)}`+
  kid(p,{skin:'c',hair:'short',shirt:'#F4F3F8',shirtExtra:'<circle cx="156" cy="198" r="7" fill="#05BE55"/><rect x="96" y="186" width="20" height="10" rx="3" fill="#C9C6D6"/>',
   gear:`<circle cx="128" cy="120" r="72" fill="#fff" opacity=".07"/><circle cx="128" cy="120" r="72" fill="none" stroke="#F4F3F8" stroke-width="12"/><path d="M76 82 Q128 36 180 82 Q128 60 76 82Z" fill="#FFC81E"/>`}),
  skinDef(p,'c'),p)}},
 ranger:{n:'Wildlife ranger',draw(p){return tile('#FFE47E','#FFB800',
  `<g fill="#14111F" opacity=".22"><rect x="30" y="108" width="4" height="60"/><ellipse cx="32" cy="106" rx="30" ry="8"/><rect x="176" y="70" width="3" height="40"/><ellipse cx="178" cy="68" rx="20" ry="5"/></g>${ripples(128,124,60,'#fff',.22)}`+
  kid(p,{skin:'d',hair:'locs',shirt:'#6E8B3D',shirtExtra:'<rect x="146" y="190" width="22" height="16" rx="3" fill="#5A7330"/>',
   gear:`<ellipse cx="128" cy="90" rx="78" ry="15" fill="#B48A4E"/><path d="M86 90 Q88 50 128 48 Q168 50 170 90Z" fill="url(#${p}hat)"/><rect x="87" y="78" width="82" height="8" fill="#6B4A22"/>`}),
  skinDef(p,'d')+rg(p+'hat','#D9B57A','#A97F45'),p)}},
 coder:{n:'Coder',draw(p){return tile('#05BE55','#026B34',
  `<g stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".22"><path d="M34 40 L16 58 L34 76 M62 40 L80 58 L62 76 M54 34 L42 82"/></g>${ripples(128,124,60,'#fff',.08)}`+
  kid(p,{skin:'b',hair:'scarf',scarfC:'#FFC81E',shirt:'#14111F',shirtExtra:'<rect x="112" y="186" width="32" height="6" rx="3" fill="#05BE55"/>',
   gear:`<path d="M70 124 Q70 52 128 50 Q186 52 186 124" stroke="#14111F" stroke-width="9" fill="none"/><rect x="58" y="108" width="22" height="36" rx="10" fill="#14111F"/><rect x="176" y="108" width="22" height="36" rx="10" fill="#14111F"/><rect x="62" y="114" width="6" height="24" rx="3" fill="#05BE55"/>`}),
  skinDef(p,'b'),p)}},
 parent:{n:'Parent',draw(p){return tile('#3A3358','#14111F',
  `${ripples(128,124,60,'#fff',.05)}`+
  kid(p,{skin:'a',hair:'short',hairC:'#2A1E1A',shirt:'#F4F3F8',shirtExtra:'<path d="M110 182 L128 198 L146 182" fill="#05BE55"/><path d="M150 192 l10 -4 l10 4 v8 q0 8 -10 12 q-10 -4 -10 -12z" fill="#05BE55"/><path d="M155 198 l4 4 l7 -7" stroke="#fff" stroke-width="2.5" fill="none"/>',
   gear:`<rect x="91" y="110" width="34" height="26" rx="10" fill="none" stroke="#14111F" stroke-width="3.5"/><rect x="132" y="110" width="34" height="26" rx="10" fill="none" stroke="#14111F" stroke-width="3.5"/><path d="M125 121 h7" stroke="#14111F" stroke-width="3.5"/>`}),
  skinDef(p,'a'),p)}}
};
AV.none={n:'Default (not picked yet)',draw(p){return tile('#F2FCF6','#BDEFD2',
  `${ripples(128,124,60,'#9EE2BB',.3)}<g fill="#6CCB97"><circle cx="118" cy="104" r="40"/><path d="M38 236 Q42 164 118 160 Q194 164 198 236Z"/></g>`,'',p)}};
const avSvg=k=>AV[k].draw('v'+(uid++)+'_');
