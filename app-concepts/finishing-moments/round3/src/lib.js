function burst(host,x,y,n=16,cols=[G,Y,GL,'#fff'],R=120){for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.4,r=R*(.6+rnd()*.6),s=6+rnd()*8;
  const p=el(`<i class="pt" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]}"></i>`);host.appendChild(p);
  anim(p,[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r+30}px)) scale(1)`,opacity:0}],{duration:800+rnd()*400,easing:'cubic-bezier(.1,.7,.3,1)'}).then(()=>p.remove())}}


const DEFS_IN=DEFS.match(/<defs>[\s\S]*<\/defs>/)[0];
const artURI=(key,o={})=>"url('data:image/svg+xml;utf8,"+encodeURIComponent(artSVG(key,o).replace('preserveAspectRatio','xmlns="http://www.w3.org/2000/svg" preserveAspectRatio').replace(/(<svg[^>]*>)/,'$1'+DEFS_IN))+"')";
function relRect(e,ph){const p=ph.getBoundingClientRect(),k=p.width/390,r=e.getBoundingClientRect();return{x:(r.left-p.left)/k,y:(r.top-p.top)/k,w:r.width/k,h:r.height/k}}

