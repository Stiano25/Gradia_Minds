const fs=require('fs');const d=__dirname+'/';const r=f=>fs.readFileSync(d+f,'utf8');
let h=r('s1f-head.html').replace('<title>Learner home: section 1</title>','<title>Learner home concepts</title>').replace('</head>',r('s2.css')+r('s2b.css')+'</head>');
const s2=r('s2.js');const cut=s2.indexOf('/* ---------- concept A: say yes');
const out=h+['kit.js','lu2.js','lu3.js','lu4.js'].map(r).join('\n')+'\n'+s2.slice(0,cut)+r('s2b-rest.js');
fs.writeFileSync(d+'index.html',out);
const m=out.match(/<script>([\s\S]*?)<\/script>/);try{new Function(m[1]);console.log('ok',out.length)}catch(e){console.log('ERR',e.message)}
