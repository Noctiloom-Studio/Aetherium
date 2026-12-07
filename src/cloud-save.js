/* Sauvegarde de la partie dans le compte Noctiloom (connexion Google), pour reprendre sur un autre appareil.
   Le format de la sauvegarde locale ne change pas : le compte reçoit le même fichier signé que « Télécharger ma
   sauvegarde ». Rien n'est remplacé sans l'accord du joueur : en cas de différence entre l'appareil et le compte,
   le joueur choisit. Le seul stockage ajouté est un repère de synchronisation séparé (clé distincte de la partie). */
import {GAME_SAVE_KEY} from './save-backup.js';

export const CLOUD_GAME_ID='aetherium';
export const CLOUD_MARKER_KEY=GAME_SAVE_KEY+'-cloud';
const UPLOAD_DELAY=6000;

function stable(value){
  if(Array.isArray(value))return '['+value.map(stable).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
export async function stateHash(state,cryptoApi=globalThis.crypto){
  // A migrated empty progress block is equivalent to an old save without it.
  const p=state?.confrontations;
  const canonical=p&&p.vestiges===0&&p.earned===0&&p.spent===0&&Object.keys(p.opponents).length===0?Object.fromEntries(Object.entries(state).filter(([k])=>k!=='confrontations')):state;
  const normalized=canonical.finishCounts?.aetheric&&Object.keys(canonical.finishCounts.aetheric).length===0?{...canonical,finishCounts:Object.fromEntries(Object.entries(canonical.finishCounts).filter(([k])=>k!=='aetheric'))}:canonical;
  const bytes=new TextEncoder().encode(stable(normalized));
  const digest=await cryptoApi.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
// Une partie « vierge » : aucune victoire, aucun booster ouvert, aucune carte.
export function isPristine(state){
  return !state||(!state.wins&&!state.opened&&!state.earned&&!state.confrontations?.earned&&!Object.keys(state.confrontations?.opponents||{}).length&&Object.keys(state.owned||{}).length===0);
}

/* Décision pure, testée à part. Renvoie l'une de ces actions :
   noop · adopt (mêmes données : on mémorise seulement le repère) · upload-first (compte vide : proposer l'envoi)
   auto-upload (seul cet appareil a changé) · ask-newer (le compte a une partie plus récente, rien ne diffère ici)
   ask-conflict (les deux ont changé ou l'historique est inconnu : le joueur choisit). */
export function decideCloudAction({cloud,marker,uid,localHash,cloudHash,localPristine}){
  if(!cloud?.existe)return localPristine?'noop':'upload-first';
  if(cloudHash===localHash)return 'adopt';
  if(localPristine)return 'ask-newer';
  if(marker&&marker.uid===uid){
    if(cloud.maj===marker.maj)return localHash!==marker.hash?'auto-upload':'noop';
    return localHash===marker.hash?'ask-newer':'ask-conflict';
  }
  return 'ask-conflict';
}

export function createCloudSave({compte,storage,getState,cardIds,createBackup,decodeBackup,install,onChange=()=>{},delay=UPLOAD_DELAY}){
  const info={status:'off',last:0,message:'',pending:null};
  let timer=null,busy=false,held=false,lastSent=null;
  const notify=()=>{try{onChange({...info})}catch{}};
  const set=(status,message='')=>{info.status=status;info.message=message;notify()};
  const connected=()=>!!compte?.etat?.().connecte;
  const readMarker=()=>{try{const m=JSON.parse(storage.getItem(CLOUD_MARKER_KEY));return m&&typeof m.uid==='string'?m:null}catch{return null}};
  const writeMarker=m=>{try{storage.setItem(CLOUD_MARKER_KEY,JSON.stringify(m))}catch{}};
  const clearMarker=()=>{try{storage.removeItem(CLOUD_MARKER_KEY)}catch{}};
  async function upload(){
    const state=getState();
    const json=await createBackup(state,cardIds);
    const res=await compte.partie.ecrire(CLOUD_GAME_ID,json);
    if(!res.ok)throw new Error(res.raison==='permission-denied'?'Le compte refuse la sauvegarde (règles en ligne non publiées).':'Envoi impossible pour le moment.');
    writeMarker({uid:res.uid,maj:res.maj,hash:await stateHash(state)});
    lastSent=stable(state);info.last=res.maj;info.pending=null;held=false;
    return res;
  }
  const summary=async(state,date)=>({cards:Object.keys(state.owned).length,chromatic:Object.keys(state.shiny||{}).length,crowns:state.coins,shards:state.dust,opened:state.opened,vestiges:state.confrontations?.vestiges??0,date});
  async function check(){
    if(busy)return info;
    if(!connected()){clearTimeout(timer);info.pending=null;set('off');return info}
    busy=true;set('checking');
    try{
      const cloud=await compte.partie.lire(CLOUD_GAME_ID);
      if(!cloud.ok)throw new Error('Lecture du compte impossible pour le moment.');
      const local=getState(),localHash=await stateHash(local);
      let cloudParsed=null,cloudHash=null;
      if(cloud.existe){
        try{cloudParsed=await decodeBackup(cloud.contenu,cardIds);cloudHash=await stateHash(cloudParsed.state)}
        catch{throw new Error('La partie du compte est illisible : elle n’a pas été modifiée.')}
      }
      const marker=readMarker();
      const action=decideCloudAction({cloud,marker,uid:cloud.uid,localHash,cloudHash,localPristine:isPristine(local)});
      if(action==='adopt'){writeMarker({uid:cloud.uid,maj:cloud.maj,hash:localHash});lastSent=stable(local);info.last=cloud.maj;info.pending=null;set('ok')}
      else if(action==='noop'){info.pending=null;set('ok')}
      else if(action==='auto-upload'){await upload();set('ok')}
      else{
        held=true;
        info.pending={kind:action,local:await summary(local,0),cloud:cloudParsed?await summary(cloudParsed.state,cloud.maj):null,cloudState:cloudParsed?.state||null,cloudMaj:cloud.maj,uid:cloud.uid};
        set('attention');
      }
    }catch(error){set('error',error.message)}
    finally{busy=false}
    return info;
  }
  return {
    get info(){return {...info}},
    check,
    // Appelé après chaque enregistrement local : envoi différé, seulement si les repères concordent.
    changed(){
      if(!connected()||held||busy||info.status==='off'||info.status==='checking')return;
      let current;try{current=stable(getState())}catch{return}
      if(current===lastSent)return;
      clearTimeout(timer);timer=setTimeout(()=>{timer=null;pushIfSafe()},delay);
    },
    flush(){if(timer){clearTimeout(timer);timer=null;pushIfSafe()}},
    // Envoi demandé par le joueur (première liaison, « garder cette partie »).
    async sendNow(){
      if(!connected())return {ok:false,message:'Connecte-toi d’abord.'};
      if(busy)return {ok:false,message:'Opération en cours.'};
      busy=true;set('checking');
      try{await upload();set('ok');return {ok:true}}
      catch(error){set('error',error.message);return {ok:false,message:error.message}}
      finally{busy=false}
    },
    // Reprise de la partie du compte : l'installation locale protège l'ancienne partie (« Restaurer avant le dernier import »).
    adoptCloud(){
      const p=info.pending;
      if(!p?.cloudState)return {ok:false,message:'Aucune partie du compte à reprendre.'};
      try{install(p.cloudState);writeMarker({uid:p.uid,maj:p.cloudMaj,hash:null});return {ok:true}}
      catch(error){return {ok:false,message:error.message}}
    },
    hold(){held=true;info.pending=null;set('pause')},
    forget(){clearTimeout(timer);timer=null;held=false;lastSent=null;info.pending=null;info.last=0;clearMarker();set('off')}
  };
  async function pushIfSafe(){
    if(!connected()||held||busy)return;
    busy=true;
    try{
      // Vérifie que le compte n'a pas changé ailleurs depuis le dernier échange avant d'écraser quoi que ce soit.
      const cloud=await compte.partie.lire(CLOUD_GAME_ID),marker=readMarker();
      if(!cloud.ok)throw new Error('Lecture du compte impossible pour le moment.');
      if(cloud.existe&&(!marker||marker.uid!==cloud.uid||marker.maj!==cloud.maj)){busy=false;held=true;await check();return}
      await upload();set('ok');
    }catch(error){set('error',error.message)}
    finally{busy=false}
  }
}
