// Les cinq épreuves jouées pour de bon dans Chromium, en Aventure et en Maîtrise :
// victoires, seuils de défaite, récompenses exactes et sauvegarde des statistiques.
// Exige AETHERIUM_BROWSER_TEST=1, un serveur sur 127.0.0.1:8765 et Chromium sur le port 9222.
import assert from 'node:assert/strict';
if(process.env.AETHERIUM_BROWSER_TEST!=='1'){console.log('Test navigateur ignoré (AETHERIUM_BROWSER_TEST absent).');process.exit(0);}
import {RUNE_RITUALS} from '../src/rune-rituals.js';
import {alchemyRecipes} from '../src/alchemy-recipe-data.js';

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
const attendre=async(expression,message,essais=80)=>{for(let i=0;i<essais;i++){if(await page(expression))return;await pause(100)}assert.fail(message)};
const present=action=>page(`!![...document.querySelectorAll('[data-go]')].find(x=>x.dataset.go===${JSON.stringify(action)}&&x.getClientRects().length&&!x.disabled)`);
const clic=async(action,delai=120)=>{
  const ok=await page(`(()=>{const b=[...document.querySelectorAll('[data-go]')].find(x=>x.dataset.go===${JSON.stringify(action)}&&x.getClientRects().length&&!x.disabled);if(!b)return false;b.click();return true})()`);
  assert.ok(ok,'Action introuvable ou inactive : '+action);await pause(delai);
};
const couronnes=()=>page("Number(document.querySelector('#coins').textContent)");
const texte=()=>page("document.querySelector('#stage').innerText");
const resultat=async()=>{const m=(await texte()).match(/(\d+)\/100 · \+(\d+) Couronnes/);return m?{score:Number(m[1]),gain:Number(m[2])}:null};
const compterDesactivees=selecteur=>page(`document.querySelectorAll(${JSON.stringify(selecteur)}+':disabled').length`);

// Table de référence écrite en dur : base de chaque épreuve et bonus de difficulté.
const BASES=[35,45,50,65,60];
const BONUS={aventure:0,maitrise:15};
const recompense=(index,mode,score)=>BASES[index]+BONUS[mode]+(score>=90?5:0);

await cmd('Runtime.enable');await cmd('Page.enable');
// Garde : le kit PWA retient le dernier beforeinstallprompt ; on ignore les événements réels du navigateur.
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:"window.addEventListener('beforeinstallprompt',e=>{if(e.isTrusted)e.stopImmediatePropagation()},true)"});
// Hasard déterministe : mêmes grilles, mêmes énigmes à chaque exécution.
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:"(()=>{let s=20261201;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})()"});
await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await cmd('Storage.clearDataForOrigin',{origin:ORIGINE,storageTypes:'local_storage'});
await cmd('Page.navigate',{url:ORIGINE+'/?epreuves=1'});
await attendre("document.readyState==='complete'&&!!document.querySelector('.title-screen')",'Écran-titre absent');
await clic('enter');await clic('trials');

async function ouvrir(index,mode,demarrage){
  await clic('trial:'+index);await clic('difficulty:'+mode);
  assert.equal(await page(`document.querySelector('[data-go="difficulty:${mode}"]').getAttribute('aria-pressed')`),'true','Difficulté '+mode+' sélectionnée');
  await clic(demarrage);
}
async function retour(){await clic('back');await clic('back')}

// --- Chemin runique : ordre du rituel annoncé, seuil de défaite selon la difficulté ---
const ordreRituel=async()=>{
  const titre=await page("document.querySelector('.rune-rule strong').textContent");
  const rituel=RUNE_RITUALS.find(r=>r.title===titre);assert.ok(rituel,'Rituel inconnu : '+titre);return rituel.order;
};
const erreursMax={aventure:3,maitrise:2};
for(const mode of ['aventure','maitrise']){
  // Victoire parfaite.
  let avant=await couronnes();
  await ouvrir(0,mode,'runeStart');
  assert.ok((await texte()).includes('Erreurs : 0 / '+erreursMax[mode]),'Limite d’erreurs de '+mode);
  const ordreVictoire=await ordreRituel();
  // Une erreur d'abord (18 points), puis le rituel complet.
  await clic('runeValue:'+[1,2,3,4,5,6,7,8,9,10,11,12].find(n=>n!==ordreVictoire[0]),60);
  assert.ok((await texte()).includes('Erreurs : 1 / '+erreursMax[mode]),'L’erreur est comptée en '+mode);
  for(const rune of ordreVictoire)await clic('runeValue:'+rune,60);
  let r=await resultat();assert.ok(r,'Message de victoire des runes en '+mode);
  assert.equal(r.score,82,'Une erreur coûte 18 points');assert.equal(r.gain,recompense(0,mode,82),'Gain des runes en '+mode);
  assert.equal(await couronnes(),avant+recompense(0,mode,82),'Couronnes créditées en '+mode);
  assert.equal(await compterDesactivees('.rune-play-cell'),12,'Grille verrouillée après la victoire');
  // Défaite : une erreur de moins que la limite laisse jouer, la dernière brise le sceau.
  await clic('runeStart');
  const ordre=await ordreRituel(),fausse=[1,2,3,4,5,6,7,8,9,10,11,12].find(n=>n!==ordre[0]);
  avant=await couronnes();
  for(let e=1;e<erreursMax[mode];e++)await clic('runeValue:'+fausse,60);
  assert.equal(await compterDesactivees('.rune-play-cell'),0,mode+' : encore jouable à '+(erreursMax[mode]-1)+' erreur(s)');
  await clic('runeValue:'+fausse,60);
  assert.equal(await compterDesactivees('.rune-play-cell'),12,mode+' : sceau brisé à '+erreursMax[mode]+' erreurs');
  assert.equal(await couronnes(),avant,'Aucune Couronne après une défaite');
  await retour();
}

// --- Mémoire ancienne : mémoire parfaite du joueur, récompense calculée sur le score affiché ---
async function jouerMemoire(){
  // Le Souffle du passé révèle les tablettes 2,4 s au départ : on attend qu'elles soient jouables.
  await attendre("!!document.querySelector('[data-go=\"memoryValue:0\"]')&&!document.querySelector('[data-go=\"memoryValue:0\"]').disabled",'Tablettes injouables après l’aperçu',100);
  const connus=new Map();// indice -> symbole
  const symbole=async i=>{
    // Une tablette est soit révélée (« Nom · révélée »), soit déjà appariée (la paire vient d'être trouvée).
    await attendre(`(()=>{const b=document.querySelector('[data-go="memoryValue:${i}"]');return /révélée/.test(b.getAttribute('aria-label'))||b.dataset.matched==='true'})()`,'Tablette '+i+' ni révélée ni appariée');
    return page(`(()=>{const b=document.querySelector('[data-go="memoryValue:${i}"]');return b.dataset.matched==='true'?'APPARIEE':b.getAttribute('aria-label')})()`);
  };
  const appariees=new Set();let coups=0;// un coup = deux tablettes retournées
  for(let tour=0;tour<80&&appariees.size<16;tour++){
    const libres=[...Array(16).keys()].filter(i=>!appariees.has(i));
    // Paire déjà connue ?
    const parSymbole=new Map();let paire=null;
    for(const i of libres)if(connus.has(i)){const s=connus.get(i);if(parSymbole.has(s)){paire=[parSymbole.get(s),i];break}parSymbole.set(s,i)}
    let a,b;
    if(paire)[a,b]=paire;
    else{
      a=libres.find(i=>!connus.has(i));await clic('memoryValue:'+a,80);const sa=await symbole(a);connus.set(a,sa);
      const connu=libres.find(i=>i!==a&&connus.get(i)===sa);
      b=connu??libres.find(i=>i!==a&&!connus.has(i));
      await clic('memoryValue:'+b,80);let sb=await symbole(b);if(sb==='APPARIEE')sb=sa;connus.set(b,sb);
      coups++;
      if(sa===sb){appariees.add(a);appariees.add(b)}else await pause(900);
      continue;
    }
    await clic('memoryValue:'+a,80);await clic('memoryValue:'+b,80);coups++;appariees.add(a);appariees.add(b);
  }
  assert.equal(appariees.size,16,'Les huit paires sont retrouvées');
  return coups;
}
for(const mode of ['aventure','maitrise']){
  const avant=await couronnes();
  await ouvrir(1,mode,'memoryStart');
  assert.ok((await texte()).includes(mode==='maitrise'?'Mémoire ancienne':'Mémoire ancienne'));
  const coups=await jouerMemoire();
  await attendre("/\\d+\\/100 · \\+\\d+ Couronnes/.test(document.querySelector('#stage').innerText)",'Victoire de la mémoire non affichée en '+mode);
  const r=await resultat();
  assert.ok(coups>=8,'Au moins huit coups pour huit paires : '+coups);
  if(mode==='maitrise')assert.ok(coups<=16,'La partie est gagnée dans la limite de 16 coups');
  assert.equal(r.score,Math.max(0,100-Math.max(0,coups-8)*4),'Score de la mémoire : 4 points par coup au-delà de 8 ('+coups+' coups)');
  assert.equal(r.gain,recompense(1,mode,r.score),'Gain de la mémoire en '+mode+' (score '+r.score+')');
  assert.equal(await couronnes(),avant+r.gain);
  assert.equal(await page("document.querySelectorAll('.memory-play-cell[data-matched=true]').length"),16);
  await retour();
}

// --- Serrure d'Éther : combinaison unique déduite de la règle affichée ---
async function lireSerrure(){
  return page(`({valeurs:[...document.querySelectorAll('.lock-play-crystal')].map(b=>Number(b.dataset.value)),cible:Number(document.querySelector('.lock-target').textContent),texte:document.querySelector('#stage').innerText})`);
}
function solutionsSerrure(p,mode){
  const sol=[];
  for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++){
    const v=[p.valeurs[a],p.valeurs[b],p.valeurs[c]];
    if(v[0]+v[1]+v[2]!==p.cible)continue;
    if(mode==='aventure'){const n=Number(p.texte.match(/exactement (\d+) valeur/)?.[1]);if(v.filter(x=>x%2!==0).length!==n)continue}
    if(mode==='maitrise'){const n=Number(p.texte.match(/vaut (\d+) de plus/)?.[1]);if(Math.max(...v)-Math.min(...v)!==n)continue}
    sol.push([a,b,c]);
  }
  return sol;
}
const essaisMax={aventure:3,maitrise:2};
for(const mode of ['aventure','maitrise']){
  let avant=await couronnes();
  await ouvrir(2,mode,'lockStart');
  let p=await lireSerrure();
  assert.ok(p.texte.includes('Essais : '+essaisMax[mode]+' / '+essaisMax[mode]),'Essais de '+mode);
  let sol=solutionsSerrure(p,mode);assert.equal(sol.length,1,'Solution unique en '+mode);
  // Un essai raté d'abord (20 points de pénalité), puis la bonne combinaison.
  let rate=null;
  for(let a=0;a<6&&!rate;a++)for(let b=a+1;b<6&&!rate;b++)for(let c=b+1;c<6&&!rate;c++)if(sol[0].join()!==[a,b,c].join())rate=[a,b,c];
  for(const i of rate)await clic('lockValue:'+i);
  await clic('lockValidate',200);
  assert.equal(await compterDesactivees('.lock-play-crystal'),0,mode+' : un essai raté ne verrouille pas la serrure');
  assert.equal(await couronnes(),avant,'Aucune Couronne pour un essai raté');
  for(const i of sol[0])await clic('lockValue:'+i);
  await clic('lockValidate');
  const resultatSerrure=await resultat();
  assert.ok(resultatSerrure,'Message de victoire de la serrure en '+mode);
  assert.equal(resultatSerrure.score,80,'Un essai raté coûte 20 points');
  const gain=recompense(2,mode,80);
  assert.equal(resultatSerrure.gain,gain);
  assert.equal(await couronnes(),avant+gain,'Gain de la serrure en '+mode);
  assert.equal(await compterDesactivees('.lock-play-crystal'),6,'Serrure verrouillée après la victoire');
  // Défaite : on épuise les essais avec une combinaison fausse.
  await clic('lockStart');p=await lireSerrure();sol=solutionsSerrure(p,mode);
  avant=await couronnes();
  let fausse=null;
  for(let a=0;a<6&&!fausse;a++)for(let b=a+1;b<6&&!fausse;b++)for(let c=b+1;c<6&&!fausse;c++)if(!(sol[0].join()===[a,b,c].join()))fausse=[a,b,c];
  for(let t=1;t<=essaisMax[mode];t++){
    for(const i of fausse)await clic('lockValue:'+i);
    await clic('lockValidate',200);
    if(t<essaisMax[mode])assert.equal(await compterDesactivees('.lock-play-crystal'),0,mode+' : encore des essais après '+t+' échec(s)');
  }
  assert.equal(await compterDesactivees('.lock-play-crystal'),6,mode+' : serrure bloquée après '+essaisMax[mode]+' essais');
  assert.equal(await couronnes(),avant,'Aucune Couronne après une défaite');
  await retour();
}

// --- Fouilles interdites : sondes du guide, récompense selon le score affiché ---
const cibleFouilles={aventure:10,maitrise:12};
for(const mode of ['aventure','maitrise']){
  const avant=await couronnes();
  await ouvrir(3,mode,'excavationStart');
  assert.ok((await texte()).includes('Dalles sûres : 0 / '+cibleFouilles[mode]),'Objectif de '+mode);
  for(let n=1;n<=cibleFouilles[mode];n++){
    await clic('excavationProbe');
    const action=await page("document.querySelector('.excavation-play-cell[data-guided=true]')?.dataset.go||null");
    assert.ok(action,'Le guide désigne une dalle sûre (sonde '+n+')');
    await clic(action);
  }
  const r=await resultat();assert.ok(r,'Message de victoire des fouilles en '+mode);
  assert.equal(r.score,100-10*cibleFouilles[mode]>0?100-10*cibleFouilles[mode]:0,'Chaque sonde coûte 10 points');
  assert.equal(r.gain,recompense(3,mode,r.score),'Gain des fouilles en '+mode);
  assert.equal(await couronnes(),avant+r.gain);
  assert.equal(await page("document.querySelectorAll('.excavation-play-cell[data-trap=true]').length"),0,'Aucun piège déclenché');
  await retour();
}

// --- Laboratoire arcanique : la potion demandée désigne ses essences ---
for(const mode of ['aventure','maitrise']){
  const avant=await couronnes();
  await ouvrir(4,mode,'alchemyStart');
  for(let potion=0;potion<3;potion++){
    const nom=await page("[...document.querySelectorAll('#stage strong, #stage h2, #stage h3')].map(e=>e.textContent.trim()).join('|')");
    const recette=alchemyRecipes.find(([n])=>nom.includes(n));
    assert.ok(recette,'Potion reconnue dans : '+nom);
    if(potion===0){
      // Un mélange raté d'abord : il coûte 20 points et ne bloque pas la suite.
      const faux=[0,1,2,3,4,5].filter(i=>!recette[1].includes(i)).slice(0,recette[1].length);
      for(const i of faux)await clic('alchemyValue:'+i);
      await clic('alchemyMix',250);await pause(1500);
      assert.ok((await texte()).includes('Erreurs : 1 /'),'Le mélange raté est compté en '+mode);
    }
    for(const i of recette[1])await clic('alchemyValue:'+i);
    await clic('alchemyMix',250);
    if(potion<2)await pause(1500);
  }
  await attendre("/\\d+\\/100 · \\+\\d+ Couronnes/.test(document.querySelector('#stage').innerText)",'Victoire de l’alchimie non affichée en '+mode,120);
  const r=await resultat();
  assert.equal(r.score,80,'Un mélange raté coûte 20 points');assert.equal(r.gain,recompense(4,mode,80),'Gain de l’alchimie en '+mode);
  assert.equal(await couronnes(),avant+r.gain);
  await retour();
}

// --- Progression enregistrée : victoires, meilleure difficulté, Couronnes, après rechargement ---
const cle=await page("Object.keys(localStorage).find(k=>/aetherium.*save-v1$/.test(k))||null");
assert.ok(cle,'La sauvegarde existe');
const sauvegarde=JSON.parse(await page(`localStorage.getItem(${JSON.stringify(cle)})`));
const attenduCouronnes=await couronnes();
assert.equal(sauvegarde.coins,attenduCouronnes,'Les Couronnes gagnées sont enregistrées');
assert.equal(sauvegarde.trialStats.length,5);
sauvegarde.trialStats.forEach((s,i)=>{
  assert.equal(s.wins,2,'Épreuve '+i+' : une victoire en Aventure et une en Maîtrise');
  assert.equal(s.bestMode,'maitrise','Épreuve '+i+' : meilleure difficulté retenue');
  assert.ok(s.bestScore>=0&&s.bestScore<=100);
});
assert.equal(sauvegarde.wins,10,'Dix victoires comptabilisées');
await cmd('Page.reload');
await attendre("document.readyState==='complete'&&!!document.querySelector('.title-screen')",'Rechargement');
await clic('enter');
assert.equal(await couronnes(),attenduCouronnes,'Les Couronnes survivent au rechargement');

assert.deepEqual(exceptions,[],'Aucune exception JavaScript : '+exceptions.join(' | '));
console.log('AETHERIUM 2.0 — cinq épreuves jouées en Aventure et en Maîtrise (victoires, défaites, récompenses, sauvegarde) OK');
ws.close();process.exit(0);
