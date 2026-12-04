const fs=require('fs');const d=__dirname+'/';const r=f=>fs.readFileSync(d+f,'utf8');
let h=r('s1f-head.html').replace('<title>Learner home: section 1</title>','<title>Learner home concepts</title>').replace('</head>',r('s2.css')+r('s2b.css')+r('s3.css')+r('s3b.css')+'</head>');
const s2=r('s2.js');const s2top=s2.slice(0,s2.indexOf('/* ---------- concept A: say yes'));
const s3=r('s3-rest.js');const b=r('s2b-rest.js');const bTop=b.slice(0,b.indexOf('function render(){'));const mk='render();document.fonts';const tail=b.slice(b.indexOf('\n',b.indexOf(mk))+1);
const out=h+['kit.js','lu2.js','lu3.js','lu4.js','lu5.js'].map(r).join('\n')+'\n'+s2top+bTop+s3.slice(0,s3.indexOf('function render(){'))+r('s3b-rest.js')+tail;
fs.writeFileSync(d+'index.html',out);
const m=out.match(/<script>([\s\S]*?)<\/script>/);try{new Function(m[1]);console.log('ok',out.length)}catch(e){console.log('ERR',e.message)}
