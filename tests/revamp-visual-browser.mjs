// Recette du prototype graphique, indépendante des tests historiques du moteur.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let endpoint;
for(let i=0;i<240&&!endpoint;i++){
 try{const targets=await (await fetch('http://127.0.0.1:9222/json/list')).json();endpoint=targets.find(t=>t.type==='page')?.webSocketDebuggerUrl;}catch{}
 if(!endpoint)await pause(250);
}
assert.ok(endpoint,'Chromium inaccessible');
const ws=new WebSocket(endpoint);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
const pending=new Map(),errors=[],failures=[];
let seq=0;
ws.addEventListener('message',e=>{
 const m=JSON.parse(String(e.data));
 if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
 if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result);}
});
function cmd(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
async function evalPage(expression){const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function waitReady(){for(let i=0;i<60;i++){if(await evalPage("document.readyState==='complete'&&!!document.querySelector('.title-screen')"))return;await pause(150);}throw Error('Application non chargée');}
async function click(action){await evalPage("(()=>{const b=[...document.querySelectorAll('button[data-go]')].find(x=>x.dataset.go==="+JSON.stringify(action)+"&&x.getClientRects().length&&!x.disabled);if(!b)throw Error('Action absente : '+"+JSON.stringify(action)+");b.click();return true})()");await pause(100);}
await mkdir('captures-revamp',{recursive:true});
await cmd('Runtime.enable');await cmd('Page.enable');
// Isole le test de l'invite d'installation réelle du navigateur : le kit PWA retient le dernier
// beforeinstallprompt reçu ; sans cette garde, un événement authentique arrivé après l'événement
// simulé le remplace et le test dépend de la version de Chrome et du timing.
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:"window.addEventListener('beforeinstallprompt',e=>{if(e.isTrusted)e.stopImmediatePropagation()},true)"});
async function snapshot(name,width,height){
 await evalPage("Promise.race([Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,3000))])");
 const metrics=await evalPage("(()=>{const stage=document.querySelector('#stage'),nav=document.querySelector('#nav'),shell=document.querySelector('#app'),dialog=document.querySelector('dialog[open]'),r=shell.getBoundingClientRect(),nr=nav.getBoundingClientRect();return {width:innerWidth,height:innerHeight,global:document.documentElement.scrollWidth>innerWidth+2||document.documentElement.scrollHeight>innerHeight+2,stageOverflow:stage.scrollHeight-stage.clientHeight,walletFits:(()=>{const wallet=document.querySelector('.wallet'),hud=document.querySelector('.hud');if(!hud.getClientRects().length)return true;const wr=wallet.getBoundingClientRect(),hr=hud.getBoundingClientRect();return wr.left>=hr.left-1&&wr.right<=hr.right+1&&wallet.querySelectorAll('span').length===3&&[...wallet.children].every(c=>{const cr=c.getBoundingClientRect();return cr.left>=hr.left-1&&cr.right<=hr.right+1})})(),navCount:nav.querySelectorAll('button').length,navFits:nr.bottom<=innerHeight+2&&nr.right<=innerWidth+2,portrait:r.height>=r.width,broken:[...document.images].filter(i=>i.getClientRects().length&&(!i.complete||!i.naturalWidth)).map(i=>i.getAttribute('src')),dialogFits:!dialog||dialog.getBoundingClientRect().bottom<=innerHeight+2}})()");
 const label=width+'x'+height+'-'+name;
 const {data}=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
 await writeFile('captures-revamp/'+label+'.png',Buffer.from(data,'base64'));
 console.log(label,JSON.stringify(metrics));
 if(metrics.global||!metrics.walletFits||!metrics.navFits||metrics.navCount!==4||!metrics.portrait||metrics.broken.length||!metrics.dialogFits||metrics.stageOverflow>2)failures.push({label,metrics});
}
try{
 // Sans invite native, le lien de la bibliothèque affiche une aide explicite.
 await cmd('Page.navigate',{url:'http://127.0.0.1:8765/?install=1'});await waitReady();
 assert.ok(await evalPage("document.body.classList.contains('pwa-install-requested')&&!document.body.classList.contains('pwa-install-available')"));
 await click('installGame');assert.ok(await evalPage("document.querySelector('dialog').open&&document.querySelector('#modal-content').textContent.includes('Sur l’écran d’accueil')"));
 await click('close');
 for(const [w,h] of [[360,740],[390,844],[768,1024],[1440,900]]){
  await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
  // Chaque résolution conserve le même scénario de départ, dans un stockage de test neuf.
  await cmd('Storage.clearDataForOrigin',{origin:'http://127.0.0.1:8765',storageTypes:'local_storage'});
  await cmd('Page.navigate',{url:'http://127.0.0.1:8765/?recette='+w});await waitReady();
  // Déclencher le vrai gestionnaire du kit PWA avec un prompt simulé.
  await evalPage("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.__installCalls=(window.__installCalls||0)+1};e.userChoice=new Promise(resolve=>{window.__resolveInstall=resolve});window.dispatchEvent(e);return true})()");
  await pause(100);
  assert.ok(await evalPage("!!document.querySelector('.title-screen .install-action').getClientRects().length"));
  assert.ok(await evalPage("(()=>{const b=document.querySelector('body > .pwa-native-install');return b&&b.hidden&&b.style.getPropertyPriority('display')==='important'&&getComputedStyle(b).display==='none'})()"),'Le bouton natif est masqué indépendamment de la feuille CSS');
  assert.ok(await evalPage("!document.querySelector('.title-screen > p')"),'Le sous-titre redondant est supprimé');
  await snapshot('titre-installation',w,h);await click('titleNews');await snapshot('nouveautes',w,h);await click('titleMenu');await click('enter');await snapshot('hub',w,h);
  assert.ok(await evalPage("!document.querySelector('#stage .heading')&&!document.querySelector('.hub-season')&&document.querySelector('.hub-tiles [data-go=trials] strong').textContent==='Épreuves'"),'Hub sans titre ni saison redondants');
  assert.ok(await evalPage("(()=>{const tiles=[...document.querySelectorAll('.hub-tiles .hub-tile')];return tiles.length===4&&tiles.every(t=>{const img=t.querySelector('.hub-art'),r=img.getBoundingClientRect();return img.complete&&img.naturalWidth>0&&img.currentSrc.includes('/ui-v2/hub/')&&getComputedStyle(img).objectFit==='cover'&&r.width>0&&r.height>0})&&tiles[0].querySelector('.hub-emblem').currentSrc.includes('icone-epreuves-')})()"),'Les quatre panoramas HD et le nouvel emblème sont chargés sans étirement');
  assert.ok(await evalPage("(()=>{const b=document.querySelector('#nav [data-go=\"tab:ach\"]'),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()"),'Succès accessible sans recouvrement par le bouton Installer');
  await click('tab:ach');await click('profile');await snapshot('profil-installation',w,h);
  await click('installGame');assert.equal(await evalPage("window.__installCalls"),1);
  await evalPage("window.__resolveInstall({outcome:'dismissed'});true");await pause(100);
  assert.ok(await evalPage("!document.body.classList.contains('pwa-install-available')&&!document.querySelector('.install-action').getClientRects().length"),'Les commandes intégrées disparaissent après fermeture du prompt');
  await click('profileBack');await click('tab:play');
  await click('trials');await snapshot('epreuves',w,h);await click('trial:0');await snapshot('difficultes',w,h);
  assert.equal(await evalPage("document.querySelector('[data-go=\"difficulty:ascension\"]').disabled"),true);
  await click('difficulty:aventure');assert.equal(await evalPage("document.querySelector('[data-go=\"difficulty:aventure\"]').getAttribute('aria-pressed')"),'true');
  await click('difficulty:initiation');await click('runeStart');await snapshot('chemin-runique',w,h);
  const coinsBefore=await evalPage("Number(document.querySelector('#coins').textContent)");
  for(let value=1;value<=12;value++)await click('runeValue:'+value);
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),coinsBefore+35);
  assert.equal(await evalPage("document.querySelectorAll('.rune-play-cell:disabled').length"),12);
  await snapshot('chemin-runique-victoire',w,h);
  await click('runeStart');
  for(let i=0;i<5;i++)await click('runeValue:12');
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),coinsBefore+35);
  assert.equal(await evalPage("document.querySelectorAll('.rune-play-cell:disabled').length"),12);
  await click('back');
  await click('back');await click('trial:1');await click('memoryStart');await snapshot('memoire-ancienne',w,h);
  const memoryCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  for(let row=0;row<4;row++){
   const first=row*4;
   for(let j=1;j<4;j++){
    await click('memoryValue:'+first);await click('memoryValue:'+(first+j));
    const matched=await evalPage("document.querySelector('[data-go=\"memoryValue:"+first+"\"]').dataset.matched==='true'");
    if(matched){
     const rest=[1,2,3].filter(k=>k!==j).map(k=>first+k);
     await click('memoryValue:'+rest[0]);await click('memoryValue:'+rest[1]);break;
    }
    await pause(600);
   }
  }
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),memoryCoins+45);
  assert.equal(await evalPage("document.querySelectorAll('.memory-play-cell[data-matched=true]').length"),16);
  await snapshot('memoire-ancienne-victoire',w,h);
  await click('back');
  await click('back');await click('trial:2');await click('lockStart');await snapshot('serrure-ether',w,h);
  const lockCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  const solveLock=async()=>{
   const p=await evalPage("({values:[...document.querySelectorAll('.lock-play-crystal')].map(b=>Number(b.dataset.value)),target:Number(document.querySelector('.lock-target').textContent)})");
   const options=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)options.push([a,b,c]);
   const solutions=options.filter(indices=>indices.reduce((s,i)=>s+p.values[i],0)===p.target);
   assert.equal(solutions.length,1,'Solution unique en Initiation');
   return {solution:solutions[0],wrong:options.find(indices=>indices.reduce((s,i)=>s+p.values[i],0)!==p.target)};
  };
  const {solution}=await solveLock();
  assert.equal(await evalPage("document.querySelector('[data-go=lockValidate]').disabled"),true);
  for(const i of solution)await click('lockValue:'+i);
  await click('lockValidate');
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),lockCoins+50);
  assert.equal(await evalPage("document.querySelectorAll('.lock-play-crystal:disabled').length"),6);
  await snapshot('serrure-ether-victoire',w,h);
  await click('lockStart');const {wrong}=await solveLock();
  for(let turn=0;turn<5;turn++){for(const i of wrong)await click('lockValue:'+i);await click('lockValidate');}
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),lockCoins+50);
  assert.equal(await evalPage("document.querySelectorAll('.lock-play-crystal:disabled').length"),6);
  await snapshot('serrure-ether-defaite',w,h);await click('back');
  await click('back');await click('trial:3');await click('excavationStart');await snapshot('fouilles-interdites',w,h);
  const excavationCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  const guidedAction=()=>evalPage("document.querySelector('.excavation-play-cell[data-guided=true]').dataset.go");
  assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell').length"),25);
  await click(await guidedAction());
  for(let i=1;i<8;i++){
   await click('excavationProbe');
   assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell[data-dug=true]').length"),i);
   await click(await guidedAction());
  }
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),excavationCoins+65);
  assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell[data-dug=true]').length"),8);
  assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell:disabled').length"),25);
  await snapshot('fouilles-interdites-victoire',w,h);
  // Nouvelle fouille déterministe : le moteur officiel produit le même site et le même piège.
  const previousTitle=await evalPage("document.querySelector('.rune-rule strong').textContent");
  const trap=await evalPage("(async()=>{const m=await import('./src/excavation-sites.js');const previous=m.EXCAVATION_SITES.find(s=>s.title==="+JSON.stringify(previousTitle)+");const site=m.makeExcavationSite(previous.id,()=>0);const original=Math.random;try{Math.random=()=>0;document.querySelector('[data-go=excavationStart]').click()}finally{Math.random=original}return [...site.bombs][0]})()");
  await click('excavationValue:'+trap);
  assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell[data-trap=true]').length"),5);
  assert.equal(await evalPage("document.querySelectorAll('.excavation-play-cell:disabled').length"),25);
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),excavationCoins+65);
  await snapshot('fouilles-interdites-defaite',w,h);await click('back');
  await click('back');await click('trial:4');await click('alchemyStart');await snapshot('laboratoire-arcanique',w,h);
  const alchemyCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  const alchemySolution=async()=>{const clue=await evalPage("document.querySelector('.alchemy-play-clue').textContent");const values=[...clue.matchAll(/sceau (\d+)/g)].map(m=>Number(m[1])-1);assert.equal(values.length,2);return values;};
  const waitAlchemy=async()=>{for(let i=0;i<60;i++){if(await evalPage("document.querySelectorAll('.alchemy-play-cell:not(:disabled)').length===6"))return;await pause(100);}throw Error('Chaudron bloqué');};
  for(let round=0;round<3;round++){
   for(const i of await alchemySolution())await click('alchemyValue:'+i);
   await click('alchemyMix');
   if(round<2)await waitAlchemy();
  }
  for(let i=0;i<60;i++){if(await evalPage("Number(document.querySelector('#coins').textContent)")===alchemyCoins+60)break;await pause(100);}
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),alchemyCoins+60);
  assert.equal(await evalPage("document.querySelectorAll('.alchemy-play-cell:disabled').length"),6);
  await snapshot('laboratoire-victoire',w,h);await click('alchemyGrimoire');
  assert.equal(await evalPage("document.querySelector('.alchemy-known-count').textContent"),'3 / 20 formules retrouvées');
  await snapshot('grimoire',w,h);await click('close');
  await click('alchemyStart');
  for(let turn=0;turn<5;turn++){
   const correct=await alchemySolution(),wrong=[0,1,2,3,4,5].filter(i=>!correct.includes(i)).slice(0,2);
   for(const i of wrong)await click('alchemyValue:'+i);
   await click('alchemyMix');if(turn<4)await waitAlchemy();
  }
  for(let i=0;i<60;i++){if(await evalPage("document.querySelector('.rune-play-status').textContent.includes('scellé')"))break;await pause(100);}
  assert.ok(await evalPage("document.querySelector('.rune-play-status').textContent.includes('scellé')"));
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),alchemyCoins+60);
  await snapshot('laboratoire-defaite',w,h);await click('back');
  await click('tab:play');await click('expeditions');await snapshot('expeditions',w,h);await click('route:verriers');await snapshot('parcours',w,h);await click('close');
  assert.equal(await evalPage("document.querySelector('[data-go=\"route:dernier-accord\"]').disabled"),true);
  await click('route:verriers');await click('routeBegin:verriers');await snapshot('expedition-en-cours',w,h);
  const routeCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  await click('routePlay:expeditions');
  for(let value=1;value<=12;value++)await click('runeValue:'+value);
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),routeCoins+35);
  await click('routeReturn');
  assert.equal(await evalPage("document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')"),'1');
  await snapshot('expedition-etape-2',w,h);
  await click('routePlay:expeditions');await click('back');
  assert.equal(await evalPage("document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')"),'1');
  await click('routeLeave:expeditions');
  await click('tab:play');await click('circuits');await snapshot('circuits',w,h);
  await click('route:lumieres');await click('routeBegin:lumieres');await snapshot('circuit-en-cours',w,h);
  const circuitCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  await click('routePlay:circuits');
  for(let value=1;value<=12;value++)await click('runeValue:'+value);
  await click('routeReturn');
  assert.ok(await evalPage("document.querySelector('.route-live-label').textContent.includes('100 / 300')"));
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),circuitCoins+35);
  await snapshot('circuit-etape-2',w,h);
  await click('routePlay:circuits');await click('back');
  assert.ok(await evalPage("document.querySelector('.route-live-label').textContent.includes('100 / 300')"));
  await click('routeLeave:circuits');

  await click('tab:packs');await snapshot('boosters',w,h);
  assert.ok(await evalPage("!document.querySelector('#stage .heading')&&!document.querySelector('.pack-season')&&document.querySelector('.season-frame strong').textContent==='Les Marches de Verre'"));
  const beforeSeason=await evalPage("document.querySelector('#coins').textContent");
  await click('packSeason:1');await snapshot('boosters-saison-2',w,h);
  assert.equal(await evalPage("document.querySelector('.season-frame strong').textContent"),'Le Plateau Nébuleux');
  assert.equal(await evalPage("document.querySelector('[data-go=open]')"),null);
  assert.equal(await evalPage("document.querySelector('#coins').textContent"),beforeSeason);
  await click('packSeason:-1');
  assert.equal(await evalPage("document.querySelectorAll('.pack-choices button').length"),3);
  assert.equal(await evalPage("document.querySelector('.season-frame strong').textContent"),'Les Marches de Verre');await click('packSelect:2');await snapshot('booster-signature',w,h);await click('open');await snapshot('recompenses',w,h);await click('revealAll');await snapshot('recompenses-revelees',w,h);await click('revealInspect:0');await snapshot('recompense-detail',w,h);await click('revealBack');await click('close');
  // Tirage déterministe supplémentaire : garantit une alliance testable via les vrais boosters.
  await click('packSelect:0');
  await evalPage("(()=>{const original=Math.random;try{Math.random=()=>0;document.querySelector('[data-go=open]').click()}finally{Math.random=original}return true})()");
  await click('close');
  await click('packSelect:0');
  await evalPage("(()=>{const original=Math.random;try{Math.random=()=>0;document.querySelector('[data-go=open]').click()}finally{Math.random=original}return true})()");
  assert.ok(await evalPage("!!document.querySelector('dialog.reveal-dialog .reveal-pile .reveal-back')&&document.querySelectorAll('.reveal-layer').length===3"),'Les cartes forment un tas face cachée');
  assert.equal(await evalPage("document.querySelectorAll('.reveal-grid, .finish-art, .recto-lab-card').length"),0,'Aucune face visible avant le toucher');
  assert.ok(await evalPage("(()=>{const d=document.querySelector('#dialog').getBoundingClientRect(),a=document.querySelector('#app').getBoundingClientRect();return Math.abs(d.width-a.width)<3&&Math.abs(d.height-a.height)<3})()"),'La fenêtre prend la forme de l’écran');
  await snapshot('tas-de-cartes',w,h);
  await click('revealNext');
  assert.equal(await evalPage("document.querySelectorAll('.reveal-top .recto-lab-card').length"),1,'La carte du dessus se retourne en grande vue');
  await new Promise(r=>setTimeout(r,600));
  await snapshot('carte-grande-vue',w,h);
  await click('revealNext');
  assert.ok(await evalPage("document.querySelector('.reveal-counter').textContent.includes('Carte 2 sur 5')"),'La carte suivante arrive');
  await click('revealAll');
  assert.equal(await evalPage("document.querySelectorAll('.reveal-grid .recto-lab-chromatic').length"),5);
  assert.ok(await evalPage("(()=>{const grid=document.querySelector('.reveal-grid'),g=grid.getBoundingClientRect(),cards=[...grid.querySelectorAll('.recto-lab-card')];return cards.length===5&&cards.every(c=>{const r=c.getBoundingClientRect();return !!c.querySelector('.recto-lab-original-back')&&!!c.querySelector('.recto-lab-illustration')&&!!c.querySelector('.recto-lab-name')&&c.querySelectorAll('.recto-lab-stat').length===3&&Math.abs(r.width/r.height-2/3)<.03&&r.width>0&&r.top>=g.top-1&&r.bottom<=g.bottom+1&&r.left>=g.left-1&&r.right<=g.right+1})&&grid.scrollHeight<=grid.clientHeight+2&&document.querySelector('#dialog').scrollHeight<=document.querySelector('#dialog').clientHeight+2})()"),'Les cinq rectos complets et leurs finitions tiennent sans déformation ni défilement');
  assert.ok(await evalPage("document.querySelector('.draw-summary').textContent.includes('5 doublon(s)')"));
  await click('revealInspect:0');
  assert.ok(await evalPage("(()=>{const d=document.querySelector('#dialog.reveal-detail-dialog'),c=d?.querySelector('.full-card-host .recto-lab-chromatic'),a=document.querySelector('#app').getBoundingClientRect();if(!c)return false;const r=d.getBoundingClientRect();return Math.abs(r.width-a.width)<3&&Math.abs(r.height-a.height)<3&&c.querySelectorAll('.recto-lab-stat').length===3})()"),'Chaque carte du bilan peut être inspectée en plein écran');
  await snapshot('chromatique-inspection',w,h);await click('revealBack');
  assert.equal(await evalPage("document.querySelectorAll('.reveal-grid .recto-lab-card').length"),5);
  await click('revealInspect:0');await click('close');
  assert.equal(await evalPage("document.querySelectorAll('.reveal-grid .recto-lab-card').length"),5,'La croix revient au bilan sans perdre les cartes');
  await click('close');
  assert.equal(await evalPage("document.querySelectorAll('#dialog .recto-lab-card').length"),0,'Les rectos sont démontés à la fermeture du bilan');
  await click('tab:play');await evalPage("window.__arenaNavNode=document.querySelector('#nav button');true");await click('confrontations');await snapshot('confrontations-alliance',w,h);
  assert.ok(await evalPage("window.__arenaNavNode===document.querySelector('#nav button')"),'La navigation conserve ses éléments sur le même onglet');
  assert.deepEqual(await evalPage("Array.from(document.querySelectorAll('#arena-rank option'),o=>Number(o.value))"),Array.from({length:10},(_,i)=>i));
  assert.deepEqual(await evalPage("Array.from(document.querySelectorAll('#arena-rank optgroup'),g=>g.label)"),['Initiation']);
  assert.equal(await evalPage("document.querySelector('[data-go=arenaStart]').disabled"),true);
  const pickRole=async role=>evalPage("(()=>{const s=document.querySelector('[data-arena-role=\""+role+"\"]');if(s.options.length>1){s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}));}return true})()");
  for(let role=0;role<4;role++)await pickRole(role);
  assert.equal(await evalPage("document.querySelector('[data-go=arenaStart]').disabled"),false);
  const arenaCoins=await evalPage("document.querySelector('#coins').textContent"),arenaDust=await evalPage("document.querySelector('#dust').textContent");
  const arenaVestiges=await evalPage("Number(document.querySelector('#vestiges').textContent)");
  assert.ok(await evalPage("(()=>{const i=document.querySelector('.hud-vestiges');return i.complete&&i.naturalWidth===239&&i.naturalHeight===276})()"),'Icône officielle Vestiges');
  assert.equal(await evalPage("document.querySelector('.arena-reward').dataset.first"),'true');
  assert.equal(await evalPage("document.querySelector('.arena-reward').dataset.reward"),'3');
  await click('arenaStart');await snapshot('confrontation-combat',w,h);
  await click('arenaTurn:guard');
  assert.ok(await evalPage("document.querySelector('.arena-turn').textContent.includes('Tour 2')"));
  for(let turn=0;turn<40;turn++){
   const status=await evalPage("document.querySelector('.arena-field').dataset.status");if(status!=='active')break;
   const action=await evalPage("document.querySelector('[data-go=\"arenaTurn:spell\"]').disabled?'arenaTurn:attack':'arenaTurn:spell'");
   await click(action);
  }
  assert.notEqual(await evalPage("document.querySelector('.arena-field').dataset.status"),'active');
  assert.equal(await evalPage("document.querySelector('#coins').textContent"),arenaCoins);
  assert.equal(await evalPage("document.querySelector('#dust').textContent"),arenaDust);
  const arenaWon=await evalPage("document.querySelector('.arena-field').dataset.status==='win'");
  assert.equal(await evalPage("Number(document.querySelector('#vestiges').textContent)"),arenaVestiges+(arenaWon?3:0));
  if(arenaWon)assert.equal(await evalPage("document.querySelector('.arena-reward-win').dataset.reward"),'3');
  await snapshot('confrontation-resultat',w,h);await click('arenaBack');
  assert.equal(await evalPage("document.querySelector('.arena-reward').dataset.first"),arenaWon?'false':'true');
  assert.equal(await evalPage("document.querySelector('.arena-reward').dataset.reward"),arenaWon?'1':'3');
  await click('sanctuary');await snapshot('sanctuaire-recompenses',w,h);
  assert.ok(await evalPage("(()=>{const tiles=[...document.querySelectorAll('.sanctuary-category')];const buttons=tiles.map(t=>t.querySelector('button').getBoundingClientRect());return tiles.length===4&&tiles[1].querySelector('small').textContent==='Consécration des cartes'&&Math.abs(buttons[0].top-buttons[1].top)<2&&Math.abs(buttons[2].top-buttons[3].top)<2})()"),'Les boutons du Sanctuaire sont alignés par rangée, même si les descriptions occupent plusieurs lignes');
  assert.equal(await evalPage("document.querySelectorAll('#stage > .tabs button').length"),4);
  const sanctuaryTabsFit=async()=>evalPage("(()=>{const tabs=[...document.querySelectorAll('#stage > .sanctuary-tabs button[data-go^=sanctuaryTab]')];return tabs.length===4&&tabs.every(b=>{const s=getComputedStyle(b),r=b.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(b);const rects=[...range.getClientRects()].filter(t=>t.width>0);return s.whiteSpace==='nowrap'&&rects.length===1&&rects[0].left>=r.left+2&&rects[0].right<=r.right-2&&Math.abs((rects[0].left+rects[0].right-r.left-r.right)/2)<2})})()");
  assert.ok(await sanctuaryTabsFit(),'Les quatre onglets du Sanctuaire tiennent sur une seule ligne et restent centrés');
  if(w===360){
   await cmd('Emulation.setDeviceMetricsOverride',{width:320,height:h,deviceScaleFactor:1,mobile:true});
   assert.ok(await sanctuaryTabsFit(),'Les onglets du Sanctuaire restent lisibles à 320 px');
   await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
  }
  for(const tab of ['astral','titles','archives','rewards','backs']){
   await click('sanctuaryTab:'+tab);assert.ok(await sanctuaryTabsFit(),'Onglets alignés : '+tab);await snapshot('sanctuaire-'+tab,w,h);
   if(tab==='titles')assert.ok(await evalPage("['title-03','title-04'].every(id=>{const b=document.querySelector('[data-go=\"sanctuaryBuy:'+id+'\"]');return b.disabled&&b.textContent==='Verrouillé'})"));
   if(tab==='astral')assert.ok(await evalPage("!document.querySelector('[data-go=aethericPurchase]')&&document.querySelector('.aetheric-altar').textContent.includes('prochaine saison')"));
   if(tab==='archives'){
    assert.equal(await evalPage("document.querySelector('.archive-overview').dataset.defeated"),arenaWon?'1':'0');
    assert.equal(await evalPage("document.querySelectorAll('.archive-difficulty').length"),1);
    await click('archiveDetail:0-0');
    assert.equal(await evalPage("document.querySelectorAll('.archive-opponent').length"),5);
    assert.ok(await evalPage("(()=>{const row=document.querySelector('.archive-opponent');const p=JSON.parse(localStorage.getItem('aetherium-dev-save-v1')).confrontations.opponents['marches-de-verre/initiation/1'];return row.textContent.includes('Record : '+(p?.bestTurns??'—'))})()"));
    await snapshot('archives-initiation-1',w,h);
    await click('archiveDetail:0-1');assert.equal(await evalPage("document.querySelectorAll('.archive-opponent').length"),5);
    await snapshot('archives-initiation-2',w,h);
    await click('archiveOverview');
    assert.equal(await evalPage("document.querySelector('dialog').open"),false);
   }
  }
  assert.equal(await evalPage("document.querySelectorAll('[data-go^=sanctuaryBuy]:disabled').length"),4);
  assert.equal(await evalPage("document.querySelectorAll('.sanctuary-back-preview img').length"),5);
  assert.equal(await evalPage("document.querySelector('[data-back=original]').dataset.equipped"),'true');
  await click('sanctuaryPreview:dos-01');await snapshot('dos-vestiges-apercu',w,h);await click('close');
  assert.equal(await evalPage("Number(document.querySelector('#vestiges').textContent)"),arenaVestiges+(arenaWon?3:0));
  await click('back');
  assert.ok(await evalPage("!!document.querySelector('[data-go=arenaStart]')"));
  await click('tab:collection');await snapshot('collection',w,h);
  assert.ok(await evalPage("!document.querySelector('#stage .heading')&&[...document.querySelectorAll('#stage > .tabs button')].every(b=>{const s=getComputedStyle(b);return s.display==='flex'&&s.alignItems==='center'&&parseFloat(s.paddingTop)>parseFloat(s.paddingBottom)})"),'Collection sans titre et onglets centrés sous leurs ornements');await click('inspect:1');await snapshot('inspection',w,h);await click('inspectionBack');
  await evalPage("(()=>{const s=document.querySelector('#collection-finish');s.value='chromatic';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  assert.ok(await evalPage("document.querySelectorAll('.collection-grid .finish-chromatic').length>0"));
  await click('inspect:1');
  assert.equal(await evalPage("document.querySelectorAll('.recto-lab-stat').length"),3);
  assert.equal(await evalPage("document.querySelector('.recto-lab-card').classList.contains('recto-lab-chromatic')"),true);
  assert.equal(await evalPage("document.querySelector('[data-go=\"inspectFinish:normal\"]').disabled"),true);
  await snapshot('recto-officiel-chromatique',w,h);
  await click('fullArt:1');
  assert.ok(await evalPage("(()=>{const d=document.querySelector('#dialog.art-dialog'),a=document.querySelector('#app').getBoundingClientRect();if(!d)return false;const r=d.getBoundingClientRect();return Math.abs(r.width-a.width)<3&&Math.abs(r.height-a.height)<3})()"),'La carte entière s’ouvre à la taille de l’écran');
  assert.ok(await evalPage("(()=>{const c=document.querySelector('#dialog .full-card-host .recto-lab-card'),p=document.querySelector('#stage .finish-inspection .recto-lab-card');if(!c||!p)return false;const r=c.getBoundingClientRect(),h=c.parentElement.getBoundingClientRect();return c.dataset.cardId===p.dataset.cardId&&c.classList.contains('recto-lab-chromatic')&&c.querySelectorAll('.recto-lab-stat').length===3&&!!c.querySelector('.recto-lab-name')&&!!c.querySelector('.recto-lab-original-back')&&Math.abs(r.width/r.height-2/3)<.03&&r.width>p.getBoundingClientRect().width&&r.top>=h.top-1&&r.bottom<=h.bottom+1&&r.left>=h.left-1&&r.right<=h.right+1})()"),'Recto complet, finition conservée, agrandi sans déformation ni débordement');
  await new Promise(r=>setTimeout(r,600));await snapshot('carte-entiere',w,h);await click('close');
  await evalPage("document.querySelector('#stage .finish-inspection .recto-lab-illustration').click()");
  assert.ok(await evalPage("!!document.querySelector('#dialog[open] .full-card-host .recto-lab-card')"),'Un toucher direct sur la carte ouvre le recto complet');
  await click('close');
  await click('inspectionBack');
  await click('collectionFilters');await snapshot('filtres-codex',w,h);await click('collectionReset');
  await click('filter:missing');
  assert.ok(await evalPage("document.querySelectorAll('.collection-grid .codex-sealed-card').length>0"));
  assert.equal(await evalPage("document.querySelectorAll('.collection-grid [data-rarity]').length"),0);
  await click('filter:all');
  await click('section:codex');await snapshot('codex',w,h);await click('codexSeason:plateau-nebuleux');await snapshot('codex-saison-2',w,h);
  await click('section:forge');await snapshot('forge',w,h);
  const forgeDust=await evalPage("Number(document.querySelector('#dust').textContent)");
  const forgeCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  await click('forgeRecipe:5');await snapshot('forge-confirmation',w,h);
  assert.equal(await evalPage("document.querySelector('[data-go=forgeConfirm]').disabled"),false);
  await click('forgeConfirm');
  assert.equal(await evalPage("Number(document.querySelector('#dust').textContent)"),forgeDust-20);
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),forgeCoins);
  await snapshot('forge-reussite',w,h);await click('forgeInspect:5');
  assert.equal(await evalPage("document.querySelector('.recto-lab-card').dataset.cardId"),'5');
  await click('inspectionBack');
  // Un nouveau booster de doublons finance une finition Normale manquante.
  await click('tab:packs');await click('packSelect:0');
  await evalPage("(()=>{const original=Math.random;try{Math.random=()=>0;document.querySelector('[data-go=open]').click()}finally{Math.random=original}return true})()");
  await click('close');await click('tab:collection');await click('section:forge');
  await evalPage("(()=>{const s=document.querySelector('#forge-mode');s.value='normal';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  const finishDust=await evalPage("Number(document.querySelector('#dust').textContent)");
  await click('forgeRecipe:1');await click('forgeConfirm');
  assert.equal(await evalPage("Number(document.querySelector('#dust').textContent)"),finishDust-20);
  await click('forgeInspect:1');
  assert.equal(await evalPage("document.querySelector('[data-go=\"inspectFinish:normal\"]').disabled"),false);
  assert.equal(await evalPage("document.querySelector('[data-go=\"inspectFinish:chromatic\"]').disabled"),false);
  await click('inspectFinish:normal');await snapshot('forge-finition-normale',w,h);await click('inspectionBack');
  await click('section:forge');
  assert.equal(await evalPage("!!document.querySelector('[data-go=\"forgeRecipe:1\"]')"),false);
  await click('section:codex');await click('codexSeason:marches-de-verre');await click('journalOpen');await snapshot('journal-decouvertes',w,h);
  const fragmentCoins=await evalPage("Number(document.querySelector('#coins').textContent)");
  await click('journalEntry:6');
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),fragmentCoins+30);
  await click('journalOpen');await click('journalEntry:6');
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),fragmentCoins+30);
  await click('close');
  await click('tab:play');await click('trials');await click('trial:0');await click('trialMedals:0');await snapshot('records-medailles',w,h);
  assert.equal(await evalPage("document.querySelector('[data-earned=true] strong').textContent"),'Bronze');
  await click('close');
  await click('tab:ach');await snapshot('succes',w,h);
  assert.ok(await evalPage("!document.querySelector('#stage .heading')&&document.querySelector('#stage h1.screen-reader-heading').textContent==='Les Succès'"),'Succès sans en-tête décoratif');
  assert.equal(await evalPage("document.querySelector('[data-go=\"achievement:premiers-pas\"]').dataset.status"),'reached');
  assert.equal(await evalPage("document.querySelector('[data-go=\"achievement:curieux\"]').dataset.status"),'reached');
  await click('profile');await snapshot('profil',w,h);await click('archiveOverview');assert.equal(await evalPage("document.querySelectorAll('#dialog .archive-difficulty').length"),1);await click('close');await click('profileTitles');await snapshot('titres',w,h);await click('close');await click('profileBack');
  assert.equal(await evalPage("document.querySelector('#stage h1').textContent"),'Les Succès');
  // Vérifier la vraie persistance et l'absence de champs propres à l'interface.
  const saved=await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-save-v1'))");
  assert.ok(saved.wins>0&&saved.opened>0&&saved.owned[1]>0);
  assert.ok(saved.finishCounts.normal[1]>0&&saved.finishCounts.chromatic[1]>0);
  assert.ok(saved.collectionMilestones['marches-de-verre/origines'].includes(6));
  assert.equal(await evalPage("localStorage.getItem('aetherium-save-v1')"),null);
  await click('profile');await click('backupOpen');await snapshot('sauvegardes',w,h);await click('close');
  await cmd('Page.reload');await waitReady();
  assert.equal(await evalPage("Number(document.querySelector('#coins').textContent)"),saved.coins);
  assert.equal(await evalPage("Number(document.querySelector('#dust').textContent)"),saved.dust);
  const reloaded=await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-save-v1'))");
  assert.deepEqual(reloaded,saved);
  // Un onglet concurrent ne peut être écrasé par une session devenue périmée.
  await evalPage("(()=>{const s=JSON.parse(localStorage.getItem('aetherium-dev-save-v1'));s.coins+=1;localStorage.setItem('aetherium-dev-save-v1',JSON.stringify(s));return true})()");
  await click('enter');await click('tab:ach');
  assert.equal(await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-save-v1')).coins"),saved.coins+1);
  assert.ok(await evalPage("!document.querySelector('#save-warning').hidden"));

 }
 // Recette dédiée : vraie consécration, sauvegarde, inspection, puis audit de chaque recto.
 for(const [w,h] of [[360,740],[390,844],[768,1024],[1440,900]]){
  await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
  await cmd('Storage.clearDataForOrigin',{origin:'http://127.0.0.1:8765',storageTypes:'local_storage'});
  await cmd('Page.navigate',{url:'http://127.0.0.1:8765/?sandbox=1'});await waitReady();await click('enter');
  await click('confrontations');await click('sanctuary');
  await click('sanctuaryTab:titles');await snapshot('sanctuaire-titres-prestige',w,h);
  await click('sanctuaryBuy:title-01');await click('sanctuaryConfirm');await click('sanctuaryTitleEquip:title-01');
  assert.equal(await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-sandbox-v1')).confrontations.activeTitle"),'title-01');
  await click('sanctuaryTitleEquip:title-01');
  await click('sanctuaryTab:rewards');await click('sanctuaryTab:reliquaries');await snapshot('sanctuaire-reliquaires',w,h);
  await click('sanctuaryBuy:relic-02');await click('sanctuaryConfirm');await snapshot('reliquaire-ouvert',w,h);
  assert.equal(await evalPage("document.querySelectorAll('.reliquary-results .panel').length"),3);
  await click('close');
  assert.equal(await evalPage("document.querySelector('[data-go=\"sanctuaryBuy:relic-02\"]').disabled"),true);
  await click('sanctuaryTab:astral');
  await snapshot('aetherique-autel',w,h);
  await evalPage("(()=>{const s=document.querySelector('#aetheric-card');s.value='15';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  await click('aethericPurchase');
  assert.equal(await evalPage("document.querySelectorAll('#dialog .ae-card').length"),0,'Aucun aperçu avant acquisition');
  await click('aethericConfirm');
  await pause(2800);
  assert.ok(await evalPage("!!document.querySelector('#dialog .ae-card.ae-awake')"));
  assert.equal(await evalPage("Number(document.querySelector('#vestiges').textContent)"),998749);
  await snapshot('aetherique-consecration',w,h);
  await click('close');
  await click('tab:collection');
  await evalPage("(()=>{const s=document.querySelector('#collection-finish');s.value='aetheric';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  assert.equal(await evalPage("document.querySelectorAll('.collection-grid .finish-aetheric').length"),1);
  await click('inspect:15');await snapshot('aetherique-inspection',w,h);
  await click('fullArt:15');
  assert.equal(await evalPage("document.querySelector('#dialog .ae-card').getAttribute('aria-pressed')"),'false');
  await evalPage("document.querySelector('#dialog .ae-card').click();true");
  assert.equal(await evalPage("document.querySelector('#dialog .ae-card').getAttribute('aria-pressed')"),'true');
  await pause(3000);
  assert.equal(await evalPage("getComputedStyle(document.querySelector('#dialog .ae-orbit ellipse')).fill"),'none','Orbite transparente en état éveillé');
  assert.ok(await evalPage("(()=>{const e=document.querySelector('#dialog .ae-orbit ellipse');const s=getComputedStyle(e);return s.stroke!=='none'&&s.fill==='none'})()"),'Trajectoire lumineuse sans surface noire');
  await snapshot('aetherique-eveil',w,h);await click('close');
  const save=await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-sandbox-v1'))");
  assert.equal(save.finishCounts.aetheric[15],1);assert.equal(save.finishCounts.normal[15],1);assert.equal(save.owned[15],2);
  assert.equal(save.confrontations.spent,1250);
  await cmd('Page.reload');await waitReady();
  assert.equal(await evalPage("JSON.parse(localStorage.getItem('aetherium-dev-sandbox-v1')).finishCounts.aetheric[15]"),1);
  if(w===390){
   // Test du même composant avec les 72 illustrations réelles, sur un écran de recette.
   // Le test ne modifie pas la collection du joueur et ne crée aucune prévisualisation publique.
   await click('enter');
   const audit=await evalPage("(async()=>{const {CARDS}=await import('/src/collection-data.js');const {CARD_ART,applyCardIllustration}=await import('/src/card-art.js');const {createAethericFront}=await import('/src/aetheric-front.js');const d=document.querySelector('#dialog'),m=document.querySelector('#modal-content');d.classList.add('art-dialog','reveal-dialog');m.innerHTML='<h2 id=modal-title>Recette des 72 cartes</h2><div class=full-card-host></div>';d.showModal();const app=document.querySelector('#app').getBoundingClientRect();d.style.setProperty('--shell-w',Math.round(app.width)+'px');d.style.setProperty('--shell-h',Math.round(app.height)+'px');const host=m.querySelector('.full-card-host'),results=[];for(const c of CARDS){const img=document.createElement('img');applyCardIllustration(img,c,{size:'full'});const card=createAethericFront(c,img,{interactive:true});host.replaceChildren(card);await Promise.all([...card.querySelectorAll('img')].map(i=>i.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const rect=card.getBoundingClientRect(),ar=img.getBoundingClientRect(),title=card.querySelector('.ae-name'),kind=card.querySelector('.ae-type');const transparent=[...card.querySelectorAll('.ae-orbit ellipse,.ae-sigil circle,.ae-sigil path,.ae-constellation path,.ae-family path,.ae-family ellipse,.ae-family circle')].every(e=>getComputedStyle(e).fill==='none');const valid=transparent&&img.currentSrc.includes(CARD_ART[c.id].full.slice(1))&&Math.abs(rect.width/rect.height-2/3)<.03&&Math.abs(rect.width-ar.width)<2&&Math.abs(rect.height-ar.height)<2&&getComputedStyle(img).objectFit==='cover'&&title.scrollWidth<=title.clientWidth+2&&kind.scrollWidth<=kind.clientWidth+2&&[...card.querySelectorAll('.ae-stat b')].map(x=>Number(x.textContent)).join(',')===[c.attack,c.health,c.flux].join(',');results.push({id:c.id,name:c.name,type:c.type,source:[img.naturalWidth,img.naturalHeight],crop:Math.round(100*Math.min((2/3)/(img.naturalWidth/img.naturalHeight),(img.naturalWidth/img.naturalHeight)/(2/3))),valid});}d.close();return results})()");
   await writeFile('captures-revamp/aetherique-72.json',JSON.stringify(audit,null,2));
   assert.equal(audit.length,72);assert.deepEqual(audit.filter(x=>!x.valid),[],'72 rectos Full Art : illustrations, proportions, titres et statistiques');
   console.log('Aethérique : 72 illustrations contrôlées, quatre catégories, aucune déformation.');
  }
 }
}finally{ws.close();await writeFile('captures-revamp/rapport.json',JSON.stringify({failures,errors},null,2));}
assert.deepEqual(errors,[],'Exceptions JavaScript');
assert.deepEqual(failures,[],'Défauts visuels aux résolutions nominales');
console.log('Recette graphique réussie');
