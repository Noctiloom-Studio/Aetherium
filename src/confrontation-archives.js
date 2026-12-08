// Archives : statistiques dérivées des combats réellement terminés, sans état redondant.
import {confrontationId} from './confrontation-progress.js';
import {RELEASED_CONFRONTATION_COUNT} from './confrontation-engine.js';
export const ARCHIVE_DIFFICULTIES=Object.freeze(['Initiation','Aventure','Maîtrise']);
const rate=(wins,losses)=>wins+losses?Math.round(wins/(wins+losses)*100):null;
export function confrontationArchives(progress,groupCount=ARCHIVE_DIFFICULTIES.length){
 const groups=ARCHIVE_DIFFICULTIES.slice(0,groupCount).map((name,index)=>{
  const opponents=Array.from({length:10},(_,i)=>{
   const rank=index*10+i,id=confrontationId(rank),entry=progress?.opponents?.[id];
   const wins=entry?.wins??0,losses=entry?.losses??0;
   return {rank,wins,losses,rate:rate(wins,losses),bestTurns:entry?.bestTurns??null,bestGuard:entry?.bestGuard??null};
  });
  const wins=opponents.reduce((n,r)=>n+r.wins,0),losses=opponents.reduce((n,r)=>n+r.losses,0),defeated=opponents.filter(r=>r.wins>0).length;
  return {name,index,opponents,wins,losses,defeated,remaining:10-defeated,rate:rate(wins,losses)};
 });
 const wins=groups.reduce((n,r)=>n+r.wins,0),losses=groups.reduce((n,r)=>n+r.losses,0),defeated=groups.reduce((n,r)=>n+r.defeated,0);
 const highest=groups.flatMap(g=>g.opponents).filter(r=>r.wins>0).at(-1)?.rank??null;
 return {groups,wins,losses,defeated,remaining:groups.length*10-defeated,rate:rate(wins,losses),highest,earned:progress?.earned??0,spent:progress?.spent??0,balance:progress?.vestiges??0};
}
export const releasedConfrontationArchives=progress=>confrontationArchives(progress,RELEASED_CONFRONTATION_COUNT/10);
export const CONFRONTATION_ACHIEVEMENTS=Object.freeze([
 {id:'confrontation-premiere-victoire',titre:'Premier duel',description:'Remportez votre première Confrontation.',target:1,metric:'wins'},
 {id:'confrontation-cinq-adversaires',titre:'Alliance éprouvée',description:'Vainquez cinq adversaires différents.',target:5,metric:'defeated'},
 {id:'confrontation-initiation',titre:'Le seuil franchi',description:'Vainquez les dix adversaires d’Initiation.',target:10,group:0},
 {id:'confrontation-aventure',titre:'Au cœur des Marches',description:'Vainquez les dix adversaires d’Aventure.',target:10,group:1},
 {id:'confrontation-maitrise',titre:'Maîtrise des arcanes',description:'Vainquez les dix adversaires de Maîtrise.',target:10,group:2},
 {id:'confrontation-saison-1',titre:'L’alliance souveraine',description:'Vainquez les trente adversaires disponibles de la saison I.',target:30,metric:'defeated'}
].map(a=>Object.freeze({...a,secret:false})));
export function confrontationAchievementProgress(id,progress){
 const a=CONFRONTATION_ACHIEVEMENTS.find(x=>x.id===id);if(!a)return null;
 const stats=confrontationArchives(progress),value=a.group===undefined?stats[a.metric]:stats.groups[a.group].defeated;
 return {current:Math.min(value,a.target),target:a.target};
}
