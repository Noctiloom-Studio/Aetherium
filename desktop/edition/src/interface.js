import {AETHERIC_COST,aethericOffer,consecrateAetheric} from './aetheric.js';
import {seedDevSandbox} from './dev-sandbox.js';
import {GAME_SAVE_KEY,PREVIOUS_SAVE_KEY,DEV_PREVIEW,DEV_SANDBOX,MAX_BACKUP_SIZE,createBackup,decodeBackup,installImportedSave,restorePreviousSave,validateSaveState} from './save-backup.js';
import {createSaveSession,parseStoredSave} from './save-session.js';
import {SANCTUARY_TABS,SANCTUARY_CATALOG,sanctuaryStats,sanctuaryOffer,purchaseSanctuaryReward,ORIGINAL_BACK,cardBack,equipCardBack,sanctuaryTitle,equipSanctuaryTitle,openSanctuaryReliquary} from './sanctuary.js';
import {confrontationId,recordConfrontationResult,confrontationReward} from './confrontation-progress.js';
import {confrontationArtworkPath} from './confrontation-art.js';
import {createCloudSave} from './cloud-save.js';
import {loadHistoricalState} from './historical-state.js';
import {recordRecentFind} from './living-archives.js';
import {succesAcquis,verifierSucces,partageAutorise} from './noctiloom-succes.js';
import {emptyTrialRecords,recordPersonalBest,recordMetricLabel} from './trial-records.js';
import {trialChallengesFor} from './trial-challenges.js';
import {earnedTrialTitles,toggleEquippedTitle} from './trial-titles.js';
import {collectionMilestoneStatus,claimCollectionMilestone} from './collection-milestones.js';
import {codexProgress,filterCodex} from './codex.js';
import {finishObjective} from './finish-objectives.js';
import {createCardFront} from './recto-lab.js';
import {FINISHES,FINISH_KEYS,finishQuantity,preferredFinish,synchronizeFinishCounts} from './finishes.js?v=finish-order-2';
import {enableHolographicInspection} from './finish-interaction.js';
import {createSessionInventory,collectSessionPack,forgeSessionCard} from './session-inventory.js';
import {enemies,stats,createReleasedBattle,isConfrontationAvailable,RELEASED_CONFRONTATION_COUNT,enemyPhase,enemyShield,intent,turnOutcome,playTurn} from './confrontation-engine.js';
import {ALCHEMY_ESSENCES,ALCHEMY_MODES,alchemyClue,selectAlchemyRecipes,recipeIndex,rememberAlchemyRecipe} from './alchemy-rituals.js';
import {alchemyRecipes} from './alchemy-recipe-data.js';
import {makeExcavationSite,chooseExcavationGuide} from './excavation-sites.js';
import {makeEtherPuzzle,etherRule,evaluateEtherAttempt,etherAttemptFeedback} from './ether-lock-puzzles.js';
import {nextMemoryRitual,buildMemoryDeck} from './memory-rituals.js';
import {nextRuneRitual,runeExpectedAt} from './rune-rituals.js';
import {trialRules,trialObjective,trialScore,trialReward,emptyTrialStats,recordTrialWin,masteryLevel} from './trial-progress.js';
import {achievementPreviews} from './achievement-preview-data.js';
import {releasedConfrontationArchives,CONFRONTATION_ACHIEVEMENTS,confrontationAchievementProgress} from './confrontation-archives.js';
import {SEASONS,cardsForCollection} from './seasons.js?v=seasons-09';
import {getCraftCost} from './crafting.js';
import {getFinishCraftCost,canCraftFinish} from './finish-crafting.js';
import {EXPEDITION_ROUTES,FINALE_ID,FINALE_VOWS,canStartFinale,emptyExpedition,startExpedition,abandonExpedition,expeditionSummary,armExpedition,expeditionVictory,chooseFinaleVow,awardFinaleCard} from './expeditions.js';
import {ARCANE_CIRCUITS,createCircuitSession} from './arcane-circuits.js';
import {CARDS,CARD_BY_ID,drawCollectionPack,boosterById,BOOSTER_REGISTRY} from './collection-data.js?v=seasons-09';
import {CARD_ART,applyCardIllustration,preloadCardIllustrations} from './card-art.js';
import {RARITIES,PACK_PRICE} from './data.js?v=booster-variety-1';
const $=s=>document.querySelector(s),stage=$('#stage'),nav=$('#nav'),dialog=$('#dialog');
const root='./assets/',mini=root+'minigames/',scenery=root+'scenery/';
const tabs=[['play','Accueil'],['packs','Boosters'],['collection','Collection'],['ach','Succès']];
const trials=[
['Chemin runique','chemin-runique.webp','Active 12 runes dans l’ordre. Trois erreurs et le sceau se brise.',35],
['Mémoire ancienne','memoire-ancienne.webp','Retourne les tablettes et retrouve les huit paires runiques.',45],
['Serrure d’Éther','serrure-ether.webp','Choisis trois cristaux pour atteindre la valeur cible en trois tentatives.',50],
['Fouilles interdites','fouilles-interdites-768.webp','Ouvre dix cases sans déclencher les cinq pièges cachés.',65],
['Laboratoire arcanique','laboratoire-arcanique.webp','Déduis deux ingrédients du nom de chaque potion et mémorise les mélanges réussis.',60]];
const packs=[['origines','Origines','origines-unified-v5.webp'],['reflets-brises','Les Reflets brisés','reflets-brises-unified-v5.webp'],['au-dela-du-verre','Au-delà du Verre','au-dela-du-verre-unified-v5.webp']];
const SAVE=GAME_SAVE_KEY;
let cloud=null;// sauvegarde dans le compte Noctiloom (créée en fin de module)
const saveCardIds=CARDS.map(c=>c.id),saveSession=createSaveSession(()=>localStorage,saveCardIds),historicalState=loadHistoricalState(saveSession);
const restoredState=DEV_SANDBOX&&!saveSession.problem?seedDevSandbox(historicalState,saveCardIds):historicalState;
if(DEV_PREVIEW)document.title=(DEV_SANDBOX?'[DEV · TEST] ':'[DEV] ')+document.title;
const state={tab:'play',screen:'home',pack:0,coins:restoredState.coins,dust:restoredState.dust,owned:new Set(Object.keys(restoredState.owned).map(Number)),opened:restoredState.opened,page:0,filter:'all',group:'all',section:'cards',difficulty:restoredState.difficulty,trial:0};
const sessionInventory={owned:restoredState.owned,shiny:restoredState.shiny,finishCounts:restoredState.finishCounts};
let trialStats=restoredState.trialStats,trialRecords=restoredState.trialRecords,sessionWins=restoredState.wins,sessionEarned=restoredState.earned,equippedTitle=restoredState.titleId,milestoneClaims=restoredState.collectionMilestones,recentFinds=restoredState.recentFinds;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const heading=(t,back=false)=>'<div class="heading">'+(back?'<button class="back" data-go="back" aria-label="Retour">‹</button>':'')+'<h1>'+safe(t)+'</h1></div>';
const accessibleHeading=t=>'<h1 class="screen-reader-heading">'+safe(t)+'</h1>';
const button=(t,a,cls='btn')=>'<button class="'+cls+'" data-go="'+a+'">'+safe(t)+'</button>';
const tileIcons={trials:'jouer',expeditions:'expeditions',circuits:'circuits',confrontations:'jouer','trial:0':'astral','trial:1':'codex','trial:2':'verrou','trial:3':'recherche','trial:4':'potion','catalog:0':'collection','catalog:1':'collection','catalog:2':'collection'};
const tile=(t,sub,img,a)=>'<button class="tile" data-go="'+a+'"><img src="'+img+'" alt="">'+(tileIcons[a]?'<img class="tile-emblem" src="./assets/ui-v2/hd/icons/'+tileIcons[a]+'.png" alt="">':'')+'<span class="tile-copy"><strong>'+safe(t)+'</strong><small>'+safe(sub)+'</small></span><i aria-hidden="true">›</i></button>';
// Le hub conserve les destinations et illustrations existantes ; son habillage est indépendant des autres tuiles.
const hubModes = [
  [
    "trials",
    "Épreuves",
    "Cinq mini-jeux",
    "aventure.webp",
    ""
  ],
  [
    "expeditions",
    "Expéditions",
    "Explorer les Marches de Verre",
    "expeditions.webp",
    "expeditions"
  ],
  [
    "circuits",
    "Circuits",
    "Enchaîner les épreuves",
    "circuits.webp",
    "circuits"
  ],
  [
    "confrontations",
    "Confrontations",
    "Éveiller la puissance des cartes",
    "confrontations-arena.svg",
    "jouer"
  ]
];
// Les quatre décors du hub utilisent la même composition panoramique à deux densités.
const hubArtworks={trials:'epreuves',expeditions:'expeditions',circuits:'circuits',confrontations:'confrontations'};
const hubAssetRoot=root+'ui-v2/hub/';
function hubArtwork(action,image){
 const name=hubArtworks[action];if(!name)return '<img class="hub-art" src="'+mini+image+'" alt="">';
 return '<img class="hub-art" loading="lazy" src="'+hubAssetRoot+name+'-600.webp" srcset="'+hubAssetRoot+name+'-600.webp 600w, '+hubAssetRoot+name+'-1080.webp 1080w" sizes="min(47vw, 290px)" alt="" decoding="async">';
}
function hubEmblem(action,icon){
 if(action==='trials')return '<img class="hub-emblem" src="'+hubAssetRoot+'icone-epreuves-256.webp" srcset="'+hubAssetRoot+'icone-epreuves-256.webp 1x, '+hubAssetRoot+'icone-epreuves-512.webp 2x" alt="">';
 return icon?'<img class="hub-emblem" src="'+root+'ui-v2/hd/icons/'+icon+'.png" alt="">':'';
}
const hubTile=([action,title,subtitle,image,icon])=>`<button class="hub-tile" data-go="${action}">
  ${hubArtwork(action,image)}
  <span class="hub-caption">
    ${hubEmblem(action,icon)}
    <span class="hub-copy"><strong>${safe(title)}</strong><small>${safe(subtitle)}</small></span>
    <img class="hub-arrow" src="${root}ui-v2/hd/ui/fleche-droite.png" alt="">
  </span>
</button>`;
function fan(){
 return '<span class="rb-fan" aria-hidden="true">'+['veilleuse-de-nacre','astra-reine-fractale','vyrath-fleau-celeste'].map(n=>'<img alt="" src="./assets/cards/'+n+'-thumb.webp">').join('')+'</span>';
}
function renderHub(){
 const found=state.owned.size;
 return `<div class="rb-home">
  <button class="rb-season" data-go="tab:packs">
    <span class="rb-overline">✦　 Saison I　 ✦</span>
    <strong>Les Marches de Verre</strong>
    ${fan()}<span class="rb-gold">Voir les boosters　›</span>
  </button>
  <button class="rb-progress" data-go="tab:collection">${uiIcon('codex')}
    <span>Ma collection <b>${found} / ${CARDS.length}</b><progress value="${found}" max="${CARDS.length}"></progress></span>›</button>
  <div class="rb-heading">Choisir une aventure</div>
  <div class="rb-modes">${hubModes.map(([action,title,subtitle,image,icon])=>`
    <button data-go="${action}">${hubArtwork(action,image)}<strong>${title}</strong></button>`).join('')}</div>
  <div class="rb-shortcuts">
    <button data-go="rbForge">${uiIcon('forge')}Forge</button>
    <button data-go="rbSanctuary">${uiIcon('astral')}Sanctuaire</button>
  </div></div>`;
}
// Les difficultés affichent leurs décors existants sans modifier les règles ni les gains.
const difficultyModes=[
 ['initiation','Initiation','initiation.webp','etoile'],
 ['aventure','Aventure','aventure.webp','expeditions'],
 ['maitrise','Maîtrise','maitrise.webp','jouer'],
 ['ascension','Ascension','ascension.webp','astral']
];
const renderTrials=()=>heading('Les Arcanes',true)+'<div class="trial-tiles">'+trials.map((t,i)=>hubTile(['trial:'+i,t[0],t[3]+' Couronnes · gain de base',t[1],tileIcons['trial:'+i]])).join('')+'</div>';
const difficultyTile=([id,label,image,icon])=>`<button class="difficulty-tile" data-go="difficulty:${id}" ${id==='ascension'?'disabled':'aria-pressed="'+(state.difficulty===id)+'"'}>
 <img class="difficulty-art" src="${mini+image}" alt="">
 <img class="difficulty-emblem" src="${root}ui-v2/hd/icons/${icon}.png" alt="">
 <span>${safe(label)}${id==='ascension'?'<small>À venir</small>':''}</span>
 ${id==='ascension'?'<img class="difficulty-lock" src="'+root+'ui-v2/hd/icons/verrou.png" alt="">':state.difficulty===id?'<img class="difficulty-lock" src="'+root+'ui-v2/hd/icons/validation.png" alt="">':''}
</button>`;
const renderTrial=()=>{const t=trials[state.trial];return heading(t[0],true)+
 '<div class="trial-hero"><img src="'+mini+t[1]+'" alt=""></div>'+
 '<div class="panel trial-rules"><p>'+safe(trialObjective(state.trial,state.difficulty))+'</p></div>'+
 '<h2 class="difficulty-heading">Difficulté</h2><div class="difficulty-tiles" role="group" aria-label="Difficulté">'+difficultyModes.map(difficultyTile).join('')+'</div>'+
 '<p class="trial-reward"><img src="'+root+'ui-v2/hd/icons/couronne.png" alt=""> Gain de base : '+t[3]+' Couronnes</p>'+button('Records et médailles','trialMedals:'+state.trial,'secondary')+button('Jouer',['runeStart','memoryStart','lockStart','excavationStart','alchemyStart'][state.trial]);};
// Aperçu des parcours officiels, sans simuler une partie.
// Les moteurs d'origine sont les seules sources de progression des parcours.
let expeditionState={...restoredState.expedition,armed:false},circuitSession=createCircuitSession(),routeContext=null,signatureChromatic=restoredState.shiny[72]===true;
const modeNames={initiation:'Initiation',aventure:'Aventure',maitrise:'Maîtrise'};
const adventureModes={
 expeditions:{title:'Expéditions',subtitle:'Les Marches de Verre',art:'expeditions.webp',icon:'expeditions',items:EXPEDITION_ROUTES.map(r=>({...r,title:r.name,games:r.stages.map(s=>s.game)}))},
 circuits:{title:'Circuits',subtitle:'Trois épreuves à enchaîner',art:'circuits.webp',icon:'circuits',items:ARCANE_CIRCUITS.map(r=>({...r,lead:r.description}))}
};
const routeLocked=(kind,id)=>kind==='expeditions'&&id===FINALE_ID&&!canStartFinale(expeditionState);
function adventureCard(item,kind){
 const locked=routeLocked(kind,item.id),complete=kind==='expeditions'&&expeditionState.completedRoutes.includes(item.id),active=kind==='expeditions'?expeditionState.route===item.id&&!expeditionSummary(expeditionState).complete:circuitSession.view()?.circuit.id===item.id&&!circuitSession.view()?.finished;
 const record=kind==='circuits'?circuitSession.best(item.id):null;
 const hint=locked?'Terminer les trois expéditions':active?'Parcours en cours · reprendre':complete?'Fragment découvert · rejouable':item.hint||modeNames[item.mode]+' · '+item.games.length+' épreuves'+(record===null?'':' · Record '+record+'/300');
 return '<button class="adventure-card" data-go="route:'+safe(item.id)+'" '+(locked?'disabled':'')+'>'+uiIcon(locked?'verrou':complete?'validation':adventureModes[kind].icon,'adventure-icon')+'<span class="adventure-copy"><strong>'+safe(item.title)+'</strong><small>'+safe(hint)+'</small></span>'+(locked?'<span class="adventure-tag">Verrouillé</span>':uiIcon('suivant','adventure-arrow'))+'</button>';
}
const renderAdventure=kind=>{const m=adventureModes[kind];return heading(m.title,true)+
 '<div class="adventure-hero"><img src="'+mini+m.art+'" alt=""><h2>'+safe(m.subtitle)+'</h2></div>'+
 '<div class="adventure-routes" data-kind="'+kind+'">'+m.items.map(item=>adventureCard(item,kind)).join('')+'</div>'+
 '<p class="hint adventure-note">'+(kind==='expeditions'?expeditionState.completedRoutes.length+' / 4 fragments retrouvés':'Circuits sans chronomètre ni prime supplémentaire')+'</p>';};
function showAdventureRoute(id){
 const kind=state.screen,m=adventureModes[kind],item=m?.items.find(r=>r.id===id);
 if(!item||routeLocked(kind,id))return;
 const exp=kind==='expeditions',active=exp?expeditionState.route===id&&!expeditionSummary(expeditionState).complete:circuitSession.view()?.circuit.id===id&&!circuitSession.view()?.finished;
 const steps=item.games.map((game,i)=>'<li><span class="route-number">'+(i+1)+'</span><img src="'+mini+trials[game][1]+'" alt=""><strong>'+safe(trials[game][0])+'</strong></li>').join('');
 const mode=exp?(id===FINALE_ID&&!expeditionState.completedRoutes.includes(FINALE_ID)&&state.difficulty==='maitrise'?'aventure':id===FINALE_ID&&expeditionState.completedRoutes.includes(FINALE_ID)&&!signatureChromatic?'maitrise':state.difficulty):item.mode;
 const other=exp?expeditionState.route&&!expeditionSummary(expeditionState).complete:circuitSession.view()&&!circuitSession.view().finished;
 modal(item.title,'<p>'+safe(item.lead)+'</p><p>Difficulté : '+safe(modeNames[active?(exp?expeditionState.mode:circuitSession.view().circuit.mode):mode])+'</p><ol class="route-steps">'+steps+'</ol>'+
 (other&&!active?'<p>Ce choix remplace le parcours en cours de cette catégorie.</p>':'')+button(active?'Reprendre':'Commencer','routeBegin:'+id)+button('Fermer','close','secondary'));
}
function beginAdventure(id){
 const kind=state.screen,item=adventureModes[kind]?.items.find(r=>r.id===id);if(!item||routeLocked(kind,id))return;
 if(kind==='expeditions'){
  const active=expeditionState.route===id&&!expeditionSummary(expeditionState).complete;
  if(!active){
   const first=id===FINALE_ID&&!expeditionState.completedRoutes.includes(FINALE_ID);
   const reprise=id===FINALE_ID&&!first&&!signatureChromatic;
   const mode=reprise?'maitrise':first&&state.difficulty==='maitrise'?'aventure':state.difficulty;
   expeditionState=startExpedition(expeditionState,id,mode);
  }
  if(expeditionState.route!==id)return;
 }else if(circuitSession.view()?.circuit.id!==id||circuitSession.view().finished){if(!circuitSession.start(id))return;}
 if(dialog.open)dialog.close();
 state.screen=kind==='expeditions'?'expeditionDetail':'circuitDetail';render();
}
function clearTrialBoards(){
 clearAlchemyRun();excavationRun=null;lockRun=null;clearMemoryRun();runeRun=null;
}
function pauseRoute(){
 if(routeContext?.kind==='expeditions')expeditionState={...expeditionState,armed:false};
 if(routeContext?.kind==='circuits')circuitSession.pause();
 routeContext=null;
}
function routeReturn(){
 const kind=routeContext?.kind;if(!kind)return;
 pauseRoute();clearTrialBoards();
 state.screen=kind==='expeditions'?'expeditionDetail':'circuitDetail';render();
}
function routeStageLaunch(kind){
 const exp=kind==='expeditions',view=exp?expeditionSummary(expeditionState):circuitSession.view();
 if(!view||exp&&!view.stage||!exp&&view.finished)return;
 if(exp){expeditionState=armExpedition(expeditionState);if(!expeditionState.armed)return;circuitSession.pause();}
 else {if(!circuitSession.arm(expeditionState.armed))return;}
 clearTrialBoards();state.trial=exp?view.stage.game:view.game;state.difficulty=exp?view.current.mode:view.circuit.mode;
 routeContext={kind,game:state.trial,mode:state.difficulty,done:false};
 [startRuneRun,startMemoryRun,startLockRun,startExcavationRun,startAlchemyRun][state.trial]();
}
function recordSessionVictory(game,mode,score,performance,reward){
 sessionWins++;sessionEarned+=reward;
 trialStats=recordTrialWin(trialStats,game,mode,score);
 trialRecords=recordPersonalBest(trialRecords,game,mode,score,performance);
 recordRouteVictory(game,mode,score);
}
function recordRouteVictory(game,mode,score){
 const ctx=routeContext;if(!ctx||ctx.done||ctx.game!==game||ctx.mode!==mode)return;
 if(ctx.kind==='expeditions'){
  const result=expeditionVictory(expeditionState,game,mode);
  expeditionState=result.state;if(!result.advanced)return;
  // Adaptation en mémoire : le moteur historique attend des dictionnaires, pas un Set.
  const award=awardFinaleCard(sessionInventory,result);
  synchronizeFinishCounts(sessionInventory);
  if(award.normal){state.owned.add(72);recentFinds=recordRecentFind(recentFinds,72,'new');}
  if(award.chromatic){signatureChromatic=true;recentFinds=recordRecentFind(recentFinds,72,'chromatic');}
 }else{
  const result=circuitSession.victory(game,mode,score,expeditionState.armed);if(!result.advanced)return;
 }
 ctx.done=true;
}
function trialRestart(label,action){
 return routeContext?.done?button('Continuer le parcours','routeReturn','secondary'):button(label,action,'secondary');
}
function routeProgress(games,step,scores=[]){
 return '<div class="route-live-steps" role="list">'+games.map((game,i)=>'<div role="listitem" class="route-live-step" data-current="'+(i===step)+'"><span>'+ (i<step?'✓':i+1)+'</span><img src="'+mini+trials[game][1]+'" alt=""><strong>'+safe(trials[game][0])+'</strong><small>'+(i<step?(scores[i]===undefined?'Terminé':scores[i]+'/100'):i===step?'À jouer':'À venir')+'</small></div>').join('')+'</div>';
}
function renderExpeditionDetail(){
 const v=expeditionSummary(expeditionState);if(!v.route)return renderAdventure('expeditions');
 const r=v.route,c=v.current,mode=modeNames[c.mode],games=r.stages.map(s=>s.game);
 const lead=heading(r.name,true)+'<p class="hint route-live-label">'+safe(mode)+' · '+c.step+' / '+games.length+' étapes</p>';
 if(v.complete){
  const vow=FINALE_VOWS.find(x=>x.id===c.choice),signature=r.id===FINALE_ID&&state.owned.has(72);
  return lead+'<div class="adventure-hero route-live-hero"><img src="'+mini+'expeditions.webp" alt=""><h2>'+safe(r.fragment)+'</h2></div>'+
  '<div class="panel route-live-story"><strong>Fragment retrouvé</strong><p>'+safe(r.ending)+'</p>'+(vow?'<p>'+safe(vow.ending)+'</p>':'')+'</div>'+
  (signature?'<div class="panel route-live-story"><strong>Cœur des Marches'+(signatureChromatic?' · Chromatique':'')+'</strong><p>Signature obtenue'+(signatureChromatic?'.':' · rejouable en Maîtrise pour la Chromatique.')+'</p></div>':'')+
  button('Autres expéditions','routeList')+'<p class="preview-note">Fragments et récompenses enregistrés localement.</p>';
 }
 const finalChoice=r.id===FINALE_ID&&c.step===3;
 const vows=finalChoice?'<div class="route-vows">'+FINALE_VOWS.map(vow=>'<button class="adventure-card" data-go="routeVow:'+vow.id+'" aria-pressed="'+(c.choice===vow.id)+'"><span class="adventure-copy"><strong>'+safe(vow.name)+'</strong><small>'+safe(vow.text)+'</small></span></button>').join('')+'</div>':'';
 return lead+'<div class="progress" role="progressbar" aria-label="Étapes achevées" aria-valuemin="0" aria-valuemax="'+games.length+'" aria-valuenow="'+c.step+'"><i style="width:'+c.step/games.length*100+'%"></i></div>'+
 '<div class="adventure-hero route-live-hero"><img src="'+mini+trials[v.stage.game][1]+'" alt=""><h2>'+safe(v.stage.title)+'</h2></div>'+
 '<div class="panel route-live-story"><p>'+safe(c.step?r.stages[c.step-1].after:r.prologue)+'</p><p>'+safe(v.stage.text)+'</p></div>'+
 (finalChoice?vows:routeProgress(games,c.step))+
 '<button class="btn" data-go="routePlay:expeditions" '+(finalChoice&&!c.choice?'disabled':'')+'>Rejoindre l’épreuve</button>'+button('Quitter le parcours','routeLeave:expeditions','secondary')+'<p class="preview-note">Progression enregistrée localement.</p>';
}
function renderCircuitDetail(){
 const v=circuitSession.view();if(!v)return renderAdventure('circuits');
 return heading(v.circuit.title,true)+'<p class="hint route-live-label">'+safe(modeNames[v.circuit.mode])+' · '+v.total+' / '+v.max+' points'+(v.best===null?'':' · Record '+v.best)+'</p>'+
 '<div class="adventure-hero route-live-hero"><img src="'+mini+'circuits.webp" alt=""><h2>'+safe(v.finished?'Circuit achevé':'Étape '+(v.step+1)+' / '+v.circuit.games.length)+'</h2></div>'+
 '<div class="panel route-live-story"><p>'+safe(v.circuit.description)+'</p></div>'+routeProgress(v.circuit.games,v.step,v.scores)+
 (v.finished?button('Rejouer ce circuit','routeReplay'):button('Jouer l’étape '+(v.step+1),'routePlay:circuits'))+
 button(v.finished?'Autres circuits':'Quitter le circuit','routeLeave:circuits','secondary')+'<p class="preview-note">Aucun bonus de circuit · gains normaux des épreuves.</p>';
}
const hero=(title,img)=>'<div class="hero"><img src="'+img+'" alt=""><h2>'+safe(title)+'</h2></div>';
const switcher=(options,value,action)=>'<div class="tabs'+(action==='sanctuaryTab'?' sanctuary-tabs':'')+'">'+options.map(([k,t])=>'<button data-go="'+action+':'+k+'" aria-pressed="'+(value===k)+'">'+safe(t)+'</button>').join('')+'</div>';
// Les cartes utilisent les illustrations officielles ; aucun cadre de concept ne remplace le recto canonique.
let collectionFinish='all',collectionType='all',collectionRarity='all',collectionQuery='';
function visibleCollection(){
 const group=CARDS.filter(c=>state.group==='all'||c.series===state.group);
 // Ne pas permettre la recherche ou le filtrage de métadonnées encore scellées.
 const restrict=collectionType!=='all'||collectionRarity!=='all'||collectionQuery.trim()!=='';
 const source=restrict?group.filter(c=>state.owned.has(c.id)):group;
 return filterCodex(source,{type:collectionType,rarity:collectionRarity,finish:collectionFinish,query:collectionQuery,discovery:state.filter==='owned'?'collected':state.filter==='missing'?'missing':'all',...sessionInventory});
}
function card(c){
 const owned=state.owned.has(c.id),finish=collectionFinish==='all'?preferredFinish(sessionInventory.finishCounts,c.id):collectionFinish;
 if(!owned)return '<button class="card missing codex-sealed-card" data-go="inspect:'+c.id+'" aria-label="Archive '+String(c.id).padStart(3,'0')+' non découverte"><span class="card-name">Archive scellée</span><span class="card-picture"><img src="'+activeBackUrl()+'" alt=""><img class="card-lock" src="'+root+'ui-v2/hd/icons/verrou.png" alt=""></span><small>Archive '+String(c.id).padStart(3,'0')+'</small></button>';
 return '<button class="card codex-owned-card" data-rarity="'+safe(c.rarity)+'" data-go="inspect:'+c.id+'" aria-label="'+safe(c.name)+' · '+safe(FINISHES[finish].label)+'"><span class="card-name">'+safe(c.name)+'</span>'+finishArt(c,finish)+'<small>'+safe(FINISHES[finish].label)+' · ×'+finishQuantity(sessionInventory.finishCounts,finish,c.id)+'</small></button>';
}
// Les ressources et tirages de cet aperçu restent strictement en mémoire.
const uiIcon=(name,cls='')=>'<img class="'+cls+'" src="'+root+'ui-v2/hd/icons/'+name+'.png" alt="">';
// Le choix de saison est une préférence d'affichage, jamais une donnée sauvegardée.
let packSeasonIndex=0;
function availablePackIndexes(){
 const season=SEASONS[packSeasonIndex];
 return packs.map((p,i)=>season.collections.some(c=>c.id===p[0]&&c.released)&&boosterById(p[0])?.pool?.length?i:-1).filter(i=>i>=0);
}
function changePackSeason(delta){
 if(delta!==-1&&delta!==1)return;
 const next=packSeasonIndex+delta;if(next<0||next>=SEASONS.length)return;
 packSeasonIndex=next;const available=availablePackIndexes();
 if(available.length&&!available.includes(state.pack))state.pack=available[0];
 render();
}
function renderPackSeason(){
 const season=SEASONS[packSeasonIndex],roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'][season.number-1]||season.number;
 return '<div class="pack-season-picker" role="group" aria-label="Choisir la saison"><button class="arrow season-prev" data-go="packSeason:-1" aria-label="Saison précédente" '+(packSeasonIndex===0?'disabled':'')+'>‹</button><div class="season-frame" aria-live="polite"><small>Saison '+roman+'</small><strong>'+safe(season.title)+'</strong></div><button class="arrow season-next" data-go="packSeason:1" aria-label="Saison suivante" '+(packSeasonIndex===SEASONS.length-1?'disabled':'')+'>›</button></div>';
}
function renderPacks(){
 const available=availablePackIndexes(),top=accessibleHeading('Les Boosters')+renderPackSeason();
 if(!available.length)return top+'<div class="collection-empty season-unreleased">'+uiIcon('verrou')+'<h2>À venir</h2><p>Les boosters de cette saison ne sont pas encore disponibles.</p></div>';
 if(!available.includes(state.pack))state.pack=available[0];
 const p=packs[state.pack], pool=boosterById(p[0])?.pool||[], discovered=pool.filter(c=>state.owned.has(c.id)).length;
 return top+
 '<div class="pack-choices" role="group" aria-label="Choisir un booster">'+available.map(i=>'<button data-go="packSelect:'+i+'" aria-pressed="'+(i===state.pack)+'">'+safe(packs[i][1])+'</button>').join('')+'</div>'+
 '<div class="carousel pack-gallery"><button class="arrow" data-go="pack:-1" aria-label="Booster précédent">‹</button><img class="pack-art" src="'+root+'boosters/'+p[2]+'" alt="Booster '+safe(p[1])+'"><button class="arrow" data-go="pack:1" aria-label="Booster suivant">›</button></div>'+
 '<div class="pack-caption"><h2>'+safe(p[1])+'</h2><p>5 cartes par booster · '+discovered+' / '+pool.length+' cartes du paquet découvertes</p></div>'+
 '<button class="btn pack-open" data-go="open" '+(state.coins<PACK_PRICE?'disabled':'')+'>Ouvrir '+uiIcon('couronne')+' '+PACK_PRICE+'</button>'+
 button('Consulter la collection','packContents','secondary')+'<p class="preview-note">Tirage enregistré localement</p>';
}
function renderCollectionCards(){
 const group=CARDS.filter(c=>state.group==='all'||c.series===state.group),p=codexProgress(group,sessionInventory.owned,sessionInventory.shiny),filtered=visibleCollection();
 const max=Math.max(1,Math.ceil(filtered.length/6));state.page=Math.max(0,Math.min(state.page,max-1));
 // Les vignettes visibles sont prioritaires. Une seule page d’avance, sans décoder les originaux.
 preloadCardIllustrations(filtered.slice(state.page*6,state.page*6+12).filter(c=>state.owned.has(c.id)),'thumbnail');
 const select=(id,label,options,value)=>'<select class="select" id="'+id+'" aria-label="'+label+'">'+options.map(([k,t])=>'<option value="'+safe(k)+'" '+(k===value?'selected':'')+'>'+safe(t)+'</option>').join('')+'</select>';
 return '<div class="collection-summary"><span>Cartes découvertes</span><strong>'+p.discovered+' / '+p.total+'</strong><div class="progress" role="progressbar" aria-label="Cartes découvertes" aria-valuemin="0" aria-valuemax="'+p.total+'" aria-valuenow="'+p.discovered+'"><i style="width:'+p.percent+'%"></i></div></div>'+
 '<div class="collection-controls">'+uiIcon('filtre')+select('group','Collection',[['all','Toutes les collections'],...packs.map(p=>[p[1],p[1]])],state.group)+'</div>'+
 '<div class="codex-compact-filters">'+select('collection-finish','Finition',[['all','Toutes les finitions'],...FINISH_KEYS.map(f=>[f,FINISHES[f].label])],collectionFinish)+button('Filtres avancés','collectionFilters','secondary')+'</div>'+
 switcher([['all','Toutes'],['owned','Possédées'],['missing','Manquantes']],state.filter,'filter')+
 (filtered.length?'<div class="cards collection-grid">'+filtered.slice(state.page*6,state.page*6+6).map(card).join('')+'</div>':'<div class="collection-empty">'+uiIcon('collection')+'<p>Aucune carte pour ces filtres.</p>'+button('Réinitialiser les filtres','collectionReset','secondary')+'</div>')+
 '<div class="pager collection-pager"><button data-go="page:-1" '+(state.page===0?'disabled':'')+' aria-label="Page précédente">‹ Préc.</button><span>Page '+(state.page+1)+' / '+max+'</span><button data-go="page:1" '+(state.page>=max-1?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button></div>';
}
function showCollectionFilters(){
 const select=(id,label,options,value)=>'<label class="codex-filter-label">'+label+'<select class="select" id="'+id+'">'+options.map(([k,t])=>'<option value="'+safe(k)+'" '+(k===value?'selected':'')+'>'+safe(t)+'</option>').join('')+'</select></label>';
 modal('Filtres du Codex','<p>La recherche et les filtres de type ou rareté portent uniquement sur les cartes découvertes.</p><label class="codex-filter-label">Rechercher un nom<input class="select" id="collection-query" type="search" value="'+safe(collectionQuery)+'"></label>'+
 select('collection-type','Type',[['all','Tous'],...['Héros','Créature','Sort','Artefact'].map(t=>[t,t])],collectionType)+
 select('collection-rarity','Rareté',[['all','Toutes'],...Object.entries(RARITIES).map(([k,r])=>[k,r.label])],collectionRarity)+button('Appliquer','collectionApply')+button('Réinitialiser','collectionReset','secondary')+button('Fermer','close','secondary'));
}
function resetCollectionFilters(){collectionFinish=collectionType=collectionRarity='all';collectionQuery='';state.filter='all';state.page=0;}
function browseCollection(delta){
 const list=visibleCollection(),i=list.findIndex(c=>c.id===inspectedCard),c=list[i+delta];if(i<0||!c)return;
 inspectedCard=c.id;inspectionFinish=collectionFinish==='all'?preferredFinish(sessionInventory.finishCounts,c.id):collectionFinish;state.page=Math.floor((i+delta)/6);render();
}
function collectionBrowseBar(){
 const list=visibleCollection(),i=list.findIndex(c=>c.id===inspectedCard);
 return '<div class="pager codex-browse"><button data-go="collectionBrowse:-1" '+(i<=0?'disabled':'')+'>‹ Préc.</button><span>'+(i+1)+' / '+list.length+'</span><button data-go="collectionBrowse:1" '+(i<0||i>=list.length-1?'disabled':'')+'>Suiv. ›</button></div>';
}
// Le retour à la grille conserve page et filtres. Les révélations restent dans leur fenêtre dédiée.
let inspectedCard=null,lastReveal=null,lastDrawSummary=null,inspectionFinish='normal',revealStep=0,revealFace=false;
const finishNames={normal:'Normale',chromatic:'Chromatique',holographic:'Holographique',calligraphic:'Calligraphique',aetheric:'Aethérique'};
function renderCardDetail(c){
 const owned=state.owned.has(c.id),back=collectionBrowseBar()+button('Retour à la collection','inspectionBack','secondary');
 if(!owned)return heading('Archive scellée',true)+'<div class="collection-inspection"><img class="inspection-art" src="'+activeBackUrl()+'" alt="Archive scellée"><div class="inspection-info panel"><p>Archive '+String(c.id).padStart(3,'0')+'</p><p>'+safe(c.signature?'Signature obtenue en terminant la finale.':'Carte à découvrir.')+'</p></div></div>'+back;
 const finish=finishQuantity(sessionInventory.finishCounts,inspectionFinish,c.id)>0?inspectionFinish:preferredFinish(sessionInventory.finishCounts,c.id);
 const options=FINISH_KEYS.map(f=>{const q=finishQuantity(sessionInventory.finishCounts,f,c.id);return '<button class="secondary finish-select" data-go="inspectFinish:'+f+'" aria-pressed="'+(f===finish)+'" '+(!q?'disabled':'')+'>'+safe(FINISHES[f].label)+' · ×'+q+'</button>';}).join('');
 return heading(c.name,true)+'<div class="collection-inspection finish-inspection"><div class="recto-host" data-recto-id="'+c.id+'" data-recto-finish="'+finish+'"></div><div class="inspection-info panel"><p class="inspection-rarity">'+safe(c.type)+' · '+safe(c.signature?'Signature':RARITIES[c.rarity]?.label||c.rarity)+' · '+safe(FINISHES[finish].label)+' · ×'+sessionInventory.owned[c.id]+'</p><p>'+safe(c.lore)+'</p><button class="recto-original-link" data-go="fullArt:'+c.id+'">Voir la carte en plein écran</button></div></div><div class="finish-picker-session">'+options+'</div>'+back;
}
const canTilt=front=>front?.matches('.recto-lab-holographic,.recto-lab-chromatic,.recto-lab-aetheric');
function mountOfficialRecto(host){
 if(!host)return null;
 const id=Number(host.dataset.rectoId),c=CARD_BY_ID.get(id),finish=host.dataset.rectoFinish;
 if(!c||!state.owned.has(id)||!finishQuantity(sessionInventory.finishCounts,finish,id))return null;
 const artwork=document.createElement('span'),img=document.createElement('img');
 const recap=!!host.closest('.reveal-grid');
 applyCardIllustration(img,c,{shiny:finish==='chromatic',size:recap?'thumbnail':'full',delivery:recap?'codex':'default'});
 artwork.append(img);
 const front=createCardFront({card:c,finish,artwork,compact:recap});
 // À l’ouverture depuis la grille, garder la vignette déjà chargée jusqu’à l’arrivée de la HD.
 if(host.closest('.collection-inspection')&&CARD_ART[id]&&!img.complete){
  img.style.background='center / cover no-repeat url("'+CARD_ART[id].thumbnail+'")';
  img.addEventListener('load',()=>img.style.removeProperty('background'),{once:true});
 }
 host.replaceChildren(front);
 return front;
}
function finishArt(c,finish,full=false){
 const src=CARD_ART[c.id]?.[full?'full':'thumbnail']||root+'cards/aetherium-back-original-v3.webp';
 return '<span class="finish-art '+(full?'finish-art-full ':'')+'finish-'+finish+'" data-finish="'+finish+'"><img src="'+src+'" alt="'+safe(c.name)+'"></span>';
}
// Ouverture d’un booster : la fenêtre prend la forme de l’écran, les cartes forment un tas face cachée.
// Un toucher retourne la carte du dessus (grande vue), un second passe à la suivante ; le bilan arrive à la fin.
function revealDone(){return !lastReveal||revealStep>=lastReveal.length}
function fitRevealDialog(){
 const r=$('#app')?.getBoundingClientRect();if(!r||!dialog.classList.contains('reveal-dialog'))return;
 dialog.style.setProperty('--shell-w',Math.round(r.width)+'px');dialog.style.setProperty('--shell-h',Math.round(r.height)+'px');
}
window.addEventListener('resize',fitRevealDialog);
function revealRecapMarkup(){
 const summary=lastDrawSummary;
 const cards=lastReveal.map((d,i)=>{const c=CARD_BY_ID.get(d.id);return '<div class="reveal-slot"><button class="reveal-finished-card" data-rarity="'+safe(c.rarity)+'" data-go="revealInspect:'+i+'" aria-label="'+safe(c.name+' · '+finishNames[d.finish]+' · Voir la carte en plein écran')+'"><span class="recto-host" data-recto-id="'+c.id+'" data-recto-finish="'+d.finish+'"></span><small class="reveal-card-caption"><span>'+safe(finishNames[d.finish])+'</span><span>'+(d.isNew?'Nouvelle':'+'+d.dustGain+' Éclats')+'</span></small></button></div>';}).join('');
 return '<div class="reveal-emblem">'+uiIcon('coffre')+'</div><div class="rewards reveal-grid">'+cards+'</div><p class="draw-summary">'+summary.newCount+' nouvelle(s) · '+summary.duplicates+' doublon(s) · +'+summary.dustEarned+' Éclats</p><p class="reveal-save-note">Tirage enregistré localement.</p>'+button('Récupérer','close');
}
function revealStageMarkup(){
 const total=lastReveal.length,d=lastReveal[revealStep],c=CARD_BY_ID.get(d.id),left=total-revealStep-1;
 const layers=Array.from({length:Math.min(left,3)},(_,i)=>'<span class="reveal-layer" style="--i:'+(i+1)+'" aria-hidden="true"></span>').join('');
 const top=revealFace?'<span class="reveal-top reveal-flip"><span class="recto-host" data-recto-id="'+c.id+'" data-recto-finish="'+d.finish+'"></span></span>':'<span class="reveal-top"><img class="reveal-back" src="'+activeBackUrl()+'" alt=""></span>';
 const info=revealFace?'<strong>'+safe(c.name)+'</strong><small>'+safe(c.type)+' · '+safe(RARITIES[c.rarity]?.label||c.rarity)+' · '+safe(finishNames[d.finish])+' · '+(d.isNew?'Nouvelle carte':'+'+d.dustGain+' Éclats')+'</small>':'<small>Touche le tas pour retourner la carte du dessus.</small>';
 return '<p class="reveal-counter" role="status">Carte '+(revealStep+1)+' sur '+total+'</p>'+
  '<button class="reveal-pile" data-go="revealNext" aria-label="'+(revealFace?'Carte '+safe(c.name)+' : toucher pour passer à la suivante':'Carte '+(revealStep+1)+' face cachée : toucher pour la retourner')+'">'+layers+top+'</button>'+
  '<div class="reveal-info">'+info+'</div>'+
  button('Tout révéler','revealAll','secondary');
}
function paintReveal(){
 const body=$('#reveal-body');if(!body||!lastReveal)return;
 enableHolographicInspection(null);
 body.innerHTML=revealDone()?revealRecapMarkup():revealStageMarkup();
 dialog.querySelector('#modal-title').textContent=revealDone()?'Cartes révélées':'Ouverture du booster';
 if(revealDone()){body.querySelectorAll('.reveal-grid .recto-host').forEach(mountOfficialRecto);}
 else if(revealFace){const front=mountOfficialRecto(body.querySelector('.recto-host'));enableHolographicInspection(canTilt(front)?front:null)}
 // Pendant le retournement, préparer uniquement le prochain recto à montrer.
 const next=lastReveal[revealStep+(revealFace?1:0)];
 if(next)preloadCardIllustrations([CARD_BY_ID.get(next.id)]);
 if(!revealDone())body.querySelector('.reveal-pile')?.focus({preventScroll:true});
}
function renderReveal(){
 if(!lastReveal)return;
 modal('Ouverture du booster','<div id="reveal-body"></div>');
 dialog.classList.add('reveal-dialog');fitRevealDialog();paintReveal();
}
function revealNext(){
 if(!lastReveal||revealDone())return;
 if(!revealFace)revealFace=true;else{revealStep++;revealFace=false}
 paintReveal();
}
function revealAllCards(){
 if(!lastReveal)return;
 revealStep=lastReveal.length;revealFace=false;paintReveal();
}
// Codex : le catalogue des saisons reste la source de vérité.
let codexSeason=SEASONS[0].id,forgeMode='discovery',forgePage=0,forgeRarity='all';
const forgeModes=[['discovery','Carte manquante'],['normal','Normale'],['calligraphic','Calligraphique'],['chromatic','Chromatique'],['holographic','Holographique']];
function renderCodex(){
 const season=SEASONS.find(s=>s.id===codexSeason)||SEASONS[0];
 const cards=season.collections.flatMap(p=>cardsForCollection(CARDS,season.id,p.id));
 const owned=cards.filter(c=>state.owned.has(c.id)).length;
 const rows=season.collections.map(part=>{
  const list=cardsForCollection(CARDS,season.id,part.id),count=list.filter(c=>state.owned.has(c.id)).length;
  const pack=packs.find(p=>p[0]===part.id),art=pack?'<img class="codex-pack" src="'+root+'boosters/'+pack[2]+'" alt="">':uiIcon('verrou','codex-pack');
  return '<button class="codex-chapter" data-go="codexChapter:'+safe(part.id)+'" '+(!part.released?'disabled':'')+'>'+art+
   '<span class="codex-chapter-copy"><strong>'+safe(part.number+' · '+part.title)+'</strong><small>'+safe(part.released?part.subtitle:'À venir')+'</small>'+
   (part.released?'<span class="codex-count">'+count+' / '+list.length+' cartes</span><span class="codex-track"><i style="width:'+(list.length?count/list.length*100:0)+'%"></i></span>':'')+
   '</span>'+uiIcon(part.released?'suivant':'verrou','codex-arrow')+'</button>';
 }).join('');
 return '<div class="codex-season-tabs" role="group" aria-label="Saisons">'+SEASONS.map(s=>'<button data-go="codexSeason:'+safe(s.id)+'" aria-pressed="'+(s.id===season.id)+'">Saison '+s.number+'</button>').join('')+'</div>'+
 '<div class="adventure-hero codex-hero"><img src="'+scenery+({'marches-de-verre':'codex-marches-de-verre.webp','plateau-nebuleux':'codex-plateau-nebuleux.webp'}[season.id]||'codex-marches-de-verre.webp')+'" alt=""><h2>'+safe(season.title)+'</h2></div>'+
 '<p class="codex-summary">'+(cards.length?owned+' / '+cards.length+' cartes découvertes':'Saison en préparation · aucune carte publiée')+'</p>'+
 '<div class="codex-chapters">'+rows+'</div>'+(season.id==='marches-de-verre'?button('Journal des découvertes','journalOpen','secondary'):'')+(cards.length?'<div class="codex-finish-summary">'+FINISH_KEYS.map(f=>{const p=finishObjective(cards,sessionInventory.finishCounts,f);return '<span>'+safe(FINISHES[f].label)+' <strong>'+p.unique+'/'+p.total+'</strong></span>'}).join('')+'</div>':'');
}
let pendingForge=null,forgeGoal=restoredState.goalId;
function forgeCost(c,mode=forgeMode){return mode==='discovery'?getCraftCost(c):getFinishCraftCost(c,mode);}
function forgeRecipes(){
 return CARDS.filter(c=>(forgeMode==='discovery'?(!state.owned.has(c.id)&&getCraftCost(c)!==null):canCraftFinish(sessionInventory,c,forgeMode))&&
 (forgeRarity==='all'||c.rarity===forgeRarity));
}
function renderForge(){
 if(forgeGoal!==null&&state.owned.has(forgeGoal))forgeGoal=null;
 const list=forgeRecipes(),pages=Math.max(1,Math.ceil(list.length/4));forgePage=Math.max(0,Math.min(forgePage,pages-1));
 const goal=CARD_BY_ID.get(forgeGoal),goalCost=goal?getCraftCost(goal):null;
 return '<div class="adventure-hero forge-hero"><img src="'+mini+'laboratoire-arcanique.webp" alt=""><h2>La Forge arcanique</h2></div>'+
 '<div class="forge-wallet">'+uiIcon('eclat')+'<strong>'+state.dust+' Éclats</strong><small>Solde local</small></div>'+
 (goal?'<button class="forge-goal" data-go="forgeGoalOpen">'+uiIcon('etoile')+'<span><strong>Objectif : '+safe(goal.name)+'</strong><small>'+Math.min(state.dust,goalCost)+' / '+goalCost+' Éclats</small></span></button>':'')+
 '<div class="forge-controls"><select id="forge-mode" class="select" aria-label="Recette">'+forgeModes.map(([id,label])=>'<option value="'+id+'" '+(forgeMode===id?'selected':'')+'>'+label+'</option>').join('')+'</select>'+
 '<select id="forge-rarity" class="select" aria-label="Rareté"><option value="all" '+(forgeRarity==='all'?'selected':'')+'>Toutes les raretés</option>'+Object.entries(RARITIES).map(([id,r])=>'<option value="'+id+'" '+(forgeRarity===id?'selected':'')+'>'+safe(r.label)+'</option>').join('')+'</select></div>'+
 (list.length?'<div class="forge-recipes">'+list.slice(forgePage*4,forgePage*4+4).map(c=>{const cost=forgeCost(c);return '<button class="forge-recipe" data-go="forgeRecipe:'+c.id+'" data-affordable="'+(state.dust>=cost)+'"><img class="forge-thumb" src="'+(CARD_ART[c.id]?.thumbnail||root+'cards/aetherium-back-original-v3.webp')+'" alt=""><span class="forge-name"><strong>'+safe(c.name)+'</strong><small>'+safe(RARITIES[c.rarity].label)+(state.dust>=cost?' · Disponible':' · Éclats insuffisants')+'</small></span><span class="forge-cost">'+uiIcon('eclat')+cost+'</span></button>';}).join('')+'</div>':'<div class="collection-empty">'+uiIcon('forge')+'<p>'+(forgeMode==='discovery'?'Aucune carte manquante pour ce filtre.':'Aucune finition manquante accessible pour ce filtre.')+'</p></div>')+
 '<div class="pager"><button data-go="forgePage:-1" '+(forgePage===0?'disabled':'')+' aria-label="Page précédente">‹ Préc.</button><span>'+ (forgePage+1)+' / '+pages+'</span><button data-go="forgePage:1" '+(forgePage>=pages-1?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button></div>'+
 '<p class="preview-note">Fabrication sans hasard · Signature réservée à la finale · sauvegarde locale.</p>';
}
function showForgeRecipe(id){
 const c=forgeRecipes().find(card=>card.id===id);if(!c)return;
 const cost=forgeCost(c),label=forgeModes.find(([k])=>k===forgeMode)[1],affordable=state.dust>=cost;
 pendingForge={id,mode:forgeMode};
 modal(c.name,'<img class="inspect forge-modal-art" src="'+(CARD_ART[c.id]?.full||root+'cards/aetherium-back-original-v3.webp')+'" alt=""><p>'+safe(label)+' · '+safe(RARITIES[c.rarity].label)+'</p><p>Coût : <strong>'+cost+' Éclats</strong> · Solde : '+state.dust+'</p><p>'+safe(forgeMode==='discovery'?'Ajoute une première carte normale.':'Ajoute un exemplaire de cette finition, sans consommer les cartes possédées.')+'</p>'+
 '<button class="btn" data-go="forgeConfirm" '+(!affordable?'disabled':'')+'>'+(affordable?'Confirmer la fabrication':'Éclats insuffisants')+'</button>'+
 (forgeMode==='discovery'?button(forgeGoal===id?'Retirer mon objectif':'Choisir comme objectif','forgeGoal:'+id,'secondary'):'')+button('Annuler','close','secondary'));
}
function confirmForge(){
 if(!dialog.open||state.tab!=='collection'||state.section!=='forge'||!pendingForge)return;
 const {id,mode}=pendingForge;pendingForge=null;
 const result=forgeSessionCard(state,sessionInventory,id,mode),c=CARD_BY_ID.get(id);
 if(!result.ok){modal('Fabrication indisponible','<p>'+safe(result.reason)+'</p>'+button('Fermer','close','secondary'));return;}
 if(forgeGoal===id)forgeGoal=null;
 recentFinds=recordRecentFind(recentFinds,id,result.finish==='chromatic'?'chromatic':'forge');
 dialog.close();render();
 modal('Fabrication réussie','<div class="recto-host recto-host-modal" data-recto-id="'+id+'" data-recto-finish="'+result.finish+'"></div><p>'+safe(c.name)+' · '+safe(FINISHES[result.finish].label)+'</p><p>−'+result.cost+' Éclats · Solde : '+state.dust+'</p>'+button('Voir dans la Collection','forgeInspect:'+id)+button('Continuer à forger','close','secondary'));
 const front=mountOfficialRecto(dialog.querySelector('.recto-host'));
 enableHolographicInspection(canTilt(front)?front:null);
}
function openForgeFromCard(id,mode){
 const c=CARD_BY_ID.get(id);if(!c||forgeCost(c,mode)===null)return;
 inspectedCard=null;state.tab='collection';state.section='forge';forgeMode=mode;forgeRarity='all';forgePage=0;
 const index=forgeRecipes().findIndex(card=>card.id===id);if(index<0){render();return;}
 forgePage=Math.floor(index/4);render();showForgeRecipe(id);
}
// L'aperçu ne déduit que les objectifs observables dans la session.
let achievementFilter='all',achievementPage=0,profileReturn='home';
const achievementGroups={
 collection:['collectionneur','archiviste','chasseur-de-legendes','premiere-carte','origines-complete','reflets-brises-complet','au-dela-du-verre-complet','marches-de-verre-completes','eclat-rare','premiere-holographique','premiere-calligraphique','quatre-finitions'],
 boosters:['curieux','dix-boosters','cinquante-boosters'],
 trials:['premiers-pas','explorateur','archeologue','cent-victoires','maitre-polyvalent','medaille-or','cinq-medailles-or'],
 adventures:['premiere-expedition','quatre-expeditions','quatre-fragments','vingt-recettes','pactole','serment-secret'],
 confrontations:CONFRONTATION_ACHIEVEMENTS.map(a=>a.id)
};
function achievementState(){return {...sessionInventory,wins:sessionWins,earned:sessionEarned,opened:state.opened,trialStats,trialRecords,expedition:expeditionState,collectionMilestones:milestoneClaims,alchemyKnown,confrontations:confrontationProgress};}
function earnedAchievements(){return new Set(succesAcquis(CARDS,achievementState()).map(a=>a.id));}
function achievementProgress(id){
 const arena=confrontationAchievementProgress(id,confrontationProgress);if(arena)return arena;
 const count=(current,target)=>({current:Math.min(current,target),target});
 const range=(first,last)=>count(CARDS.filter(c=>c.id>=first&&c.id<=last&&state.owned.has(c.id)).length,last-first+1);
 const gold=trialStats.filter((s,i)=>trialChallengesFor(i,s,trialRecords[i]).some(m=>m.id==='or'&&m.earned)).length;
 const finish=f=>CARDS.some(c=>finishQuantity(sessionInventory.finishCounts,f,c.id)>0)?1:0;
 const routes=expeditionState.completedRoutes.length;
 switch(id){
 case 'premiers-pas':return count(sessionWins,1);
 case 'explorateur':return count(sessionWins,10);
 case 'archeologue':return count(sessionWins,50);
 case 'cent-victoires':return count(sessionWins,100);
 case 'pactole':return count(sessionEarned,1000);
 case 'curieux':return count(state.opened,1);
 case 'dix-boosters':return count(state.opened,10);
 case 'cinquante-boosters':return count(state.opened,50);
 case 'premiere-carte':return count(state.owned.size,1);
 case 'collectionneur':return count(state.owned.size,12);
 case 'archiviste':return count(state.owned.size,24);
 case 'chasseur-de-legendes':return count(CARDS.some(c=>c.rarity==='legendary'&&state.owned.has(c.id))?1:0,1);
 case 'origines-complete':return range(1,24);
 case 'reflets-brises-complet':return range(25,48);
 case 'au-dela-du-verre-complet':return range(49,72);
 case 'marches-de-verre-completes':return range(1,72);
 case 'eclat-rare':return count(finish('chromatic'),1);
 case 'premiere-holographique':return count(finish('holographic'),1);
 case 'premiere-calligraphique':return count(finish('calligraphic'),1);
 case 'quatre-finitions':return count(CARDS.some(c=>!c.signature&&c.id!==72&&FINISH_KEYS.filter(f=>f!=='aetheric').every(f=>finishQuantity(sessionInventory.finishCounts,f,c.id)>0))?1:0,1);
 case 'maitre-polyvalent':return count(trialRecords.filter(r=>r.maitrise.wins>0).length,5);
 case 'medaille-or':return count(gold,1);
 case 'cinq-medailles-or':return count(gold,5);
 case 'premiere-expedition':return count(routes,1);
 case 'quatre-expeditions':return count(routes,4);
 case 'quatre-fragments':return count(Object.values(milestoneClaims).reduce((a,b)=>a+b.length,0),4);
 case 'vingt-recettes':return count(alchemyKnown.length,20);
 default:return null;
 }
}
const visibleAchievementPreviews=(earned=earnedAchievements())=>achievementPreviews.filter(a=>{
 const arena=CONFRONTATION_ACHIEVEMENTS.find(x=>x.id===a.id);
 return !arena||((arena.group===undefined||arena.group*10<RELEASED_CONFRONTATION_COUNT)&&(arena.metric!=='defeated'||arena.target<=RELEASED_CONFRONTATION_COUNT))||earned.has(a.id);
});
function renderAchievements(){
 const earned=earnedAchievements(),visible=visibleAchievementPreviews(earned);
 const reached=visible.filter(a=>earned.has(a.id)).length;
 const list=visible.filter(a=>achievementFilter==='all'||achievementGroups[achievementFilter]?.includes(a.id));
 const pages=Math.max(1,Math.ceil(list.length/5));achievementPage=Math.max(0,Math.min(achievementPage,pages-1));
 const rows=list.slice(achievementPage*5,achievementPage*5+5).map(a=>{
  const p=achievementProgress(a.id),done=earned.has(a.id),name=a.secret&&!done?'Succès secret':a.titre;
  return '<button class="achievement-entry" data-go="achievement:'+safe(a.id)+'" data-status="'+(done?'reached':'pending')+'">'+
  uiIcon(done?'succes':a.secret?'verrou':'etoile','achievement-icon')+
  '<span class="achievement-copy"><strong>'+safe(name)+'</strong><small>'+safe(a.description)+'</small></span>'+
  '<span class="achievement-status">'+(done?'Atteint':p?p.current+' / '+p.target:'Secret')+'</span></button>';
 }).join('');
 return accessibleHeading('Les Succès')+'<div class="achievement-summary">'+uiIcon('succes')+'<div><strong>'+reached+' / '+visible.length+'</strong><small>Succès débloqués</small><div class="progress" role="progressbar" aria-label="Objectifs atteints" aria-valuemin="0" aria-valuemax="'+visible.length+'" aria-valuenow="'+reached+'"><i style="width:'+reached/visible.length*100+'%"></i></div></div></div>'+
 '<select class="select" id="achievement-filter" aria-label="Catégorie de succès">'+[['all','Tous les succès'],['collection','Collection et finitions'],['boosters','Boosters'],['trials','Épreuves'],['adventures','Aventures et autres'],['confrontations','Confrontations']].map(([id,label])=>'<option value="'+id+'" '+(achievementFilter===id?'selected':'')+'>'+label+'</option>').join('')+'</select>'+
 '<div class="achievement-list">'+rows+'</div><div class="pager"><button data-go="achievementPage:-1" '+(achievementPage===0?'disabled':'')+' aria-label="Page précédente">‹ Préc.</button><span>Page '+(achievementPage+1)+' / '+pages+'</span><button data-go="achievementPage:1" '+(achievementPage>=pages-1?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button></div>'+
 '<p class="preview-note">'+(DEV_PREVIEW?'Succès DEV isolés · aucun envoi à la plateforme.':'Succès enregistrés sur cet appareil.')+'</p>';
}
function showAchievement(id){
 const earned=earnedAchievements(),a=visibleAchievementPreviews(earned).find(a=>a.id===id);if(!a)return;
 const p=achievementProgress(id),done=earned.has(a.id);
 modal(a.secret&&!done?'Succès secret':a.titre,'<div class="profile-medal">'+uiIcon(done?'succes':a.secret?'verrou':'etoile')+'</div><p>'+safe(a.description)+'</p><p>'+safe(done?'Objectif atteint.':p?'Progression : '+p.current+' / '+p.target:'Condition secrète.')+'</p>'+button('Fermer','close','secondary'));
}
function renderProfile(){
 const reached=earnedAchievements().size,titles=earnedTrialTitles(trialStats,trialRecords),extraTitles=SANCTUARY_CATALOG.filter(t=>t.group==='titles'),equipped=sanctuaryTitle(confrontationProgress)||titles.find(t=>t.id===equippedTitle&&t.earned);
 const studioProfile=!DEV_PREVIEW?globalThis.NoctiloomProfil?.obtenir():null;
 const stats=[['collection','Cartes découvertes',state.owned.size+' / '+CARDS.length],['boosters','Boosters ouverts',state.opened],['couronne','Couronnes',state.coins],['eclat','Éclats',state.dust],['jouer','Victoires',sessionWins],['etoile','Couronnes gagnées',sessionEarned]];
 return heading('Profil',true)+'<div class="profile-hero">'+uiIcon('profil','profile-avatar')+'<strong>'+safe(studioProfile?.pseudo||equipped?.name||(DEV_PREVIEW?'Profil de développement':'Voyageur des Marches'))+'</strong><small>'+safe(equipped?.name||(DEV_PREVIEW?'Développement · sauvegarde isolée':'Sauvegarde locale'))+'</small><button class="profile-archive-link" data-go="archiveOverview">Confrontations · '+releasedConfrontationArchives(confrontationProgress).defeated+' / '+RELEASED_CONFRONTATION_COUNT+'</button></div>'+
 '<div class="profile-stats">'+stats.map(([icon,label,value])=>'<div class="profile-stat">'+uiIcon(icon)+'<span><small>'+label+'</small><strong>'+value+'</strong></span></div>').join('')+'</div>'+
 '<div class="profile-links"><button class="adventure-card" data-go="tab:ach">'+uiIcon('succes','adventure-icon')+'<span class="adventure-copy"><strong>Succès</strong><small>'+reached+' objectifs atteints</small></span>'+uiIcon('suivant','adventure-arrow')+'</button>'+
 '<button class="adventure-card" data-go="profileTitles">'+uiIcon('etoile','adventure-icon')+'<span class="adventure-copy"><strong>Titres honorifiques</strong><small>'+(titles.filter(t=>t.earned).length+extraTitles.filter(t=>Object.hasOwn(confrontationProgress.unlocks??{},t.id)).length)+' / '+(titles.length+extraTitles.length)+' titres</small></span>'+uiIcon('suivant','adventure-arrow')+'</button></div>'+
 '<div class="profile-utility-actions">'+button('Sauvegardes','backupOpen','secondary')+button('Audio','titleOptions','secondary')+'</div>'+
 '<p class="preview-note">Noctiloom Studio · Progression sur cet appareil</p>';
}
function showProfileTitles(group='trials'){
 const titles=earnedTrialTitles(trialStats,trialRecords);
 const tabs=button('Épreuves','titleGroup:trials','secondary')+button('Sanctuaire','titleGroup:sanctuary','secondary');
 if(group==='sanctuary'){modal('Titres du Sanctuaire','<div class="title-group-tabs">'+tabs+'</div><div class="profile-title-list">'+SANCTUARY_CATALOG.filter(t=>t.group==='titles').map(t=>{const owned=Object.hasOwn(confrontationProgress.unlocks??{},t.id),active=confrontationProgress.activeTitle===t.id;return '<button class="profile-title profile-title-choice" data-go="sanctuaryTitleEquip:'+t.id+'" aria-pressed="'+active+'" '+(!owned?'disabled':'')+'>'+uiIcon(owned?'succes':'verrou')+'<span><strong>'+safe(t.name)+'</strong><small>'+(active?'Équipé':owned?'Disponible':'À obtenir au Sanctuaire')+'</small></span></button>'}).join('')+'</div>'+button('Fermer','close','secondary'));return;}
 modal('Titres honorifiques','<div class="title-group-tabs">'+tabs+'</div><p>Les titres se débloquent avec les médailles d’Or correspondantes.</p><div class="profile-title-list">'+titles.map(t=>'<button class="profile-title profile-title-choice" data-go="titleEquip:'+t.id+'" aria-pressed="'+(equippedTitle===t.id)+'" '+(!t.earned?'disabled':'')+'>'+uiIcon(t.earned?'succes':'verrou')+'<span><strong>'+safe(t.name)+'</strong><small>'+safe(t.trial)+' · '+(equippedTitle===t.id?'Équipé':t.earned?'Disponible':'Médaille d’Or')+'</small></span></button>').join('')+'</div>'+button('Fermer','close','secondary'));
}
function showTrialMedals(id){
 if(!Number.isInteger(id)||!trials[id])return;
 const s=trialStats[id],medals=trialChallengesFor(id,s,trialRecords[id]),level=masteryLevel(s.wins);
 const records=Object.entries(trialRecords[id]).map(([mode,r])=>'<div class="session-record"><strong>'+safe(modeNames[mode])+'</strong><small>'+r.wins+' victoire(s) · '+(r.bestScore===null?'—':r.bestScore+'/100')+' · '+safe(recordMetricLabel(id,r.bestMetric))+'</small></div>').join('');
 modal('Records · '+trials[id][0],'<p>'+s.wins+' victoire(s) · '+safe(level.title)+'</p><div class="profile-title-list">'+medals.map(m=>'<div class="profile-title" data-earned="'+m.earned+'">'+uiIcon(m.earned?'succes':'verrou')+'<span><strong>'+safe(m.name)+'</strong><small>'+safe(m.description)+'</small></span></div>').join('')+'</div><div class="session-records">'+records+'</div>'+button('Fermer','close','secondary'));
}
let journalPart='origines';
const journalSeason='marches-de-verre',journalParts=['origines','reflets-brises','au-dela-du-verre'];
function journalEntries(){return collectionMilestoneStatus(journalSeason,journalPart,cardsForCollection(CARDS,journalSeason,journalPart),sessionInventory.owned,milestoneClaims);}
function showJournal(){
 const entries=journalEntries(),label=packs.find(p=>p[0]===journalPart)[1];
 modal('Journal des découvertes','<div class="pack-choices">'+journalParts.map((id,i)=>'<button data-go="journalPart:'+id+'" aria-pressed="'+(id===journalPart)+'">'+safe(packs[i][1])+'</button>').join('')+'</div><p>'+safe(label)+' · '+entries.filter(e=>e.status==='claimed').length+' / 4 fragments</p><div class="profile-title-list">'+entries.map(e=>'<button class="profile-title journal-entry" data-status="'+e.status+'" data-go="journalEntry:'+e.threshold+'" '+(e.status==='locked'?'disabled':'')+'>'+uiIcon(e.status==='locked'?'verrou':e.status==='claimed'?'validation':'parchemin')+'<span><strong>'+safe(e.status==='locked'?'Fragment scellé':e.title)+'</strong><small>'+e.threshold+' cartes · '+(e.status==='claimed'?'Retrouvé':e.status==='claimable'?'À révéler':'Verrouillé')+'</small></span></button>').join('')+'</div>'+button('Fermer','close','secondary'));
}
function openJournalEntry(threshold){
 const e=journalEntries().find(e=>e.threshold===threshold);if(!e||e.status==='locked')return;
 if(e.status==='claimable'){
  const result=claimCollectionMilestone({seasonId:journalSeason,collectionId:journalPart,threshold,cards:cardsForCollection(CARDS,journalSeason,journalPart),owned:sessionInventory.owned,claims:milestoneClaims});
  if(!result.ok)return;
  milestoneClaims=result.claims;const r=result.milestone.reward;
  if(r.currency==='coins'){state.coins+=r.amount;sessionEarned+=r.amount;}else state.dust+=r.amount;
  render();
 }
 modal(e.title,'<p>'+safe(e.fragment)+'</p><p>Récompense récupérée : '+e.reward.amount+' '+(e.reward.currency==='coins'?'Couronnes':'Éclats')+'</p>'+button('Retour au journal','journalOpen','secondary'));
}
// Adaptateur de session du Chemin runique : règles historiques, aucune persistance.
let runeRun=null,previousRuneRitual=null;
const runeNames=['Soleil','Lune','Constellations','Œil','Spirale','Arbre','Rose des vents','Étoiles','Montagne','Vagues','Sablier','Flamme'];
function startRuneRun(){
 const mode=state.difficulty,ritual=nextRuneRitual(mode,previousRuneRitual);
 previousRuneRitual=ritual.id;
 const order=Array.from({length:12},(_,i)=>i+1);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 runeRun={mode,ritual,order,step:0,errors:0,ended:false,won:false,earned:0,status:'Observe la règle du rituel.'};
 state.screen='runeRun';render();
}
function playRune(value){
 const r=runeRun;if(state.screen!=='runeRun'||!r||r.ended||!Number.isInteger(value)||!r.order.includes(value)||r.ritual.order.slice(0,r.step).includes(value))return;
 if(value===runeExpectedAt(r.ritual,r.step)){
  r.step++;
  if(r.step===12){
   r.ended=true;r.won=true;r.earned=trialReward(trials[0][3],r.mode,trialScore(0,{errors:r.errors}));
   state.coins+=r.earned;recordSessionVictory(0,r.mode,trialScore(0,{errors:r.errors}),{errors:r.errors},r.earned);r.status='Sceau restauré ! '+trialScore(0,{errors:r.errors})+'/100 · +'+r.earned+' Couronnes';
  }else r.status='Rune activée · poursuis le rituel.';
 }else{
  r.errors++;
  if(r.errors>=trialRules(0,r.mode).maxErrors){r.ended=true;r.status='Le sceau s’est brisé. Relance une grille pour réessayer.';}
  else r.status='La rune ne répond pas.';
 }
 render();
}
function renderRuneRun(){
 const r=runeRun;if(!r)return renderTrial();
 const limit=trialRules(0,r.mode).maxErrors;
 const next=r.ended?(r.won?'Sceau restauré':'Sceau brisé'):r.mode==='maitrise'?'Étape '+(r.step+1)+' / 12':'Rune suivante : '+runeExpectedAt(r.ritual,r.step);
 const cells=r.order.map(value=>{const done=r.ritual.order.slice(0,r.step).includes(value);return '<button class="rune-play-cell" data-go="runeValue:'+value+'" '+(r.ended||done?'disabled':'')+' data-done="'+done+'" aria-label="Rune '+value+' : '+runeNames[value-1]+'"><span class="rune-play-art" style="--rx:'+((value-1)%4/3*100)+'%;--ry:'+(Math.floor((value-1)/4)/2*100)+'%" aria-hidden="true"></span><strong>'+String(value).padStart(2,'0')+'</strong></button>';}).join('');
 return heading(trials[0][0],true)+'<div class="panel rune-rule"><strong>'+safe(r.ritual.title)+'</strong><p>'+safe(r.ritual.rule)+'</p></div>'+
 '<div class="rune-play-hud"><strong>'+safe(next)+'</strong><span>Erreurs : '+r.errors+' / '+limit+'</span></div>'+
 '<div class="progress" role="progressbar" aria-label="Runes activées" aria-valuemin="0" aria-valuemax="12" aria-valuenow="'+r.step+'"><i style="width:'+r.step/12*100+'%"></i></div>'+
 '<div class="rune-play-grid">'+cells+'</div><p class="rune-play-status" role="status">'+safe(r.status)+'</p>'+
 trialRestart('Nouvelle grille','runeStart')+'<p class="preview-note">Progression locale · '+(DEV_PREVIEW?'sauvegarde DEV isolée':'sauvegarde du jeu')+'.</p>';
}
// Adaptateur Mémoire ancienne : disposition et score historiques, état de session uniquement.
let memoryRun=null,previousMemoryRitual=null,memoryTimer=null;
const memorySymbols=[
 {id:'sun',label:'Soleil',sprite:1},{id:'moon',label:'Lune',sprite:2},
 {id:'stars',label:'Constellations',sprite:3},{id:'eye',label:'Œil ancien',sprite:4},
 {id:'spiral',label:'Spirale',sprite:5},{id:'tree',label:'Arbre-mémoire',sprite:6},
 {id:'compass',label:'Rose des vents',sprite:7},{id:'flare',label:'Étoiles jumelles',sprite:8}
];
function shuffledMemory(items){
 const arr=[...items];for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;
}
function clearMemoryRun(){
 if(memoryTimer!==null)clearTimeout(memoryTimer);memoryTimer=null;memoryRun=null;
}
function refreshMemory(r){if(memoryRun===r&&state.screen==='memoryRun')render();}
function startMemoryRun(){
 clearMemoryRun();
 const mode=state.difficulty,ritual=nextMemoryRitual(mode,previousMemoryRitual);
 previousMemoryRitual=ritual.id;
 const r={mode,ritual,deck:buildMemoryDeck(memorySymbols,ritual,shuffledMemory),matched:new Set(),shown:[],moves:0,mistakes:0,preview:!!ritual.previewMs,locked:!!ritual.previewMs,ended:false,won:false,status:ritual.previewMs?'Observe les seize symboles avant que le voile retombe.':'Retrouve les huit paires pour reconstituer la fresque.'};
 memoryRun=r;state.screen='memoryRun';render();
 if(r.preview)memoryTimer=setTimeout(()=>{memoryTimer=null;if(memoryRun!==r)return;r.preview=false;r.locked=false;r.status='Le voile est retombé. Retrouve les huit paires.';refreshMemory(r);},ritual.previewMs);
}
function playMemory(index){
 const r=memoryRun;if(state.screen!=='memoryRun'||!r||r.ended||r.locked||!Number.isInteger(index)||!r.deck[index]||r.matched.has(index)||r.shown.includes(index))return;
 r.shown.push(index);
 if(r.shown.length===1){r.status='Choisis une seconde tablette.';render();return;}
 r.moves++;
 const [a,b]=r.shown;
 if(r.deck[a].id===r.deck[b].id){
  r.matched.add(a);r.matched.add(b);r.shown=[];r.status='Paire trouvée : '+r.deck[a].label+'.';
  if(r.matched.size===16){
   r.ended=true;r.won=true;
   const score=trialScore(1,{moves:r.moves,errors:r.mistakes}),earned=trialReward(trials[1][3],r.mode,score);
   state.coins+=earned;recordSessionVictory(1,r.mode,score,{moves:r.moves},earned);r.status='Fresque restaurée ! '+score+'/100 · +'+earned+' Couronnes';
  }
 }else{r.mistakes++;r.locked=true;r.status='Les deux reliques ne résonnent pas ensemble.';}
 const max=trialRules(1,r.mode).maxMoves;
 if(!r.ended&&max!==null&&r.moves>=max){r.ended=true;r.status='Limite de '+max+' coups atteinte. Relance une table.';}
 if(r.locked&&!r.ended)memoryTimer=setTimeout(()=>{memoryTimer=null;if(memoryRun!==r)return;r.shown=[];r.locked=false;r.status='Retrouve les paires.';refreshMemory(r);},560);
 render();
}
function renderMemoryRun(){
 const r=memoryRun;if(!r)return renderTrial();
 const pairs=r.matched.size/2,limit=trialRules(1,r.mode).maxMoves;
 const cells=r.deck.map((item,i)=>{
  const matched=r.matched.has(i),shown=matched||r.preview||r.shown.includes(i),sprite=item.sprite-1;
  return '<button class="memory-play-cell" data-go="memoryValue:'+i+'" data-matched="'+matched+'" aria-pressed="'+shown+'" aria-label="'+safe(shown?item.label+(matched?' · paire trouvée':' · révélée'):'Tablette '+(i+1)+' · face cachée')+'" '+(r.ended||r.locked||shown?'disabled':'')+'>'+
  (shown?'<span class="memory-play-art" style="--rx:'+((sprite%4)/3*100)+'%;--ry:'+(Math.floor(sprite/4)/2*100)+'%" aria-hidden="true"></span>':'<span class="memory-play-back" aria-hidden="true">✧</span>')+'</button>';
 }).join('');
 const fresco=Array.from({length:8},(_,i)=>'<span class="memory-piece" data-revealed="'+(i<pairs)+'" style="--fx:'+((i%4)/3*100)+'%;--fy:'+(Math.floor(i/4)*100)+'%" aria-hidden="true"></span>').join('');
 return heading(trials[1][0],true)+'<div class="panel rune-rule"><strong>'+safe(r.ritual.title)+'</strong><p>'+safe(r.ritual.rule)+'</p></div>'+
 '<div class="rune-play-hud"><strong>Paires : '+pairs+' / 8</strong><span>Coups : '+r.moves+(limit===null?'':' / '+limit)+' · Erreurs : '+r.mistakes+'</span></div>'+
 '<div class="memory-fresco-preview" role="group" aria-label="Fresque : '+pairs+' fragments sur 8"><div>'+fresco+'</div></div>'+
 '<div class="memory-play-grid" role="group" aria-label="Seize tablettes à associer">'+cells+'</div><p class="rune-play-status" role="status">'+safe(r.status)+'</p>'+
 trialRestart('Nouvelle table','memoryStart')+'<p class="preview-note">Progression locale · '+(DEV_PREVIEW?'sauvegarde DEV isolée':'sauvegarde du jeu')+'.</p>';
}
// Serrure d'Éther : moteur historique et récompenses de session uniquement.
let lockRun=null;
const crystalNames=['Azur','Améthyste','Ambre','Émeraude','Givre','Prisme'];
function startLockRun(){
 const mode=state.difficulty;
 lockRun={mode,puzzle:makeEtherPuzzle(mode),selected:[],tries:0,ended:false,won:false,status:'Choisis trois cristaux qui satisfont le sceau.'};
 state.screen='lockRun';render();
}
function selectLockCrystal(index){
 const r=lockRun;if(state.screen!=='lockRun'||!r||r.ended||!Number.isInteger(index)||index<0||index>=r.puzzle.values.length)return;
 const pos=r.selected.indexOf(index);
 if(pos>=0)r.selected.splice(pos,1);
 else if(r.selected.length<3)r.selected.push(index);
 else {r.status='Trois cristaux maximum : retire une pierre pour en choisir une autre.';render();return;}
 r.status=r.selected.length===3?'Trois cristaux prêts : active le sceau.':'Cristaux sélectionnés : '+r.selected.length+' / 3.';
 render();
}
function validateLock(){
 const r=lockRun;if(state.screen!=='lockRun'||!r||r.ended||r.selected.length!==3)return;
 const result=evaluateEtherAttempt(r.puzzle,r.selected);if(!result)return;
 if(result.won){
  r.ended=true;r.won=true;
  const score=trialScore(2,{attempts:r.tries}),earned=trialReward(trials[2][3],r.mode,score);
  state.coins+=earned;recordSessionVictory(2,r.mode,score,{attempts:r.tries},earned);r.status='Serrure ouverte ! '+score+'/100 · +'+earned+' Couronnes';
 }else{
  r.tries++;r.selected=[];
  const left=trialRules(2,r.mode).maxAttempts-r.tries;
  r.ended=left===0;r.status=etherAttemptFeedback(r.puzzle,result)+(r.ended?' Le mécanisme s’est figé.':' Encore '+left+' essai(s).');
 }
 render();
}
function renderLockRun(){
 const r=lockRun;if(!r)return renderTrial();
 const p=r.puzzle,limit=trialRules(2,r.mode).maxAttempts,sum=r.selected.reduce((a,i)=>a+p.values[i],0);
 const cells=p.values.map((value,i)=>'<button class="lock-play-crystal" data-go="lockValue:'+i+'" data-value="'+value+'" aria-pressed="'+r.selected.includes(i)+'" aria-label="Cristal '+crystalNames[i]+' de valeur '+value+'" '+(r.ended?'disabled':'')+'><span class="lock-crystal-art" style="--ex:'+((i+1)%3/2*100)+'%;--ey:'+(Math.floor((i+1)/3)/2*100)+'%" aria-hidden="true"></span><strong>'+value+'</strong></button>').join('');
 const slots=Array.from({length:3},(_,i)=>'<span class="lock-play-slot">'+(r.selected[i]===undefined?'◇':p.values[r.selected[i]])+'</span>').join('');
 return heading(trials[2][0],true)+'<div class="lock-play-hud panel"><span class="lock-play-dial" data-result="'+(r.ended?(r.won?'won':'lost'):'pending')+'" aria-hidden="true"></span><div><small>Objectif du sceau</small><strong class="lock-target">'+p.target+'</strong><span>Somme : '+sum+' / '+p.target+' · Essais : '+(limit-r.tries)+' / '+limit+'</span><div class="lock-play-slots" aria-label="Cristaux sélectionnés">'+slots+'</div></div></div>'+
 '<div class="panel rune-rule"><strong>Règle du sceau</strong><p>'+safe(etherRule(p))+'</p></div>'+
 '<div class="lock-play-grid" role="group" aria-label="Six cristaux numérotés">'+cells+'</div><p class="rune-play-status" role="status">'+safe(r.status)+'</p>'+
 '<button class="btn" data-go="lockValidate" '+(r.ended||r.selected.length!==3?'disabled':'')+'>Activer le sceau</button>'+trialRestart('Nouveau mécanisme','lockStart')+'<p class="preview-note">Progression locale · '+(DEV_PREVIEW?'sauvegarde DEV isolée':'sauvegarde du jeu')+'.</p>';
}
// Fouilles interdites : sites et sondes historiques, état de session uniquement.
let excavationRun=null,previousExcavationSite=null;
function startExcavationRun(){
 const mode=state.difficulty,site=makeExcavationSite(previousExcavationSite);
 previousExcavationSite=site.id;
 excavationRun={mode,site,dug:new Set(),hints:0,guided:site.entrance,ended:false,won:false,artifactFound:false,status:'L’entrée sûre est repérée. Suis la lueur turquoise.'};
 state.screen='excavationRun';render();
}
function digExcavation(i){
 const r=excavationRun;if(state.screen!=='excavationRun'||!r||r.ended||!Number.isInteger(i)||i<0||i>=25||r.dug.has(i))return;
 r.guided=null;r.dug.add(i);
 if(r.site.bombs.has(i)){
  r.ended=true;r.status='Une rune corrompue s’est éveillée. Les cinq pièges sont révélés.';
 }else{
  if(i===r.site.artifactIndex)r.artifactFound=true;
  const target=trialRules(3,r.mode).safeTarget,adjacent=r.site.numbers[i];
  if(r.dug.size===target){
   r.ended=true;r.won=true;
   const score=trialScore(3,{hints:r.hints}),earned=trialReward(trials[3][3],r.mode,score);
   state.coins+=earned;recordSessionVictory(3,r.mode,score,{hints:r.hints},earned);r.status='Fouille accomplie ! '+score+'/100 · +'+earned+' Couronnes';
  }else r.status='Dalle '+(i+1)+' : '+(adjacent?adjacent+' piège(s) voisin(s).':'aucun piège adjacent.')+' Continue la fouille.';
 }
 render();
}
function probeExcavation(){
 const r=excavationRun;if(state.screen!=='excavationRun'||!r||r.ended)return;
 const hint=chooseExcavationGuide(r.site,r.dug);
 if(hint){r.hints++;r.guided=hint.index;r.status=hint.deduction?'Les dalles observées indiquent un passage sûr.':'La sonde a repéré un passage sûr.';}
 else r.status='Tous les passages sûrs ont été explorés.';
 render();
}
function renderExcavationRun(){
 const r=excavationRun;if(!r)return renderTrial();
 const safeCount=[...r.dug].filter(i=>!r.site.bombs.has(i)).length,target=trialRules(3,r.mode).safeTarget;
 const cells=Array.from({length:25},(_,i)=>{
  const trap=r.ended&&!r.won&&r.site.bombs.has(i),dug=r.dug.has(i),guided=!r.ended&&r.guided===i;
  const revealed=dug&&!trap,artifact=revealed&&i===r.site.artifactIndex,adjacent=r.site.numbers[i];
  const art=trap?3:revealed?(adjacent?1:[1,2,4,5,6][(i*7)%5]):0;
  const label=trap?'Dalle '+(i+1)+' : piège runique':revealed?'Dalle '+(i+1)+' fouillée : '+(adjacent?adjacent+' piège(s) voisin(s)':'aucun piège voisin')+(artifact?' · vestige retrouvé':''):guided?'Dalle '+(i+1)+' : passage sûr repéré':'Fouiller la dalle '+(i+1);
  return '<button class="excavation-play-cell" data-go="excavationValue:'+i+'" data-guided="'+guided+'" data-dug="'+revealed+'" data-trap="'+trap+'" aria-label="'+safe(label)+'" '+(r.ended||dug?'disabled':'')+'><span class="excavation-play-art" style="--ex:'+(art%3/2*100)+'%;--ey:'+(Math.floor(art/3)/2*100)+'%" aria-hidden="true"></span>'+(revealed&&adjacent?'<b class="excavation-clue">'+adjacent+'</b>':'')+(artifact?'<span class="excavation-artifact" aria-hidden="true">✧</span>':'')+'</button>';
 }).join('');
 return heading(trials[3][0],true)+'<div class="panel rune-rule"><strong>'+safe(r.site.title)+'</strong><p>'+safe(r.site.description)+'</p><p class="excavation-artifact-note">'+safe(r.artifactFound?'Vestige retrouvé : '+r.site.artifact:'Vestige facultatif · sans bonus de Couronnes')+'</p></div>'+
 '<div class="rune-play-hud"><strong>Dalles sûres : '+safeCount+' / '+target+'</strong><span>5 pièges · Sondes : '+r.hints+'</span></div>'+
 '<div class="progress" role="progressbar" aria-label="Dalles sûres" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+safeCount+'"><i style="width:'+safeCount/target*100+'%"></i></div>'+
 '<div class="excavation-play-grid" role="group" aria-label="Vingt-cinq dalles, cinq pièges">'+cells+'</div><p class="rune-play-status" role="status">'+safe(r.status)+'</p>'+
 '<button class="secondary excavation-probe" data-go="excavationProbe" '+(r.ended?'disabled':'')+' aria-label="Sonder un passage sûr : moins 10 points au score">Sonder un passage · −10 points</button>'+trialRestart('Nouvelle fouille','excavationStart')+'<p class="preview-note">Progression locale · '+(DEV_PREVIEW?'sauvegarde DEV isolée':'sauvegarde du jeu')+'.</p>';
}
// Laboratoire : catalogue et règles historiques, découvertes en mémoire uniquement.
const alchemyIngredients=['Mousse','Soleil','Cristal','Lune','Fleur','Givre'];
let alchemyRun=null,alchemyKnown=restoredState.alchemyKnown,alchemyTimer=null,alchemySession=0,grimoirePage=0;
function clearAlchemyRun(){
 if(alchemyTimer!==null)clearTimeout(alchemyTimer);
 alchemyTimer=null;alchemyRun=null;
}
function refreshAlchemy(r){if(alchemyRun===r&&state.screen==='alchemyRun')render();}
function startAlchemyRun(){
 clearAlchemyRun();
 const mode=state.difficulty,required=mode==='maitrise'?3:2;
 const recipes=selectAlchemyRecipes(alchemyRecipes,required,alchemyKnown,shuffledMemory);
 alchemyRun={mode,required,recipes,round:0,errors:0,selected:[],busy:false,ended:false,won:false,phase:'pending',session:++alchemySession,status:'Déduis les ingrédients grâce aux indices du sceau.'};
 state.screen='alchemyRun';render();
}
function selectAlchemyIngredient(i){
 const r=alchemyRun;if(state.screen!=='alchemyRun'||!r||r.ended||r.busy||!Number.isInteger(i)||i<0||i>=6)return;
 const pos=r.selected.indexOf(i);
 if(pos>=0)r.selected.splice(pos,1);
 else if(r.selected.length<r.required)r.selected.push(i);
 else {r.status=r.required+' ingrédients maximum : retire une sélection.';render();return;}
 r.status=r.selected.length===r.required?'Les essences sont prêtes : active le chaudron.':'Essences sélectionnées : '+r.selected.length+' / '+r.required+'.';
 render();
}
function mixAlchemy(){
 const r=alchemyRun;if(state.screen!=='alchemyRun'||!r||r.ended||r.busy||r.selected.length!==r.required)return;
 const [name,required]=r.recipes[r.round],choice=[...r.selected],reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 r.busy=true;r.phase='brewing';r.status='Le mélange entre en résonance…';render();
 alchemyTimer=setTimeout(()=>{
  alchemyTimer=null;if(alchemyRun!==r)return;
  if(choice.every(i=>required.includes(i))){
   alchemyKnown=rememberAlchemyRecipe(alchemyKnown,recipeIndex(alchemyRecipes,name));
   r.round++;r.phase='success';
   if(r.round===3){
    r.ended=true;r.won=true;
    const score=trialScore(4,{errors:r.errors}),earned=trialReward(trials[4][3],r.mode,score);
    state.coins+=earned;recordSessionVictory(4,r.mode,score,{errors:r.errors},earned);r.status='Alchimie maîtrisée ! '+score+'/100 · +'+earned+' Couronnes';
   }else r.status=name+' réussie ! Retiens ce mélange.';
  }else{
   r.errors++;r.phase='error';
   const left=trialRules(4,r.mode).maxErrors-r.errors;
   if(left===0){r.ended=true;r.status='Mélange instable : le laboratoire est scellé.';}
   else r.status='Mélange instable : '+left+' erreur(s) possible(s).';
  }
  refreshAlchemy(r);
  if(!r.ended)alchemyTimer=setTimeout(()=>{
   alchemyTimer=null;if(alchemyRun!==r)return;
   r.selected=[];r.busy=false;r.phase='pending';r.status='Déduis les ingrédients grâce aux indices du sceau.';refreshAlchemy(r);
  },reduced?170:850);
 },reduced?30:570);
}
function renderAlchemyRun(){
 const r=alchemyRun;if(!r)return renderTrial();
 const limit=trialRules(4,r.mode).maxErrors,recipe=r.recipes[Math.min(r.round,2)],clue=alchemyClue(r.mode,recipe,r.round+r.session);
 const cells=alchemyIngredients.map((name,i)=>'<button class="alchemy-play-cell" data-go="alchemyValue:'+i+'" aria-pressed="'+r.selected.includes(i)+'" aria-label="'+safe(name+' · sceau '+(i+1)+' · essence '+ALCHEMY_ESSENCES[i])+'" '+(r.ended||r.busy?'disabled':'')+'><span class="alchemy-play-art" style="--ax:'+(i%3/2*100)+'%;--ay:'+(Math.floor(i/3)/2*100)+'%" aria-hidden="true"></span><strong>'+name+' · '+(i+1)+'</strong><small>'+ALCHEMY_ESSENCES[i]+'</small></button>').join('');
 const slots=Array.from({length:r.required},(_,i)=>'<span class="alchemy-play-slot">'+(r.selected[i]===undefined?'◇':alchemyIngredients[r.selected[i]])+'</span>').join('');
 return heading(trials[4][0],true)+'<div class="lock-play-hud panel alchemy-play-hud"><span class="alchemy-play-cauldron" data-phase="'+r.phase+'" aria-hidden="true"></span><div><small>'+safe(ALCHEMY_MODES[r.mode].title)+'</small><strong class="alchemy-play-name">'+safe(recipe[0])+'</strong><span>Potions : '+r.round+' / 3 · Erreurs : '+r.errors+' / '+limit+'</span><div class="lock-play-slots">'+slots+'</div></div></div>'+
 '<div class="panel rune-rule"><strong>'+safe(clue.title)+'</strong><p class="alchemy-play-clue">'+safe(clue.detail)+'</p></div>'+
 '<div class="progress" role="progressbar" aria-label="Potions réussies" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+r.round+'"><i style="width:'+r.round/3*100+'%"></i></div>'+
 '<div class="alchemy-play-grid" role="group" aria-label="Six ingrédients">'+cells+'</div><p class="rune-play-status" role="status">'+safe(r.status)+'</p>'+
 '<button class="btn" data-go="alchemyMix" '+(r.ended||r.busy||r.selected.length!==r.required?'disabled':'')+'>Mélanger</button>'+
 '<div class="alchemy-play-actions">'+button('Grimoire '+alchemyKnown.length+'/20','alchemyGrimoire','secondary')+trialRestart('Nouvelle session','alchemyStart')+'</div><p class="preview-note">Gains et recettes enregistrés localement.</p>';
}
function showAlchemyGrimoire(){
 const pages=Math.ceil(alchemyRecipes.length/5);
 grimoirePage=Math.max(0,Math.min(pages-1,grimoirePage));
 const entries=alchemyRecipes.slice(grimoirePage*5,grimoirePage*5+5).map((recipe,i)=>{
  const id=grimoirePage*5+i,known=alchemyKnown.includes(id);
  return '<div class="profile-title" data-known="'+known+'">'+uiIcon(known?'potion':'verrou')+'<span><strong>'+safe(known?recipe[0]:id<12?'Formule scellée '+(id+1):'Grand Œuvre scellé '+(id-11))+'</strong><small>'+safe(known?recipe[1].map(k=>alchemyIngredients[k]).join(' + '):recipe[1].length+' essences · à découvrir')+'</small></span></div>';
 }).join('');
 modal('Le Grimoire retrouvé','<p class="alchemy-known-count">'+alchemyKnown.length+' / '+alchemyRecipes.length+' formules retrouvées</p><div class="profile-title-list">'+entries+'</div><div class="pager"><button data-go="alchemyGrimoirePage:-1" '+(grimoirePage===0?'disabled':'')+'>‹ Préc.</button><span>'+(grimoirePage+1)+' / '+pages+'</span><button data-go="alchemyGrimoirePage:1" '+(grimoirePage>=pages-1?'disabled':'')+'>Suiv. ›</button></div>'+button('Fermer','close','secondary'));
}
// Confrontations : moteur expérimental historique, indépendant des ressources et sauvegardes.
const allianceRoles=['Héros','Créature','Sort','Artefact'];
let alliance={},battleRank=0,arenaBattle=null,confrontationProgress=restoredState.confrontations;
let sanctuaryTab='rewards',sanctuaryPending=null,aethericSelected=0,aethericPending=null;
const activeBackUrl=()=>root+'cards/'+cardBack(confrontationProgress).art;
const backThumbnail=item=>'<button class="sanctuary-back-preview" data-go="sanctuaryPreview:'+safe(item.id)+'" aria-label="Agrandir '+safe(item.name)+'"><img src="'+root+'cards/'+item.art+'" alt=""></button>';
const sanctuaryIcon=()=>'<img class="vestige-small" src="./assets/ui-v2/hd/icons/vestige.png?v=tablette-3" alt="">';
function ownedAllianceCards(){return CARDS.filter(c=>state.owned.has(c.id)&&allianceRoles.includes(c.type));}
function selectedAlliance(){
 return allianceRoles.map(role=>CARD_BY_ID.get(alliance[role])).filter(c=>c&&state.owned.has(c.id));
}
function confrontationArtwork(rank, extraClass=''){
 const fallback=hubAssetRoot+'confrontations-1080.webp';
 const artwork=confrontationArtworkPath(rank)?.replace(/\.png$/,'.webp');
 const cls=extraClass?' class="'+extraClass+'"':'';
 return '<img'+cls+' src="'+(artwork?root+artwork:fallback)+'" alt="" decoding="async"'+(artwork?' data-confrontation-art="'+safe(fallback)+'"':'')+'>';
}
document.addEventListener('error',event=>{
 const img=event.target;
 if(img instanceof HTMLImageElement && img.dataset.confrontationArt){
  const fallback=img.dataset.confrontationArt;
  delete img.dataset.confrontationArt;
  img.src=fallback;
 }
},true);
// Les portraits, la liste des rangs et le combat partagent le même catalogue.
const arenaRanks=enemies.map((_,rank)=>rank).filter(isConfrontationAvailable);
const arenaFighter=c=>c.type==='Héros'||c.type==='Créature';
const arenaIcon=(key,label='')=>'<img class="du-stat" src="./assets/icons/stat-'+key+'-hd.webp" alt="'+safe(label)+'">';
const arenaRoleIcons=['jouer','expeditions','astral','coffre'];
function arenaStars(){
 return '<span class="du-sparks" aria-hidden="true">'+Array.from({length:14},(_,i)=>
  '<i style="left:'+((i*37+7)%96)+'%;top:'+(23+i*17%58)+'%;animation-delay:-'+i*.39+'s"></i>').join('')+'</span>';
}
function arenaBar(b){
 const active=b?.status==='active';
 return `<header class="du-bar">
  <button data-go="${active?'duLeave':b?'arenaBack':'back'}" aria-label="${active?'Abandonner la confrontation':'Retour'}" class="du-back">‹</button>
  <h1>${b?'<span class="arena-turn">Tour '+b.turn+'</span>':'Confrontations'}</h1>
  ${b?'<button data-go="duGuide" class="du-help" aria-label="Guide du combat">?</button>':
   '<button class="du-balance" data-go="sanctuary" aria-label="Sanctuaire, '+confrontationProgress.vestiges+' Vestiges">'+sanctuaryIcon()+confrontationProgress.vestiges+'</button>'}
 </header>`;
}
function arenaRankPicker(enemy){
 const tiers=[...new Set(arenaRanks.map(i=>enemies[i].difficulty))];
 return `<label class="du-rank">${safe(enemy.difficulty)}　${enemy.power} ▾
  <select id="arena-rank" aria-label="Choisir l’adversaire">${tiers.map(tier=>
   '<optgroup label="'+safe(tier)+'">'+arenaRanks.filter(i=>enemies[i].difficulty===tier).map(i=>{
    const e=enemies[i],reward=confrontationReward(confrontationProgress,confrontationId(i));
    return '<option value="'+i+'" '+(battleRank===i?'selected':'')+'>'+e.power+' · '+safe(e.name)+' · +'+reward.total+' V'+(reward.firstVictory?'':' ✓')+'</option>';
   }).join('')+'</optgroup>').join('')}</select>
 </label>`;
}
function arenaSlot(role,i,owned){
 const choices=owned.filter(c=>c.type===role),card=choices.find(c=>c.id===alliance[role]);
 const label=card?role+' · '+card.name:choices.length?'Choisir un '+role:'Découvrir une carte · '+role;
 return `<button data-go="duPick:${i}" class="du-slot du-role-${i}" aria-label="${safe(label)}" title="${safe(label)}">
  <span class="du-inset">${card?'<img class="du-face" src="'+CARD_ART[card.id].thumbnail+'" alt="">':uiIcon(arenaRoleIcons[i],'du-emblem')}
   <span class="du-kind">${safe(role)}</span>
  </span>
  <span class="du-add" aria-hidden="true">${card?'✎':choices.length?'+':'◇'}</span>
 </button>`;
}
function arenaPick(i){
 const role=allianceRoles[i];if(!role)return;
 const cards=ownedAllianceCards().filter(c=>c.type===role);
 if(!cards.length){
  modal(role,'<p>Aucune carte de ce type dans ta collection. Ouvre un booster pour agrandir ton alliance.</p>'+button('Voir les boosters','duPacks'));
  return;
 }
 modal(role,`<div class="du-roster">${cards.map(c=>{
  const st=stats(c);
  return `<button data-go="duCard:${c.id}" aria-pressed="${alliance[role]===c.id}">
   <img loading="lazy" src="${CARD_ART[c.id].thumbnail}" alt="">
   <span><strong>${safe(c.name)}</strong><small>${arenaIcon('eclat','Éclat')} ${st.attack}　${arenaIcon('garde','Garde')} ${st.health}　${arenaIcon('flux','Flux')} ${st.flux}</small></span>
   <b>${alliance[role]===c.id?'✓':'+'}</b></button>`;
 }).join('')}</div>`+(alliance[role]?button('Libérer la place','duClear:'+i,'secondary'):''));
}
function fillAlliance(){
 const owned=ownedAllianceCards();
 for(const role of allianceRoles){
  if(alliance[role])continue;
  const score=c=>c.attack+c.health+stats(c).flux;
  const best=owned.filter(c=>c.type===role).sort((a,b)=>score(b)-score(a))[0];
  if(best)alliance[role]=best.id;
 }
}
function changeRank(direction){
 if(state.tab!=='play'||state.screen!=='confrontations'||dialog.open)return;
 battleRank=arenaRanks[(arenaRanks.indexOf(battleRank)+direction+arenaRanks.length)%arenaRanks.length];
 render();
}
// Laisser le défilement vertical et le zoom à l’appareil.
let swipeStart=null;
stage.addEventListener('pointerdown',e=>{
 swipeStart=e.isPrimary&&e.target.closest('.du-carousel')&&!e.target.closest('button,select,label')?[e.pointerId,e.clientX,e.clientY]:null;
},{passive:true});
stage.addEventListener('pointercancel',()=>{swipeStart=null});
stage.addEventListener('pointerup',e=>{
 if(!swipeStart||e.pointerId!==swipeStart[0])return;
 const dx=e.clientX-swipeStart[1],dy=e.clientY-swipeStart[2];swipeStart=null;
 if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))changeRank(dx<0?1:-1);
},{passive:true});
function renderConfrontations(){
 const owned=ownedAllianceCards(),team=selectedAlliance(),valid=team.some(arenaFighter),eligible=owned.some(arenaFighter);
 const enemy=enemies[battleRank],reward=confrontationReward(confrontationProgress,confrontationId(battleRank));
 const fillable=owned.some(c=>!alliance[c.type]);
 const hint=valid?'':eligible?'Choisis un Héros ou une Créature pour combattre.':'Découvre un Héros ou une Créature dans les boosters.';
 const power=valid?createReleasedBattle(team,battleRank):null;
 return `<section class="du-screen">
  <div class="du-scene du-carousel">
   ${confrontationArtwork(battleRank,'du-art')}${arenaStars()}${arenaBar()}${arenaRankPicker(enemy)}
   <button class="du-prev" data-go="duRank:-1" aria-label="Adversaire précédent"><i></i></button>
   <button class="du-next" data-go="duRank:1" aria-label="Adversaire suivant"><i></i></button>
   <div class="du-identity">
    <h2>${safe(enemy.name)}</h2>
    <div class="du-strength">${arenaIcon('garde')} Garde <b>${enemy.hp}</b><em>◆</em>${arenaIcon('eclat')} Attaque <b>${enemy.attack}</b></div>
    <div class="du-track" aria-hidden="true">${arenaRanks.map(i=>'<i class="'+(battleRank===i?'current':confrontationProgress.opponents[confrontationId(i)]?.wins?'won':'')+'"></i>').join('')}</div>
   </div>
  </div>
  <div class="du-deck">
   <div class="du-teamline"><h3>Alliance <small>${team.length}/4</small></h3>
    ${power?`<span class="du-score">${arenaIcon('eclat','Éclat')}${power.attack}${arenaIcon('garde','Garde')}${power.maxHealth}${arenaIcon('flux','Flux')}${power.spell}</span>`:''}
    ${fillable&&eligible?'<button data-go="duAuto" aria-label="Compléter automatiquement l’alliance">✦ Auto</button>':team.length?'<button data-go="duReset">Retirer tout</button>':'<button data-go="duGuide">Guide　?</button>'}
   </div>
   <div class="du-slots">${allianceRoles.map((role,i)=>arenaSlot(role,i,owned)).join('')}</div>
   ${hint?'<p class="du-hint">'+hint+'</p>':''}
   <div class="du-loot arena-reward" data-first="${reward.firstVictory}" data-reward="${reward.total}">${sanctuaryIcon()} <strong>+${reward.total} Vestiges</strong><span>${reward.firstVictory?'1re victoire ×3':'Déjà vaincu ✓'}</span></div>
   <div class="du-launch">
    <button class="du-shrine" data-go="sanctuary">${uiIcon('astral')}Sanctuaire</button>
    ${eligible?`<button class="du-gold" data-go="arenaStart" ${valid?'':'disabled'}>${uiIcon('jouer')} Combattre</button>`:'<button class="du-gold" data-go="tab:packs">'+uiIcon('boosters')+' Voir les boosters</button>'}
   </div>
  </div>
 </section>`;
}
function archiveRate(rate){return rate===null?'—':rate+' %';}
function renderArchiveOverview(){
 const a=releasedConfrontationArchives(confrontationProgress);
 const number=n=>n.toLocaleString('fr-FR');
 const metrics=[['Adversaires',a.defeated+' / '+RELEASED_CONFRONTATION_COUNT],['Réussite',archiveRate(a.rate)],['Victoires',number(a.wins)],['Défaites',number(a.losses)],['Vestiges obtenus',number(a.earned)],['Vestiges dépensés',number(a.spent)]];
 return '<div class="archive-overview" data-defeated="'+a.defeated+'" data-wins="'+a.wins+'" data-losses="'+a.losses+'"><div class="panel archive-metrics">'+metrics.map(([label,value])=>'<div><small>'+safe(label)+'</small><strong>'+safe(value)+'</strong></div>').join('')+'</div>'+
 '<div class="archive-difficulties">'+a.groups.map(g=>'<button class="panel archive-difficulty" data-go="archiveDetail:'+g.index+'-0"><span><strong>'+safe(g.name)+'</strong><small>'+number(g.wins)+' V · '+number(g.losses)+' D · '+archiveRate(g.rate)+'</small></span><span class="archive-completion"><strong>'+g.defeated+' / 10</strong><span class="progress" role="progressbar" aria-label="'+safe(g.name)+' : adversaires vaincus" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+g.defeated+'"><i style="width:'+g.defeated*10+'%"></i></span></span></button>').join('')+'</div>'+
 '<p class="archive-footnote">'+(a.highest===null?'Aucun adversaire vaincu.':'Plus haut rang vaincu : '+safe(enemies[a.highest].difficulty+' '+enemies[a.highest].power))+'</p></div>';
}
function showArchiveDetail(value){
 if(state.screen!=='profile'&&!(state.screen==='sanctuary'&&sanctuaryTab==='archives'))return;
 if(!/^[0-2]-[01]$/.test(value))return;
 const [tier,page]=value.split('-').map(Number),g=releasedConfrontationArchives(confrontationProgress).groups[tier];
 if(!g)return;
 const rows=g.opponents.slice(page*5,page*5+5).map(r=>{
  const enemy=enemies[r.rank];
  return '<div class="archive-opponent panel" data-rank="'+r.rank+'">'+((r.wins||r.losses)&&confrontationArtworkPath(r.rank)?confrontationArtwork(r.rank,'archive-enemy-art'):'')+'<strong>'+safe(enemy.power+' · '+enemy.name)+'</strong><small>'+(r.wins?'Vaincu':r.losses?'Tenté':'À découvrir')+' · '+r.wins+' V / '+r.losses+' D</small><small>Record : '+(r.bestTurns===null?'—':r.bestTurns+' tour(s)')+' · Garde : '+(r.bestGuard===null?'—':r.bestGuard+' %')+'</small></div>';
 }).join('');
 modal('Archives · '+g.name,'<div class="archive-detail"><p class="hint">'+g.defeated+' vaincus · '+g.remaining+' restants · '+archiveRate(g.rate)+'</p>'+rows+
 '<div class="archive-pager">'+button('I – V','archiveDetail:'+tier+'-0','secondary')+button('VI – X','archiveDetail:'+tier+'-1','secondary')+'</div><p class="archive-footnote">Records de victoire depuis leur activation. — : aucun record disponible.</p>'+button('Retour','archiveOverview','secondary')+'</div>');
}
function showArchiveOverview(){
 if(state.screen==='profile')modal('Archives des Confrontations',renderArchiveOverview()+button('Fermer','close','secondary'));
 else if(state.screen==='sanctuary'&&sanctuaryTab==='archives'&&dialog.open)dialog.close();
}
function renderSanctuary(){
 const sanctuaryArts={rewards:root+'sanctuary/sanctuaire-des-vestiges.webp',backs:root+'sanctuary/sanctuaire-dos-de-cartes.webp',astral:root+'sanctuary/sanctuaire-aetherique.webp',titles:root+'sanctuary/sanctuaire-titres.webp',archives:root+'sanctuary/sanctuaire-archives.webp'};
 const head=heading('Sanctuaire',true)+'<div class="adventure-hero sanctuary-hero"><img src="'+(sanctuaryArts[sanctuaryTab]||mini+'confrontations-arena.svg')+'" alt=""><h2>Sanctuaire des Vestiges</h2></div>'+switcher(SANCTUARY_TABS,sanctuaryTab,'sanctuaryTab');
 const categories=[['backs','Dos de cartes','Personnalisation de la collection'],['astral','Finition Aethérique','Consécration des cartes'],['titles','Titres','Distinctions honorifiques'],['reliquaries','Reliquaires','Récompenses arcaniques']];
 const statusNames={unknown:'Indisponible',owned:'Obtenu',locked:'Verrouillé',condition:'Condition non remplie',funds:'Vestiges insuffisants',available:'Obtenir'};
 const row=item=>{
  const original=item.id==='original',offer=original?{status:'owned'}:sanctuaryOffer(confrontationProgress,item.id),equipped=cardBack(confrontationProgress).id===item.id,owned=offer.status==='owned';
  return '<div class="sanctuary-offer panel" data-back="'+safe(item.id)+'" data-equipped="'+equipped+'">'+backThumbnail(item)+'<span><strong>'+safe(item.name)+'</strong><small>'+(original?'Gratuit':item.cost+' Vestiges')+(owned?' · Possédé':'')+'</small></span><button class="secondary" data-go="'+(owned?'sanctuaryEquip:':'sanctuaryBuy:')+safe(item.id)+'" '+(equipped||!owned&&offer.status!=='available'?'disabled':'')+'>'+(equipped?'Équipé':owned?'Équiper':offer.status==='funds'?'Solde insuffisant':safe(statusNames[offer.status]))+'</button></div>';
 };
 let body='';
 if(sanctuaryTab==='rewards')body='<div class="sanctuary-categories">'+categories.map(([id,name,desc])=>'<div class="sanctuary-category panel"><img class="rb-sanctuary-cover" alt="" src="'+(sanctuaryArts[id]||sanctuaryArts.rewards)+'"><strong>'+safe(name)+'</strong><small>'+safe(desc)+'</small>'+(id==='backs'?'<button class="secondary" data-go="sanctuaryTab:backs">Consulter</button>':'<button class="secondary" data-go="sanctuaryTab:'+id+'">Consulter</button>')+'</div>').join('')+'</div>';
 else if(sanctuaryTab==='backs')body='<div class="sanctuary-offers">'+[ORIGINAL_BACK,...SANCTUARY_CATALOG.filter(i=>i.group==='backs')].map(row).join('')+'</div>'+button('Retour aux récompenses','sanctuaryTab:rewards','secondary');
 else if(sanctuaryTab==='archives')body=renderArchiveOverview();
 else if(sanctuaryTab==='astral'){
  const eligible=CARDS.filter(c=>state.owned.has(c.id)&&!finishQuantity(sessionInventory.finishCounts,'aetheric',c.id));
  if(!eligible.some(c=>c.id===aethericSelected))aethericSelected=eligible[0]?.id??0;
  const snapshot={...sessionInventory,confrontations:confrontationProgress},status=aethericOffer(snapshot,aethericSelected,saveCardIds,{sandbox:DEV_SANDBOX});
  const unlocked=DEV_SANDBOX||(isConfrontationAvailable(29)&&!!confrontationProgress.opponents[confrontationId(29)]?.wins);
  const labels={locked:isConfrontationAvailable(29)?'Vaincre le dernier adversaire requis.':'Disponible lors d’une prochaine saison.',missing:'Aucune carte à consacrer.',funds:'Vestiges insuffisants.',limit:'Inventaire plein.',available:'La carte originale sera conservée.'};
  body='<div class="panel sanctuary-empty aetheric-altar"><strong>Consécration Aethérique</strong><small>'+CARDS.filter(c=>finishQuantity(sessionInventory.finishCounts,'aetheric',c.id)>0).length+' / '+CARDS.length+' cartes consacrées</small><p>'+safe(unlocked?(labels[status]||'Sélectionne une carte.'):labels.locked)+'</p>'+(unlocked&&eligible.length?'<select class="select" id="aetheric-card" aria-label="Carte à consacrer">'+eligible.map(c=>'<option value="'+c.id+'" '+(c.id===aethericSelected?'selected':'')+'>'+safe(c.name)+'</option>').join('')+'</select><button class="btn" data-go="aethericPurchase" '+(status==='available'?'':'disabled')+'>Consacrer · '+AETHERIC_COST+' Vestiges</button>':'')+'</div>';
 }
 else if(['titles','reliquaries'].includes(sanctuaryTab)){
  const group=sanctuaryTab;
  body='<div class="sanctuary-offers">'+SANCTUARY_CATALOG.filter(i=>i.group===group).map(item=>{
   const offer=sanctuaryOffer(confrontationProgress,item.id,SANCTUARY_CATALOG,{sandbox:DEV_SANDBOX}),owned=offer.status==='owned',active=confrontationProgress.activeTitle===item.id;
   const label=group==='titles'&&owned?(active?'Retirer':'Équiper'):owned?'Ouvert':offer.status==='available'?(group==='titles'?'Obtenir':'Ouvrir'):statusNames[offer.status];
   return '<div class="sanctuary-offer panel sanctuary-prestige" data-reward="'+item.id+'">'+uiIcon(group==='titles'?'etoile':'coffre')+'<span><strong>'+safe(item.name)+'</strong><small>'+item.cost+' Vestiges · '+item.minWins+' adversaire(s) distinct(s)</small><small>'+(group==='titles'?(active?'Équipé':owned?'Possédé':'Titre de profil'):'3 cartes normales · unique')+'</small></span><button class="secondary" data-go="'+(group==='titles'&&owned?'sanctuaryTitleEquip:':'sanctuaryBuy:')+item.id+'" '+((owned&&group==='titles')||offer.status==='available'?'':'disabled')+'>'+safe(label)+'</button></div>';
  }).join('')+'</div>'+ (group==='reliquaries'?button('Retour aux récompenses','sanctuaryTab:rewards','secondary'):'');
 }
 else body='';
 return head+'<div class="sanctuary-balance">'+sanctuaryIcon()+'<strong>'+confrontationProgress.vestiges+' Vestiges</strong></div>'+body;
}
function openAethericPurchase(){
 if(state.screen!=='sanctuary'||sanctuaryTab!=='astral'||dialog.open)return;
 const id=aethericSelected,c=CARD_BY_ID.get(id);
 if(!c||aethericOffer({...sessionInventory,confrontations:confrontationProgress},id,saveCardIds,{sandbox:DEV_SANDBOX})!=='available')return;
 aethericPending=id;
 modal('Consécration Aethérique','<img class="sanctuary-preview-art" src="'+CARD_ART[id].full+'" alt=""><p>'+safe(c.name)+' · '+AETHERIC_COST+' Vestiges</p><p>Un nouvel exemplaire. Ta carte originale reste intacte.</p>'+button('Consacrer','aethericConfirm')+button('Annuler','close','secondary'));
}
function confirmAethericPurchase(){
 if(state.screen!=='sanctuary'||sanctuaryTab!=='astral'||!dialog.open||!aethericPending||!dialog.querySelector('[data-go="aethericConfirm"]'))return;
 const id=aethericPending;aethericPending=null;
 const result=consecrateAetheric(persistentState(),id,saveCardIds,{sandbox:DEV_SANDBOX});
 if(!result.ok){dialog.close();render();return;}
 try{
  validateSaveState(result.state,saveCardIds);saveSession.write(result.state);
  sessionInventory.owned=result.state.owned;sessionInventory.finishCounts=result.state.finishCounts;
  confrontationProgress=result.state.confrontations;dialog.close();render();
  modal('Consécration accomplie','<div class="recto-host full-card-host" data-recto-id="'+id+'" data-recto-finish="aetheric"></div>'+button('Fermer','close','secondary'));
  dialog.classList.add('reveal-dialog','art-dialog');fitRevealDialog();
  const front=mountOfficialRecto(dialog.querySelector('.full-card-host'));
  if(front){
   const ring=document.createElement('span');ring.className='ae-altar-ring';ring.setAttribute('aria-hidden','true');front.append(ring);
   front.classList.add('ae-ritual');
   const reveal=()=>{if(!front.isConnected||!dialog.open)return;ring.remove();front.classList.remove('ae-ritual');enableHolographicInspection(front);window.AetheriumSon?.jouer('aetheric')};
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();
   else front.addEventListener('animationend',e=>{if(e.target===front&&e.animationName==='ae-consecration')reveal()});
  }
 }catch(error){modal('Consécration annulée','<p>'+safe(error.message)+'</p>'+button('Fermer','close','secondary'))}
}
function openSanctuaryPurchase(id){
 if(state.screen!=='sanctuary'||dialog.open)return;
 const offer=sanctuaryOffer(confrontationProgress,id,SANCTUARY_CATALOG,{sandbox:DEV_SANDBOX});
 if(offer.status!=='available'||offer.item.group!==sanctuaryTab)return;
 sanctuaryPending=id;
 const item=offer.item;
 modal('Confirmer l’acquisition',(item.group==='backs'?'<img class="sanctuary-preview-art" src="'+root+'cards/'+item.art+'" alt="">':'')+'<p>'+safe(item.name)+' · '+item.cost+' Vestiges</p>'+(item.group==='reliquaries'?'<p>Trois cartes normales distinctes de cette collection, priorité aux cartes manquantes. Ouverture unique.</p>':'')+button('Confirmer','sanctuaryConfirm')+button('Annuler','close','secondary'));
}
function previewSanctuaryBack(id){
 if(state.screen!=='sanctuary'||sanctuaryTab!=='backs'||dialog.open)return;
 const item=[ORIGINAL_BACK,...SANCTUARY_CATALOG.filter(x=>x.group==='backs')].find(x=>x.id===id);
 if(item)modal(item.name,'<img class="sanctuary-preview-art" src="'+root+'cards/'+item.art+'" alt="'+safe(item.name)+'">'+button('Fermer','close','secondary'));
}
function selectSanctuaryBack(id){
 if(state.screen!=='sanctuary'||sanctuaryTab!=='backs'||dialog.open)return;
 const next=equipCardBack(confrontationProgress,id);
 if(next===confrontationProgress)return;
 try{const snapshot={...persistentState(),confrontations:next};validateSaveState(snapshot,saveCardIds);saveSession.write(snapshot);confrontationProgress=next;render()}
 catch(error){modal('Sélection annulée','<p>'+safe(error.message)+'</p>'+button('Fermer','close','secondary'))}
}
function confirmSanctuaryPurchase(){
 if(state.screen!=='sanctuary'||!dialog.open||!sanctuaryPending||!dialog.querySelector('[data-go="sanctuaryConfirm"]'))return;
 const id=sanctuaryPending;sanctuaryPending=null;
 const item=SANCTUARY_CATALOG.find(x=>x.id===id);
 if(!item||item.group!==sanctuaryTab)return;
 if(item.group==='reliquaries'){confirmReliquary(id);return;}
 const result=purchaseSanctuaryReward(confrontationProgress,id,SANCTUARY_CATALOG,{sandbox:DEV_SANDBOX});
 if(!result.ok){dialog.close();render();return;}
 try{
  const snapshot={...persistentState(),confrontations:result.progress};
  validateSaveState(snapshot,saveCardIds);saveSession.write(snapshot);
  confrontationProgress=result.progress;dialog.close();render();
 }catch(error){modal('Acquisition annulée','<p>'+safe(error.message)+'</p>'+button('Fermer','close','secondary'))}
}
function confirmReliquary(id){
 const result=openSanctuaryReliquary(persistentState(),id,BOOSTER_REGISTRY,{sandbox:DEV_SANDBOX});
 if(!result.ok){dialog.close();render();return;}
 try{
  validateSaveState(result.state,saveCardIds);saveSession.write(result.state);
  sessionInventory.owned=result.state.owned;sessionInventory.finishCounts=result.state.finishCounts;
  for(const reward of result.cards){state.owned.add(reward.id);if(reward.isNew)recentFinds=recordRecentFind(recentFinds,reward.id,'new')}
  forgeGoal=result.state.goalId;confrontationProgress=result.state.confrontations;dialog.close();render();
  modal('Reliquaire ouvert','<div class="reliquary-results">'+result.cards.map(r=>'<div class="panel"><img src="'+CARD_ART[r.id].thumbnail+'" alt=""><strong>'+safe(CARD_BY_ID.get(r.id).name)+'</strong><small>Normale · '+(r.isNew?'Nouvelle':'Exemplaire supplémentaire')+'</small></div>').join('')+'</div>'+button('Récupérer','close'));
 }catch(error){modal('Ouverture annulée','<p>'+safe(error.message)+'</p>'+button('Fermer','close','secondary'))}
}
function selectPrestigeTitle(id){
 const fromProfile=state.screen==='profile'&&dialog.open;
 if(!fromProfile&&!(state.screen==='sanctuary'&&sanctuaryTab==='titles'&&!dialog.open))return;
 const next=equipSanctuaryTitle(confrontationProgress,id);
 if(next===confrontationProgress)return;
 try{
  const snapshot={...persistentState(),confrontations:next,titleId:null};validateSaveState(snapshot,saveCardIds);saveSession.write(snapshot);
  confrontationProgress=next;equippedTitle=null;render();if(fromProfile)showProfileTitles('sanctuary');
 }catch(error){modal('Sélection annulée','<p>'+safe(error.message)+'</p>'+button('Fermer','close','secondary'))}
}
function startArena(){
 if(state.tab!=='play'||state.screen!=='confrontations')return;
 const team=selectedAlliance();if(!isConfrontationAvailable(battleRank)||!team.some(c=>['Héros','Créature'].includes(c.type)))return;
 arenaBattle=createReleasedBattle(team,battleRank);state.screen='arenaBattle';render();
}
function arenaTurn(action){
 if(state.screen!=='arenaBattle'||!arenaBattle)return;
 const before=arenaBattle.status,previousVestiges=confrontationProgress.vestiges;
 const next=playTurn(arenaBattle,action);
 if(next===arenaBattle)return;
 const damage=arenaBattle.enemyHp-next.enemyHp,incoming=arenaBattle.hp-next.hp;
 const id=confrontationId(battleRank);
 const reward=before==='active'&&next.status==='win'?confrontationReward(confrontationProgress,id):null;
 const progress=recordConfrontationResult(confrontationProgress,id,before,next.status,reward?{turns:arenaBattle.turn,hp:next.hp,maxHealth:next.maxHealth}:undefined);
 confrontationProgress=progress;
 arenaBattle=reward?{...next,vestigesReward:progress.vestiges-previousVestiges,vestigesBonus:Math.min(reward.bonus,progress.vestiges-previousVestiges),firstVictory:reward.firstVictory}:next;
 render();
 showArenaImpact(action,damage,incoming);
}
function arenaSymbol(kind){
 const paths={attaque:'M4 20 17 7m-2-3 5 5 1-6-6 1M3 15l6 6M2 22l4-4',charge:'m13 2-9 12h7l-1 8 10-13h-7z',garde:'M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z',siphon:'M12 3v18m-5-5 5 5 5-5M4 8h16',riposte:'M19 11a7 7 0 1 0-7 8m2-13 5 5 3-5',spell:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z',breach:'m13 2-7 10h6l-2 10 8-13h-6z'};
 return '<svg class="arena-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[kind]||paths.attaque)+'"/></svg>';
}
function arenaMeter(label,value,max,thresholds=[]){
 const markers=thresholds.map(at=>'<span class="arena-phase-tick" style="left:'+at+'%" aria-hidden="true"></span>').join('');
 const hint=thresholds.length?' · phases à '+thresholds.join(' %, ')+' %':'';
 return '<div class="arena-meter"><span>'+safe(label)+'</span><strong>'+value+' / '+max+'</strong><div class="progress arena-progress" role="progressbar" aria-label="'+safe(label+hint)+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'"><i style="width:'+value/max*100+'%"></i>'+markers+'</div></div>';
}
function renderArenaBattle(){
 const b=arenaBattle;if(!b)return renderConfrontations();
 const active=b.status==='active',move=intent(b),moveNames={attaque:'Attaque',charge:'Charge',garde:'Garde',siphon:'Siphon',riposte:'Riposte'};
 const phase=enemyPhase(b),shield=enemyShield(b);
 const phaseLabel=phase.count>1?'Phase '+(phase.index+1)+'/'+phase.count+(phase.name?' · '+phase.name:''):'';
 const forecast=b.enemy.usesBreach?'Ensuite : '+moveNames[intent(b,1)]+(phase.index<phase.count-1?' (phase actuelle)':''):'';
 const moveHint={attaque:'Assaut direct',charge:'Attaque renforcée',garde:'Éclat réduit',siphon:'Garde bloque le vol de Flux',riposte:'Éclat bloqué et contré'}[move];
 const protection=shield?'<span class="arena-protection">'+arenaSymbol(shield==='attack'?'garde':'spell')+'<span>'+safe('Protection '+(shield==='attack'?'physique':'magique')+(b.breach?' ignorée':' · −50 %'))+'</span></span>':'';
 const breach=b.breach?'<span class="arena-breach">'+arenaSymbol('breach')+'<span>Brèche · +50 % dégâts</span></span>':'';
 const statuses=[phaseLabel?'<span class="arena-phase-label">'+safe(phaseLabel)+'</span>':'',protection,breach].filter(Boolean).join('');
 const actions=(active?[['attack','Éclat'],['spell','Flux'],['guard','Garde']]:[]).map(([id,label])=>{
  if(id==='spell'&&b.energy<2)return [id,label,'Nécessite 2 Flux',''];
  const outcome=turnOutcome(b,id),lethal=outcome.damage>=b.enemyHp;
  const received=outcome.incoming+(outcome.incoming===1?' subi':' subis');
  const detail=id==='guard'?received+' · '+outcome.energy+' Flux':outcome.damage+(outcome.damage===1?' infligé':' infligés')+' · '+received+' · '+outcome.energy+' Flux';
  const notice=lethal?'Victoire':outcome.incoming>=b.hp?'Défaite':[
   outcome.nextBreach?'Brèche':'',outcome.changesPhase?outcome.nextPhase+' : '+moveNames[outcome.nextIntent]:outcome.changesShield?'Protection modifiée':''
  ].filter(Boolean).join(' · ');
  return [id,label,detail,notice];
 });
 const phaseTicks=b.enemy.phases.slice(1).map(p=>p.at);
 const won=b.status==='win',team=selectedAlliance();
 const cuts=Array.from({length:5},(_,i)=>'<i class="'+(i<b.energy?'lit':'')+'"></i>').join('');
 const commands=actions.map(([id,label,detail,notice],i)=>{
  const disabled=id==='spell'&&b.energy<2;
  return `<button class="du-command du-cmd-${id}" data-go="arenaTurn:${id}" ${disabled?'disabled':''}>
   ${arenaIcon(['eclat','flux','garde'][i])}<strong>${label}</strong>
   <small>${safe(detail).replace(' · ','<br>')}</small>
   ${notice?'<small class="arena-action-notice">'+safe(notice)+'</small>':''}
  </button>`;
 }).join('');
 const outcome=won?`<div class="du-loot arena-reward arena-reward-win" data-reward="${b.vestigesReward??0}">${sanctuaryIcon()}<strong>+${b.vestigesReward??0} Vestiges</strong><span>${b.firstVictory?'Bonus +'+b.vestigesBonus:'Solde '+confrontationProgress.vestiges}</span></div>`:'<p class="du-hint">Aucun Vestige · aucune perte de carte</p>';
 return `<section class="du-screen du-combat arena-field" data-status="${b.status}">
  <div class="du-scene">
   ${confrontationArtwork(battleRank,'du-art')}${arenaStars()}${arenaBar(b)}
   <div class="du-enemy"><h2>${safe(b.enemy.name)}</h2>${arenaMeter('Garde adverse',b.enemyHp,b.enemy.hp,phaseTicks)}</div>
   ${active?`<div class="du-intention">
    <div class="du-intent" data-intent="${move}">${arenaSymbol(move)} <strong>${safe(moveNames[move])}</strong> · ${safe(moveHint)}</div>
    ${forecast?'<small>'+safe(forecast)+'</small>':''}
    ${statuses?'<div class="arena-statuses">'+statuses+'</div>':''}
   </div>`:`<div class="du-end"><span>◆　${safe(b.enemy.difficulty)}　${b.enemy.power}　◆</span><strong>${won?'Victoire':'Défaite'}</strong></div>`}
  </div>
  <div class="du-deck">
   <div class="du-party">
    <div class="du-faces">${team.map(c=>'<img alt="'+safe(c.name)+'" src="'+CARD_ART[c.id].thumbnail+'">').join('')}</div>
    <div class="du-energy">Flux <span aria-hidden="true">${cuts}</span> ${b.energy}/5</div>
   </div>
   ${arenaMeter('Garde de l’alliance',b.hp,b.maxHealth)}
   <p class="du-log arena-log rune-play-status" role="status">${safe(b.log)}</p>
   ${active?'<div class="arena-actions">'+commands+'</div>':outcome+
    '<button class="du-gold" data-go="arenaBack">Recomposer mon alliance</button>'}
  </div>
 </section>`;
}
// Les effets sont déclenchés par le résultat réel, sans minuterie sur les tours.
function showArenaImpact(action,damage,incoming){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const scene=stage.querySelector('.du-scene');if(!scene)return;
 // La jauge se vide immédiatement. Un éclat bref montre la portion perdue.
 for(const [meter,loss] of [['.du-enemy',damage],['.du-deck',incoming]]){
  if(!loss)continue;
  const bar=stage.querySelector(meter+' .arena-progress');
  const max=Number(bar.getAttribute('aria-valuemax'));
  const tail=document.createElement('span');
  tail.className='du-trail';
  tail.style.left=Number(bar.getAttribute('aria-valuenow'))*100/max+'%';
  tail.style.width=loss*100/max+'%';
  bar.append(tail);
 }
 const impact=document.createElement('div');
 impact.setAttribute('aria-hidden','true');
 impact.className='du-impact du-fx-'+action;
 impact.innerHTML='<i></i><b>'+(damage?'−'+damage:action==='guard'?'Garde':'Bloqué')+'</b>';
 scene.append(impact);
 impact.addEventListener('animationend',e=>{if(e.target===impact)impact.remove()});
 if(incoming)stage.querySelector('.du-party')?.classList.add('du-hit');
}
function modal(title,body){dialog.classList.remove('reveal-dialog','art-dialog','reveal-detail-dialog');if(dialog.open)dialog.close();$('#modal-content').innerHTML='<h2 id="modal-title">'+safe(title)+'</h2>'+body;dialog.showModal();dialog.scrollTop=0}
function preview(title){modal(title,'<p>Interface en construction. Le moteur de jeu de cette section n’est pas encore raccordé.</p>'+button('Retour','close'))}
// L'état persistant conserve exactement les champs historiques ; les circuits et l'UI restent temporaires.
function persistentState(){
 if(forgeGoal!==null&&state.owned.has(forgeGoal))forgeGoal=null;
 synchronizeFinishCounts(sessionInventory);
 return {coins:state.coins,dust:state.dust,wins:sessionWins,earned:sessionEarned,opened:state.opened,
  owned:sessionInventory.owned,shiny:sessionInventory.shiny,finishCounts:sessionInventory.finishCounts,
  goalId:forgeGoal,difficulty:state.difficulty,trialStats,trialRecords,collectionMilestones:milestoneClaims,
  recentFinds,alchemyKnown,titleId:equippedTitle,expedition:expeditionState,confrontations:confrontationProgress};
}
let saveNotice='',backupBusy=false,backupPending=null;
function showSaveWarning(message=''){
 saveNotice=message;const warning=$('#save-warning');warning.textContent=message;warning.hidden=!message;
}
function persistProgress(){
 try{const snapshot=persistentState();validateSaveState(snapshot,saveCardIds);saveSession.write(snapshot);showSaveWarning();cloud?.changed();
  // En développement, aucun accès ni écriture au profil partagé, même sur le domaine du studio.
  if(!DEV_PREVIEW&&partageAutorise(DEV_PREVIEW,location.origin)&&globalThis.NoctiloomProfil)verifierSucces(CARDS,snapshot,globalThis.NoctiloomProfil);
 }
 catch(error){showSaveWarning(error.message);}
}
window.addEventListener('storage',event=>{
 if(event.key!==null&&event.key!==SAVE)return;
 try{saveSession.assertCurrent()}catch(error){showSaveWarning(error.message)}
});
function cloudStatusText(info){
 return ({checking:'Vérification du compte…',ok:info.last?'Partie sauvegardée dans ton compte · '+new Date(info.last).toLocaleString('fr-FR'):'Compte relié. Ta partie est à jour.',attention:'Une décision est attendue pour ta partie.',pause:'Synchronisation en pause pour cette session.',error:info.message||'Compte indisponible pour le moment.',off:''})[info.status]||'';
}
function cloudBlock(){
 if(!cloud)return '';
 const info=cloud.info,connected=!!globalThis.NoctiloomCompte?.etat().connecte;
 if(!connected)return '<h3 class="cloud-heading">Compte Noctiloom</h3><p>Connecte-toi avec Google pour retrouver ta partie sur un autre appareil. Rien n’est remplacé sans ton accord.</p><p id="cloud-status" role="status"></p>'+button('Se connecter avec Google','cloudLogin','secondary');
 return '<h3 class="cloud-heading">Compte Noctiloom</h3><p id="cloud-status" role="status">'+safe(cloudStatusText(info))+'</p>'+button('Sauvegarder maintenant','cloudSend','secondary')+button('Reprendre la partie du compte','cloudCheck','secondary')+button('Se déconnecter','cloudLogout','secondary')+'<p class="preview-note">La déconnexion retire ton profil Noctiloom de cet appareil ; ta partie y reste.</p>';
}
function cloudMessage(message){const el=$('#cloud-status');if(el)el.textContent=message;}
function cloudLine(label,s){return '<p><strong>'+label+'</strong><br>'+s.cards+' cartes · '+s.chromatic+' Chromatiques · '+s.crowns+' Couronnes · '+s.shards+' Éclats · '+(s.vestiges??0)+' Vestiges · '+s.opened+' boosters'+(s.date?'<br>Enregistrée le '+safe(new Date(s.date).toLocaleString('fr-FR')):'')+'</p>'}
function showCloudChoice(){
 const p=cloud?.info.pending;if(!p)return;
 if(p.kind==='upload-first')return modal('Relier ta partie au compte','<p>Ton compte ne contient pas encore de partie Aetherium.</p>'+cloudLine('Cette partie',p.local)+'<p id="cloud-status" role="status"></p>'+button('Envoyer ma partie au compte','cloudKeep')+button('Plus tard','cloudLater','secondary'));
 const newer=p.kind==='ask-newer';
 modal(newer?'Partie différente sur ton compte':'Deux parties différentes','<p>'+(newer?'Ton compte contient une progression différente de celle de cet appareil.':'Cet appareil et ton compte ont chacun une progression différente. Choisis celle à conserver.')+'</p>'+cloudLine('Cet appareil',p.local)+cloudLine('Ton compte',p.cloud)+'<p id="cloud-status" role="status"></p>'+button('Reprendre la partie du compte','cloudAdopt')+'<p class="preview-note">Ta partie actuelle reste récupérable avec « Restaurer avant le dernier import ».</p>'+button('Garder cette partie et remplacer celle du compte','cloudKeep','secondary')+button('Décider plus tard','cloudLater','secondary'));
}
function backupMessage(message){const el=$('#backup-status');if(el)el.textContent=message;}
function showBackup(){
 backupPending=null;
 let previous=false;try{previous=localStorage.getItem(PREVIOUS_SAVE_KEY)!==null}catch{}
 modal('Sauvegardes','<p>'+safe(DEV_PREVIEW?'Espace DEV isolé : les sauvegardes de production ne sont ni lues ni modifiées.':'Sauvegarde locale de ton aventure.')+'</p><p id="backup-status" role="status">'+safe(saveNotice||'Les fichiers restent sur ton appareil.')+'</p>'+
 '<button class="btn" data-go="backupExport">'+(saveSession.needsRecovery?'Télécharger les données brutes':'Télécharger ma sauvegarde')+'</button>'+
 button('Importer une sauvegarde','backupImport','secondary')+'<input id="backup-file" type="file" accept=".json,application/json" hidden>'+cloudBlock()+
 '<button class="secondary" data-go="backupRestore" '+(!previous?'disabled':'')+'>Restaurer avant le dernier import</button>'+button('Fermer','close','secondary'));
}
async function exportSave(){
 if(backupBusy)return;backupBusy=true;
 try{
  const recovery=saveSession.needsRecovery;
  const json=recovery?saveSession.raw:await createBackup(persistentState(),saveCardIds);
  const url=URL.createObjectURL(new Blob([json],{type:'application/json;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;
  link.download=(DEV_PREVIEW?'DEV-':'')+(recovery?'Aetherium-recuperation-brute-':'Aetherium-sauvegarde-')+new Date().toISOString().slice(0,10)+(recovery?'.txt':'.json');
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  backupMessage(recovery?'Données brutes conservées.':'Fichier préparé.');
 }catch(error){backupMessage(error.message)}finally{backupBusy=false}
}
async function prepareBackup(file){
 if(!file||backupBusy)return;backupBusy=true;backupPending=null;
 try{
  if(file.size>MAX_BACKUP_SIZE)throw Error('Fichier trop volumineux (maximum : 1 Mo).');
  const parsed=await decodeBackup(await file.text(),saveCardIds);
  backupPending=parsed;
  modal('Confirmer l’import','<p>'+safe(new Date(parsed.createdAt).toLocaleString('fr-FR'))+'</p><p>'+parsed.stats.cards+' cartes · '+parsed.stats.chromatic+' Chromatiques</p><p>'+parsed.stats.crowns+' Couronnes · '+parsed.stats.shards+' Éclats · '+(parsed.stats.vestiges??0)+' Vestiges · '+parsed.stats.opened+' boosters</p><p>Remplacer la progression locale ? La sauvegarde actuelle sera conservée pour annuler cet import.</p><p id="backup-status" role="status"></p>'+button('Confirmer le remplacement','backupConfirm')+button('Annuler','backupOpen','secondary'));
 }catch(error){backupMessage(error.message)}finally{backupBusy=false}
}
function confirmBackup(){
 if(!dialog.open||!backupPending)return;
 const parsed=backupPending;backupPending=null;
 try{saveSession.assertCurrent();installImportedSave(localStorage,parsed.state);window.location.reload()}
 catch(error){backupMessage(error.message)}
}
function confirmRestore(){
 try{saveSession.assertCurrent();parseStoredSave(localStorage.getItem(PREVIOUS_SAVE_KEY),saveCardIds);restorePreviousSave(localStorage);window.location.reload()}
 catch(error){backupMessage(error.message)}
}
function render(){
 stage.dataset.view=state.screen==='profile'?'profile':state.tab==='play'?state.screen:state.tab==='collection'?(inspectedCard!==null?'inspect':state.section):state.tab;

persistProgress();
document.documentElement.style.setProperty('--active-card-back','url("'+new URL(activeBackUrl(),location.href).href+'")');
$('#coins').textContent=state.coins;$('#dust').textContent=state.dust;
$('#vestiges').textContent=confrontationProgress.vestiges;
for(const [id,label,amount] of [['coins','Couronnes',state.coins],['dust','Éclats',state.dust],['vestiges','Vestiges',confrontationProgress.vestiges]]){
 const holder=$('#'+id).parentElement;
 holder.title=label+' : '+amount;
 holder.setAttribute('aria-label',holder.title);
}
if(nav.dataset.activeTab!==state.tab||!nav.children.length){
nav.dataset.activeTab=state.tab;
nav.innerHTML=tabs.map(([k,t],i)=>'<button data-go="tab:'+k+'" '+(state.tab===k?'aria-current="page"':'')+'><img class="navIcon" src="./assets/ui-v2/hd/icons/'+['accueil','boosters','collection','succes'][i]+'.png" alt="">'+t+'</button>').join('');
}
if(state.screen==='profile'){stage.innerHTML=renderProfile();stage.scrollTop=0;return}
let s='';
if(state.tab==='play'){
 if(state.screen==='home')s=renderHub();
 else if(state.screen==='trials')s=renderTrials();
 else if(state.screen==='trial')s=renderTrial();
 else if(state.screen==='runeRun')s=renderRuneRun();
 else if(state.screen==='memoryRun')s=renderMemoryRun();
 else if(state.screen==='lockRun')s=renderLockRun();
 else if(state.screen==='excavationRun')s=renderExcavationRun();
 else if(state.screen==='alchemyRun')s=renderAlchemyRun();
 else if(state.screen==='expeditionDetail')s=renderExpeditionDetail();
 else if(state.screen==='circuitDetail')s=renderCircuitDetail();
 else if(state.screen==='expeditions'||state.screen==='circuits')s=renderAdventure(state.screen);
 else if(state.screen==='sanctuary')s=renderSanctuary();
 else if(state.screen==='arenaBattle')s=renderArenaBattle();
 else s=renderConfrontations();
}
if(state.tab==='packs')s=renderPacks();
if(state.tab==='collection'){
s=accessibleHeading('La Collection')+switcher([['cards','Cartes'],['codex','Codex'],['forge','Forge']],state.section,'section');
if(state.section==='cards')s=inspectedCard!==null?renderCardDetail(CARD_BY_ID.get(inspectedCard)):s+renderCollectionCards();
else if(state.section==='codex')s+=renderCodex();
else s+=renderForge();
}
if(state.tab==='ach')s=renderAchievements();
stage.innerHTML=s;
stage.scrollTop=0;
const front=mountOfficialRecto(stage.querySelector('.recto-host'));
enableHolographicInspection(canTilt(front)?front:null);
}
function inspect(id){
 const c=CARD_BY_ID.get(id);if(!c)return;
 if(state.tab==='collection'&&state.section==='cards'){inspectedCard=id;inspectionFinish=collectionFinish==='all'?preferredFinish(sessionInventory.finishCounts,id):collectionFinish;render();return;}
 modal(c.name,'<img class="inspect" src="'+(CARD_ART[c.id]?.full||root+'cards/aetherium-back-original-v3.webp')+'" alt=""><p>'+safe(c.type)+' · '+safe(RARITIES[c.rarity]?.label||c.rarity)+'</p><p>'+safe(state.owned.has(id)?c.lore:'Carte à découvrir.')+'</p>'+button('Fermer','close','secondary'));
}
function openFullCard(id){
 const c=CARD_BY_ID.get(id);
 if(!c||!state.owned.has(id)||inspectedCard!==id)return;
 const finish=finishQuantity(sessionInventory.finishCounts,inspectionFinish,id)>0?inspectionFinish:preferredFinish(sessionInventory.finishCounts,id);
 if(!finishQuantity(sessionInventory.finishCounts,finish,id))return;
 modal(c.name,'<div class="recto-host full-card-host" data-recto-id="'+id+'" data-recto-finish="'+finish+'"></div>'+button('Fermer','close','secondary'));
 dialog.classList.add('reveal-dialog','art-dialog');fitRevealDialog();
 const front=mountOfficialRecto(dialog.querySelector('.full-card-host'));
 enableHolographicInspection(canTilt(front)?front:null);
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return;
 if(dialog.querySelector('.rb-display')){
  enableHolographicInspection(null);
  $('#modal-content').replaceChildren();
  return;
 }
 if(!dialog.classList.contains('reveal-dialog'))return;
 // A closed full-screen viewer must not retain mounted card fronts.
 $('#modal-content').replaceChildren();
 dialog.classList.remove('reveal-dialog','art-dialog','reveal-detail-dialog');
 lastReveal=null;lastDrawSummary=null;revealStep=0;revealFace=false;
 const front=stage.querySelector('.finish-inspection :is(.recto-lab-holographic,.recto-lab-chromatic,.recto-lab-aetheric)');
 enableHolographicInspection(front||null);
});
stage.addEventListener('click',e=>{
 const card=e.target.closest('.finish-inspection .recto-lab-card');
 if(card&&!e.target.closest('button'))openFullCard(Number(card.dataset.cardId));
});
dialog.addEventListener('cancel',e=>{
 if(dialog.classList.contains('reveal-detail-dialog')&&lastReveal){e.preventDefault();renderReveal();}
});
function inspectReveal(index){
 const d=lastReveal?.[index],c=d&&CARD_BY_ID.get(d.id);if(!c)return;
 modal(c.name,'<div class="recto-host full-card-host" data-recto-id="'+c.id+'" data-recto-finish="'+d.finish+'"></div>'+button('Retour aux cartes révélées','revealBack','secondary'));
 dialog.classList.add('reveal-dialog','art-dialog','reveal-detail-dialog');fitRevealDialog();
 const front=mountOfficialRecto(dialog.querySelector('.full-card-host'));
 enableHolographicInspection(canTilt(front)?front:null);
}
document.addEventListener('change',e=>{
 if(e.target.id==='backup-file'){const file=e.target.files?.[0];e.target.value='';prepareBackup(file);return;}
 if(e.target.id==='aetheric-card'&&state.screen==='sanctuary'&&sanctuaryTab==='astral'){aethericSelected=Number(e.target.value);render();return;}
 if(e.target.id==='collection-finish'){collectionFinish=e.target.value==='all'||FINISH_KEYS.includes(e.target.value)?e.target.value:'all';state.page=0;render()}
 if(state.screen==='confrontations'&&e.target.id==='arena-rank'){const rank=Number(e.target.value);if(isConfrontationAvailable(rank)){battleRank=rank;render()}}
 if(e.target.id==='group'){state.group=e.target.value;state.page=0;render()}
 if(e.target.id==='achievement-filter'&&(e.target.value==='all'||Object.hasOwn(achievementGroups,e.target.value))){achievementFilter=e.target.value;achievementPage=0;render()}
 if(e.target.id==='forge-mode'&&forgeModes.some(([id])=>id===e.target.value)){forgeMode=e.target.value;forgePage=0;render()}
 if(e.target.id==='forge-rarity'&&(e.target.value==='all'||Object.hasOwn(RARITIES,e.target.value))){forgeRarity=e.target.value;forgePage=0;render()}
});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(!b||b.disabled)return;const [a,v]=b.dataset.go.split(':');
if(a==='close'&&dialog.classList.contains('reveal-detail-dialog')&&lastReveal){renderReveal();return}
 if(a==='close'){aethericPending=null;backupPending=null;pendingForge=null;lastReveal=null;lastDrawSummary=null;revealStep=0;revealFace=false;enableHolographicInspection(null);dialog.close();return}
if(a==='revealBack'){renderReveal();return}
if(a==='revealNext'){revealNext();return}
if(a==='revealAll'){revealAllCards();return}
if(a==='revealInspect'){inspectReveal(Number(v));return}
if(a==='inspectionBack'){inspectedCard=null;render();return}
if(a==='collectionBrowse'){browseCollection(Number(v));return}
if(a==='collectionFilters'){showCollectionFilters();return}
if(a==='collectionApply'){collectionQuery=$('#collection-query').value;collectionType=$('#collection-type').value;collectionRarity=$('#collection-rarity').value;state.page=0;dialog.close();render();return}
if(a==='collectionReset'){resetCollectionFilters();if(dialog.open)dialog.close();render();return}
if(a==='fullArt'){openFullCard(Number(v));return}
if(a==='inspectFinish'){if(inspectedCard!==null&&FINISHES[v]&&finishQuantity(sessionInventory.finishCounts,v,inspectedCard)>0){inspectionFinish=v;render()}return}
if(a==='installGame'){const native=nativeInstallButton();if(native)native.click();else showInstallHelp();return}
if(a==='rbGallery'){showFinishes(Number(v));return}
if(a==='rbForge'){state.tab='collection';state.section='forge';inspectedCard=null;render();return}
if(a==='rbSanctuary'){sanctuaryTab='rewards';sanctuaryPending=null;state.screen='sanctuary';render();return}
if(a==='enter'){document.querySelector('.title-screen')?.remove();return}
if(a==='titleNews'){modal('Les Arcanes', '<p>Découvre les trois collections des Marches de Verre. Chaque booster contient cinq cartes. Pour gagner des Couronnes, participe aux Épreuves.</p><p>Dans ta collection, ouvre une carte pour examiner ses finitions. Les doublons fournissent des Éclats pour la Forge.</p>'+button('Retour','close','secondary'));return}
if(a==='titleOptions'){modal('Options', (window.AetheriumSon?.optionsMarkup?.()||'<p>Les réglages sonores sont indisponibles.</p>')+button('Retour','close','secondary'));return}
if(a==='titleMenu'){const t=document.querySelector('.title-screen');if(t)t.innerHTML=titleMenuMarkup();return}
if(a==='tab'){arenaBattle=null;pauseRoute();clearTrialBoards();inspectedCard=null;state.tab=v;if(v==='collection')state.section='cards';state.screen='home';render();return}
if(a==='profile'){if(state.screen!=='profile'){profileReturn=state.screen;state.screen='profile';render()}return}
if(a==='profileBack'){state.screen=profileReturn;render();return}
if(a==='profileTitles'){showProfileTitles();return}
if(a==='backupOpen'){showBackup();return}
if(a==='backupExport'){exportSave();return}
if(a==='backupImport'){if(!backupBusy)$('#backup-file')?.click();return}
if(a==='backupConfirm'){confirmBackup();return}
if(a==='backupRestore'){modal('Restaurer la sauvegarde précédente','<p>La progression actuelle sera remplacée par celle précédant le dernier import.</p><p id="backup-status" role="status"></p>'+button('Confirmer la restauration','backupRestoreConfirm')+button('Annuler','backupOpen','secondary'));return}
if(a==='backupRestoreConfirm'){confirmRestore();return}
if(a==='cloudLogin'){cloudMessage('Connexion en cours…');globalThis.NoctiloomCompte.connecter().then(r=>{if(!r.ok)cloudMessage(r.raison==='annule'?'Connexion annulée.':r.raison==='bloque'?'Fenêtre bloquée par le navigateur : autorise-la puis réessaie.':'Connexion impossible pour le moment.')});return}
if(a==='cloudLogout'){cloudMessage('Déconnexion…');globalThis.NoctiloomCompte.deconnecter().then(()=>showBackup());return}
if(a==='cloudSend'){cloudMessage('Envoi en cours…');cloud.sendNow().then(r=>cloudMessage(r.ok?'Partie sauvegardée dans ton compte.':r.message));return}
if(a==='cloudCheck'){cloudMessage('Vérification…');cloud.check().then(i=>{if(i.status==='attention')showCloudChoice();else cloudMessage(i.status==='error'?i.message:'Ta partie est déjà à jour avec ton compte.')});return}
if(a==='cloudAdopt'){const r=cloud.adoptCloud();if(r.ok)window.location.reload();else cloudMessage(r.message);return}
if(a==='cloudKeep'){cloudMessage('Envoi en cours…');cloud.sendNow().then(r=>{if(r.ok)dialog.close();else cloudMessage(r.message)});return}
if(a==='cloudLater'){cloud.hold();dialog.close();return}
if(a==='titleGroup'){if(state.screen==='profile'&&dialog.open)showProfileTitles(v==='sanctuary'?'sanctuary':'trials');return}
if(a==='sanctuaryTitleEquip'){selectPrestigeTitle(v);return}
if(a==='titleEquip'){if(!earnedTrialTitles(trialStats,trialRecords).some(t=>t.id===Number(v)&&t.earned))return;equippedTitle=toggleEquippedTitle(equippedTitle,Number(v),trialStats,trialRecords);confrontationProgress=equipSanctuaryTitle(confrontationProgress,null);render();showProfileTitles();return}
if(a==='trialMedals'){showTrialMedals(Number(v));return}
if(a==='journalOpen'){showJournal();return}
if(a==='journalPart'){if(journalParts.includes(v)){journalPart=v;showJournal()}return}
if(a==='journalEntry'){openJournalEntry(Number(v));return}
if(a==='archiveOverview'){showArchiveOverview();return}
if(a==='archiveDetail'){showArchiveDetail(v);return}
if(a==='achievement'){showAchievement(v);return}
if(a==='achievementPage'){achievementPage+=Number(v);render();return}
if(a==='back'){if(state.screen==='sanctuary'){sanctuaryPending=null;state.screen='confrontations';render();return}if(state.screen==='arenaBattle'){arenaBattle=null;state.screen='confrontations';render();return}if(routeContext&&['runeRun','memoryRun','lockRun','excavationRun','alchemyRun'].includes(state.screen)){routeReturn();return}if(state.screen==='expeditionDetail'||state.screen==='circuitDetail'){state.screen=state.screen==='expeditionDetail'?'expeditions':'circuits';render();return}if(state.screen==='alchemyRun'){clearAlchemyRun();state.screen='trial';render();return}if(state.screen==='excavationRun'){excavationRun=null;state.screen='trial';render();return}if(state.screen==='lockRun'){lockRun=null;state.screen='trial';render();return}if(state.screen==='memoryRun'){clearMemoryRun();state.screen='trial';render();return}if(state.screen==='runeRun'){runeRun=null;state.screen='trial';render();return}if(state.screen==='profile'){state.screen=profileReturn;render();return}if(inspectedCard!==null){inspectedCard=null;render();return}state.screen=state.screen==='trial'?'trials':'home';render();return}
if(a==='sanctuary'){if(state.tab==='play'&&state.screen==='confrontations'){sanctuaryTab='rewards';sanctuaryPending=null;state.screen='sanctuary';render()}return}
if(a==='sanctuaryTab'){if(state.screen==='sanctuary'&&(SANCTUARY_TABS.some(([id])=>id===v)||v==='backs'||v==='reliquaries')){sanctuaryTab=v;sanctuaryPending=null;render()}return}
if(a==='sanctuaryPreview'){previewSanctuaryBack(v);return}
if(a==='sanctuaryEquip'){selectSanctuaryBack(v);return}
if(a==='sanctuaryBuy'){openSanctuaryPurchase(v);return}
if(a==='aethericPurchase'){openAethericPurchase();return}
if(a==='aethericConfirm'){confirmAethericPurchase();return}
if(a==='sanctuaryConfirm'){confirmSanctuaryPurchase();return}
if(['trials','expeditions','circuits','confrontations'].includes(a)){state.screen=a;render();return}
if(a==='trial'){state.trial=+v;state.screen='trial';render();return}
if(a==='difficulty'){if(['initiation','aventure','maitrise'].includes(v)){state.difficulty=v;render()}return}
if(a==='route'){showAdventureRoute(v);return}
if(a==='routeBegin'){beginAdventure(v);return}
if(a==='routePlay'){if((v==='expeditions'&&state.screen==='expeditionDetail')||(v==='circuits'&&state.screen==='circuitDetail'))routeStageLaunch(v);return}
if(a==='routeReturn'){routeReturn();return}
if(a==='routeVow'){if(state.screen==='expeditionDetail'){expeditionState=chooseFinaleVow(expeditionState,v);render()}return}
if(a==='routeList'){if(state.screen==='expeditionDetail'){state.screen='expeditions';render()}return}
if(a==='routeLeave'){if(v==='expeditions'&&state.screen==='expeditionDetail'){expeditionState=abandonExpedition(expeditionState);state.screen='expeditions';render()}else if(v==='circuits'&&state.screen==='circuitDetail'){circuitSession.leave();state.screen='circuits';render()}return}
if(a==='routeReplay'){if(state.screen==='circuitDetail'&&circuitSession.view()?.finished){circuitSession.start(circuitSession.view().circuit.id);render()}return}
if(a==='runeStart'){if(state.tab==='play'&&state.trial===0&&['trial','runeRun'].includes(state.screen))startRuneRun();return}
if(a==='runeValue'){playRune(Number(v));return}
if(a==='memoryStart'){if(state.tab==='play'&&state.trial===1&&['trial','memoryRun'].includes(state.screen))startMemoryRun();return}
if(a==='memoryValue'){playMemory(Number(v));return}
if(a==='lockStart'){if(state.tab==='play'&&state.trial===2&&['trial','lockRun'].includes(state.screen))startLockRun();return}
if(a==='lockValue'){selectLockCrystal(Number(v));return}
if(a==='lockValidate'){validateLock();return}
if(a==='excavationStart'){if(state.tab==='play'&&state.trial===3&&['trial','excavationRun'].includes(state.screen))startExcavationRun();return}
if(a==='excavationValue'){digExcavation(Number(v));return}
if(a==='excavationProbe'){probeExcavation();return}
if(a==='alchemyStart'){if(state.tab==='play'&&state.trial===4&&['trial','alchemyRun'].includes(state.screen))startAlchemyRun();return}
if(a==='alchemyValue'){selectAlchemyIngredient(Number(v));return}
if(a==='alchemyMix'){mixAlchemy();return}
if(a==='alchemyGrimoire'){grimoirePage=0;showAlchemyGrimoire();return}
if(a==='alchemyGrimoirePage'){grimoirePage+=Number(v);showAlchemyGrimoire();return}
if(a==='duGuide'){
 modal('Confrontations','<p>Choisis un Héros ou une Créature. Chaque rôle accueille une carte. Auto complète les places libres en privilégiant la somme des trois statistiques.</p><p><strong>Éclat</strong> attaque et génère 1 Flux. <strong>Flux</strong> dépense 2 cristaux pour lancer un sort. <strong>Garde</strong> réduit les dégâts reçus et génère 2 Flux.</p><p>Lis l’intention adverse et les prévisions des trois actions. Une victoire rapporte des Vestiges à dépenser au Sanctuaire.</p>'+button('Compris','close'));return;
}
if(a==='duLeave'&&state.screen==='arenaBattle'){
 modal('Quitter le combat ?', '<p>Cette confrontation prendra fin sans récompense.</p>'+button('Continuer','close')+button('Abandonner','arenaBack','secondary'));return;
}
if(a==='duRank'){changeRank(Number(v));return}
if(state.screen==='confrontations'&&state.tab==='play'){
 if(a==='duPick'){arenaPick(Number(v));return}
 if(a==='duAuto'){fillAlliance();render();return}
 if(a==='duReset'){alliance={};render();return}
 if(a==='duClear'){delete alliance[allianceRoles[Number(v)]];dialog.close();render();return}
 if(a==='duCard'){
  const card=ownedAllianceCards().find(c=>c.id===Number(v));
  if(card){alliance[card.type]=card.id;dialog.close();render()}return;
 }
 if(a==='duPacks'){dialog.close();state.screen='home';state.tab='packs';render();return}
}
if(a==='arenaStart'){startArena();return}
if(a==='arenaTurn'){arenaTurn(v);return}
if(a==='arenaBack'){if(state.screen==='arenaBattle'){if(dialog.open)dialog.close();arenaBattle=null;state.screen='confrontations';render()}return}
if(a==='preview'){preview('Moteur à raccorder');return}
if(a==='packSeason'){changePackSeason(Number(v));return}
if(a==='pack'){const available=availablePackIndexes(),i=available.indexOf(state.pack),delta=Number(v);if(i>=0&&(delta===-1||delta===1)){state.pack=available[(i+delta+available.length)%available.length];render()}return}
if(a==='packSelect'){const i=Number(v);if(Number.isInteger(i)&&availablePackIndexes().includes(i)){state.pack=i;render()}return}
if(a==='open'){if(dialog.open||state.tab!=='packs'||!availablePackIndexes().includes(state.pack))return;const priorShiny={...sessionInventory.shiny};const draw=collectSessionPack(state,sessionInventory,packs[state.pack][0]);if(!draw)return;for(const d of draw.results){const firstChromatic=d.finish==='chromatic'&&!priorShiny[d.id];if(firstChromatic||d.isNew)recentFinds=recordRecentFind(recentFinds,d.id,firstChromatic?'chromatic':'new');if(firstChromatic)priorShiny[d.id]=true;}lastDrawSummary=draw;lastReveal=draw.results;revealStep=0;revealFace=false;render();renderReveal();return}
if(a==='packContents'){if(!availablePackIndexes().includes(state.pack))return;inspectedCard=null;state.tab='collection';state.section='cards';state.group=packs[state.pack][1];resetCollectionFilters();render();return}
if(a==='section'){inspectedCard=null;state.section=v;render();return}
if(a==='codexSeason'){if(SEASONS.some(s=>s.id===v)){codexSeason=v;render()}return}
if(a==='codexChapter'){const part=SEASONS.find(s=>s.id===codexSeason)?.collections.find(p=>p.id===v);if(!part?.released)return;const cards=cardsForCollection(CARDS,codexSeason,v);if(!cards.length)return;inspectedCard=null;state.section='cards';state.group=cards[0].series;resetCollectionFilters();render();return}
if(a==='forgePage'){forgePage+=Number(v);render();return}
if(a==='forgeRecipe'){showForgeRecipe(Number(v));return}
if(a==='forgeConfirm'){confirmForge();return}
if(a==='forgeGoal'){const id=Number(v);if(pendingForge?.id===id&&pendingForge.mode==='discovery'&&!state.owned.has(id)&&getCraftCost(CARD_BY_ID.get(id))!==null){forgeGoal=forgeGoal===id?null:id;dialog.close();render();showForgeRecipe(id)}return}
if(a==='forgeGoalOpen'){if(forgeGoal!==null)openForgeFromCard(forgeGoal,'discovery');return}
if(a==='forgeInspect'){const id=Number(v);if(state.owned.has(id)){if(dialog.open)dialog.close();enableHolographicInspection(null);state.tab='collection';state.section='cards';state.group='all';resetCollectionFilters();inspect(id)}return}
if(a==='catalog'){inspectedCard=null;state.section='cards';state.group=packs[+v][1];state.filter='all';state.page=0;render();return}
if(a==='filter'){state.filter=v;state.page=0;render();return}
if(a==='page'){state.page+=Number(v);render();return}
if(a==='inspect'){inspect(+v);return}
if(a==='forgeCards'||a==='forgeFinishes'){state.tab='collection';state.section='forge';forgeMode=a==='forgeCards'?'discovery':'normal';forgePage=0;render();return}
});
// Le kit PWA conserve le prompt natif ; seules ses commandes visibles sont intégrées à l'interface.
function nativeInstallButtons(){
 return [...document.body.children].filter(el=>el.tagName==='BUTTON'&&el.textContent.trim()==='Installer le jeu'&&el.style.position==='fixed');
}
function nativeInstallButton(){return nativeInstallButtons().at(-1);}
function secureInstallButton(){
 const buttons=nativeInstallButtons(),native=buttons.at(-1);
 // Le kit conserve le dernier prompt dans une variable commune : un ancien bouton ne doit pas survivre.
 for(const obsolete of buttons.slice(0,-1))obsolete.remove();
 if(native){
  native.classList.add('pwa-native-install');
  native.hidden=true;
  native.style.setProperty('display','none','important');
 }
 document.body.classList.toggle('pwa-install-available',!!native);
}
function installAction(){return '';}
// Le lien Installer de la bibliothèque doit rester utile même sans invite native.
const installationDemandee=new URLSearchParams(location.search).get('install')==='1';
function applicationInstallee(){return navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(mode=>matchMedia('(display-mode: '+mode+')').matches);}
function showInstallHelp(){modal('Installer Aetherium','<div class="app-mode-help">'+(applicationInstallee()?'<p><strong>Cette fenêtre est celle d’une appli déjà installée (souvent la bibliothèque Noctiloom Studio), pas celle d’Aetherium.</strong> Ouvre le menu ⋮ puis « Ouvrir dans Chrome ». Dans l’onglet, clique sur « Installer le jeu » ou sur l’icône d’installation de la barre d’adresse.</p>':'')+'<p>Android : dans Chrome, ouvre le menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p><p>iPhone / iPad : dans Safari, touche Partager puis « Sur l’écran d’accueil ».</p><p>Ordinateur : dans Chrome ou Edge, utilise le menu d’installation du navigateur.</p><p>Si tu es dans la bibliothèque installée, ouvre Aetherium dans un navigateur. Lance ensuite le jeu depuis son icône.</p></div>'+button('Fermer','close','secondary'));}
function syncInstallIntent(){document.body.classList.toggle('pwa-install-requested',installationDemandee);}
window.addEventListener('appinstalled',()=>document.body.classList.remove('pwa-install-requested'));
syncInstallIntent();
// Démonstration isolée des possessions et de la sauvegarde.
function showFinishes(index){
 const order=['normal','calligraphic','chromatic','holographic','aetheric'];
 const finish=order[index],card=CARD_BY_ID.get(22);
 if(!finish||!card)return;
 const artwork=document.createElement('span'),image=new Image();
 applyCardIllustration(image,card,{size:'full',shiny:finish==='chromatic'});
 artwork.append(image);
 const front=createCardFront({card,finish,artwork});
 if(!dialog.open)modal('Galerie des finitions','<div class="rb-display"></div>');
 const body=dialog.querySelector('.rb-display');
 if(!body)return;
 body.innerHTML='<div class="recto-host"></div><div class="rb-step">'+
 button('‹','rbGallery:'+((index+4)%5),'secondary')+'<strong>'+safe(FINISHES[finish].label)+'</strong>'+
 button('›','rbGallery:'+((index+1)%5),'secondary')+'</div><small>Aperçu · Astra, Reine Fractale</small>';
 body.querySelector('.recto-host').append(front);
 enableHolographicInspection(canTilt(front)?front:null);
}
function titleMenuMarkup(){return fan()+button('Entrer dans les Marches','enter')+'<div class="title-menu-secondary">'+button('Guide','titleNews','secondary')+button('Options','titleOptions','secondary')+'</div>'+button('Galerie des finitions','rbGallery:0','rb-link');}
const title=document.createElement('div');title.className='title-screen';title.innerHTML=titleMenuMarkup();$('#app').append(title);
render();
// Le kit peut créer son bouton après le chargement ou après une navigation.
new MutationObserver(secureInstallButton).observe(document.body,{childList:true});
secureInstallButton();
// Compte Noctiloom : actif seulement sur l’adresse officielle du jeu, jamais dans l’espace de développement.
if(!DEV_PREVIEW&&globalThis.NoctiloomCompte&&!saveSession.problem){
 cloud=createCloudSave({compte:globalThis.NoctiloomCompte,storage:localStorage,getState:persistentState,cardIds:saveCardIds,createBackup,decodeBackup,
  install:next=>{saveSession.assertCurrent();installImportedSave(localStorage,next)},
  onChange:info=>{
   if(info.status==='attention'&&info.pending){if(!dialog.open)showCloudChoice();return}
   const line=$('#cloud-status');if(line&&dialog.open)line.textContent=cloudStatusText(info);
  }});
 let cloudWas=false;
 window.addEventListener('noctiloom:compte',()=>{const now=!!globalThis.NoctiloomCompte.etat().connecte;if(now&&!cloudWas){cloudWas=true;cloud.check()}else if(!now&&cloudWas){cloudWas=false;cloud.forget()}});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cloud.flush()});
 globalThis.NoctiloomCompte.init();
}
