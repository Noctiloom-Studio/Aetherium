// Sauvegarde de la 2.0 : clés de production, chargeur historique, export/import, saison II refusée.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertProductionSave} from './save-contract.mjs';
import {GAME_SAVE_KEY,PREVIOUS_SAVE_KEY,createBackup,decodeBackup,installImportedSave,restorePreviousSave,validateSaveState} from '../src/save-backup.js';
import {createSaveSession} from '../src/save-session.js';
import {loadHistoricalState} from '../src/historical-state.js';
import {CARDS} from '../src/collection-data.js';

const ids=CARDS.map(c=>c.id);
assertProductionSave(readFileSync('src/interface.js','utf8'));
assert.equal(GAME_SAVE_KEY,'aetherium-save-v1','Clé de production inchangée');
assert.equal(PREVIOUS_SAVE_KEY,'aetherium-save-v1-before-import');

const memoire=initial=>{const m=new Map(Object.entries(initial));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>void m.set(k,String(v)),removeItem:k=>void m.delete(k),_m:m}};

// Profil neuf : valeurs de départ historiques.
const neuf=loadHistoricalState(createSaveSession(()=>memoire({}),ids));
assert.equal(neuf.coins,300,'Un nouveau joueur démarre avec 300 Couronnes');
assert.equal(neuf.dust,0);
assert.deepEqual(neuf.owned,{});
assert.equal(neuf.difficulty,'aventure');

// Une sauvegarde aberrante n'est jamais écrasée : mode récupération, données conservées.
const hostile={coins:5,dust:2e9,wins:-3,opened:1.5,owned:{1:2,9999:4,72:1},shiny:{1:true,2:true},difficulty:'impossible',titleId:99};
const brut=JSON.stringify(hostile);
const stockageHostile=memoire({[GAME_SAVE_KEY]:brut});
const session=createSaveSession(()=>stockageHostile,ids);
assert.ok(session.needsRecovery,'Une sauvegarde incompatible déclenche la récupération');
assert.equal(session.raw,brut,'Les données originales restent disponibles à l’export brut');
assert.throws(()=>session.write(neuf),/illisible|incompatible/,'Aucune écriture tant que la sauvegarde n’est pas récupérée');
assert.equal(stockageHostile.getItem(GAME_SAVE_KEY),brut,'La sauvegarde d’origine est intacte');
const repli=loadHistoricalState(session);
assert.equal(repli.coins,300,'Le jeu démarre sur un profil neuf en lecture seule');

// Une sauvegarde valide est relue fidèlement par le chargeur historique.
const valide={coins:5,dust:12,wins:3,earned:90,opened:2,owned:{1:2,72:1},shiny:{},difficulty:'maitrise',finishCounts:{normal:{1:2,72:1},chromatic:{},holographic:{},calligraphic:{}}};
const relu=loadHistoricalState(createSaveSession(()=>memoire({[GAME_SAVE_KEY]:JSON.stringify(valide)}),ids));
assert.equal(relu.coins,5);
assert.equal(relu.dust,12);
assert.equal(relu.owned[1],2);
assert.equal(relu.difficulty,'maitrise');

// Aller-retour d'export/import.
const etat={coins:120,dust:44,wins:7,earned:310,opened:6,owned:{1:2,25:1,49:3,72:1},shiny:{25:true},goalId:null,difficulty:'maitrise',trialStats:[],trialRecords:[],collectionMilestones:{},recentFinds:[],alchemyKnown:[],titleId:null,expedition:{route:null,step:0,mode:null,armed:false,completedRoutes:[]}};
etat.finishCounts={normal:{1:2,49:3,72:1},chromatic:{25:1},holographic:{},calligraphic:{}};
const fichier=await createBackup(etat,ids);
const decode=await decodeBackup(fichier,ids);
assert.deepEqual(decode.state,JSON.parse(JSON.stringify(etat)),'L’import restitue exactement l’export');
assert.equal(decode.stats.cards,4);

// Altération, mauvais format et carte de la saison II refusés.
const altere=JSON.parse(fichier);altere.state.coins=999999;
await assert.rejects(()=>decodeBackup(JSON.stringify(altere),ids),/altéré|endommagé/);
await assert.rejects(()=>decodeBackup('{"pas":"aetherium"}',ids),/compatible/);
await assert.rejects(()=>decodeBackup('pas du json',ids),/JSON/);
assert.throws(()=>validateSaveState({...etat,owned:{73:1}},ids),/Contenu|invalide|carte/i,'Une carte de la saison II ne peut pas être importée');
assert.throws(()=>validateSaveState({...etat,coins:-1},ids));
assert.throws(()=>validateSaveState({...etat,secret:true},ids),/compatible/,'Champ inconnu refusé');

// Installation d'un import : l'ancienne sauvegarde est conservée puis restaurable.
const stockage=memoire({[GAME_SAVE_KEY]:'{"owned":{"1":1}}'});
installImportedSave(stockage,etat);
assert.equal(stockage.getItem(PREVIOUS_SAVE_KEY),'{"owned":{"1":1}}');
assert.equal(JSON.parse(stockage.getItem(GAME_SAVE_KEY)).coins,120);
restorePreviousSave(stockage);
assert.equal(stockage.getItem(GAME_SAVE_KEY),'{"owned":{"1":1}}','Annuler l’import restaure la sauvegarde précédente');
assert.equal(stockage.getItem(PREVIOUS_SAVE_KEY),null);
assert.throws(()=>installImportedSave(memoire({}),etat),/introuvable/,'Pas d’import sans sauvegarde courante');

// L'interface ne transmet jamais la sauvegarde à un serveur.
const ui=readFileSync('src/interface.js','utf8');
assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(ui),'Aucun envoi réseau depuis l’interface');
console.log('AETHERIUM 2.0 — sauvegarde, import/export et clés de production OK');
