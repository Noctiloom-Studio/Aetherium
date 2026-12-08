// v1.02 — économie persistante indépendante des Couronnes et Éclats.
// Identifiants stables : saison/difficulté/rang ; ne jamais réutiliser un identifiant.
import {validateSanctuaryUnlocks,validateActiveBack,validateActiveTitle} from './sanctuary.js';
const LIMIT=999999998;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const counter=x=>Number.isSafeInteger(x)&&x>=0&&x<=LIMIT;
const allowed=(x,keys)=>record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const seasonOneIds=new Set(['initiation','aventure','maitrise'].flatMap(d=>Array.from({length:10},(_,i)=>'marches-de-verre/'+d+'/'+(i+1))));
// Chantier 09 : progression du rendement par difficulté, sans quotas ni pénalité de répétition.
const rewardById=new Map([...seasonOneIds].map((id,i)=>[id,[
 1,1,1,1,1,2,2,2,2,3,
 4,5,5,6,6,7,8,8,9,12,
 15,16,18,20,22,25,27,30,35,60
][i]]));
export const FIRST_VICTORY_MULTIPLIER=3;
export const emptyConfrontationProgress=()=>({vestiges:0,earned:0,spent:0,opponents:{}});
export function validateConfrontationProgress(p){
 if(!allowed(p,['vestiges','earned','spent','opponents',...(Object.hasOwn(p??{},'unlocks')?['unlocks']:[]),...(Object.hasOwn(p??{},'activeBack')?['activeBack']:[]),...(Object.hasOwn(p??{},'activeTitle')?['activeTitle']:[])])||!['vestiges','earned','spent'].every(k=>counter(p[k]))||p.earned-p.spent!==p.vestiges||!record(p.opponents))throw Error('Progression des Confrontations invalide.');
 if(Object.hasOwn(p,'unlocks'))validateSanctuaryUnlocks(p.unlocks,p.spent);
 validateActiveBack(p);validateActiveTitle(p);
 for(const [id,v] of Object.entries(p.opponents)){
  if(!seasonOneIds.has(id)||!allowed(v,['wins','losses',...(Object.hasOwn(v??{},'bestTurns')?['bestTurns','bestGuard']:[])])||!counter(v.wins)||!counter(v.losses)||v.wins+v.losses===0||(Object.hasOwn(v,'bestTurns')&&(!v.wins||!counter(v.bestTurns)||v.bestTurns<1||!Number.isInteger(v.bestGuard)||v.bestGuard<0||v.bestGuard>100)))throw Error('Historique des Confrontations invalide.');
 }
 return p;
}
export function restoreConfrontationProgress(raw){
 if(raw===undefined)return emptyConfrontationProgress();
 validateConfrontationProgress(raw);
 return {...raw,...(raw.unlocks?{unlocks:{...raw.unlocks}}:{}),opponents:Object.fromEntries(Object.entries(raw.opponents).map(([id,v])=>[id,{...v}]))};
}
export function confrontationId(rank){
 if(!Number.isInteger(rank)||rank<0||rank>=30)throw Error('Adversaire indisponible.');
 return 'marches-de-verre/'+['initiation','aventure','maitrise'][Math.floor(rank/10)]+'/'+(rank%10+1);
}
// Lecture pure, utilisable sur la sélection adverse et le résultat.
// Aucun changement d'état tant qu'une victoire n'est pas confirmée.
export function confrontationReward(progress,id){
 validateConfrontationProgress(progress);
 const base=rewardById.get(id);
 if(base===undefined)throw Error('Adversaire inconnu.');
 const firstVictory=!(progress.opponents[id]?.wins);
 const total=Math.min(base*(firstVictory?FIRST_VICTORY_MULTIPLIER:1),LIMIT-progress.earned);
 return {base,firstVictory,total,bonus:Math.max(0,total-base)};
}
// Une transition active -> résultat définitif seulement. Le moteur de combat
// conserve l'état terminal : les clics répétés et les abandons n'ajoutent rien.
export function recordConfrontationResult(progress,id,before,after,details){
 validateConfrontationProgress(progress);
 if(!seasonOneIds.has(id))throw Error('Adversaire inconnu.');
 if(before!=='active'||!['win','loss'].includes(after))return progress;
 const previous=progress.opponents[id]??{wins:0,losses:0};
 const key=after==='win'?'wins':'losses';
 if(previous[key]===LIMIT)return progress;
 const reward=after==='win'?confrontationReward(progress,id).total:0;
 const result={...previous,[key]:previous[key]+1};
 if(after==='win'&&details!==undefined){
  const {turns,hp,maxHealth}=details;
  if(!counter(turns)||turns<1||!Number.isSafeInteger(hp)||!Number.isSafeInteger(maxHealth)||hp<1||hp>maxHealth)throw Error('Record de confrontation invalide.');
  result.bestTurns=Math.min(previous.bestTurns??turns,turns);
  const guard=Math.floor(hp/maxHealth*100);
  result.bestGuard=Math.max(previous.bestGuard??guard,guard);
 }
 // Historique et monnaie sont mis à jour dans le même instantané de sauvegarde.
 return {...progress,vestiges:progress.vestiges+reward,earned:progress.earned+reward,
  opponents:{...progress.opponents,[id]:result}};
}
