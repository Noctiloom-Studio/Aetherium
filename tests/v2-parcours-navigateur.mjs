// Parcours réel de la 2.0 dans Chromium : titre, navigation, achat de booster, sauvegarde, profil.
// Exige AETHERIUM_BROWSER_TEST=1, un serveur sur 127.0.0.1:8765 et Chromium sur le port 9222.
import assert from 'node:assert/strict';
if(process.env.AETHERIUM_BROWSER_TEST!=='1'){console.log('Test navigateur ignoré (AETHERIUM_BROWSER_TEST absent).');process.exit(0);}
const ORIGINE='http://127.0.0.1:8765';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let endpoint;
for(let i=0;i<240&&!endpoint;i++){
  try{endpoint=(await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{}
  if(!endpoint)await pause(250);
}
assert.ok(endpoint,'Chromium inaccessible sur le port 9222');
const ws=new WebSocket(endpoint);
await new Promise((ok,ko)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',ko,{once:true})});
const pending=new Map(),exceptions=[];let seq=0;
ws.addEventListener('message',e=>{
  const m=JSON.parse(String(e.data));
  if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result)}
});
const cmd=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
async function page(expression){
  const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
}
const attendre=async(expression,message,essais=60)=>{for(let i=0;i<essais;i++){if(await page(expression))return;await pause(150)}assert.fail(message)};
const clic=async action=>{
  const ok=await page(`(()=>{const b=[...document.querySelectorAll('[data-go]')].find(x=>x.dataset.go===${JSON.stringify(action)}&&x.getClientRects().length&&!x.disabled);if(!b)return false;b.click();return true})()`);
  assert.ok(ok,'Action introuvable ou inactive : '+action);await pause(180);
};
const couronnes=()=>page("Number(document.querySelector('#coins').textContent)");

await cmd('Runtime.enable');await cmd('Page.enable');
// Isole le test de l'invite d'installation réelle du navigateur : le kit PWA retient le dernier
// beforeinstallprompt reçu ; sans cette garde, un événement authentique arrivé après l'événement
// simulé le remplace et le test dépend de la version de Chrome et du timing.
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:"window.addEventListener('beforeinstallprompt',e=>{if(e.isTrusted)e.stopImmediatePropagation()},true)"});
async function ouvrir(largeur,hauteur){
  await cmd('Emulation.setDeviceMetricsOverride',{width:largeur,height:hauteur,deviceScaleFactor:1,mobile:largeur<700});
  await cmd('Storage.clearDataForOrigin',{origin:ORIGINE,storageTypes:'local_storage'});
  await cmd('Page.navigate',{url:ORIGINE+'/?parcours='+largeur});
  await attendre("document.readyState==='complete'&&!!document.querySelector('.title-screen')",'Écran-titre absent');
}
const debordement=()=>page("(()=>{const d=document.documentElement;return {h:d.scrollWidth-d.clientWidth,v:document.querySelector('#app').scrollWidth-document.querySelector('#app').clientWidth}})()");

try{
  for(const [l,h] of [[360,740],[768,1024],[1440,900]]){
    await ouvrir(l,h);
    // Écran-titre : un seul, avec Jouer et Nouveautés ; pas de second écran de lancement.
    assert.equal(await page("document.querySelectorAll('.title-screen').length"),1,l+' : un seul écran-titre');
    assert.equal(await page("!!document.querySelector('#arcane-launch')"),false,l+' : pas d’écran de lancement en double');
    assert.equal(await page("[...document.querySelectorAll('.title-screen button')].map(b=>b.textContent.trim()).filter(t=>t==='Jouer'||t==='Nouveautés').join()"),'Jouer,Nouveautés');
    await clic('enter');
    assert.equal(await page("!!document.querySelector('.title-screen')"),false,l+' : « Jouer » ferme l’écran-titre une seule fois');

    // Démarrage : 300 Couronnes, 0 Éclat, quatre destinations.
    assert.equal(await couronnes(),300);
    assert.equal(await page("Number(document.querySelector('#dust').textContent)"),0);
    assert.equal(await page("document.querySelectorAll('#nav button').length"),4);
    assert.equal(await page("document.querySelectorAll('.hub-tiles .hub-tile').length"),4,l+' : quatre tuiles au hub');

    // Chaque destination s'affiche sans erreur ni débordement horizontal.
    for(const tab of ['tab:packs','tab:collection','tab:ach','tab:play']){
      await clic(tab);
      assert.ok(await page("document.querySelector('#stage').innerText.trim().length>20"),l+' : '+tab+' affiche du contenu');
      const d=await debordement();assert.ok(d.h<=1&&d.v<=1,l+' : '+tab+' sans débordement horizontal '+JSON.stringify(d));
    }

    // Plein écran : bouton visible sur mobile seulement.
    const visible=await page("(()=>{const b=document.querySelector('#immersive-toggle');return !!b&&!b.hidden})()");
    assert.equal(visible,l<=850&&await page('document.fullscreenEnabled'),l+' : bouton plein écran visible sur mobile uniquement');
  }

  // Achat d'un booster, persistance après rechargement.
  await ouvrir(390,844);await clic('enter');await clic('tab:packs');
  await clic('open');
  await attendre("document.querySelectorAll('.reveal-slot').length===5||document.querySelector('dialog[open]')",'Les cinq cartes ne se révèlent pas');
  assert.equal(await couronnes(),200,'Un booster coûte 100 Couronnes');
  const cle=await page("Object.keys(localStorage).find(k=>/aetherium.*save-v1$/.test(k))||null");
  assert.ok(cle,'La progression est enregistrée localement');
  const enregistre=JSON.parse(await page(`localStorage.getItem(${JSON.stringify(cle)})`));
  assert.equal(enregistre.coins,200);
  assert.equal(enregistre.opened,1);
  assert.ok(Object.keys(enregistre.owned).length>=1,'Les cartes obtenues sont enregistrées');
  await cmd('Page.reload');
  await attendre("document.readyState==='complete'&&!!document.querySelector('.title-screen')",'Rechargement');
  await clic('enter');
  assert.equal(await couronnes(),200,'Les Couronnes survivent au rechargement');

  // Profil : lien Ko-fi, aide d'installation, sauvegardes.
  await clic('profile');
  assert.equal(await page("document.querySelector('#kofi-support')?.href"),'https://ko-fi.com/noctiloomstudio');
  assert.equal(await page("document.querySelector('#kofi-support')?.rel"),'noopener noreferrer');
  assert.ok(await page("!!document.querySelector('.app-mode-help')"));
  await clic('backupOpen');
  assert.ok(await page("document.querySelector('dialog[open]')?.innerText.includes('sauvegarde')"),'La fenêtre de sauvegarde s’ouvre');

  assert.deepEqual(exceptions,[],'Aucune exception JavaScript : '+exceptions.join(' | '));
  console.log('AETHERIUM 2.0 — parcours Chromium (titre, navigation, achat, sauvegarde, profil) OK');
}finally{ws.close()}
process.exit(0);
