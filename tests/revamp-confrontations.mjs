import assert from 'node:assert/strict';
import {CARDS} from '../src/collection-data.js';
import {enemies,stats,createBattle,createReleasedBattle,isConfrontationAvailable,RELEASED_CONFRONTATION_COUNT,enemyPhase,enemyShield,intent,playTurn,turnOutcome} from '../src/confrontation-engine.js';
const hero={type:'Héros',attack:20,health:25},spell={type:'Sort',attack:12,health:12};
assert.equal(enemies.length,40);
assert.equal(RELEASED_CONFRONTATION_COUNT,10);
assert.deepEqual(enemies.flatMap((e,i)=>isConfrontationAvailable(i)?[i]:[]),Array.from({length:10},(_,i)=>i));
for(let rank=0;rank<10;rank++)assert.equal(createReleasedBattle([hero],rank).enemy,enemies[rank]);
for(let rank=10;rank<40;rank++)assert.throws(()=>createReleasedBattle([hero],rank),/Rang indisponible/);
for(const rank of [-1,1.5,NaN,'0',40])assert.equal(isConfrontationAvailable(rank),false);
assert.equal(new Set(enemies.map(enemy=>enemy.name)).size,40);
assert.equal(enemies.filter(enemy=>enemy.playable).length,30);
for(let tier=0;tier<4;tier++){
 const roster=enemies.slice(tier*10,tier*10+10);
 assert.deepEqual(roster.map(enemy=>enemy.power),['I','II','III','IV','V','VI','VII','VIII','IX','X']);
 assert.equal(new Set(roster.map(enemy=>enemy.pattern.join())).size,10);
}
assert.ok(enemies.every((enemy,index)=>index===0||!enemy.playable||enemy.hp>enemies[index-1].hp));
// v1.01 — identité stratégique : 30 cycles individuels et prévisions fiables.
const playableEnemies=enemies.filter(enemy=>enemy.playable);
assert.equal(new Set(playableEnemies.map(enemy=>enemy.pattern.join())).size,30);
const knownMoves=new Set(['attaque','charge','garde','siphon','riposte']);
for(const [rank,enemy] of playableEnemies.entries()){
 assert.ok(enemy.pattern.length>=3&&enemy.pattern.length<=5);
 assert.ok(enemy.pattern.every(move=>knownMoves.has(move)));
 assert.ok(enemy.pattern.includes('attaque')||enemy.pattern.includes('charge'));
 const battle=createBattle([hero,spell],rank);
 for(let turn=0;turn<enemy.pattern.length*2;turn++){
  assert.equal(intent(battle,turn),enemy.pattern[turn%enemy.pattern.length]);
 }
}
// Identités lisibles : pression, défense, siphon et riposte.
const cycleCount=(rank,move)=>enemies[rank].pattern.filter(value=>value===move).length;
assert.ok(cycleCount(5,'garde')>=3);
assert.ok(cycleCount(11,'charge')>=2);
assert.ok(cycleCount(16,'siphon')>=2);
assert.ok(cycleCount(18,'riposte')>=2);
assert.ok(cycleCount(23,'siphon')>=3);
assert.ok(cycleCount(29,'riposte')>=2);
assert.throws(()=>createBattle([hero],30));
const siphon={...createBattle([hero,spell],2),turn:3,attack:10};
assert.equal(intent(siphon),'siphon');
assert.equal(turnOutcome(siphon,'attack').energy,3);
assert.equal(playTurn(siphon,'guard').energy,5);
const boss=createBattle([hero,spell],9);
assert.notEqual(intent(boss),intent({...boss,enemyHp:Math.floor(boss.enemy.hp/2)}));
assert.throws(()=>createBattle([spell]));
assert.throws(()=>createBattle([hero,hero]));
const initial=createBattle([hero,spell],0);
const before=JSON.stringify(initial);
const guarded=playTurn(initial,'guard');
assert.equal(guarded.energy,5);assert.equal(guarded.turn,2);assert.equal(JSON.stringify(initial),before);
let battle=initial;
for(let i=0;i<30&&battle.status==='active';i++)battle=playTurn(battle,battle.energy>=2?'spell':'attack');
assert.equal(battle.status,'win');assert.equal(playTurn(battle,'attack'),battle);
const weak=createBattle([{type:'Héros',attack:1,health:1}],20);
assert.equal(playTurn(weak,'attack').status,'loss');
console.log('Contrats des Confrontations vérifiés');

const starter=[{type:'Héros',attack:3,health:5}];
const advanced=[
 {type:'Héros',attack:32,health:30}, {type:'Créature',attack:33,health:31},
 {type:'Sort',attack:35,health:32}, {type:'Artefact',attack:31,health:29},
];
function playSequence(team,rank,actions){
 let battle=createBattle(team,rank);
 for(const action of actions)battle=playTurn(battle,action);
 return battle;
}
for(const rank of [0,1]){
 assert.equal(playSequence(starter,rank,Array(8).fill('attack')).status,'win');
}
for(const rank of [27,28,29]){
 assert.equal(playSequence(advanced,rank,Array(24).fill('attack')).status,'loss');
}
const counter=createBattle(advanced,27);
assert.equal(intent(counter),'riposte');
assert.equal(turnOutcome(counter,'attack').damage,0);
assert.ok(turnOutcome(counter,'attack').incoming>0);
assert.equal(turnOutcome(counter,'spell').incoming,0);
assert.equal(turnOutcome(counter,'spell').damage,counter.spell);

const sovereign=createBattle(advanced,29);
assert.equal(enemyShield(sovereign),'attack');
const opened=playTurn(sovereign,'spell');
assert.equal(opened.breach,true);
assert.equal(turnOutcome(opened,'attack').damage,Math.floor(Math.floor(opened.attack/2)*1.5));
assert.equal(turnOutcome({...opened,breach:false},'attack').damage,Math.floor(opened.attack/4));
assert.equal(playTurn(opened,'attack').breach,false);
const charge={...sovereign,turn:3};
assert.equal(intent(charge),'charge');
assert.equal(playTurn(charge,'guard').breach,true);
const phase={...charge,enemyHp:Math.floor(sovereign.enemy.hp/2)};
assert.equal(enemyShield(phase),'spell');
assert.equal(turnOutcome(phase,'spell').damage,Math.floor(phase.spell/2));
assert.equal(turnOutcome({...phase,breach:true},'spell').damage,Math.floor(phase.spell*1.5));
assert.equal(playTurn({...createBattle(advanced,1),turn:3},'guard').breach,false);

assert.equal(CARDS.length,72);
const effectiveStats = card => [
 card.type==='Sort'?0:card.type==='Artefact'?Math.ceil(card.attack/3):card.attack,
 card.health, card.flux,
];
for(const card of CARDS){
 assert.ok([card.attack,card.health,card.flux].every(value=>Number.isInteger(value)&&value>0));
 assert.equal(stats(card).flux,card.flux);
 const values=effectiveStats(card);
 const dominated=CARDS.some(other=>{
  if(other.id===card.id||other.type!==card.type||other.rarity!==card.rarity)return false;
  const rival=effectiveStats(other);
  return rival.every((value,index)=>value>=values[index])&&rival.some((value,index)=>value>values[index]);
 });
 assert.equal(dominated,false,'Carte dominée à rareté égale : '+card.id);
}
// Ascension est verrouillée : ses valeurs provisoires ne contraignent pas le boss de saison 1.
assert.ok(enemies.every((enemy,index)=>index===0||index===30||enemy.hp>enemies[index-1].hp));
const teams=[[13,18,17,42],[37,41,40,66],[16,63,64,39]];
const profiles=teams.map(ids=>{
 const battle=createBattle(ids.map(id=>CARDS.find(card=>card.id===id)));
 return [battle.attack,battle.maxHealth,battle.spell];
});
for(let i=0;i<profiles.length;i++){
 assert.equal(profiles[i][i],Math.max(...profiles.map(profile=>profile[i])));
}
assert.equal(stats(CARDS.find(card=>card.id===1)).flux,2);

const adventureEnd=createBattle(advanced,19);
assert.equal(intent(adventureEnd),'garde');
assert.equal(intent(adventureEnd,1),'riposte');
assert.equal(intent(adventureEnd,2),'siphon');
const masteryMiddle=createBattle(advanced,24);
assert.equal(intent(masteryMiddle),'charge');
assert.equal(intent(masteryMiddle,1),'attaque');
assert.equal(intent(masteryMiddle,2),'attaque');
const beforeShift={...sovereign,turn:2,enemyHp:Math.floor(sovereign.enemy.hp*0.7)+1};
assert.equal(intent(beforeShift,1),'charge');
assert.equal(turnOutcome(beforeShift,'spell').changesShield,true);
assert.equal(turnOutcome(beforeShift,'guard').changesShield,false);
const afterShift=playTurn(beforeShift,'spell');
assert.equal(afterShift.phaseStart,afterShift.turn);
assert.equal(intent(afterShift),'attaque');
assert.equal(intent(afterShift,1),'charge');
assert.equal(enemyShield(afterShift),'spell');

// v1.01 chantier 02 — protections et transitions génériques.
const threshold=(battle,percent)=>Math.floor(battle.enemy.hp*percent/100);
for(const [rank,enemy] of enemies.entries()){
 assert.equal(enemy.phases[0].at,100);
 for(let i=1;i<enemy.phases.length;i++){
  assert.ok(enemy.phases[i].at>0&&enemy.phases[i].at<enemy.phases[i-1].at);
  if(!enemy.playable)continue;
  const base=createBattle(advanced,rank);
  const edge=threshold(base,enemy.phases[i].at);
  assert.equal(enemyPhase({...base,enemyHp:edge+1}).index,i-1);
  assert.equal(enemyPhase({...base,enemyHp:edge}).index,i);
 }
}
for(const rank of [12,20]){
 const b=createBattle(advanced,rank);
 assert.equal(enemyShield(b),'attack');
 const open={...b,breach:true};
 assert.ok(turnOutcome(open,'attack').damage>=turnOutcome(b,'attack').damage);
}
const mirage=createBattle(advanced,13);
assert.equal(enemyShield(mirage),'attack');
assert.equal(enemyShield(mirage,1),'spell');
const mirrorGuard=turnOutcome(mirage,'guard');
assert.equal(mirrorGuard.changesShield,true);
assert.equal(mirrorGuard.changesPhase,false);
assert.equal(enemyShield(playTurn(mirage,'guard')),'spell');
assert.equal(enemyShield(createBattle(advanced,25)),'spell');
const nextFracture={...sovereign,turn:4,phaseStart:3,enemyHp:threshold(sovereign,30)+1,attack:10};
assert.equal(enemyPhase(nextFracture).index,1);
const fracturePreview=turnOutcome(nextFracture,'attack');
assert.equal(fracturePreview.changesPhase,true);
assert.equal(fracturePreview.nextPhase,'Fracture');
assert.equal(fracturePreview.nextIntent,'charge');
const fracture=playTurn(nextFracture,'attack');
assert.equal(fracture.phaseStart,fracture.turn);
assert.equal(enemyPhase(fracture).index,2);
assert.equal(enemyShield(fracture),null);
assert.equal(turnOutcome(fracture,'attack').incoming,Math.ceil(fracture.enemy.attack*1.15*1.6));
assert.ok(fracture.log.includes('Fracture'));
const skipped=playTurn({...sovereign,spell:sovereign.enemy.hp-threshold(sovereign,30)},'spell');
assert.equal(enemyPhase(skipped).index,2);
assert.equal(skipped.phaseStart,skipped.turn);
const lethal=turnOutcome({...sovereign,spell:sovereign.enemy.hp},'spell');
assert.equal(lethal.changesPhase,false);
assert.equal(lethal.incoming,0);
for(let rank=0;rank<30;rank++){
 let b=createBattle(advanced,rank);
 for(let turn=0;turn<30&&b.status==='active';turn++){
  const action=b.energy>=2?'spell':'attack';
  const outcome=turnOutcome(b,action),next=playTurn(b,action);
  assert.equal(next.enemyHp,Math.max(0,b.enemyHp-outcome.damage));
  assert.equal(next.hp,Math.max(0,b.hp-outcome.incoming));
  assert.equal(next.energy,outcome.energy);
  if(next.status==='active')assert.equal(intent(next),outcome.nextIntent);
  b=next;
 }
}
console.log('Protections et phases vérifiées');

// Chantier 05 : trois styles rares peuvent terminer la saison, sans Signature.
const bossSolutions=[
 ['spell','attack','guard','spell','guard','guard','spell','guard','guard','spell','attack'],
 ['spell','guard','guard','guard','spell','spell','guard','guard','spell','guard','guard','spell','guard','guard','spell','spell'],
 ['spell','attack','guard','spell','attack','guard','spell','attack'],
];
for(const [i,ids] of teams.entries()){
 const team=ids.map(id=>CARDS.find(card=>card.id===id));
 assert.equal(playSequence(team,29,bossSolutions[i]).status,'win','Profil rare viable : '+i);
}
assert.equal(enemyShield(createBattle(advanced,26)),'attack');
assert.equal(enemyShield(createBattle(advanced,26),1),null);

// v1.02 chantier 01 — conservation des sauvegardes et suivi des combats.

import {emptyConfrontationProgress,restoreConfrontationProgress,confrontationId,recordConfrontationResult,confrontationReward,FIRST_VICTORY_MULTIPLIER} from '../src/confrontation-progress.js';
import {GAME_SAVE_KEY,validateSaveState,createBackup,decodeBackup,installImportedSave,restorePreviousSave} from '../src/save-backup.js';
import {parseStoredSave,createSaveSession} from '../src/save-session.js';
import {isPristine,stateHash} from '../src/cloud-save.js';
import {webcrypto} from 'node:crypto';
{

const oldSave={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{1:1},shiny:{}};
const ids=[1,2,72];
const blank=emptyConfrontationProgress();
assert.deepEqual(restoreConfrontationProgress(undefined),blank);
assert.deepEqual(blank,{vestiges:0,earned:0,spent:0,opponents:{}});
assert.equal(new Set(Array.from({length:30},(_,i)=>confrontationId(i))).size,30);
assert.throws(()=>confrontationId(30));
assert.throws(()=>confrontationId(-1));
const id=confrontationId(0);
const first=recordConfrontationResult(blank,id,'active','win');
assert.equal(first.opponents[id].wins,1);
assert.deepEqual(blank.opponents,{});
assert.equal(recordConfrontationResult(first,id,'win','win'),first);
assert.equal(recordConfrontationResult(first,id,'active','active'),first);
assert.equal(recordConfrontationResult(first,id,'active','abandon'),first);
const defeated=recordConfrontationResult(first,id,'active','loss');
assert.deepEqual(defeated.opponents[id],{wins:1,losses:1});
assert.equal(defeated.vestiges,3);
const newSave={...oldSave,confrontations:defeated};
assert.deepEqual(parseStoredSave(JSON.stringify(oldSave),ids),oldSave);
assert.deepEqual(parseStoredSave(JSON.stringify(newSave),ids),newSave);
assert.equal(validateSaveState(newSave,ids).vestiges,3);
assert.throws(()=>validateSaveState({...oldSave,confrontations:{...blank,vestiges:2}},ids));
assert.throws(()=>validateSaveState({...oldSave,confrontations:{...blank,vestiges:-1,earned:-1}},ids));
assert.throws(()=>validateSaveState({...oldSave,confrontations:{...blank,opponents:{unknown:{wins:1,losses:0}}}},ids));
assert.throws(()=>validateSaveState({...oldSave,confrontations:{...blank,opponents:{[id]:{wins:0,losses:0}}}},ids));
assert.throws(()=>restoreConfrontationProgress(null));
const cloned=restoreConfrontationProgress(defeated);
cloned.opponents[id].wins=3;
assert.equal(defeated.opponents[id].wins,1);
assert.equal(isPristine({...oldSave,owned:{},confrontations:blank}),true);
assert.equal(isPristine({...oldSave,owned:{},confrontations:defeated}),false);
const map=new Map([[GAME_SAVE_KEY,JSON.stringify(oldSave)]]);
const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const save=createSaveSession(()=>storage,ids);
save.write(newSave);
assert.deepEqual(JSON.parse(storage.getItem(GAME_SAVE_KEY)),newSave);
installImportedSave(storage,oldSave);
assert.deepEqual(JSON.parse(storage.getItem(GAME_SAVE_KEY)),oldSave);
restorePreviousSave(storage);
assert.deepEqual(JSON.parse(storage.getItem(GAME_SAVE_KEY)),newSave);

const exported=await createBackup(newSave,ids,webcrypto);
assert.deepEqual((await decodeBackup(exported,ids,webcrypto)).state,newSave);
const legacyExport=await createBackup(oldSave,ids,webcrypto);
assert.deepEqual((await decodeBackup(legacyExport,ids,webcrypto)).state,oldSave);
assert.equal(await stateHash(oldSave,webcrypto),await stateHash({...oldSave,confrontations:blank},webcrypto));
assert.notEqual(await stateHash(oldSave,webcrypto),await stateHash(newSave,webcrypto));
console.log('Fondations Vestiges : sauvegardes, migration et transitions vérifiées');
}

 // Chantier 02 — distribution des Vestiges, 30 rangs et sauvegarde atomique.
 {
 const grid=[1,1,1,1,1,2,2,2,2,3,4,5,5,6,6,7,8,8,9,12,15,16,18,20,22,25,27,30,35,60];
 let progress=emptyConfrontationProgress();
 assert.equal(FIRST_VICTORY_MULTIPLIER,3);
 for(let rank=0;rank<30;rank++){
  const id=confrontationId(rank),base=grid[rank];
  const preview=confrontationReward(progress,id);
  assert.deepEqual(preview,{base,firstVictory:true,total:base*3,bonus:base*2});
  const old=progress,previous=old.vestiges;
  progress=recordConfrontationResult(old,id,'active','win');
  assert.equal(progress.vestiges-previous,base*3);
  assert.equal(progress.earned,progress.vestiges);
  assert.equal(progress.spent,0);
  assert.equal(progress.opponents[id].wins,1);
  assert.equal(old.opponents[id],undefined);
  assert.equal(recordConfrontationResult(progress,id,'win','win'),progress);
  assert.equal(recordConfrontationResult(progress,id,'win','loss'),progress);
  assert.deepEqual(confrontationReward(progress,id),{base,firstVictory:false,total:base,bonus:0});
 }
 assert.equal(progress.vestiges,1062);
 for(let rank=0;rank<30;rank++){
  const id=confrontationId(rank),before=progress.vestiges;
  progress=recordConfrontationResult(progress,id,'active','loss');
  assert.equal(progress.vestiges,before);
  assert.equal(progress.opponents[id].losses,1);
  assert.equal(recordConfrontationResult(progress,id,'active','abandon'),progress);
  const restored=restoreConfrontationProgress(JSON.parse(JSON.stringify(progress)));
  progress=recordConfrontationResult(restored,id,'active','win');
  assert.equal(progress.vestiges-before,grid[rank]);
  assert.equal(progress.opponents[id].wins,2);
 }
 assert.equal(progress.vestiges,1416);
 assert.equal(progress.earned,1416);
 assert.equal(progress.spent,0);
 assert.throws(()=>confrontationReward(progress,'marches-de-verre/ascension/1'));
 const capped={...emptyConfrontationProgress(),vestiges:999999997,earned:999999997};
 const id=confrontationId(29);
 const last=recordConfrontationResult(capped,id,'active','win');
 assert.equal(last.vestiges,999999998);
 assert.equal(last.earned,999999998);
 assert.equal(recordConfrontationResult(last,id,'active','win').vestiges,999999998);
 const paid={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{1:1},shiny:{},confrontations:progress};
 assert.equal(validateSaveState(paid,[1]).vestiges,1416);
 const exported=await createBackup(paid,[1],webcrypto);
 const decoded=(await decodeBackup(exported,[1],webcrypto)).state;
 assert.deepEqual(decoded,paid);
 assert.equal(confrontationReward(decoded.confrontations,confrontationId(29)).total,60);
 assert.equal(decoded.coins,300);
 assert.equal(decoded.dust,0);
 console.log('Économie Vestiges : 30 rangs, 1062 premières victoires, 354 répétitions, sauvegarde vérifiés');
 }

// Chantier 04 : aucun achat réel avant disponibilité des récompenses.
import {SANCTUARY_CATALOG,sanctuaryOffer,purchaseSanctuaryReward,sanctuaryStats,cardBack,equipCardBack} from '../src/sanctuary.js';
{
 const p={...emptyConfrontationProgress(),vestiges:250,earned:250};
 const inactive=SANCTUARY_CATALOG.map(x=>({...x,enabled:false}));
 assert.equal(sanctuaryOffer(p,'dos-01',inactive).status,'locked');
 assert.equal(purchaseSanctuaryReward(p,'dos-01',inactive).progress,p);
 assert.equal(purchaseSanctuaryReward(p,'unknown').reason,'unknown');
 const active=SANCTUARY_CATALOG.map(x=>({...x,enabled:true}));
 assert.equal(purchaseSanctuaryReward(emptyConfrontationProgress(),'dos-01',active).reason,'funds');
 const condition=active.map(x=>({...x,minWins:1}));
 assert.equal(purchaseSanctuaryReward(p,'dos-01',condition).reason,'condition');
 const acquired=purchaseSanctuaryReward(p,'dos-01',active);
 assert.equal(acquired.ok,true);
 assert.equal(acquired.progress.vestiges,150);
 assert.equal(acquired.progress.spent,100);
 assert.equal(acquired.progress.earned,250);
 assert.equal(acquired.progress.unlocks['dos-01'],100);
 assert.equal(p.vestiges,250);
 assert.equal(purchaseSanctuaryReward(acquired.progress,'dos-01',active).reason,'owned');
 assert.equal(sanctuaryStats(acquired.progress).spent,100);
 const restored=restoreConfrontationProgress(acquired.progress);
 assert.deepEqual(restored,acquired.progress);
 assert.notEqual(restored.unlocks,acquired.progress.unlocks);
 assert.throws(()=>restoreConfrontationProgress({...restored,unlocks:{'dos-01':101}}));
 assert.throws(()=>restoreConfrontationProgress({...restored,unlocks:{unknown:1}}));
 const state={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{1:1},shiny:{},confrontations:restored};
 assert.deepEqual((await decodeBackup(await createBackup(state,[1],webcrypto),[1],webcrypto)).state,state);
 console.log('Sanctuaire : achats verrouillés, acquisition atomique et sauvegarde vérifiés');
}

{
 const fresh=emptyConfrontationProgress();
 assert.equal(cardBack(fresh).id,'original');
 assert.equal(equipCardBack(fresh,'dos-01'),fresh);
 let p={...fresh,vestiges:1150,earned:1150};
 for(const item of SANCTUARY_CATALOG.filter(x=>x.group==='backs')){
  const before=p.vestiges,r=purchaseSanctuaryReward(p,item.id);
  assert.equal(r.ok,true);
  p=r.progress;
  assert.equal(p.vestiges,before-item.cost);
  p=equipCardBack(p,item.id);
  assert.equal(cardBack(p).art,item.art);
  assert.equal(purchaseSanctuaryReward(p,item.id).reason,'owned');
  assert.equal(restoreConfrontationProgress(p).activeBack,item.id);
 }
 assert.equal(p.vestiges,0);
 assert.equal(p.spent,1150);
 assert.throws(()=>restoreConfrontationProgress({...fresh,activeBack:'dos-01'}));
 assert.throws(()=>restoreConfrontationProgress({...p,activeBack:'unknown'}));
 const save={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{1:1},shiny:{},confrontations:p};
 const decoded=(await decodeBackup(await createBackup(save,[1],webcrypto),[1],webcrypto)).state;
 assert.equal(cardBack(decoded.confrontations).id,'dos-04');
 p=equipCardBack(p,'original');
 assert.equal(cardBack(p).id,'original');
 assert.equal(p.spent,1150);
 assert.equal(Object.keys(p.unlocks).length,4);
 console.log('Dos de cartes : acquisitions, sélection et sauvegardes vérifiées');
}

import {sanctuaryTitle,equipSanctuaryTitle,openSanctuaryReliquary} from '../src/sanctuary.js';
import {BOOSTER_REGISTRY} from '../src/collection-data.js';
{
 const fresh={...emptyConfrontationProgress(),vestiges:2000,earned:2000};
 let p=fresh;
 for(const t of SANCTUARY_CATALOG.filter(x=>x.group==='titles')){
  assert.equal(purchaseSanctuaryReward(p,t.id).reason,t.minWins>RELEASED_CONFRONTATION_COUNT?'locked':'condition');
  const r=purchaseSanctuaryReward(p,t.id,SANCTUARY_CATALOG,{sandbox:true});assert.equal(r.ok,true);
  p=r.progress;p=equipSanctuaryTitle(p,t.id);assert.equal(sanctuaryTitle(p).id,t.id);
  assert.equal(restoreConfrontationProgress(p).activeTitle,t.id);
  assert.equal(purchaseSanctuaryReward(p,t.id).reason,'owned');
 }
 assert.equal(p.spent,1400);assert.equal(equipSanctuaryTitle(fresh,'title-01'),fresh);
 assert.throws(()=>restoreConfrontationProgress({...fresh,activeTitle:'title-01'}));
 assert.equal(sanctuaryTitle(equipSanctuaryTitle(p,null)),null);
 const state={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{},shiny:{},finishCounts:{normal:{},chromatic:{},holographic:{},calligraphic:{},aetheric:{}},goalId:null,titleId:null,confrontations:p};
 let s=state;
 for(const item of SANCTUARY_CATALOG.filter(x=>x.group==='reliquaries')){
  assert.equal(purchaseSanctuaryReward(s.confrontations,item.id).reason,'reliquary');
  assert.equal(openSanctuaryReliquary(s,item.id,BOOSTER_REGISTRY).reason,'condition');
  const result=openSanctuaryReliquary(s,item.id,BOOSTER_REGISTRY,{sandbox:true,rng:()=>0});
  assert.equal(result.ok,true);assert.equal(result.cards.length,3);assert.equal(new Set(result.cards.map(x=>x.id)).size,3);
  assert.ok(result.cards.every(x=>x.id!==72&&x.isNew&&BOOSTER_REGISTRY.get(item.collection).pool.some(c=>c.id===x.id)));
  s=result.state;assert.equal(openSanctuaryReliquary(s,item.id,BOOSTER_REGISTRY,{sandbox:true}).reason,'owned');
 }
 assert.equal(Object.keys(s.owned).length,9);assert.equal(s.confrontations.spent,1750);assert.equal(s.coins,300);assert.equal(s.dust,0);
 const ids=[...BOOSTER_REGISTRY.values()].flatMap(x=>x.pool.map(c=>c.id));
 assert.deepEqual((await decodeBackup(await createBackup(s,ids,webcrypto),ids,webcrypto)).state,s);
 console.log('Chantier 07 : titres, reliquaires, conditions, protection Signature, sauvegarde vérifiés');
}

import {confrontationArchives,releasedConfrontationArchives,CONFRONTATION_ACHIEVEMENTS,confrontationAchievementProgress} from '../src/confrontation-archives.js';

{
 const id=confrontationId(0),fresh=emptyConfrontationProgress();
 assert.equal(confrontationArchives(fresh).rate,null);
 assert.equal(confrontationArchives(fresh).highest,null);
 assert.equal(confrontationArchives(fresh).remaining,30);
 let p=recordConfrontationResult(fresh,id,'active','win');
 assert.equal(confrontationArchives(p).groups[0].opponents[0].bestTurns,null);
 p=recordConfrontationResult(p,id,'active','win',{turns:6,hp:50,maxHealth:100});
 p=recordConfrontationResult(p,id,'active','win',{turns:3,hp:25,maxHealth:100});
 p=recordConfrontationResult(p,id,'active','win',{turns:5,hp:99,maxHealth:100});
 p=recordConfrontationResult(p,id,'active','loss');
 assert.equal(p.opponents[id].bestTurns,3);
 assert.equal(p.opponents[id].bestGuard,99);
 assert.equal(confrontationArchives(p).rate,80);
 assert.equal(confrontationArchives(p).groups[0].remaining,9);
 assert.equal(confrontationArchives(p).groups[1].rate,null);
 assert.equal(confrontationArchives(p).highest,0);
 assert.equal(recordConfrontationResult(p,id,'win','win',{turns:1,hp:100,maxHealth:100}),p);
 assert.equal(recordConfrontationResult(p,id,'active','abandon'),p);
 assert.throws(()=>recordConfrontationResult(p,id,'active','win',{turns:0,hp:100,maxHealth:100}));
 assert.throws(()=>restoreConfrontationProgress({...p,opponents:{[id]:{wins:0,losses:1,bestTurns:1,bestGuard:100}}}));
 assert.throws(()=>restoreConfrontationProgress({...p,opponents:{[id]:{wins:1,losses:0,bestTurns:0,bestGuard:100}}}));
 assert.throws(()=>restoreConfrontationProgress({...p,opponents:{[id]:{wins:1,losses:0,bestTurns:1,bestGuard:101}}}));
 assert.throws(()=>restoreConfrontationProgress({...p,opponents:{[id]:{wins:1,losses:0,bestTurns:1}}}));
 for(let i=1;i<30;i++)p=recordConfrontationResult(p,confrontationId(i),'active','win',{turns:i+1,hp:60,maxHealth:100});
 const a=confrontationArchives(p);
 assert.equal(a.defeated,30);assert.equal(a.remaining,0);assert.equal(a.highest,29);assert.equal(a.wins,33);assert.equal(a.losses,1);
  assert.equal(sanctuaryOffer(p,'title-03').status,'locked');
  assert.equal(sanctuaryOffer(p,'title-04').status,'locked');
  const published=releasedConfrontationArchives(p);
  assert.equal(published.groups.length,1);assert.equal(published.defeated,10);assert.equal(published.remaining,0);assert.equal(published.highest,9);assert.equal(published.balance,a.balance);
 assert.ok(a.groups.every(g=>g.defeated===10));
 assert.equal(a.earned,p.earned);assert.equal(a.balance,p.vestiges);
 for(const achievement of CONFRONTATION_ACHIEVEMENTS)assert.equal(confrontationAchievementProgress(achievement.id,p).current,achievement.target);

 const save={coins:300,dust:0,wins:0,earned:0,opened:0,owned:{1:1},shiny:{},confrontations:p};
 const restored=(await decodeBackup(await createBackup(save,[1],webcrypto),[1],webcrypto)).state;
 assert.deepEqual(restored,save);assert.deepEqual(confrontationArchives(restored.confrontations),a);
 console.log('Chantier 08 : archives, records historiques, taux et six succès vérifiés');
}

// Chantier 10 : illustrations validées, intègres et réservés aux rangs jouables.
import {confrontationArtworkPath as pilotArtworkPath,confrontationArtworks as pilotArtworkRegistry} from '../src/confrontation-art.js';
import {readFileSync as readPilotArtwork} from 'node:fs';
import {createHash as createPilotHash} from 'node:crypto';
{
 const expected=[[0,"confrontations/marches-de-verre/initiation-01.png","997f6523971728c2580857b61ad0939f1591d271"],[1,"confrontations/marches-de-verre/initiation-02.png","1d2f6cef14636366c89a269518c75fd2f2cc434d"],[2,"confrontations/marches-de-verre/initiation-03.png","b1e32a8592f1157cf902c82ef0aa34d21db70271"],[3,"confrontations/marches-de-verre/initiation-04.png","e931e9c3e76a8d9220e39837769288eaf6f26cb7"],[4,"confrontations/marches-de-verre/initiation-05.png","8b4c211ea3ff35b45ba567b667e5a5a222086c21"],[5,"confrontations/marches-de-verre/initiation-06.png","fcc9a60c84693fcf9d9968b230dd0e6357b5f134"],[6,"confrontations/marches-de-verre/initiation-07.png","3682ae96d02c3db3fecb6025536a4f044fb339c2"],[7,"confrontations/marches-de-verre/initiation-08.png","f5220ca0846e47774c23df0500dec0936af632eb"],[8,"confrontations/marches-de-verre/initiation-09.png","bc0a0e4b33d7c45e0c5248db7e5c99441ad01f37"],[9,"confrontations/marches-de-verre/initiation-10.png","8136ba80b19d8f696f85ba7362546c597868b023"],[10,"confrontations/marches-de-verre/aventure-01.png","bec7d50d60627a4e4f5c6e2c1dba7ffeffc84b6e"],[13,"confrontations/marches-de-verre/aventure-04.png","b8742e1c0d7574901706bf5d130367079ef34585"],[29,"confrontations/marches-de-verre/maitrise-10.png","9e5d08719cfa84225acc70065100618010d9b036"]];
 assert.equal(Object.keys(pilotArtworkRegistry).length,13);
 for(const [rank,file,sha] of expected){
  assert.equal(pilotArtworkPath(rank),file);
  const bytes=readPilotArtwork(new URL('../assets/'+file,import.meta.url));
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1536);
  assert.equal(bytes.readUInt32BE(20),1024);
  assert.equal(createPilotHash('sha1').update('blob '+bytes.length+'\\0'.replace('\\0','\0')).update(bytes).digest('hex'),sha);
 }
 for(let rank=0;rank<40;rank++)if(![0,1,2,3,4,5,6,7,8,9,10,13,29].includes(rank))assert.equal(pilotArtworkPath(rank),null);
 assert.equal(pilotArtworkPath(-1),null);
 assert.equal(pilotArtworkPath(1.5),null);
}
