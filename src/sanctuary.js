// Sanctuaire : catalogue non consommable. Les entrées restent inactives
// jusqu'à l'intégration de leur récompense réelle (chantiers 05 à 07).
export const SANCTUARY_TABS=Object.freeze([['rewards','Récompenses'],['astral','Astrale'],['titles','Titres'],['archives','Archives']].map(Object.freeze));
export const SANCTUARY_CATALOG=Object.freeze([
 {id:'dos-01',group:'backs',name:'Dos de carte I',cost:100,enabled:false,minWins:0},
 {id:'dos-02',group:'backs',name:'Dos de carte II',cost:200,enabled:false,minWins:0},
 {id:'dos-03',group:'backs',name:'Dos de carte III',cost:350,enabled:false,minWins:0},
 {id:'dos-04',group:'backs',name:'Dos de carte IV',cost:500,enabled:false,minWins:0}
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
export function sanctuaryOffer(progress,id,catalog=SANCTUARY_CATALOG){
 const item=catalog.find(x=>x.id===id);
 if(!item||!ids.has(id))return {status:'unknown',item:null};
 if(Object.hasOwn(progress.unlocks??{},id))return {status:'owned',item};
 if(!item.enabled||!Number.isSafeInteger(item.cost)||item.cost<1)return {status:'locked',item};
 if(sanctuaryStats(progress).defeated<item.minWins)return {status:'condition',item};
 if(progress.vestiges<item.cost)return {status:'funds',item};
 return {status:'available',item};
}
export function purchaseSanctuaryReward(progress,id,catalog=SANCTUARY_CATALOG){
 const offer=sanctuaryOffer(progress,id,catalog);
 if(offer.status!=='available')return {ok:false,reason:offer.status,progress};
 const cost=offer.item.cost;
 const next={...progress,vestiges:progress.vestiges-cost,spent:progress.spent+cost,unlocks:{...progress.unlocks,[id]:cost}};
 validateSanctuaryUnlocks(next.unlocks,next.spent);
 return {ok:true,progress:next,cost};
}
