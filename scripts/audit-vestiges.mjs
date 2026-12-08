import assert from 'node:assert/strict';
import {CARDS} from '../src/collection-data.js';
import {createBattle,turnOutcome,playTurn} from '../src/confrontation-engine.js';
import {confrontationId,confrontationReward,emptyConfrontationProgress,recordConfrontationResult} from '../src/confrontation-progress.js';
import {SANCTUARY_CATALOG} from '../src/sanctuary.js';
import {AETHERIC_COST} from '../src/aetheric.js';

// Reproductible : aucun temps humain mesuré. Les durées incluent l'hypothèse
// de navigation par tentative, chaque action et toutes les défaites.
const old=[1,1,1,2,2,2,3,3,3,5,3,3,4,4,5,5,6,6,7,15,7,8,9,10,11,12,13,14,15,30];
const grid=old.map((_,i)=>confrontationReward(emptyConfrontationProgress(),confrontationId(i)).base);
const tiers=['Initiation','Aventure','Maîtrise'];
const timing=[{name:'rapide',overhead:8,action:3},{name:'reference',overhead:15,action:5},{name:'posé',overhead:25,action:8}];
const types=['Héros','Créature','Sort','Artefact'];
const profiles=[['initiale',['common','uncommon']],['intermediaire',['uncommon','rare']],['avancee',['rare','epic','legendary']],['mixte',null]];
let seed=90826;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function choose(b){
 let best=-Infinity,choice='attack';
 for(const act of b.energy>=2?['attack','spell','guard']:['attack','guard']){
  const o=turnOutcome(b,act);
  if(o.damage>=b.enemyHp)return act;
  let score=o.damage-1.6*o.incoming+3*(o.energy-b.energy)+(o.nextBreach?Math.max(b.attack,b.spell)*.28:0);
  if(o.incoming>=b.hp)score-=10000;
  if(act==='guard'&&o.incoming===0&&o.energy===b.energy&&!o.nextBreach)score-=1000;
  if(score>best){best=score;choice=act;}
 }
 return choice;
}
const reports=[];
for(const [name,rarities] of profiles){
 const pools=types.map(t=>CARDS.filter(c=>c.type===t&&c.id!==72&&(!rarities||rarities.includes(c.rarity))));
 const samples=new Map;let attempts=0;
 while(samples.size<1000&&attempts++<20000){
  const t=pools.map(p=>p[Math.floor(rand()*p.length)]);
  samples.set(t.map(c=>c.id).join(),t);
 }
 assert.equal(samples.size,1000);
 const rows=grid.map((reward,i)=>{
  let wins=0,turns=0;
  for(const t of samples.values()){
   let b=createBattle(t,i),n=0;
   while(b.status==='active'&&n<60){b=playTurn(b,choose(b));n++;}
   turns+=n;if(b.status==='win')wins++;
  }
  return {rank:i+1,wins,turns};
 });
 for(const {name:pace,overhead,action} of timing){
  const values=rows.map(({rank,wins,turns})=>{
   const seconds=overhead*samples.size+action*turns;
   return {rank,wins,old:3600*old[rank-1]*wins/seconds,new:3600*grid[rank-1]*wins/seconds};
  });
  const best=tiers.map((tier,i)=>({tier,...values.slice(i*10,i*10+10).reduce((a,b)=>b.new>a.new?b:a)}));
  if(name==='initiale')assert.ok(best[1].new>best[0].new);
  if(name==='intermediaire'||name==='avancee'){
   assert.ok(best[2].new>best[1].new);
   assert.ok(best[2].new>2*best[0].new);
  }
  reports.push({name,pace,best,boss:values[29]});
 }
}
let first=emptyConfrontationProgress();
for(let i=0;i<30;i++)first=recordConfrontationResult(first,confrontationId(i),'active','win');
assert.equal(first.vestiges,1062);
for(let i=0;i<30;i++)first=recordConfrontationResult(first,confrontationId(i),'active','win');
assert.equal(first.vestiges,1416);
assert.equal(SANCTUARY_CATALOG.reduce((n,x)=>n+x.cost,0),2900);
assert.equal(AETHERIC_COST,1000);
console.log(JSON.stringify({simulations:120000,grid,timing,firstClear:1062,repeatClear:354,catalog:2900,aetheric:AETHERIC_COST,reports},null,2));
