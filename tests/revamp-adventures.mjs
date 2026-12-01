// Vérification des contrats des deux moteurs historiques, sans stockage ni interface.
import assert from 'node:assert/strict';
import {emptyExpedition,startExpedition,armExpedition,expeditionVictory,chooseFinaleVow,awardFinaleCard,EXPEDITION_ROUTES,FINALE_ID,canStartFinale} from '../src/expeditions.js';
import {createCircuitSession,ARCANE_CIRCUITS} from '../src/arcane-circuits.js';
let e=emptyExpedition();
assert.equal(canStartFinale(e),false);
assert.equal(startExpedition(e,FINALE_ID,'initiation').route,null);
for(const route of EXPEDITION_ROUTES.slice(0,3)){
 e=startExpedition(e,route.id,'initiation');
 for(const stage of route.stages){
  assert.equal(expeditionVictory(e,stage.game,'initiation').advanced,false);
  e=armExpedition(e);
  assert.equal(expeditionVictory(e,stage.game,'maitrise').advanced,false);
  const result=expeditionVictory(e,stage.game,'initiation');
  assert.equal(result.advanced,true);e=result.state;
 }
}
assert.equal(canStartFinale(e),true);
assert.notEqual(startExpedition(e,FINALE_ID,'maitrise').route,FINALE_ID);
const inventory={owned:{},shiny:{}};
for(const mode of ['initiation','maitrise']){
 e=startExpedition(e,FINALE_ID,mode);
 const finale=EXPEDITION_ROUTES.find(r=>r.id===FINALE_ID);
 for(let i=0;i<finale.stages.length;i++){
  if(i===3){assert.equal(armExpedition(e).armed,false);e=chooseFinaleVow(e,'ponts');}
  e=armExpedition(e);
  const result=expeditionVictory(e,finale.stages[i].game,mode);assert.equal(result.advanced,true);e=result.state;
  const award=awardFinaleCard(inventory,result);
  assert.equal(award.normal,i===3&&mode==='initiation');assert.equal(award.chromatic,i===3&&mode==='maitrise');
 }
}
assert.equal(inventory.owned[72],1);assert.equal(inventory.shiny[72],true);
const session=createCircuitSession();
for(const c of ARCANE_CIRCUITS){
 assert.equal(session.start(c.id),true);
 for(const game of c.games){
  assert.equal(session.victory(game,c.mode,100).advanced,false);
  assert.equal(session.arm(true),false);assert.equal(session.arm(),true);
  assert.equal(session.victory(game,c.mode,100,true).advanced,false);
  assert.equal(session.victory(game,c.mode,100).advanced,true);
 }
 assert.equal(session.view().finished,true);assert.equal(session.best(c.id),300);
 session.leave();
}
console.log('Contrats Expéditions et Circuits vérifiés');
