/* Ambiance sonore d'Aetherium — Noctiloom Studio.
   Pistes MP3 préenregistrées depuis la partition originale, mixées via Web Audio.
   Le module n'interfère pas avec le jeu : il écoute les clics (boutons data-go) et observe l'interface
   pour savoir dans quel écran se trouve le joueur, puis règle la musique, l'ambiance et les bruitages.
   Réglages (muet, volumes) : clé de stockage distincte de la sauvegarde, jamais mêlée à la partie.
   Démo : ouvrir la page avec ?demo-son pour afficher le panneau d'écoute (scènes, bruitages, visite guidée). */
(function(){
'use strict';

const PREFS_KEY='aetherium-ambiance-sonore-v1';
const DEMO=/[?&]demo-son(?:[=&]|$)/.test(location.search);

/* ---------- Réglages ---------- */
const defaults={on:true,music:.55,sfx:.8,amb:.7};
let prefs={...defaults};
try{const r=JSON.parse(localStorage.getItem(PREFS_KEY)||'null');if(r&&typeof r==='object')for(const k of Object.keys(defaults))if(typeof r[k]===typeof defaults[k])prefs[k]=typeof r[k]==='number'?Math.max(0,Math.min(1,r[k])):r[k]}catch{}
const savePrefs=()=>{try{localStorage.setItem(PREFS_KEY,JSON.stringify(prefs))}catch{}};

/* ---------- Outils musicaux ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const MODES={
 dorien:[0,2,3,5,7,9,10],
 eolien:[0,2,3,5,7,8,10],
 phrygien:[0,1,3,5,7,8,10],
 lydien:[0,2,4,6,7,9,11],
 mineurHarm:[0,2,3,5,7,8,11]
};
/* Une scène = une couleur : tonique (MIDI), mode, progression (degrés), durée d'un accord (s),
   clarté du timbre, densité des notes de harpe, et les couches d'ambiance (0 à 1). */
const SCENES={
 title:    {nom:'Écran titre',        root:50,mode:'dorien',    prog:[0,5,3,4],dur:9, clair:900, harpe:.55,oct:1,  amb:{vent:.5,etincelle:.35,grondement:.08}},
 hub:      {nom:'Hall des Arcanes',   root:50,mode:'dorien',    prog:[0,3,5,4],dur:8, clair:800, harpe:.4, oct:1,  amb:{vent:.4,etincelle:.2,feu:.15}},
 trials:   {nom:'Épreuves',           root:47,mode:'eolien',    prog:[0,5,2,6],dur:7, clair:700, harpe:.35,oct:0,  amb:{vent:.35,goutte:.2,grondement:.2}},
 packs:    {nom:'Boosters',           root:52,mode:'lydien',    prog:[0,1,4,3],dur:8, clair:1200,harpe:.6, oct:1,  amb:{vent:.2,etincelle:.6}},
 collection:{nom:'Collection',        root:48,mode:'dorien',    prog:[0,4,5,3],dur:10,clair:650, harpe:.3, oct:1,  amb:{vent:.25,goutte:.15,etincelle:.12}},
 codex:    {nom:'Codex',              root:46,mode:'eolien',    prog:[0,2,5,4],dur:10,clair:600, harpe:.3, oct:1,  amb:{vent:.3,goutte:.25}},
 forge:    {nom:'Forge',              root:45,mode:'phrygien',  prog:[0,1,0,4],dur:7, clair:700, harpe:.2, oct:0,  amb:{feu:.8,grondement:.3,vent:.1}},
 ach:      {nom:'Succès',             root:55,mode:'lydien',    prog:[0,3,4,0],dur:8, clair:1300,harpe:.5, oct:1,  amb:{etincelle:.5,vent:.15}},
 profile:  {nom:'Profil',             root:50,mode:'dorien',    prog:[0,4,3,0],dur:10,clair:700, harpe:.3, oct:1,  amb:{vent:.3,feu:.2}},
 rune:     {nom:'Épreuve des runes',  root:50,mode:'eolien',    prog:[0,3,5,2],dur:6, clair:900, harpe:.35,oct:1,  amb:{etincelle:.4,vent:.25,grondement:.15}},
 memory:   {nom:'Tablettes',          root:53,mode:'dorien',    prog:[0,5,4,5],dur:7, clair:800, harpe:.4, oct:1,  amb:{vent:.3,goutte:.2}},
 lock:     {nom:'Sceau d’éther',      root:49,mode:'mineurHarm',prog:[0,4,5,0],dur:6, clair:1000,harpe:.3, oct:1,  amb:{etincelle:.35,grondement:.2,vent:.2}},
 dig:      {nom:'Fouille',            root:43,mode:'phrygien',  prog:[0,1,3,1],dur:8, clair:500, harpe:.18,oct:0,  amb:{goutte:.7,grondement:.45,vent:.3}},
 alchemy:  {nom:'Alchimie',           root:51,mode:'lydien',    prog:[0,2,5,3],dur:7, clair:900, harpe:.4, oct:1,  amb:{feu:.5,goutte:.3,etincelle:.25}},
 arena:    {nom:'Arène',              root:43,mode:'mineurHarm',prog:[0,5,3,4],dur:5, clair:1100,harpe:.25,oct:0,  amb:{grondement:.55,vent:.35,feu:.2}},
 reveal:   {nom:'Révélation',         root:55,mode:'lydien',    prog:[0,4,3,5],dur:7, clair:1500,harpe:.7, oct:2,  amb:{etincelle:.8,vent:.12}}
};

/* ---------- Lecture audio préenregistrée (aucune synthèse à l'exécution) ---------- */
let ctx=null,master,busMusic,busSfx,busAmb,analyser,sceneId=null,started=false;
let activePair=null,pendingScene=null,sceneGeneration=0,fxGeneration=0;
const cache=new Map(),pending=new Map(),errors=new Set(),activeFx=new Set(),lastFx=new Map();
const CACHE_LIMIT=48*1024*1024,MAX_FX=4;
let cacheBytes=0;
const audioRoot=new URL('./assets/sound-v2/',document.baseURI);
function warnAsset(key,e){
 if(errors.has(key))return;errors.add(key);console.warn('Aetherium audio : '+key,e);
}
function resumeAudio(){
 if(!ctx||document.hidden||!prefs.on)return;
 if(ctx.state!=='running')ctx.resume().then(()=>{if(!document.hidden&&prefs.on)refreshScene()}).catch(()=>{});
}
function ensure(){
 if(ctx){resumeAudio();return ctx}
 if(!prefs.on)return null;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 try{ctx=new AC({latencyHint:'playback'})}catch{try{ctx=new AC()}catch{return null}}
 master=ctx.createGain();master.gain.value=0;
 busMusic=ctx.createGain();busSfx=ctx.createGain();busAmb=ctx.createGain();
 for(const b of [busMusic,busSfx,busAmb])b.connect(master);
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=10;comp.attack.value=.003;comp.release.value=.22;
 analyser=ctx.createAnalyser();analyser.fftSize=1024;
 master.connect(comp);comp.connect(analyser);analyser.connect(ctx.destination);
 applyVolumes();resumeAudio();return ctx;
}
function applyVolumes(){
 if(!ctx)return;const t=ctx.currentTime;
 master.gain.setTargetAtTime(prefs.on?.72:0,t,.045);
 busMusic.gain.setTargetAtTime(prefs.music*.64,t,.08);
 busSfx.gain.setTargetAtTime(prefs.sfx*.60,t,.08);
 busAmb.gain.setTargetAtTime(prefs.amb*.46,t,.08);
 if(!prefs.on){
  ++sceneGeneration;++fxGeneration;pendingScene=null;
  const old=activePair;activePair=null;
  if(old)retirePair(old,.12);
  for(const v of [...activeFx])stopVoice(v,.06);
 }else if(started)refreshScene();
}
function loadBuffer(key){
 if(cache.has(key)){
  const item=cache.get(key);cache.delete(key);cache.set(key,item);return Promise.resolve(item.buffer);
 }
 if(pending.has(key))return pending.get(key);
 const promise=(async()=>{
  const response=await fetch(new URL(key+'.mp3',audioRoot));
  if(!response.ok)throw Error('HTTP '+response.status);
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  if(!buffer.length)throw Error('Fichier audio vide');
  const bytes=buffer.length*buffer.numberOfChannels*4;
  if(bytes<=CACHE_LIMIT){
   while(cacheBytes+bytes>CACHE_LIMIT&&cache.size){const [k,v]=cache.entries().next().value;cache.delete(k);cacheBytes-=v.bytes}
   cache.set(key,{buffer,bytes});cacheBytes+=bytes;
  }
  errors.delete(key);return buffer;
 })().finally(()=>pending.delete(key));
 pending.set(key,promise);return promise;
}
function createVoice(buffer,bus,loop,t,fade){
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buffer;source.loop=loop;source.connect(gain);gain.connect(bus);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+fade);
 const voice={source,gain,stopping:false};
 source.onended=()=>{activeFx.delete(voice);try{source.disconnect();gain.disconnect()}catch{}};
 source.start(t);return voice;
}
function stopVoice(v,fade){
 if(!v||v.stopping)return;v.stopping=true;
 const t=ctx.currentTime,g=v.gain.gain;
 if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{const current=g.value;g.cancelScheduledValues(t);g.setValueAtTime(current,t)}
 g.linearRampToValueAtTime(0,t+fade);
 try{v.source.stop(t+fade+.02)}catch{}
}
function retirePair(pair,fade=.65){
 for(const v of pair.voices)stopVoice(v,fade);
}
function refreshScene(){
 if(!ctx||!started||!prefs.on||document.hidden||!sceneId)return;
 const id=sceneId;
 if(activePair?.id===id||pendingScene)return;
 const generation=++sceneGeneration;
 pendingScene={id,generation};
 Promise.all([loadBuffer('music/'+id),loadBuffer('amb/'+id)]).then(([music,amb])=>{
  if(generation!==sceneGeneration||id!==sceneId||!prefs.on||document.hidden)return;
  const t=ctx.currentTime+.015,old=activePair;
  activePair={id,voices:[createVoice(music,busMusic,true,t,.65),createVoice(amb,busAmb,true,t,.65)]};
  if(old)retirePair(old);
  resumeAudio();
 }).catch(e=>warnAsset('scene/'+id,e)).finally(()=>{if(pendingScene?.generation===generation){pendingScene=null;if(id!==sceneId)refreshScene()}});
}
function startScene(id){
 if(!SCENES[id])return;
 sceneId=id;document.documentElement.dataset.ambianceSonore=id;
 if(prefs.on){ensure();refreshScene()}
 panelSync();
}
function fxName(nom,arg){
 if(nom==='rune'){const v=Math.trunc(Number(arg)||1);return 'rune-'+Math.max(1,Math.min(12,v))}
 if(nom==='cristal'){const v=arg===undefined?1:Math.trunc(Number(arg)||0);return 'cristal-'+((v%6+6)%6)}
 return nom;
}
function prefetchFx(){
 if(!ctx||!prefs.on||prefs.sfx<=0||document.hidden)return;
 for(const n of ['clic','onglet','retour','ouvrir','selection'])loadBuffer('sfx/'+n).catch(e=>warnAsset('sfx/'+n,e));
}

const SFX_LISTE=[
 ['clic','Clic'],['onglet','Changement d’onglet'],['retour','Retour'],['ouvrir','Ouverture de fenêtre'],['refus','Action impossible'],
 ['page','Page tournée'],['parchemin','Parchemin / succès'],['selection','Sélection'],['ecranTitre','Entrée dans le jeu'],
 ['booster','Ouverture d’un booster'],['retourne','Carte retournée'],['tas','Carte suivante'],['nouvelle','Nouvelle carte'],
 ['rareteCommon','Rareté : commune'],['rareteUncommon','Rareté : inhabituelle'],['rareteRare','Rareté : rare'],['rareteEpic','Rareté : épique'],['rareteLegendary','Rareté : légendaire'],
 ['rune','Rune'],['tablette','Tablette'],['cristal','Cristal'],['sceau','Sceau activé'],['fouille','Coup de pioche'],['sonde','Sonde'],
 ['flacon','Ingrédient'],['melange','Mélange alchimique'],['forge','Forge terminée'],['frappe','Frappe (arène)'],['garde','Garde (arène)'],['sort','Sort (arène)'],
 ['aetheric','Éveil Aethérique'],['paire','Paire trouvée'],['victoire','Victoire'],['echec','Échec'],['fanfare','Fanfare de succès']
];
const journal=[];
function jouer(nom,arg){
 if(!prefs.on||prefs.sfx<=0||document.hidden)return;
 journal.push(nom);if(journal.length>40)journal.shift();
 if(!ensure())return;
 const key='sfx/'+fxName(nom,arg),now=performance.now(),generation=fxGeneration;
 if(now-(lastFx.get(key)??-Infinity)<85)return;
 lastFx.set(key,now);
 loadBuffer(key).then(buffer=>{
  if(generation!==fxGeneration||!prefs.on||prefs.sfx<=0||document.hidden||ctx.state!=='running'||performance.now()-now>700)return;
  if(activeFx.size>=MAX_FX)return;
  const voice=createVoice(buffer,busSfx,false,ctx.currentTime+.008,.006);
  activeFx.add(voice);
 }).catch(e=>warnAsset(key,e));
}

/* ---------- Écoute du jeu ---------- */
const $=s=>document.querySelector(s);
const idleClassify=txt=>{
 if(/maîtrisée|accomplie|restaurée|restauré|Serrure ouverte|Victoire|achevée/i.test(txt))return 'victoire';
 if(/brisé|retombé|corrompue|laboratoire est scellé|Défaite|vaincu/i.test(txt))return 'echec';
 if(/Paire trouvée/i.test(txt))return 'paire';
 if(/ne répond pas|ne résonnent pas|instable|Trois cristaux maximum|Limite de/i.test(txt))return 'refus';
 if(/Rune activée/i.test(txt))return 'succesMini';
 return null;
};
const RARETES={'commune':'Common','inhabituelle':'Uncommon','rare':'Rare','épique':'Epic','légendaire':'Legendary'};

function sceneFromDom(){
 if($('.title-screen'))return 'title';
 const d=$('#dialog');
 if(d&&d.open&&d.querySelector('.reveal-pile,.reveal-grid'))return 'reveal';
 const st=$('#stage');if(!st)return sceneId||'hub';
 const probes=[['.rune-play-cell','rune'],['.memory-play-cell','memory'],['.lock-play-crystal','lock'],['.excavation-play-cell','dig'],['.alchemy-play-cell','alchemy'],['.arena-actions, .arena-log','arena'],['.forge-recipes, .forge-goal, .forge-recipe','forge'],['.codex-chapter, .codex-season-tabs','codex'],['.profile-hero','profile']];
 for(const [sel,id] of probes)if(st.querySelector(sel))return id;
 const cur=$('#nav [aria-current="page"]')?.dataset.go?.split(':')[1];
 if(cur==='packs')return 'packs';
 if(cur==='collection')return 'collection';
 if(cur==='ach')return 'ach';
 if(cur==='play'){return st.querySelector('.hub-tile')?'hub':'trials'}
 return 'hub';
}
let demoVerrou=false; /* pendant la visite guidée, la scène n'est plus dictée par le jeu */
function syncScene(){if(!started||demoVerrou)return;const id=sceneFromDom();if(id!==sceneId)startScene(id)}

function onClick(e){
 if(e.target.closest?.('.ae-interactive'))return;
 const b=e.target.closest&&e.target.closest('button[data-go]');
 if(!b){const any=e.target.closest&&e.target.closest('button,[role=button]');if(any&&!any.closest('#ambiance-sonore-panel,#ambiance-sonore-options')){if(demoVerrou&&!demoTimer)demoVerrou=false;jouer('clic')}return}
 if(b.closest('#ambiance-sonore-panel,#ambiance-sonore-options'))return;
 /* Un vrai clic dans le jeu rend la main à l'interface, sauf pendant la visite guidée. */
 if(demoVerrou&&!demoTimer)demoVerrou=false;
 if(b.disabled){jouer('refus');return}
 const [a,v]=b.dataset.go.split(':');
 switch(a){
  case 'enter':jouer('ecranTitre');break;
  case 'tab':jouer('onglet');break;
  case 'open':jouer('booster');break;
  case 'revealNext':{const avant=!!$('.reveal-pile .reveal-flip');setTimeout(()=>{const face=$('.reveal-pile .reveal-flip');
    if(face&&!avant){jouer('retourne');const txt=$('.reveal-info small')?.textContent||'';
     const m=Object.keys(RARETES).find(k=>new RegExp(k,'i').test(txt));setTimeout(()=>{jouer('rarete'+(RARETES[m]||'Common'));if(/Nouvelle carte/i.test(txt))setTimeout(()=>jouer('nouvelle'),420)},120)}
    else jouer('tas')},40);break}
  case 'revealAll':jouer('booster');break;
  case 'close':case 'back':case 'profileBack':case 'inspectionBack':case 'revealBack':case 'arenaBack':case 'routeLeave':jouer('retour');break;
  case 'runeValue':jouer('rune',v);break;
  case 'memoryValue':jouer('tablette');break;
  case 'lockValue':jouer('cristal',v);break;
  case 'lockValidate':jouer('sceau');break;
  case 'excavationValue':jouer('fouille');break;
  case 'excavationProbe':jouer('sonde');break;
  case 'alchemyValue':jouer('flacon');break;
  case 'alchemyMix':jouer('melange');break;
  case 'arenaTurn':jouer(v==='spell'?'sort':v==='guard'||v==='defend'?'garde':'frappe');break;
  case 'forgeConfirm':jouer('forge');break;
  case 'achievement':case 'journalEntry':case 'journalOpen':jouer('parchemin');break;
  case 'page':case 'pack':case 'packSeason':case 'forgePage':case 'achievementPage':case 'collectionBrowse':case 'alchemyGrimoirePage':jouer('page');break;
  case 'difficulty':case 'packSelect':case 'inspectFinish':case 'codexSeason':case 'journalPart':case 'collectionFilters':jouer('selection');break;
  default:jouer('clic');
 }
 /* Le jeu change d'écran juste après le clic : on relit l'interface un instant plus tard. */
 setTimeout(syncScene,60);
}
let statusPrecedent='';
function observe(){
 const app=$('#app')||document.body;
 const mo=new MutationObserver(muts=>{
  syncScene();
  /* Bruitages de résultat : texte d'état des épreuves et journal d'arène. */
  const st=document.querySelector('.rune-play-status');
  if(st&&st.textContent!==statusPrecedent){statusPrecedent=st.textContent;const k=idleClassify(statusPrecedent);if(k&&started&&!demoVerrou)jouer(k)}
  if(!st)statusPrecedent='';
 });
 mo.observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['open','aria-current']});
 const d=$('#dialog');
 if(d)new MutationObserver(()=>{syncScene();if(started&&d.open&&!d.querySelector('.reveal-pile,.reveal-grid'))jouer('ouvrir')}).observe(d,{attributes:true,attributeFilter:['open']});
}

/* ---------- Options et panneau de démonstration ---------- */
function panelSync(){
 document.querySelectorAll('#ambiance-sonore-options [data-audio-toggle],#ambiance-sonore-panel [data-audio-toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(prefs.on));b.textContent=prefs.on?'Son activé':'Son désactivé'});
 document.querySelectorAll('#ambiance-sonore-options [data-vol],#ambiance-sonore-panel [data-vol]').forEach(input=>{const k=input.dataset.vol;input.value=String(prefs[k]);const out=input.parentElement.querySelector('output');if(out)out.value=Math.round(prefs[k]*100)+'%'});
 const nom=$('#amb-scene-nom');if(nom)nom.textContent=SCENES[sceneId]?.nom||'—';
 document.querySelectorAll('#ambiance-sonore-panel [data-scene]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.scene===sceneId)));
}
function style(){
 const s=document.createElement('style');s.textContent=`
 #ambiance-sonore-options{display:grid;gap:12px;margin:12px 0 16px;text-align:left}
 #ambiance-sonore-options [data-audio-toggle]{width:100%;text-align:center}
 #ambiance-sonore-options [data-audio-toggle][aria-pressed="true"]{color:#ffe0a0}
 #ambiance-sonore-options label{display:grid;grid-template-columns:1fr auto;align-items:center;gap:5px 12px;color:#f2dbb3;font-size:14px}
 #ambiance-sonore-options output{font-variant-numeric:tabular-nums;color:#ffe0a0}
 #ambiance-sonore-options input[type=range]{grid-column:1/-1;width:100%;min-width:0;margin:0;accent-color:#d6b25e;min-height:26px}
 #ambiance-sonore-options input:focus-visible,#ambiance-sonore-panel button:focus-visible{outline:2px solid #e9cf8e;outline-offset:2px}
 #ambiance-sonore-panel{position:fixed;z-index:9991;right:10px;bottom:10px;width:min(360px,calc(100vw - 20px));max-height:min(78vh,640px);overflow:auto;border:1px solid rgba(214,178,94,.5);border-radius:14px;background:rgba(14,8,28,.94);color:#efe6d2;font:13px/1.35 system-ui,sans-serif;padding:12px;backdrop-filter:blur(8px);box-shadow:0 10px 40px rgba(0,0,0,.55)}
 #ambiance-sonore-panel h2{margin:0 0 2px;font-size:15px;color:#e9cf8e;font-weight:650}
 #ambiance-sonore-panel h3{margin:12px 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a894d0;font-weight:600}
 #ambiance-sonore-panel .amb-grille{display:flex;flex-wrap:wrap;gap:5px}
 #ambiance-sonore-panel button{border:1px solid rgba(168,148,208,.4);background:rgba(60,36,100,.55);color:#efe6d2;border-radius:8px;padding:5px 8px;font:inherit;cursor:pointer}
 #ambiance-sonore-panel button[aria-pressed="true"]{background:rgba(214,178,94,.28);border-color:#d6b25e;color:#fff1c8}
 #ambiance-sonore-panel button.amb-grand{width:100%;padding:8px;margin-top:4px;border-color:#d6b25e;background:rgba(214,178,94,.2)}
 #ambiance-sonore-panel label{display:grid;grid-template-columns:78px 1fr;align-items:center;gap:6px;margin:3px 0}
 #ambiance-sonore-panel input[type=range]{width:100%;accent-color:#d6b25e}
 #ambiance-sonore-panel .amb-niveau{height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:8px}
 #ambiance-sonore-panel .amb-niveau i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8b5cf6,#e9cf8e)}
 #ambiance-sonore-panel p{margin:4px 0;color:#c9bde0}`;
 document.head.append(s);
}
function toggleMarkup(){return `<button type="button" class="secondary" data-audio-toggle aria-pressed="${prefs.on}">${prefs.on?'Son activé':'Son désactivé'}</button>`}
function optionsMarkup(){
 const volumes=[['music','Musique'],['sfx','Bruitages'],['amb','Ambiance']].map(([k,label])=>`<label for="audio-volume-${k}"><span>${label}</span><output for="audio-volume-${k}">${Math.round(prefs[k]*100)}%</output><input id="audio-volume-${k}" type="range" min="0" max="1" step=".05" value="${prefs[k]}" data-vol="${k}"></label>`).join('');
 return '<section id="ambiance-sonore-options" aria-label="Réglages sonores">'+toggleMarkup()+volumes+'</section>';
}
function toggleSound(){
 prefs.on=!prefs.on;savePrefs();
 if(prefs.on)demarrer();
 applyVolumes();panelSync();
 if(prefs.on)setTimeout(()=>jouer('selection'),80);
}
function changeVolume(e){
 const k=e.target.dataset?.vol;
 if(!['music','sfx','amb'].includes(k))return;
 const value=Number(e.target.value);if(!Number.isFinite(value))return;
 prefs[k]=Math.max(0,Math.min(1,value));savePrefs();applyVolumes();panelSync();
}
function handleOptionClick(e){if(e.target.closest?.('[data-audio-toggle]')?.closest('#ambiance-sonore-options,#ambiance-sonore-panel'))toggleSound()}
function handleOptionInput(e){if(e.target.closest?.('#ambiance-sonore-options,#ambiance-sonore-panel'))changeVolume(e)}
let demoTimer=null,meterRaf=0;
function buildPanel(){
 const p=document.createElement('section');p.id='ambiance-sonore-panel';p.setAttribute('aria-label','Démo de l’ambiance sonore');
 const scenes=Object.entries(SCENES).map(([id,s])=>`<button type="button" data-scene="${id}" aria-pressed="false">${s.nom}</button>`).join('');
 const sfx=SFX_LISTE.map(([id,n])=>`<button type="button" data-sfx="${id}">${n}</button>`).join('');
 p.innerHTML=`<h2>Démo de l’ambiance sonore</h2><p>Scène en cours : <b id="amb-scene-nom">—</b></p>
 <button type="button" class="amb-grand" id="amb-visite" aria-pressed="false">▶ Visite guidée automatique</button>
 <div class="amb-niveau" aria-hidden="true"><i id="amb-niveau"></i></div>
 <h3>Volumes</h3>
 ${toggleMarkup()}
 <label>Musique<input type="range" min="0" max="1" step=".05" value="${prefs.music}" data-vol="music"></label>
 <label>Bruitages<input type="range" min="0" max="1" step=".05" value="${prefs.sfx}" data-vol="sfx"></label>
 <label>Ambiance<input type="range" min="0" max="1" step=".05" value="${prefs.amb}" data-vol="amb"></label>
 <h3>Scènes (musique + ambiance)</h3><div class="amb-grille">${scenes}</div>
 <h3>Bruitages</h3><div class="amb-grille">${sfx}</div>`;
 p.addEventListener('click',e=>{
  const sc=e.target.closest('[data-scene]'),fx=e.target.closest('[data-sfx]'),vis=e.target.closest('#amb-visite');
  if(sc){arreterVisite();demoVerrou=true;demarrer();startScene(sc.dataset.scene)}
  else if(fx){demarrer();jouer(fx.dataset.sfx,fx.dataset.sfx==='rune'?3:fx.dataset.sfx==='cristal'?2:undefined)}
  else if(vis){demarrer();demoTimer?arreterVisite():lancerVisite()}
 });
 document.body.append(p);
 const lvl=$('#amb-niveau'),buf=new Uint8Array(512);
 const loop=()=>{if(analyser){analyser.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));lvl.style.width=Math.min(100,m/128*160)+'%'}meterRaf=requestAnimationFrame(loop)};loop();
}
/* Visite guidée : parcourt les scènes avec quelques bruitages représentatifs. */
const VISITE=[
 ['title','ecranTitre'],['hub','onglet'],['trials','clic'],['rune','rune'],['memory','tablette'],['lock','cristal'],['dig','fouille'],['alchemy','melange'],
 ['arena','sort'],['forge','forge'],['packs','booster'],['reveal','rareteLegendary'],['collection','page'],['codex','parchemin'],['ach','fanfare']
];
function lancerVisite(){
 demoVerrou=true;const btn=$('#amb-visite');if(btn){btn.setAttribute('aria-pressed','true');btn.textContent='■ Arrêter la visite'}
 let i=0;
 const etape=()=>{
  const [sc,fx]=VISITE[i%VISITE.length];i++;
  startScene(sc);
  setTimeout(()=>jouer(fx,fx==='rune'?4:fx==='cristal'?3:undefined),1800);
  if(fx==='rareteLegendary')setTimeout(()=>jouer('nouvelle'),2600);
 };
 etape();demoTimer=setInterval(etape,9000);
}
function arreterVisite(){
 if(demoTimer){clearInterval(demoTimer);demoTimer=null}
 const btn=$('#amb-visite');if(btn){btn.setAttribute('aria-pressed','false');btn.textContent='▶ Visite guidée automatique'}
}

/* ---------- Démarrage ---------- */
/* Les navigateurs exigent un geste du joueur avant tout son : on démarre au premier toucher. */
function demarrer(){
 if(!prefs.on||!ensure())return;
 if(!started){started=true;if(!demoVerrou)startScene(sceneFromDom());else if(!sceneId)startScene('title');prefetchFx()}
 else refreshScene();
}
function init(){
 style();observe();
 document.addEventListener('click',handleOptionClick);
 document.addEventListener('input',handleOptionInput);
 if(DEMO)buildPanel();
 const first=e=>{
  if(e.target.closest&&e.target.closest('#ambiance-sonore-options,#ambiance-sonore-panel'))return;
  demarrer();
 };
 document.addEventListener('pointerdown',first,{capture:true});
 document.addEventListener('keydown',first,{capture:true});
 document.addEventListener('click',onClick,{capture:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){++fxGeneration;++sceneGeneration;pendingScene=null;for(const v of [...activeFx])stopVoice(v,.01);ctx.suspend().catch(()=>{})}else if(prefs.on){resumeAudio();refreshScene()}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

/* Accès pour les tests et la démo en navigateur. */
window.AetheriumSon={SCENES,SFX_LISTE,MODES,journal,optionsMarkup,
 get reglages(){return {...prefs}},
 get etat(){return {contexte:ctx&&ctx.state,scene:sceneId,actif:prefs.on,demarre:started,lecture:activePair?.id||null,voix:activeFx.size,cacheOctets:cacheBytes,erreurs:[...errors]}},
 niveau(){if(!analyser)return 0;const b=new Uint8Array(1024);analyser.getByteTimeDomainData(b);let m=0;for(const v of b)m=Math.max(m,Math.abs(v-128));return m/128},
 scene:id=>{demoVerrou=true;demarrer();startScene(id)},jouer:(n,a)=>{demarrer();jouer(n,a)}};
})();
