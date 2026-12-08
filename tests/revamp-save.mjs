import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {CARDS} from '../src/collection-data.js';
import {createSaveSession} from '../src/save-session.js';
import {GAME_SAVE_KEY,PREVIOUS_SAVE_KEY,createBackup,decodeBackup,validateSaveState,installImportedSave,restorePreviousSave} from '../src/save-backup.js';
import {loadHistoricalState} from '../src/historical-state.js';
const ids=CARDS.map(c=>c.id);
const mem=new Map();
const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
const legacy={coins:485,dust:70,owned:{1:3,7:2,22:1},shiny:{7:true,22:true},wins:42,earned:1580,opened:18,goalId:4,difficulty:'maitrise',trialStats:[{wins:4,bestScore:100,bestMode:'maitrise'}],trialRecords:[{maitrise:{wins:1,bestScore:100,lastScore:100,bestMetric:0}}],collectionMilestones:{'marches-de-verre/origines':[6]},recentFinds:[{id:22,kind:'chromatic'}],alchemyKnown:[0,2,15],titleId:0,expedition:{route:'verriers',step:1,mode:'maitrise',armed:false,completedRoutes:[]}};
mem.set(GAME_SAVE_KEY,JSON.stringify(legacy));const first=createSaveSession(()=>storage,ids);
const loaded=loadHistoricalState(first);
for(const key of ['coins','dust','owned','shiny','wins','earned','opened','goalId','difficulty','collectionMilestones','recentFinds','alchemyKnown','titleId','expedition'])assert.deepEqual(loaded[key],legacy[key],key);
assert.equal(loaded.finishCounts.chromatic[7],1);assert.equal(loaded.finishCounts.normal[7],1);assert.equal(loaded.finishCounts.normal[1],3);
validateSaveState(loaded,ids);first.write(loaded);
const exact=structuredClone(loaded);exact.finishCounts.normal[1]=1;exact.finishCounts.holographic[1]=1;exact.finishCounts.calligraphic[1]=1;
const exported=await createBackup(exact,ids,webcrypto);const parsed=await decodeBackup(exported,ids,webcrypto);
assert.deepEqual(parsed.state,exact);installImportedSave(storage,parsed.state);
assert.deepEqual(loadHistoricalState(createSaveSession(()=>storage,ids)),exact);
assert.throws(()=>first.write(loaded),/autre onglet/);
restorePreviousSave(storage);assert.deepEqual(JSON.parse(mem.get(GAME_SAVE_KEY)),loaded);
assert.equal(mem.has(PREVIOUS_SAVE_KEY),false);
const corrupt='{cassé';mem.set(GAME_SAVE_KEY,corrupt);
const damaged=createSaveSession(()=>storage,ids);assert.throws(()=>damaged.write(loadHistoricalState(damaged)),/illisible/);
assert.equal(mem.get(GAME_SAVE_KEY),corrupt);
console.log('Chargeur historique, inventaires, export, restauration et protection vérifiés');

import {isDevSandbox,seedDevSandbox,SANDBOX_BUDGET} from '../src/dev-sandbox.js';
{
 const original=loadHistoricalState({rawState:null,block(){}});
 const snapshot=structuredClone(original);
 const sandbox=seedDevSandbox(original,ids);
 assert.deepEqual(original,snapshot);
 assert.equal(Object.keys(sandbox.owned).length,72);
 assert.equal(Object.keys(sandbox.finishCounts.normal).length,72);
 assert.ok(ids.every(id=>sandbox.owned[id]===1&&sandbox.finishCounts.normal[id]===1));
 assert.equal(sandbox.coins,SANDBOX_BUDGET);assert.equal(sandbox.dust,SANDBOX_BUDGET);assert.equal(sandbox.confrontations.vestiges,SANDBOX_BUDGET);
 validateSaveState(sandbox,ids);
 sandbox.confrontations={...sandbox.confrontations,vestiges:SANDBOX_BUDGET-100,spent:100,unlocks:{'dos-01':100},activeBack:'dos-01'};
 const refill=seedDevSandbox(sandbox,ids);
 assert.equal(refill.confrontations.vestiges,SANDBOX_BUDGET);
 assert.equal(refill.confrontations.earned,SANDBOX_BUDGET+100);
 assert.equal(refill.confrontations.activeBack,'dos-01');
 validateSaveState(refill,ids);
 assert.deepEqual(seedDevSandbox(refill,ids),refill);
 assert.equal(isDevSandbox(new URL('https://raw.githack.com/Noctiloom-Studio/Aetherium/dev/index.html?sandbox=1')),true);
 assert.equal(isDevSandbox(new URL('https://raw.githack.com/Noctiloom-Studio/Aetherium/dev/index.html')),false);
 assert.equal(isDevSandbox(new URL('https://raw.githack.com/Noctiloom-Studio/Aetherium/main/index.html?sandbox=1')),false);
 assert.equal(isDevSandbox(new URL('https://noctiloom-studio.github.io/Aetherium/?sandbox=1')),false);
 assert.equal(isDevSandbox(null),false);
 console.log('Sandbox DEV : collection normale complète, recharge et isolement vérifiés');
}

import {aethericOffer,consecrateAetheric,AETHERIC_COST} from '../src/aetheric.js';
import {restoreFinishCounts,finishQuantity} from '../src/finishes.js';
{
 const initial=loadHistoricalState({rawState:null,block(){}});
 const state=seedDevSandbox(initial,ids);
 assert.equal(aethericOffer(state,15,ids),'locked');
 assert.equal(aethericOffer(state,15,ids,{sandbox:true}),'available');
 assert.equal(aethericOffer(state,100,ids,{sandbox:true}),'missing');
 const r=consecrateAetheric(state,15,ids,{sandbox:true});
 assert.equal(r.ok,true);
 assert.equal(r.state.owned[15],2);
 assert.equal(r.state.finishCounts.normal[15],1);
 assert.equal(r.state.finishCounts.aetheric[15],1);
 assert.equal(r.state.confrontations.vestiges,state.confrontations.vestiges-AETHERIC_COST);
 assert.equal(r.state.confrontations.spent,AETHERIC_COST);
 assert.equal(consecrateAetheric(r.state,15,ids,{sandbox:true}).reason,'owned');
 assert.equal(state.finishCounts.aetheric[15],undefined);
 validateSaveState(r.state,ids);
 const exported=await createBackup(r.state,ids,webcrypto);
 assert.deepEqual((await decodeBackup(exported,ids,webcrypto)).state,r.state);
 const historical={normal:{1:1},chromatic:{1:1},calligraphic:{1:1},holographic:{1:1}};
 const restored=restoreFinishCounts({1:4},{1:true},historical);
 assert.equal(restored.holographic[1],1);assert.equal(restored.calligraphic[1],1);
 assert.deepEqual(restored.aetheric,{});
 console.log('Aethérique : acquisition, inventaire et migrations vérifiés');
}

{
 const fresh=seedDevSandbox(loadHistoricalState({rawState:null,block(){}}),ids);
 let s=fresh;
 for(const id of ids){
  const r=consecrateAetheric(s,id,ids,{sandbox:true});assert.equal(r.ok,true);
  s=r.state;assert.equal(s.finishCounts.normal[id],1);assert.equal(s.finishCounts.aetheric[id],1);
  assert.equal(s.owned[id],2);
 }
 assert.equal(s.confrontations.spent,72000);
 assert.equal(s.confrontations.vestiges,fresh.confrontations.vestiges-72000);
 validateSaveState(s,ids);
 assert.deepEqual((await decodeBackup(await createBackup(s,ids,webcrypto),ids,webcrypto)).state,s);
 const legitimate={...fresh,confrontations:{...fresh.confrontations,opponents:{'marches-de-verre/maitrise/10':{wins:1,losses:0}}}};
 assert.equal(consecrateAetheric(legitimate,15,ids).reason,'locked');
 assert.equal(consecrateAetheric(legitimate,15,ids,{sandbox:true}).ok,true);
 const poor={...legitimate,confrontations:{...legitimate.confrontations,vestiges:999,earned:999}};
 assert.equal(consecrateAetheric(poor,15,ids).reason,'locked');
 assert.equal(consecrateAetheric(poor,15,ids,{sandbox:true}).reason,'funds');
 console.log('72 consécrations, conservation des normales, débit exact, export et conditions vérifiés');
}
