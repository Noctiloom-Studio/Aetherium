// Sauvegarde dans le compte Noctiloom : décisions, protection des parties, absence d'envoi silencieux.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decideCloudAction,createCloudSave,stateHash,isPristine,CLOUD_MARKER_KEY} from '../src/cloud-save.js';
import {createBackup,decodeBackup} from '../src/save-backup.js';

const cardIds=[1,2,3,4];
const partie=(extra={})=>({coins:300,dust:0,wins:0,earned:0,opened:0,owned:{},shiny:{},...extra});
const avancee=partie({coins:120,wins:3,opened:2,owned:{1:1,2:2}});
const autre=partie({coins:900,wins:9,opened:7,owned:{1:1,2:2,3:1}});

// 1. Table de décision.
const h={a:'A',b:'B',c:'C'};
const d=o=>decideCloudAction({uid:'u',localPristine:false,...o});
assert.equal(d({cloud:{existe:false},marker:null,localHash:h.a}),'upload-first');
assert.equal(decideCloudAction({cloud:{existe:false},uid:'u',localHash:h.a,localPristine:true}),'noop','Rien à envoyer pour une partie vierge');
assert.equal(d({cloud:{existe:true,maj:5},marker:null,localHash:h.a,cloudHash:h.a}),'adopt');
assert.equal(d({cloud:{existe:true,maj:5},marker:null,localHash:h.a,cloudHash:h.b}),'ask-conflict','Sans historique de synchronisation, le joueur choisit');
assert.equal(d({cloud:{existe:true,maj:5},marker:{uid:'autre',maj:5,hash:h.a},localHash:h.a,cloudHash:h.b}),'ask-conflict','Autre compte sur cet appareil : le joueur choisit');
assert.equal(d({cloud:{existe:true,maj:5},marker:{uid:'u',maj:5,hash:h.a},localHash:h.b,cloudHash:h.a}),'auto-upload');
assert.equal(d({cloud:{existe:true,maj:6},marker:{uid:'u',maj:5,hash:h.a},localHash:h.a,cloudHash:h.b}),'ask-newer');
assert.equal(d({cloud:{existe:true,maj:6},marker:{uid:'u',maj:5,hash:h.a},localHash:h.c,cloudHash:h.b}),'ask-conflict','Les deux ont changé');
assert.equal(decideCloudAction({cloud:{existe:true,maj:6},uid:'u',localHash:h.a,cloudHash:h.b,localPristine:true}),'ask-newer','Nouvel appareil : proposer la partie du compte');
assert.ok(isPristine(partie())&&!isPristine(avancee));

// 2. Empreinte indépendante de l'ordre des champs.
assert.equal(await stateHash({a:1,b:{x:1,y:2}}),await stateHash({b:{y:2,x:1},a:1}));

// 3. Contrôleur avec un faux compte.
function fauxStockage(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}
function fauxCompte({connecte=true,uid='u'}={}){
  const doc={v:null,ecritures:0};
  return {doc,etat:()=>({connecte}),partie:{
    async lire(){return doc.v?{ok:true,existe:true,uid,contenu:doc.v.contenu,maj:doc.v.maj}:{ok:true,existe:false,uid}},
    async ecrire(_jeu,contenu){doc.ecritures++;doc.v={contenu,maj:1000+doc.ecritures};return {ok:true,uid,maj:doc.v.maj}}
  }};
}
async function monter(local,compte,storage=fauxStockage()){
  let courant=local,installe=null;
  const c=createCloudSave({compte,storage,getState:()=>courant,cardIds,createBackup,decodeBackup,install:s=>{installe=s},delay:5});
  return {c,storage,installe:()=>installe,set:s=>{courant=s}};
}
const attendre=ms=>new Promise(r=>setTimeout(r,ms));

// 3a. Compte vide : proposition d'envoi, aucun envoi silencieux.
{
  const compte=fauxCompte(),m=await monter(avancee,compte);
  const i=await m.c.check();
  assert.equal(i.status,'attention');assert.equal(i.pending.kind,'upload-first');assert.equal(compte.doc.ecritures,0,'Aucun envoi avant l’accord du joueur');
  m.c.changed();await attendre(30);assert.equal(compte.doc.ecritures,0,'Pas d’envoi différé tant que la décision est en attente');
  assert.equal((await m.c.sendNow()).ok,true);assert.equal(compte.doc.ecritures,1);
  const sauve=await decodeBackup(compte.doc.v.contenu,cardIds);
  assert.deepEqual(sauve.state,avancee,'Le compte reçoit exactement la partie locale, au format signé existant');
  assert.ok(JSON.parse(m.storage.getItem(CLOUD_MARKER_KEY)).hash,'Repère de synchronisation écrit');
  // Ensuite, un changement local part automatiquement.
  m.set(autre);m.c.changed();await attendre(60);assert.equal(compte.doc.ecritures,2);
}

// 3b. Nouvel appareil vierge : propose la partie du compte, ne la remplace pas avant accord.
{
  const compte=fauxCompte();compte.doc.v={contenu:await createBackup(avancee,cardIds),maj:777};
  const m=await monter(partie(),compte);
  const i=await m.c.check();
  assert.equal(i.pending.kind,'ask-newer');assert.equal(m.installe(),null,'Rien n’est installé sans accord');
  assert.equal(compte.doc.ecritures,0,'Le compte n’est pas écrasé par une partie vierge');
  const r=m.c.adoptCloud();assert.equal(r.ok,true);assert.deepEqual(m.installe(),avancee);
}

// 3c. Conflit : ni envoi ni remplacement automatique ; « plus tard » suspend les envois.
{
  const compte=fauxCompte();compte.doc.v={contenu:await createBackup(autre,cardIds),maj:900};
  const m=await monter(avancee,compte);
  const i=await m.c.check();
  assert.equal(i.pending.kind,'ask-conflict');assert.equal(i.pending.local.cards,2);assert.equal(i.pending.cloud.cards,3);
  m.c.hold();m.set(partie({coins:5,wins:1,owned:{1:1}}));m.c.changed();await attendre(30);
  assert.equal(compte.doc.ecritures,0,'Aucun envoi après « décider plus tard »');assert.equal(m.installe(),null);
}

// 3d. Parties identiques : on mémorise seulement le repère.
{
  const compte=fauxCompte();compte.doc.v={contenu:await createBackup(avancee,cardIds),maj:42};
  const m=await monter(avancee,compte);
  assert.equal((await m.c.check()).status,'ok');assert.equal(compte.doc.ecritures,0);
  assert.equal(JSON.parse(m.storage.getItem(CLOUD_MARKER_KEY)).maj,42);
}

// 3e. Le compte a changé ailleurs pendant qu'on jouait : l'envoi différé s'arrête et demande.
{
  const compte=fauxCompte(),m=await monter(avancee,compte);
  await m.c.check();await m.c.sendNow();
  compte.doc.v={contenu:await createBackup(autre,cardIds),maj:5000};   // autre appareil
  m.set(partie({coins:1,wins:1,owned:{1:1}}));m.c.changed();await attendre(80);
  assert.equal(compte.doc.ecritures,1,'La partie de l’autre appareil n’a pas été écrasée');
  assert.equal(m.c.info.status,'attention');
}

// 3f. Contenu du compte illisible : erreur claire, rien n'est modifié.
{
  const compte=fauxCompte();compte.doc.v={contenu:'{"pas":"une sauvegarde"}',maj:1};
  const m=await monter(avancee,compte);
  const i=await m.c.check();assert.equal(i.status,'error');assert.equal(compte.doc.ecritures,0);assert.equal(m.installe(),null);
}

// 3g. Non connecté : rien ne part.
{
  const compte=fauxCompte({connecte:false}),m=await monter(avancee,compte);
  assert.equal((await m.c.check()).status,'off');m.c.changed();await attendre(30);assert.equal(compte.doc.ecritures,0);
}

// 4. Intégration : désactivé en développement, modules chargés, règles en ligne présentes côté boutique si disponibles.
const ui=readFileSync('src/interface.js','utf8'),html=readFileSync('index.html','utf8');
assert.match(ui,/if\(!DEV_PREVIEW&&globalThis\.NoctiloomCompte&&!saveSession\.problem\)/,'Compte inactif dans l’espace de développement et si la sauvegarde est endommagée');
assert.ok(html.indexOf('noctiloom-profil.js')<html.indexOf('noctiloom-compte.js'),'Le module compte se charge après le module profil');
const compteJs=readFileSync('noctiloom-compte.js','utf8');
assert.match(compteJs,/partie\s*:\s*partie/,'Le module compte expose la sauvegarde de partie');

console.log('AETHERIUM 2.0 — sauvegarde dans le compte : décisions, protections et conflits OK');
