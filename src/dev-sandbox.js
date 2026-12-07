// Outil de recette DEV temporaire. Retirer au chantier 10 avant publication.
export const SANDBOX_BUDGET=999999;
export function isDevSandbox(location){
 if(!location)return false;
 const preview=(location.hostname==='raw.githack.com'&&/^\/Noctiloom-Studio\/Aetherium\/dev\/(?:index\.html)?$/i.test(location.pathname))||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 return preview&&/(?:^|[?&])sandbox=1(?:&|$)/.test(location.search);
}
export function seedDevSandbox(state,cardIds){
 const next=JSON.parse(JSON.stringify(state));
 next.coins=Math.max(next.coins,SANDBOX_BUDGET);
 next.dust=Math.max(next.dust,SANDBOX_BUDGET);
 for(const id of cardIds){
  if(!next.finishCounts.normal[id]&&(next.owned[id]??0)<999999){
   next.finishCounts.normal[id]=1;
   next.owned[id]=(next.owned[id]??0)+1;
  }
 }
 if(next.goalId!==null&&next.owned[next.goalId])next.goalId=null;
 const p=next.confrontations;
 const balance=Math.max(p.vestiges,Math.min(SANDBOX_BUDGET,999999998-p.spent));
 next.confrontations={...p,vestiges:balance,earned:balance+p.spent};
 return next;
}
