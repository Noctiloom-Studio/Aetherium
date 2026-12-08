// Sanctuaire : catalogue de récompenses persistantes. Les dos sont purement cosmétiques.
import {RELEASED_CONFRONTATION_COUNT} from './confrontation-engine.js';
export const SANCTUARY_TABS=Object.freeze([['rewards','Récompenses'],['astral','Aethérique'],['titles','Titres'],['archives','Archives']].map(Object.freeze));
export const SANCTUARY_CATALOG=Object.freeze([
 {id:'dos-01',group:'backs',name:'Sceau des Vestiges',cost:100,enabled:true,minWins:0,art:'aetherium-back-vestiges.webp'},
 {id:'dos-02',group:'backs',name:'Jardins suspendus',cost:200,enabled:true,minWins:0,art:'aetherium-back-jardins.webp'},
 {id:'dos-03',group:'backs',name:'Éclipse des Marches',cost:350,enabled:true,minWins:0,art:'aetherium-back-eclipse.webp'},
 {id:'dos-04',group:'backs',name:'Flamme des Arcanes',cost:500,enabled:true,minWins:0,art:'aetherium-back-flamme.webp'},
 {id:'title-01',group:'titles',name:'Gardien du Seuil',cost:150,enabled:true,minWins:5},
 {id:'title-02',group:'titles',name:'Briseur de Reflets',cost:250,enabled:true,minWins:10},
 {id:'title-03',group:'titles',name:'Héritier du Verre',cost:400,enabled:true,minWins:20},
 {id:'title-04',group:'titles',name:'Vainqueur des Marches',cost:600,enabled:true,minWins:30},
 {id:'relic-01',group:'reliquaries',name:'Reliquaire des Origines',cost:50,enabled:true,minWins:1,collection:'origines'},
 {id:'relic-02',group:'reliquaries',name:'Reliquaire des Reflets',cost:100,enabled:true,minWins:5,collection:'reflets-brises'},
 {id:'relic-03',group:'reliquaries',name:'Reliquaire du Verre',cost:200,enabled:true,minWins:10,collection:'au-dela-du-verre'}
].map(Object.freeze));
const ids=new Set(SANCTUARY_CATALOG.map(x=>x.id));
export function validateSanctuaryUnlocks(unlocks,spent){
 if(!unlocks||typeof unlocks!=='object'||Array.isArray(unlocks))throw Error('Acquisitions du Sanctuaire invalides.');
 let total=0;
 for(const [id,price] of Object.entries(unlocks)){
  if(!ids.has(id)||!Number.isSafeInteger(price)||price<1||price>999999998)throw Error('Acquisition du Sanctuaire invalide.');
  total+=price;
 }
 if(total>spent)throw Error('Dépenses du Sanctuaire incohérentes.');
}
export function sanctuaryStats(progress){
 const results=Object.values(progress.opponents);
 return {defeated:results.filter(x=>x.wins>0).length,wins:results.reduce((n,x)=>n+x.wins,0),losses:results.reduce((n,x)=>n+x.losses,0),earned:progress.earned,spent:progress.spent};
}
export function sanctuaryOffer(progress,id,catalog=SANCTUARY_CATALOG,{sandbox=false}={}){
 const item=catalog.find(x=>x.id===id);
 if(!item||!ids.has(id))return {status:'unknown',item:null};
 if(Object.hasOwn(progress.unlocks??{},id))return {status:'owned',item};
 if(!item.enabled||!Number.isSafeInteger(item.cost)||item.cost<1)return {status:'locked',item};
 if(!sandbox&&item.minWins>RELEASED_CONFRONTATION_COUNT)return {status:'locked',item};
 if(!sandbox&&sanctuaryStats(progress).defeated<item.minWins)return {status:'condition',item};
 if(progress.vestiges<item.cost)return {status:'funds',item};
 return {status:'available',item};
}
function debitSanctuaryReward(progress,id,catalog=SANCTUARY_CATALOG,options){
 const offer=sanctuaryOffer(progress,id,catalog,options);
 if(offer.status!=='available')return {ok:false,reason:offer.status,progress};
 const cost=offer.item.cost;
 const next={...progress,vestiges:progress.vestiges-cost,spent:progress.spent+cost,unlocks:{...progress.unlocks,[id]:cost}};
 validateSanctuaryUnlocks(next.unlocks,next.spent);
 return {ok:true,progress:next,cost};
}

export const ORIGINAL_BACK=Object.freeze({id:'original',name:'Dos original',art:'aetherium-back-original-v3.webp'});
export function cardBack(progress){
 const id=progress.activeBack;
 return (Object.hasOwn(progress.unlocks??{},id)&&SANCTUARY_CATALOG.find(x=>x.id===id&&x.group==='backs'))||ORIGINAL_BACK;
}
export function equipCardBack(progress,id){
 if(id==='original'){if(!progress.activeBack)return progress;const {activeBack,...rest}=progress;return rest;}
 if(!Object.hasOwn(progress.unlocks??{},id)||!SANCTUARY_CATALOG.some(x=>x.id===id&&x.group==='backs'))return progress;
 if(progress.activeBack===id)return progress;
 return {...progress,activeBack:id};
}
export function validateActiveBack(progress){
 if(Object.hasOwn(progress,'activeBack')&&(typeof progress.activeBack!=='string'||cardBack(progress).id!==progress.activeBack||progress.activeBack==='original'))throw Error('Dos de carte non possédé.');
}

export function purchaseSanctuaryReward(progress,id,catalog=SANCTUARY_CATALOG,options){
 if(SANCTUARY_CATALOG.some(x=>x.id===id&&x.group==='reliquaries'))return {ok:false,reason:'reliquary',progress};
 return debitSanctuaryReward(progress,id,catalog,options);
}
export function sanctuaryTitle(progress){
 return SANCTUARY_CATALOG.find(x=>x.group==='titles'&&x.id===progress.activeTitle&&Object.hasOwn(progress.unlocks??{},x.id))??null;
}
export function equipSanctuaryTitle(progress,id){
 if(id===null||progress.activeTitle===id){if(!progress.activeTitle)return progress;const {activeTitle,...rest}=progress;return rest}
 if(!SANCTUARY_CATALOG.some(x=>x.id===id&&x.group==='titles')||!Object.hasOwn(progress.unlocks??{},id))return progress;
 return {...progress,activeTitle:id};
}
export function validateActiveTitle(progress){
 if(Object.hasOwn(progress,'activeTitle')&&!sanctuaryTitle(progress))throw Error('Titre du Sanctuaire non possédé.');
}
// Trois cartes Normales distinctes, prioritairement non découvertes. Le pool
// officiel de booster exclut les Signatures et toutes les cartes non publiées.
export function openSanctuaryReliquary(state,id,registry,{sandbox=false,rng=Math.random}={}){
 const item=SANCTUARY_CATALOG.find(x=>x.group==='reliquaries'&&x.id===id);
 if(!item)return {ok:false,reason:'unknown',state};
 const pool=registry.get(item.collection)?.pool?.filter(c=>c.signature!==true&&c.id!==72&&c.boosterEligible!==false&&(state.owned[c.id]??0)<999999)??[];
 if(pool.length<3)return {ok:false,reason:'limit',state};
 const paid=debitSanctuaryReward(state.confrontations,id,SANCTUARY_CATALOG,{sandbox});
 if(!paid.ok)return {ok:false,reason:paid.reason,state};
 const remaining=[...pool],owned={...state.owned},normal={...state.finishCounts.normal},cards=[];
 for(let i=0;i<3;i++){
  const missing=remaining.filter(c=>!owned[c.id]),choices=missing.length?missing:remaining;
  const r=rng();if(!Number.isFinite(r)||r<0||r>=1)return {ok:false,reason:'rng',state};
  const card=choices[Math.floor(r*choices.length)];
  remaining.splice(remaining.indexOf(card),1);
  cards.push({id:card.id,isNew:!owned[card.id]});
  owned[card.id]=(owned[card.id]??0)+1;normal[card.id]=(normal[card.id]??0)+1;
 }
 return {ok:true,cards,state:{...state,owned,finishCounts:{...state.finishCounts,normal},goalId:owned[state.goalId]?null:state.goalId,confrontations:paid.progress}};
}
