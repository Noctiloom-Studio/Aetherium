import assert from 'node:assert/strict';
import {CARDS} from '../src/collection-data.js';
import {succesAcquis} from '../src/noctiloom-succes.js';
import {emptyTrialStats,recordTrialWin} from '../src/trial-progress.js';
import {emptyTrialRecords,recordPersonalBest} from '../src/trial-records.js';
import {earnedTrialTitles,toggleEquippedTitle} from '../src/trial-titles.js';
import {claimCollectionMilestone} from '../src/collection-milestones.js';
import {newFinishCounts} from '../src/finishes.js';
import {achievementPreviews} from '../src/achievement-preview-data.js';
const fresh={owned:{},shiny:{},finishCounts:newFinishCounts(),wins:0,earned:0,opened:0,trialStats:emptyTrialStats(),trialRecords:emptyTrialRecords(),collectionMilestones:{}};
assert.deepEqual(succesAcquis(CARDS,fresh),[]);
let trialStats=recordTrialWin(fresh.trialStats,0,'initiation',100),trialRecords=recordPersonalBest(fresh.trialRecords,0,'initiation',100,{errors:0});
assert.equal(earnedTrialTitles(trialStats,trialRecords)[0].earned,false);
assert.ok(succesAcquis(CARDS,{...fresh,wins:1,trialStats,trialRecords}).some(a=>a.id==='premiers-pas'));
trialStats=recordTrialWin(trialStats,0,'maitrise',100);trialRecords=recordPersonalBest(trialRecords,0,'maitrise',100,{errors:0});
assert.equal(earnedTrialTitles(trialStats,trialRecords)[0].earned,true);
assert.equal(toggleEquippedTitle(null,0,trialStats,trialRecords),0);
assert.equal(toggleEquippedTitle(0,1,trialStats,trialRecords),0);
assert.equal(toggleEquippedTitle(0,0,trialStats,trialRecords),null);
const owned=Object.fromEntries(CARDS.map(c=>[c.id,c.id===1?4:1])),counts=newFinishCounts();
for(const c of CARDS)counts.normal[c.id]=1;
for(const f of ['chromatic','holographic','calligraphic'])counts[f][1]=1;
delete counts.normal[72];counts.chromatic[72]=1;
let claims={};
for(const threshold of [6,12,18,24]){
 const r=claimCollectionMilestone({seasonId:'marches-de-verre',collectionId:'origines',threshold,cards:CARDS.filter(c=>c.id<=24),owned,claims});
 assert.equal(r.ok,true);claims=r.claims;
}
assert.equal(claimCollectionMilestone({seasonId:'marches-de-verre',collectionId:'origines',threshold:6,cards:CARDS.filter(c=>c.id<=24),owned,claims}).ok,false);
for(let i=1;i<5;i++){trialStats=recordTrialWin(trialStats,i,'maitrise',100);trialRecords=recordPersonalBest(trialRecords,i,'maitrise',100,[{}, {moves:8},{attempts:0},{hints:0},{errors:0}][i]);}
const complete={...fresh,owned,shiny:{1:true,72:true},finishCounts:counts,wins:100,earned:1000,opened:50,trialStats,trialRecords,collectionMilestones:claims,alchemyKnown:Array.from({length:20},(_,i)=>i),expedition:{route:null,step:0,mode:null,armed:false,completedRoutes:['verriers','veilleurs','traversee-reflets','dernier-accord']}};
assert.deepEqual(new Set(succesAcquis(CARDS,complete).map(a=>a.id)),new Set(achievementPreviews.map(a=>a.id)));
console.log('28 succès, titres et fragments vérifiés');
