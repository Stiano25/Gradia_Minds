import sys,base64,re,os
os.chdir('/home/user/w/src')
css=''.join(open(f).read() for f in ['base.css','c1.css','c2.css','c3.css','c5.css','c7.css'])
css=re.sub(r'url\(fonts/([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open('/home/user/w/out/fonts/'+m.group(1),'rb').read()).decode()+')',css)
js=''.join(open(f).read()+'\n' for f in ['shell.js','data.js','art.js','lib.js','c1.js','c3n.js','c8.js','c5.js'])
js=js.replace('__AVS__',open('avs.json').read())+'\nbuildPage();'
art=open('art.js').read();defs=re.search(r"const DEFS=`(.*?)`;",art,re.S).group(1)
h=open('page.html').read().replace('__CSS__',css).replace('__DEFS__',defs).replace('__JS__',js)
os.makedirs('/home/user/w/out/site',exist_ok=True)
open('/home/user/w/out/site/index.html','w').write(h)
print(len(h))
