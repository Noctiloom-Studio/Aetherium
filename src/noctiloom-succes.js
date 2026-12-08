/* Noctiloom Studio — succès de plateforme, sans état supplémentaire.
   Les identifiants sont immuables : voir docs/SUCCES.md. */
import {FINISH_KEYS,finishQuantity,restoreFinishCounts} from './finishes.js?v=finish-order-2';
import {sanitizedTrialStats} from './trial-progress.js';
import {sanitizedTrialRecords} from './trial-records.js';
import {trialChallengesFor} from './trial-challenges.js';
import {cardsForCollection} from './seasons.js?v=seasons-09';
import {collectionMilestoneStatus} from './collection-milestones.js';
import {sanitizeExpedition,FINALE_ID,FINALE_PREREQUISITES,canStartFinale} from './expeditions.js';
import {sanitizeAlchemyKnown} from './alchemy-rituals.js';

import {CONFRONTATION_ACHIEVEMENTS,confrontationAchievementProgress} from './confrontation-archives.js';

export function succesAcquis(cards,state={}){
 const owned=cards.filter(c=>Number.isSafeInteger(state.owned?.[c.id])&&state.owned[c.id]>0);
 const ids=new Set(owned.map(c=>c.id));
 const complete=(first,last)=>Array.from({length:last-first+1},(_,i)=>first+i).every(id=>ids.has(id));
 const counts=restoreFinishCounts(state.owned,state.shiny,state.finishCounts);
 const hasFinish=f=>owned.some(c=>finishQuantity(counts,f,c.id)>0);
 const stats=sanitizedTrialStats(state.trialStats),records=sanitizedTrialRecords(state.trialRecords);
 const gold=stats.map((s,i)=>trialChallengesFor(i,s,records[i]).some(m=>m.id==='or'&&m.earned));
 const expedition=sanitizeExpedition(state.expedition),routes=expedition.completedRoutes;
 const season='marches-de-verre';
 const fragments=['origines','reflets-brises','au-dela-du-verre'].reduce((n,part)=>n+collectionMilestoneStatus(season,part,cardsForCollection(cards,season,part),state.owned,state.collectionMilestones).filter(e=>e.status==='claimed').length,0);
 return [
  ["premiers-pas","Premiers pas",state.wins>=1],
  ["explorateur","Explorateur",state.wins>=10],
  ["archeologue","Archéologue",state.wins>=50],
  ["curieux","Curieux",state.opened>=1],
  ["collectionneur","Collectionneur",owned.length>=12],
  ["archiviste","Archiviste",owned.length>=24],
  ["eclat-rare","Éclat rare",hasFinish('chromatic')],
  ["pactole","Pactole",state.earned>=1000],
  ["chasseur-de-legendes","Chasseur de légendes",owned.some(c=>c.rarity==='legendary')],
  ["premiere-carte","Première carte",owned.length>=1],
  ["dix-boosters","La soif de découvertes",state.opened>=10],
  ["cinquante-boosters","Le rituel des paquets",state.opened>=50],
  ["origines-complete","Aux origines",complete(1,24)],
  ["reflets-brises-complet","Miroirs réunis",complete(25,48)],
  ["au-dela-du-verre-complet","L'autre horizon",complete(49,72)],
  ["marches-de-verre-completes","Gardien des Marches",complete(1,72)],
  ["premiere-holographique","Reflet vivant",hasFinish('holographic')],
  ["premiere-calligraphique","Encre des anciens",hasFinish('calligraphic')],
  ["quatre-finitions","Les quatre visages",owned.some(c=>!c.signature&&c.id!==72&&FINISH_KEYS.filter(f=>f!=='aetheric').every(f=>finishQuantity(counts,f,c.id)>0))],
  ["cent-victoires","Persévérance",state.wins>=100],
  ["maitre-polyvalent","Maître des Arcanes",records.every(r=>r.maitrise.wins>0)],
  ["medaille-or","L'épreuve parfaite",gold.some(Boolean)],
  ["cinq-medailles-or","Couronne des Arcanes",gold.every(Boolean)],
  ["premiere-expedition","Sur les chemins",routes.length>=1],
  ["quatre-expeditions","Voyageur des Marches",[...FINALE_PREREQUISITES,FINALE_ID].every(id=>routes.includes(id))],
  ["quatre-fragments","Mémoire retrouvée",fragments>=4],
  ["vingt-recettes","Grimoire arcanique",sanitizeAlchemyKnown(state.alchemyKnown).length>=20],
  ["serment-secret","Le serment silencieux",ids.has(72)&&finishQuantity(counts,'chromatic',72)>0&&routes.includes(FINALE_ID)&&canStartFinale(expedition)]
 ,...CONFRONTATION_ACHIEVEMENTS.map(a=>[a.id,a.titre,confrontationAchievementProgress(a.id,state.confrontations).current===a.target])
 ].filter(([, ,ok])=>ok).map(([id,titre])=>({id,titre}));
}

// Une prévisualisation peut tester le module sur son propre domaine, mais
// ne doit jamais écrire des succès expérimentaux sur le domaine de production.
export function partageAutorise(preview,origin){
 return !preview||!['https://noctiloom-studio.github.io','https://vaekiel.github.io'].includes(origin);
}
export function verifierSucces(cards,state,profil){
 if(typeof profil?.debloquer!=='function')return [];
 const nouveaux=[];
 try{
  for(const {id,titre} of succesAcquis(cards,state)){
   if(profil.debloquer('aetherium',id)===true)nouveaux.push(titre);
  }
 }catch{ /* Une erreur de plateforme ne doit jamais interrompre le jeu. */ }
 return nouveaux;
}
