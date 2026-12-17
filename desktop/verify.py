"""Recette en mémoire sur des profils Chromium temporaires, sans compte."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import shutil
from PIL import Image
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
        assert page.locator('.title-screen .rb-fan img[src$="-thumb.webp"]').count()==3
        for n,f in enumerate(['normal','calligraphic','chromatic','holographic','aetheric']):
            click('rbGallery:'+str(n))
            page.wait_for_selector('#dialog .recto-lab-'+f)
            if n>=2:
                card=page.locator('#dialog .recto-lab-card')
                card.dispatch_event('pointermove',dict(clientX=1,clientY=1,pointerType='mouse'))
                page.wait_for_function('''()=>document.querySelector('#dialog .recto-lab-card').style.getPropertyValue('--holo-x')==='0.00%' ''')
                card.dispatch_event('pointerleave',dict(pointerType='mouse'))
                page.wait_for_function('''()=>document.querySelector('#dialog .recto-lab-card').style.getPropertyValue('--holo-x')==='50.00%' ''')
        click('close')
        page.wait_for_selector('#dialog .recto-lab-card',state='detached')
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
        assert page.locator('.reveal-grid .recto-lab-illustration[src*="-thumb.webp"]').count()==5
        vignette=page.locator('.reveal-grid .recto-lab-illustration').first.get_attribute('src')
        original=vignette.split('?')[0].replace('-thumb.webp','.webp')
        click('revealInspect:0')
        page.wait_for_selector('.full-card-host .recto-lab-card')
        full=page.locator('.full-card-host .recto-lab-illustration')
        assert full.get_attribute('src').split('?')[0]==original
        with Image.open(root/original) as source:
            assert full.evaluate('async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}')==list(source.size)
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
        # Le bac à sable fournit toutes les cartes dans ce profil local isolé.
        page.goto('http://127.0.0.1:%s/?sandbox=1'%server.server_port)
        click('enter')
        click('confrontations')
        screen('confrontations')
        assert page.locator('#arena-rank option').count()==10
        assert page.locator('[data-go="arenaStart"]').is_disabled()
        click('duRank:-1')
        assert page.locator('#arena-rank').input_value()=='9'
        click('duPick:0')
        click('duCard:1')
        click('arenaStart')
        screen('arenaBattle')
        click('duLeave')
        click('close')
        click('arenaTurn:attack')
        assert page.locator('.arena-field').get_attribute('data-status')=='loss'
        click('arenaBack')
        click('duAuto')
        assert page.locator('.du-face').count()==4
        assert 'Veilleuse' in page.locator('.du-role-0').get_attribute('aria-label')
        page.select_option('#arena-rank','0')
        reward=int(page.locator('.arena-reward').get_attribute('data-reward'))
        before=int(page.locator('#vestiges').text_content())
        click('arenaStart')
        click('arenaTurn:guard')
        assert 'Tour 2' in page.inner_text('.arena-turn')
        click('arenaTurn:spell')
        assert page.locator('.arena-field').get_attribute('data-status')=='win'
        assert int(page.locator('#vestiges').text_content())==before+reward
        assert page.evaluate('document.querySelector("#stage").scrollHeight<=document.querySelector("#stage").clientHeight+1')
        page.locator('.du-gold').click()
        assert page.locator('.arena-reward').get_attribute('data-first')=='false'
        click('duReset')
        assert page.locator('[data-go="arenaStart"]').is_disabled()
        click('sanctuary')
        screen('sanctuary')
        assert not errors,errors[:5]
        print(width,height,'OK',flush=True)
        page.close()
server.shutdown()
