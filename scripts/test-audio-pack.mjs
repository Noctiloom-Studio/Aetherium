import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
const root=resolve(new URL('../',import.meta.url).pathname);
const manifest=JSON.parse(await readFile(resolve(root,'assets/sound-v2/manifest.json'),'utf8'));
assert.equal(manifest.files.length,84);
for(const f of manifest.files){
 assert.ok(f.peak>0&&f.peak<=.71&&f.seconds>0&&f.bytes>1000);
 assert.equal((await stat(resolve(root,'assets/sound-v2',f.path))).size,f.bytes);
}
const src=await readFile(resolve(root,'src/ambiance-sonore.js'),'utf8');
assert.ok(!/createOscillator|createConvolver|createPeriodicWave/.test(src),'Synthèse présente côté joueur');
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){
   res.setHeader('content-type','text/html');
   return res.end('<!doctype html><html><head><meta charset="utf-8"></head><body><main id="app"><button id="activate">Activer</button><section id="stage"></section><nav id="nav"></nav></main><script src="/src/ambiance-sonore.js"></script></body></html>');
  }
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep)){res.writeHead(403);return res.end()}
  const data=await readFile(file);
  res.setHeader('content-type',path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.js')?'text/javascript':'application/octet-stream');
  res.end(data);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1366,height:768}]){
  const page=await browser.newPage({viewport});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{if(r.url().includes('/sound-v2/')&&!r.ok())failures.push(r.status()+' '+r.url())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.click('#activate');
  await page.waitForFunction(()=>window.AetheriumSon.etat.lecture==='hub'&&window.AetheriumSon.etat.contexte==='running',{},{timeout:20000});
  await page.evaluate(()=>window.AetheriumSon.jouer('rareteLegendary'));
  await page.waitForFunction(()=>window.AetheriumSon.etat.voix>0,{},{timeout:4000});
  await page.evaluate(()=>{for(const n of ['onglet','retour','fanfare','booster','victoire','sort','fouille'])window.AetheriumSon.jouer(n);window.AetheriumSon.scene('packs');window.AetheriumSon.scene('arena');window.AetheriumSon.scene('reveal')});
  await page.waitForFunction(()=>window.AetheriumSon.etat.lecture==='reveal',{},{timeout:20000});
  assert.ok(await page.evaluate(()=>window.AetheriumSon.etat.voix<=4));
  assert.ok(await page.evaluate(()=>window.AetheriumSon.etat.cacheOctets<=48*1024*1024));
  await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend',window.AetheriumSon.optionsMarkup()));
  await page.click('#ambiance-sonore-options [data-audio-toggle]');
  await page.waitForFunction(()=>!window.AetheriumSon.etat.actif&&window.AetheriumSon.etat.lecture===null);
  await page.click('#ambiance-sonore-options [data-audio-toggle]');
  await page.waitForFunction(()=>window.AetheriumSon.etat.lecture!==null,{},{timeout:20000});
  assert.deepEqual(await page.evaluate(()=>window.AetheriumSon.etat.erreurs),[]);
  assert.deepEqual(failures,[]);
  console.log('Audio MP3 OK',viewport.width,viewport.height);
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
