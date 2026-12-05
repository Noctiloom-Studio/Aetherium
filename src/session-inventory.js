import {craftCard} from './crafting.js';
import {craftFinish} from './finish-crafting.js';
// Inventaire temporaire : aucune lecture ni écriture de sauvegarde.
import {FINISHES,FINISH_KEYS,newFinishCounts,synchronizeFinishCounts} from './finishes.js?v=finish-order-2';
import {duplicateDustReward} from './duplicate-rewards.js';
import {CARD_BY_ID,drawCollectionPack} from './collection-data.js?v=seasons-09';
import {PACK_PRICE} from './data.js?v=booster-variety-1';
export function createSessionInventory(){return {owned:{},shiny:{},finishCounts:newFinishCounts()};}
export function collectSessionPack(wallet,inventory,edition,rng=Math.random){
 if(wallet.coins<PACK_PRICE)return null;
 const draws=drawCollectionPack(edition,rng);
 wallet.coins-=PACK_PRICE;wallet.opened++;
 let newCount=0,duplicates=0,dustEarned=0;
 const results=draws.map(item=>{
  const card=CARD_BY_ID.get(item.id),isNew=!inventory.owned[item.id],dustGain=isNew?0:duplicateDustReward(card);
  if(isNew)newCount++;else{duplicates++;wallet.dust+=dustGain;dustEarned+=dustGain;}
  inventory.owned[item.id]=(inventory.owned[item.id]||0)+1;
  const finish=FINISHES[item.finish]?item.finish:'normal';
  const counts=inventory.finishCounts[finish];counts[item.id]=(counts[item.id]||0)+1;
  if(finish==='chromatic')inventory.shiny[item.id]=true;
  wallet.owned.add(item.id);
  return {...item,finish,isNew,dustGain};
 });
 synchronizeFinishCounts(inventory);
 return {results,newCount,duplicates,dustEarned};
}
export function sessionCopies(inventory){return FINISH_KEYS.reduce((n,f)=>n+Object.values(inventory.finishCounts[f]).reduce((a,b)=>a+b,0),0);}

// Applique une transaction validée par le moteur historique à la seule session.
export function forgeSessionCard(wallet,inventory,id,mode){
 const card=CARD_BY_ID.get(id);
 if(!card)return {ok:false,reason:'Carte inconnue.'};
 const source={...inventory,dust:wallet.dust};
 const result=mode==='discovery'?craftCard(source,card):craftFinish(source,card,mode);
 if(!result.ok)return result;
 const next=result.state;
 inventory.owned=next.owned;inventory.shiny=next.shiny;
 inventory.finishCounts=next.finishCounts;
 synchronizeFinishCounts(inventory);
 wallet.dust=next.dust;wallet.owned.add(id);
 return {ok:true,cost:result.cost,id,finish:mode==='discovery'?'normal':mode};
}
