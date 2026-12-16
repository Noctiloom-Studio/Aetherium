"""Recette en mémoire sur des profils Chromium temporaires, sans compte."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import shutil
class LocalFiles(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
from prepare import prepare
from tempfile import TemporaryDirectory
workspace=TemporaryDirectory()
root=prepare(Path(workspace.name))
server=ThreadingHTTPServer(('127.0.0.1',0),partial(LocalFiles,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width,height in [(360,640),(390,844),(820,1180),(1440,900)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=width<1000)
        page.set_default_timeout(4500)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.goto('http://127.0.0.1:%s/'%server.server_port)
        def click(action):
            page.locator('[data-go="'+action+'"]').first.click()
        def screen(view):
            page.wait_for_selector('#stage[data-view="'+view+'"]')
            assert page.evaluate('document.querySelector("#stage").scrollWidth<=document.querySelector("#stage").clientWidth+1'),view
        for n,f in enumerate(['normal','calligraphic','chromatic','holographic','aetheric']):
            click('rbGallery:'+str(n))
            page.wait_for_selector('#dialog .recto-lab-'+f)
        click('close')
        click('enter')
        screen('home')
        for action in ['expeditions','circuits','confrontations','rbSanctuary','rbForge']:
            click(action)
            screen({'rbSanctuary':'sanctuary','rbForge':'forge'}.get(action,action))
            click('tab:play')
        for index,name in enumerate(['rune','memory','lock','excavation','alchemy']):
            click('trials')
            click('trial:'+str(index))
            click(name+'Start')
            screen(name+'Run')
            click('tab:play')
        click('tab:packs')
        click('open')
        click('revealNext')
        page.wait_for_selector('.reveal-pile .recto-lab-card')
        click('revealAll')
        assert page.locator('.reveal-grid .recto-lab-card').count()==5
        click('revealInspect:0')
        page.wait_for_selector('.full-card-host .recto-lab-card')
        click('close')
        click('close')
        page.reload()
        click('enter')
        assert page.inner_text('#coins')=='200'
        click('tab:collection')
        click('filter:owned')
        page.locator('.codex-owned-card').first.click()
        screen('inspect')
        page.wait_for_selector('.recto-host .recto-lab-card')
        click('inspectionBack')
        click('section:codex')
        screen('codex')
        click('tab:ach')
        screen('ach')
        click('profile')
        screen('profile')
        click('backupOpen')
        with page.expect_download() as save:click('backupExport')
        assert save.value.suggested_filename.endswith('.json')
        assert not errors,errors[:5]
        print(width,height,'OK',flush=True)
        page.close()
server.shutdown()
