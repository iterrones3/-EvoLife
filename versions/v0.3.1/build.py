p=open('src/page.html',encoding='utf-8').read();e=open('src/engine.js',encoding='utf-8').read()
open('index.html','w',encoding='utf-8').write(p.replace('/*ENGINE*/',e))
