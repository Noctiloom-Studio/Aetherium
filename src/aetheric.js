// Consécration Aethérique : transaction pure, un exemplaire supplémentaire.
import {isConfrontationAvailable} from './confrontation-engine.js';
export const AETHERIC_COST=1000;
const boss='marches-de-verre/maitrise/10';
export function aethericOffer(state,id,cardIds,{sandbox=false}={}){
 if(!cardIds.includes(id)||!(state.owned?.[id]>0))return 'missing';
 if(state.finishCounts?.aetheric?.[id])return 'owned';
 if(state.owned[id]>=999999)return 'limit';
 if(!sandbox&&(!isConfrontationAvailable(29)||!state.confrontations?.opponents?.[boss]?.wins))return 'locked';
 if((state.confrontations?.vestiges??0)<AETHERIC_COST)return 'funds';
 return 'available';
}
export function consecrateAetheric(state,id,cardIds,options){
 const reason=aethericOffer(state,id,cardIds,options);
 if(reason!=='available')return {ok:false,reason,state};
 const p=state.confrontations;
 return {ok:true,state:{...state,owned:{...state.owned,[id]:state.owned[id]+1},finishCounts:{...state.finishCounts,aetheric:{...state.finishCounts.aetheric,[id]:1}},confrontations:{...p,vestiges:p.vestiges-AETHERIC_COST,spent:p.spent+AETHERIC_COST}}};
}
