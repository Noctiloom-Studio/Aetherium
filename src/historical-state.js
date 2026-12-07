// Reprise du chargeur historique de main 6efc1e953e750e2e3ccd024566ea9f0f72da6eca. Les champs UI ne sont jamais exportés.
import {emptyConfrontationProgress,restoreConfrontationProgress} from './confrontation-progress.js';
import {CARDS} from './collection-data.js?v=seasons-09';
import {restoreFinishCounts,synchronizeFinishCounts} from './finishes.js?v=finish-order-2';
import {sanitizedTrialStats} from './trial-progress.js';
import {sanitizedTrialRecords} from './trial-records.js';
import {validEquippedTitle} from './trial-titles.js';
import {sanitizeMilestoneClaims} from './collection-milestones.js';
import {sanitizeRecentFinds} from './living-archives.js';
import {sanitizeAlchemyKnown} from './alchemy-rituals.js';
import {sanitizeExpedition} from './expeditions.js';
const fresh=()=>({confrontations:emptyConfrontationProgress(),coins:300,dust:0,owned:{},shiny:{},wins:0,earned:0,opened:0,goalId:null,difficulty:'aventure',trialStats:[],collectionMilestones:{},recentFinds:[],alchemyKnown:[],trialRecords:[],titleId:null,expedition:{route:null,step:0,mode:null,armed:false,completedRoutes:[]}});
export function loadHistoricalState(saveSession){
 function load(){try{const raw=saveSession.rawState;if(!raw||typeof raw!=='object')return fresh();const s=fresh();for(const field of ['coins','dust','wins','earned','opened'])if(Number.isSafeInteger(raw[field])&&raw[field]>=0&&raw[field]<1e9)s[field]=raw[field];for(const c of CARDS){const n=raw.owned?.[c.id];if(Number.isSafeInteger(n)&&n>0&&n<1e6)s.owned[c.id]=n;if(raw.shiny?.[c.id]===true&&s.owned[c.id])s.shiny[c.id]=true}if(Number.isSafeInteger(raw.goalId)&&CARDS.some(c=>c.id===raw.goalId&&c.signature!==true)&&!s.owned[raw.goalId])s.goalId=raw.goalId;if(['initiation','aventure','maitrise'].includes(raw.difficulty))s.difficulty=raw.difficulty;if(Array.isArray(raw.trialStats))s.trialStats=raw.trialStats;if(Array.isArray(raw.trialRecords))s.trialRecords=sanitizedTrialRecords(raw.trialRecords);s.collectionMilestones=sanitizeMilestoneClaims(raw.collectionMilestones);if(Array.isArray(raw.recentFinds))s.recentFinds=sanitizeRecentFinds(raw.recentFinds);if(Array.isArray(raw.alchemyKnown))s.alchemyKnown=sanitizeAlchemyKnown(raw.alchemyKnown);if(Number.isInteger(raw.titleId)&&raw.titleId>=0&&raw.titleId<5)s.titleId=raw.titleId;if(raw.expedition)s.expedition=sanitizeExpedition(raw.expedition);s.confrontations=restoreConfrontationProgress(raw.confrontations);return s}catch{saveSession.block();return fresh()}}
 const state=load();
 try{state.finishCounts=restoreFinishCounts(state.owned,state.shiny,saveSession.rawState?.finishCounts);}
 catch{saveSession.block();state.finishCounts=restoreFinishCounts(state.owned,state.shiny);}
 synchronizeFinishCounts(state);
 state.trialStats=sanitizedTrialStats(state.trialStats);
 state.trialRecords=sanitizedTrialRecords(state.trialRecords);
 state.titleId=validEquippedTitle(state.titleId,state.trialStats,state.trialRecords);
 state.expedition=sanitizeExpedition(state.expedition);
 return state;
}
