import assert from 'node:assert/strict';
import {CARDS} from '../src/collection-data.js';
import {enemies,stats,createBattle,enemyPhase,enemyShield,intent,playTurn,turnOutcome} from '../src/confrontation-engine.js';
const hero={type:'Héros',attack:20,health:25},spell={type:'Sort',attack:12,health:12};
assert.equal(enemies.length,40);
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
