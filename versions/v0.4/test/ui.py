from playwright.sync_api import sync_playwright
import os,json
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp in [('desk',{'width':1366,'height':900}),('mob',{'width':390,'height':844})]:
        g=b.new_page(viewport=vp,accept_downloads=True); errs=[]
        g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
        reqs=[]; g.on('request',lambda r:reqs.append(r.url) if not r.url.startswith(('file:','blob:','data:')) else None)
        dialogs=[]
        g.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
        g.goto('file://'+os.path.abspath('index.html')); g.wait_for_timeout(500)
        g.fill('#speed','60'); g.wait_for_timeout(25000)
        r={'pop':g.inner_text('#pop'),'age':g.inner_text('#age'),'gen':g.inner_text('#gen'),'perf':g.inner_text('#perf')}
        r['frame_ms_p95']=g.evaluate("""()=>new Promise(res=>{let a=[],l=performance.now();function f(t){a.push(t-l);l=t;a.length<90?requestAnimationFrame(f):(a.sort((x,y)=>x-y),res(Math.round(a[85])))}requestAnimationFrame(f)})""")
        g.click('#pickGen'); g.wait_for_timeout(1500)
        r['elegir_pausa']='Reanudar' in g.inner_text('#toggle') and g.inner_text('#summary').startswith('Organismo')
        r['sel']=g.inner_text('#summary')[:200]
        r['edges']=g.locator('#net .e').count()
        g.locator('#net .e').first.dispatch_event('click'); r['detail']=g.inner_text('#detail')
        g.screenshot(path=f'test/{name}.png',full_page=True)
        for t in ['conns','io','muts','diff','line']:
            g.click(f'[data-tab={t}]'); r['tab_'+t]=len(g.inner_text('#view'))
            if name=='desk': g.locator('section.wide').screenshot(path=f'test/tab_{t}.png')
        g.locator('#view tr.click').last.click(); r['ancestor']=g.inner_text('#summary')[:90]
        # el inspector refleja un cambio neuronal
        g.click('#pickOld'); g.click('[data-tab=net]')
        before=g.locator('#net .e').count()
        g.evaluate("""()=>{const w=EvoUI.world,id=+document.querySelector('#summary b').textContent.split('#')[1];const o=w.organisms.find(x=>x.id===id);Evo.mutateOne(w,o.genome,'addNeuron',o.id);o.state.push(0);delete o.net;Object.defineProperty(o,'net',{value:null,writable:true,configurable:true});EvoUI.select(id)}""")
        r['inspector_cambio']=[before,g.locator('#net .e').count()]
        g.evaluate("EvoUI.newWorld(5)"); g.click('#toggle'); g.click('#step')
        with g.expect_download() as dl: g.click('#save')
        path=f'test/{name}.json'; dl.value.save_as(path)
        saved=open(path).read()
        g.evaluate("EvoUI.newWorld(99)")
        with g.expect_file_chooser() as fc: g.click('#load')
        fc.value.set_files(path); g.wait_for_timeout(500)
        r['save_load_identico']=g.evaluate("Evo.serialize(EvoUI.world)")==saved
        open('test/bad.json','w').write('{"version":"0.3","organisms":[{}],"resources":[]}')
        with g.expect_file_chooser() as fc: g.click('#load')
        fc.value.set_files('test/bad.json'); g.wait_for_timeout(500)
        r['archivo_malo_rechazado']=any('No se pudo' in d for d in dialogs) and g.evaluate("Evo.serialize(EvoUI.world)")==saved
        r['scrollWidth']=g.evaluate('document.documentElement.scrollWidth'); r['errores']=errs; r['peticiones_red']=reqs
        res[name]=r
    print(b.version)
print(json.dumps(res,indent=1,ensure_ascii=False))
