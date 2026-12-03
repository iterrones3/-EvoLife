# Guarda una partida real desde la 0.2.4 y la carga en la 0.3
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(accept_downloads=True); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('dialog',lambda d:d.accept())
    g.goto('file://'+os.path.abspath('../EvoLife_0_2_4.html')); g.wait_for_timeout(3000)
    with g.expect_download() as dl: g.click('#save')
    dl.value.save_as('test/old.json')
    g.goto('file://'+os.path.abspath('index.html')); g.wait_for_timeout(300)
    with g.expect_file_chooser() as fc: g.click('#load')
    fc.value.set_files('test/old.json'); g.wait_for_timeout(500)
    print('vivos tras migrar',g.inner_text('#pop'),'edad',g.inner_text('#age')); g.click('#step'); print('errores',errs)
