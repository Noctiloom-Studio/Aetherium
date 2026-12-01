// Inventaire temporaire : aucune lecture ni écriture de sauvegarde.
import {FINISHES,FINISH_KEYS,newFinishCounts,synchronizeFinishCounts} from './finishes.js';
import {duplicateDustReward} from './duplicate-rewards.js';
import {CARD_BY_ID,drawCollectionPack} from './collection-data.js';
import {PACK_PRICE} from './data.js';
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
