// Sanctuaire : catalogue de récompenses persistantes. Les dos sont purement cosmétiques.
export const SANCTUARY_TABS=Object.freeze([['rewards','Récompenses'],['astral','Aethérique'],['titles','Titres'],['archives','Archives']].map(Object.freeze));
export const SANCTUARY_CATALOG=Object.freeze([
 {id:'dos-01',group:'backs',name:'Sceau des Vestiges',cost:100,enabled:true,minWins:0,art:'aetherium-back-vestiges.webp'},
 {id:'dos-02',group:'backs',name:'Jardins suspendus',cost:200,enabled:true,minWins:0,art:'aetherium-back-jardins.webp'},
 {id:'dos-03',group:'backs',name:'Éclipse des Marches',cost:350,enabled:true,minWins:0,art:'aetherium-back-eclipse.webp'},
 {id:'dos-04',group:'backs',name:'Flamme des Arcanes',cost:500,enabled:true,minWins:0,art:'aetherium-back-flamme.webp'}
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
