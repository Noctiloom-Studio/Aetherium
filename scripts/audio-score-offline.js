/* Ambiance sonore d'Aetherium — Noctiloom Studio.
   Tout est synthétisé en direct (Web Audio) : aucun fichier audio, aucun téléchargement, aucun quota.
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

/* ---------- Moteur audio ---------- */
let ctx=null,master,busMusic,busSfx,busAmb,reverb,reverbIn,comp,analyser,noiseBuf;
let reverbSends=null,sceneWet=null;
// Budget par famille : un effet répété ne doit pas étouffer la musique.
const voiceCount={music:0,sfx:0,amb:0};
const voiceLimit={music:Infinity,sfx:Infinity,amb:Infinity};
const voiceFamily=(bus,target)=>target||bus===busMusic?'music':bus===busAmb?'amb':'sfx';
const safeFreq=f=>Math.max(20,Math.min(f,ctx.sampleRate*.42));
function releaseVoice(source,nodes,family){
 voiceCount[family]++;
 source.onended=()=>{voiceCount[family]=Math.max(0,voiceCount[family]-1);for(const n of [source,...nodes])try{n.disconnect()}catch{}};
}
function envelope(g,t,attack,gain,hold,end){
 g.setValueAtTime(0,t);g.linearRampToValueAtTime(gain,t+attack);
 g.setValueAtTime(gain,hold);g.exponentialRampToValueAtTime(Math.max(.000001,gain*.001),Math.max(hold+.001,end-.025));g.linearRampToValueAtTime(0,end);
}
let sceneId=null,sceneGain=null,sceneStop=null,chordIndex=0,nextChord=0,timer=null,lastTick=0;
let windGain,windFilter,rumbleGain,ambLevels={vent:0,etincelle:0,feu:0,goutte:0,grondement:0};
let started=false;

function ensure(){
 if(ctx){if(!document.hidden&&ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
 const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)throw Error('OfflineAudioContext indisponible');
 // Un tampon plus stable est préférable à la latence minimale pour ce jeu.
 ctx=new AC(2,Math.ceil(window.__audioRenderDuration*44100),44100);
 comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=8;comp.ratio.value=8;comp.attack.value=.003;comp.release.value=.22;
 master=ctx.createGain();master.gain.value=prefs.on?.62:0;
 analyser=ctx.createAnalyser();analyser.fftSize=1024;
 master.connect(comp);comp.connect(analyser);analyser.connect(ctx.destination);
 busMusic=ctx.createGain();busSfx=ctx.createGain();busAmb=ctx.createGain();
 for(const b of [busMusic,busSfx,busAmb])b.connect(master);
 applyVolumes();
 /* Réverbération : réponse impulsionnelle générée (salle de pierre). */
 reverb=ctx.createConvolver();
 const len=Math.floor(ctx.sampleRate*1.65),imp=ctx.createBuffer(2,len,ctx.sampleRate);
 for(let c=0;c<2;c++){const d=imp.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 reverb.buffer=imp;reverbIn=ctx.createGain();reverbIn.gain.value=.36;
 const rOut=ctx.createGain();rOut.gain.value=.55;reverbIn.connect(reverb);reverb.connect(rOut);rOut.connect(master);
 reverbSends={music:ctx.createGain(),sfx:ctx.createGain(),amb:ctx.createGain()};
 for(const send of Object.values(reverbSends))send.connect(reverbIn);
 applyVolumes();
 /* Bruit partagé (2 s, bouclable). */
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
 const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 startAmbienceBeds();
 return ctx;
}
function applyVolumes(){
 if(!ctx)return;const t=ctx.currentTime;
 master.gain.setTargetAtTime(prefs.on?.62:0,t,.05);
 busMusic.gain.setTargetAtTime(prefs.music*.48,t,.1);
 busSfx.gain.setTargetAtTime(prefs.sfx*.65,t,.1);
 busAmb.gain.setTargetAtTime(prefs.amb*.45,t,.1);
 // La réverbération suit aussi les volumes, sans changer le mix par défaut.
 if(reverbSends)for(const k of ['music','sfx','amb'])reverbSends[k].gain.setTargetAtTime(prefs[k]/defaults[k],t,.1);
}

const reverbSendFor=(bus,target)=>target&&sceneWet?sceneWet:reverbSends[voiceFamily(bus,target)];

/* Voix de base : oscillateur enveloppé, avec départ vers la réverbération. */
function tone({f,type='sine',t=ctx.currentTime,dur=.3,gain=.2,attack=.005,release,bus=busSfx,verb=0,detune=0,filter,slideTo,pan=0,target}){
 const family=voiceFamily(bus,target);
 if(voiceCount[family]>=voiceLimit[family]||!Number.isFinite(f)||f<=0||f>ctx.sampleRate*.42||gain<=0)return null;
 t=Math.max(t,ctx.currentTime+.008);attack=Math.max(.006,attack);
 const o=ctx.createOscillator(),g=ctx.createGain(),nodes=[g];o.type=type;o.frequency.setValueAtTime(safeFreq(f),t);
 if(slideTo)o.frequency.exponentialRampToValueAtTime(safeFreq(slideTo),t+Math.max(attack,dur));
 o.detune.value=detune;
 const rel=release??Math.max(.05,dur*.7);
 const hold=t+Math.max(attack,dur-rel),end=Math.max(t+dur+.08,hold+rel+.025);
 envelope(g.gain,t,attack,gain,hold,end);
 let out=g;o.connect(g);
 if(filter){const bq=ctx.createBiquadFilter();nodes.push(bq);bq.type=filter.type||'lowpass';bq.frequency.value=safeFreq(filter.f);bq.Q.value=filter.q||.7;g.connect(bq);out=bq}
 if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();nodes.push(p);p.pan.value=pan;out.connect(p);out=p}
 out.connect(target||bus);
 if(verb){const send=ctx.createGain();nodes.push(send);send.gain.value=verb;out.connect(send);send.connect(reverbSendFor(bus,target))}
 releaseVoice(o,nodes,family);o.start(t);o.stop(end+.015);
 return o;
}
function noise({t=ctx.currentTime,dur=.3,gain=.2,type='bandpass',f=1000,q=1,sweepTo,attack=.01,bus=busSfx,verb=0,target}){
 const family=voiceFamily(bus,target);
 if(voiceCount[family]>=voiceLimit[family]||gain<=0)return;
 t=Math.max(t,ctx.currentTime+.008);attack=Math.max(.008,attack);
 const s=ctx.createBufferSource(),g=ctx.createGain(),bq=ctx.createBiquadFilter(),nodes=[g,bq];
 s.buffer=noiseBuf;s.loop=true;bq.type=type;bq.frequency.setValueAtTime(safeFreq(f),t);bq.Q.value=q;
 if(sweepTo)bq.frequency.exponentialRampToValueAtTime(safeFreq(sweepTo),t+Math.max(attack,dur));
 const end=t+Math.max(attack+.05,dur*1.25+.04);
 envelope(g.gain,t,attack,gain,t+attack,end);
 s.connect(bq);bq.connect(g);g.connect(target||bus);
 if(verb){const v=ctx.createGain();nodes.push(v);v.gain.value=verb;g.connect(v);v.connect(reverbSendFor(bus,target))}
 releaseVoice(s,nodes,family);s.start(t,Math.random()*1.5);s.stop(end+.015);
}
/* Harpe / clochette : sinus et triangle avec partiels inharmoniques courts. */
function pluck(f,t,gain=.12,bus=busMusic,target){
 tone({f,type:'triangle',t,dur:2.2,gain,attack:.004,release:1.8,verb:.9,bus,target});
 tone({f:f*2,type:'sine',t,dur:1.2,gain:gain*.5,attack:.003,release:.9,verb:.9,bus,target});
 tone({f:f*3.01,type:'sine',t,dur:.5,gain:gain*.18,attack:.002,release:.4,verb:.5,bus,target});
}
function bell(f,t=ctx.currentTime,gain=.12,bus=busSfx){
 for(const [r,v,d] of [[1,1,2.6],[2.76,.5,1.8],[5.4,.28,1.1],[8.93,.12,.6]])
  tone({f:f*r,type:'sine',t,dur:d,gain:gain*v,attack:.002,release:d*.9,verb:.8,bus});
}

/* ---------- Lits d'ambiance continus (vent, grondement) ---------- */
function startAmbienceBeds(){
 const mk=(f,q)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const bq=ctx.createBiquadFilter();bq.type='bandpass';bq.frequency.value=f;bq.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(bq);bq.connect(g);g.connect(busAmb);s.start();return {s,bq,g}};
 const w=mk(380,.8);windGain=w.g;windFilter=w.bq;
 const r=mk(70,1.2);rumbleGain=r.g;
 /* Le vent respire : deux oscillateurs lents modulent sa fréquence. */
 for(const [rate,depth] of [[.07,160],[.13,90]]){const l=ctx.createOscillator(),d=ctx.createGain();l.frequency.value=rate;d.gain.value=depth;l.connect(d);d.connect(windFilter.frequency);l.start()}
 // Pas de modulation bipolaire du gain : elle produisait du souffle même à vent nul.
}
function setAmbience(a,fade=2.5){
 ambLevels={vent:0,etincelle:0,feu:0,goutte:0,grondement:0,...a};
 const t=ctx.currentTime;
 windGain.gain.setTargetAtTime(ambLevels.vent*.09,t,fade/3);
 rumbleGain.gain.setTargetAtTime(ambLevels.grondement*.5,t,fade/3);
}
/* Événements ponctuels d'ambiance : braises, gouttes, poussière d'éther. */
function ambienceTick(dt,t=ctx.currentTime){
 const L=ambLevels;
 if(L.feu&&Math.random()<L.feu*5*dt){
  noise({t,dur:rand(.02,.07),gain:rand(.025,.075)*L.feu,type:'highpass',f:rand(2500,6500),q:.7,bus:busAmb});
  if(Math.random()<.3)noise({t:t+.03,dur:.05,gain:.05*L.feu,type:'bandpass',f:rand(900,1800),q:2,bus:busAmb});
 }
 if(L.goutte&&Math.random()<L.goutte*.9*dt){
  const f=rand(700,1500);tone({f,type:'sine',t,dur:.18,gain:.09*L.goutte+.02,attack:.002,release:.15,slideTo:f*.55,verb:1.2,bus:busAmb,pan:rand(-.7,.7)});
 }
 if(L.etincelle&&Math.random()<L.etincelle*.55*dt){
  const sc=SCENES[sceneId]||SCENES.hub,deg=pick(MODES[sc.mode]),f=mtof(sc.root+24+deg+pick([0,12]));
  tone({f,type:'sine',t,dur:1.4,gain:.045*(.5+L.etincelle),attack:.01,release:1.2,verb:1.4,bus:busAmb,pan:rand(-.8,.8)});
 }
 if(L.grondement&&Math.random()<L.grondement*.05*dt){
  noise({t,dur:rand(1.2,2.6),gain:.16*L.grondement,type:'lowpass',f:rand(90,160),q:.5,attack:.4,bus:busAmb});
 }
}

/* ---------- Musique générative ---------- */
function chordNotes(sc,degree){
 const m=MODES[sc.mode];
 const d=i=>{const k=degree+i,oct=Math.floor(k/7);return sc.root+m[((k%7)+7)%7]+12*oct};
 return [d(0),d(2),d(4),d(6)];
}
function playChord(sc,t,dur){
 const notes=chordNotes(sc,sc.prog[chordIndex%sc.prog.length]);
 const target=sceneGain;
 /* Nappe : deux dents de scie désaccordées par note, filtrées, enveloppe lente. */
 notes.forEach((n,i)=>{
  const f=mtof(n+12*(sc.oct>0?1:0));
  for(const dt of [-7,6]){
   tone({f,type:'sawtooth',t,dur:dur+3,gain:.05,attack:dur*.35,release:dur*.55+2,detune:dt,
    filter:{type:'lowpass',f:sc.clair*(i===0?.8:1),q:.6},verb:.35,target});
  }
 });
 /* Basse : sinus profond sur la tonique de l'accord, avec un souffle de sous-harmonique. */
 tone({f:mtof(notes[0]-12),type:'sine',t,dur:dur+1.5,gain:.2,attack:1.2,release:2.5,target});
 tone({f:mtof(notes[0]-24),type:'sine',t,dur:dur+1,gain:.12,attack:1.5,release:2,target});
 /* Harpe : notes éparses de la gamme, rythme libre. */
 const m=MODES[sc.mode],count=Math.round(dur*sc.harpe*.7);
 for(let k=0;k<count;k++){
  const tt=t+rand(.6,dur-.4),deg=pick([0,1,2,4,5]),oct=12*(1+Math.floor(Math.random()*(sc.oct+1)));
  pluck(mtof(sc.root+m[deg%7]+oct+12),tt,rand(.07,.13),busMusic,target);
 }
}
function startScene(id){
 if(!SCENES[id])return;
 const c=ensure();if(!c)return;
 if(id===sceneId)return;
 const t=c.currentTime,sc=SCENES[id];
 if(sceneGain){const old=sceneGain,wet=sceneWet;for(const node of [old,wet]){node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(0,t,.55)}setTimeout(()=>{for(const node of [old,wet])try{node.disconnect()}catch{}},3500)}
 sceneGain=c.createGain();sceneGain.gain.value=0;sceneGain.connect(busMusic);
 sceneWet=c.createGain();sceneWet.gain.value=0;sceneWet.connect(reverbSends.music);
 for(const node of [sceneGain,sceneWet])node.gain.setTargetAtTime(1,t,.7);
 sceneId=id;chordIndex=0;nextChord=t+.15;
 setAmbience(sc.amb);
 document.documentElement.dataset.ambianceSonore=id;
 if(!timer){lastTick=performance.now();timer=setInterval(tick,200)}
 tick();
 panelSync();
}
function tick(){
 if(!ctx)return;
 const now=performance.now(),dt=Math.min(.25,(now-lastTick)/1000);lastTick=now;
 const sc=SCENES[sceneId];if(!sc||ctx.state!=='running'||document.hidden)return;
 if(!prefs.on){nextChord=ctx.currentTime+.15;return}
 // Ne jamais rejouer en rafale les accords manqués durant un blocage du navigateur.
 if(nextChord<ctx.currentTime+.02)nextChord=ctx.currentTime+.08;
 if(nextChord<ctx.currentTime+.65){
  playChord(sc,nextChord,sc.dur);chordIndex++;nextChord+=sc.dur*.86;
 }
 if(prefs.amb>0)ambienceTick(dt);
}

/* ---------- Bruitages ---------- */
const SFX={
 aetheric(){const t=ctx.currentTime;[523.25,783.99,1046.5,1318.51,1567.98,2093].forEach((f,i)=>{tone({f,type:'sine',t:t+i*.23,dur:1.55,gain:.047,attack:.035,release:1.3,verb:.9});tone({f:f*2.003,type:'sine',t:t+i*.23,dur:.65,gain:.014,attack:.01,release:.6,verb:.8})});tone({f:130.81,type:'sine',t,dur:2.6,gain:.04,attack:.6,release:1.5,verb:.6})},
 clic(){const t=ctx.currentTime;tone({f:660,type:'triangle',t,dur:.09,gain:.12,attack:.002,release:.08,verb:.2});tone({f:990,type:'sine',t:t+.01,dur:.07,gain:.06,attack:.002,release:.06})},
 onglet(){const t=ctx.currentTime;tone({f:392,type:'sine',t,dur:.18,gain:.12,release:.16,verb:.5});tone({f:587,type:'sine',t:t+.07,dur:.26,gain:.1,release:.22,verb:.6});noise({t,dur:.16,gain:.04,type:'bandpass',f:2400,q:.8})},
 retour(){const t=ctx.currentTime;tone({f:523,type:'triangle',t,dur:.12,gain:.1,release:.1,slideTo:392});tone({f:392,type:'sine',t:t+.07,dur:.16,gain:.08,release:.14,verb:.4})},
 ouvrir(){const t=ctx.currentTime;noise({t,dur:.35,gain:.05,type:'bandpass',f:600,sweepTo:2200,q:1,attack:.1,verb:.4});tone({f:440,type:'sine',t:t+.04,dur:.3,gain:.08,release:.25,verb:.7})},
 refus(){const t=ctx.currentTime;tone({f:196,type:'square',t,dur:.14,gain:.05,release:.12,filter:{f:600}});tone({f:165,type:'square',t:t+.09,dur:.18,gain:.05,release:.16,filter:{f:500}})},
 page(){noise({dur:.22,gain:.09,type:'bandpass',f:3200,sweepTo:900,q:.9,attack:.03,verb:.2})},
 parchemin(){const t=ctx.currentTime;noise({t,dur:.3,gain:.1,type:'bandpass',f:1800,sweepTo:700,q:.7,attack:.06,verb:.3});bell(784,t+.12,.05)},
 selection(){const t=ctx.currentTime;tone({f:740,type:'sine',t,dur:.14,gain:.1,release:.12,verb:.5});tone({f:1110,type:'sine',t:t+.05,dur:.2,gain:.06,release:.18,verb:.5})},
 /* Booster : déchirure du sceau, souffle d'éther, montée lumineuse. */
 booster(){
  const t=ctx.currentTime;
  noise({t,dur:.55,gain:.22,type:'highpass',f:2400,sweepTo:7000,q:.6,attack:.02,verb:.3});
  noise({t:t+.05,dur:.4,gain:.12,type:'bandpass',f:500,sweepTo:200,q:.8,attack:.02});
  tone({f:110,type:'sawtooth',t:t+.2,dur:1.2,gain:.08,attack:.3,release:.9,slideTo:440,filter:{f:900},verb:.6});
  [523,659,784,1047].forEach((f,i)=>pluck(f,t+.55+i*.09,.11,busSfx));
 },
 retourne(){const t=ctx.currentTime;noise({t,dur:.18,gain:.12,type:'bandpass',f:2600,sweepTo:1000,q:.9,attack:.02});tone({f:300,type:'triangle',t:t+.05,dur:.1,gain:.07,release:.08})},
 tas(){const t=ctx.currentTime;noise({t,dur:.12,gain:.1,type:'lowpass',f:900,q:.5,attack:.005});tone({f:180,type:'sine',t,dur:.12,gain:.1,release:.1,slideTo:110})},
 /* Révélation par rareté : de la simple note à l'arpège éclatant. */
 rareteCommon(){bell(660,undefined,.07)},
 rareteUncommon(){const t=ctx.currentTime;bell(660,t,.08);bell(880,t+.1,.07)},
 rareteRare(){const t=ctx.currentTime;[659,784,988].forEach((f,i)=>bell(f,t+i*.1,.09))},
 rareteEpic(){const t=ctx.currentTime;[523,659,784,1047,1319].forEach((f,i)=>bell(f,t+i*.09,.09));tone({f:130,type:'sawtooth',t,dur:1.6,gain:.06,attack:.2,release:1.2,filter:{f:600},verb:.6})},
 rareteLegendary(){
  const t=ctx.currentTime;
  [392,523,659,784,1047,1319,1568].forEach((f,i)=>bell(f,t+i*.08,.1));
  tone({f:98,type:'sawtooth',t,dur:2.6,gain:.09,attack:.15,release:2,filter:{f:700},verb:.8});
  noise({t,dur:1.4,gain:.1,type:'highpass',f:4000,sweepTo:9000,q:.5,attack:.3,verb:.5});
  [1047,1319,1568,2093].forEach((f,i)=>bell(f,t+.9+i*.12,.07));
 },
 nouvelle(){const t=ctx.currentTime;bell(988,t,.07);bell(1480,t+.12,.06)},
 /* Épreuves */
 rune(v=1){const sc=MODES.eolien,deg=sc[(Number(v)-1)%7],oct=Math.floor((Number(v)-1)/7);bell(mtof(57+deg+12*oct+12),undefined,.1)},
 tablette(){const t=ctx.currentTime;noise({t,dur:.12,gain:.14,type:'lowpass',f:1100,q:.6,attack:.004});tone({f:140,type:'sine',t,dur:.14,gain:.12,release:.12,slideTo:90})},
 cristal(v=1){const f=mtof(60+[0,2,4,7,9,12][(Number(v)||0)%6]);tone({f,type:'sine',t:ctx.currentTime,dur:.9,gain:.1,attack:.005,release:.8,verb:1.1});tone({f:f*2.005,type:'sine',t:ctx.currentTime,dur:.5,gain:.04,release:.4,verb:1})},
 sceau(){const t=ctx.currentTime;noise({t,dur:.6,gain:.1,type:'bandpass',f:400,sweepTo:3000,q:1.2,attack:.2,verb:.5});[392,494,587,784].forEach((f,i)=>tone({f,type:'triangle',t:t+.25+i*.04,dur:1.4,gain:.07,attack:.02,release:1.2,verb:1}))},
 fouille(){const t=ctx.currentTime;noise({t,dur:.18,gain:.2,type:'lowpass',f:700,sweepTo:200,q:.6,attack:.003});tone({f:95,type:'sine',t,dur:.2,gain:.18,release:.18,slideTo:55});noise({t:t+.07,dur:.2,gain:.05,type:'highpass',f:3000,q:.5})},
 sonde(){const t=ctx.currentTime;tone({f:1320,type:'sine',t,dur:.9,gain:.08,attack:.004,release:.8,verb:1.3});tone({f:1320,type:'sine',t:t+.28,dur:.8,gain:.04,attack:.004,release:.7,verb:1.3})},
 flacon(){const t=ctx.currentTime;tone({f:500,type:'sine',t,dur:.16,gain:.1,release:.14,slideTo:900,verb:.5});noise({t,dur:.1,gain:.04,type:'bandpass',f:3500,q:1.5})},
 melange(){const t=ctx.currentTime;for(let i=0;i<9;i++){const f=rand(300,900);tone({f,type:'sine',t:t+i*.09+rand(0,.04),dur:.12,gain:.07,release:.1,slideTo:f*rand(1.4,2),verb:.5})}noise({t,dur:.9,gain:.07,type:'bandpass',f:900,sweepTo:1600,q:1,attack:.3,verb:.4})},
 forge(){const t=ctx.currentTime;tone({f:880,type:'square',t,dur:.35,gain:.08,release:.3,filter:{f:2500},verb:.6});tone({f:1760,type:'sine',t,dur:.9,gain:.07,release:.8,verb:1});noise({t,dur:.15,gain:.2,type:'highpass',f:1800,q:.5,attack:.002});bell(1320,t+.12,.08)},
 frappe(){const t=ctx.currentTime;noise({t,dur:.14,gain:.2,type:'bandpass',f:1500,sweepTo:400,q:.8,attack:.002});tone({f:120,type:'sawtooth',t,dur:.25,gain:.14,release:.22,slideTo:60,filter:{f:500}})},
 garde(){const t=ctx.currentTime;tone({f:330,type:'triangle',t,dur:.4,gain:.12,release:.35,verb:.7});tone({f:495,type:'triangle',t,dur:.4,gain:.08,release:.35,verb:.7});noise({t,dur:.1,gain:.08,type:'bandpass',f:2000,q:2})},
 sort(){const t=ctx.currentTime;noise({t,dur:.7,gain:.1,type:'bandpass',f:500,sweepTo:4500,q:1.2,attack:.25,verb:.5});tone({f:330,type:'sawtooth',t,dur:.8,gain:.07,attack:.3,release:.5,slideTo:990,filter:{f:1500},verb:.6});bell(1319,t+.5,.08)},
 /* Résultats */
 succesMini(){const t=ctx.currentTime;bell(784,t,.08);bell(1175,t+.1,.07)},
 victoire(){const t=ctx.currentTime;[392,494,587,784].forEach((f,i)=>{tone({f,type:'triangle',t:t+i*.11,dur:1.4,gain:.1,attack:.01,release:1.2,verb:.9});bell(f*2,t+i*.11,.05)});tone({f:98,type:'sine',t,dur:1.8,gain:.14,release:1.4})},
 echec(){const t=ctx.currentTime;[330,277,233,196].forEach((f,i)=>tone({f,type:'triangle',t:t+i*.18,dur:.9,gain:.09,attack:.02,release:.7,filter:{f:900},verb:.7}));noise({t,dur:.7,gain:.07,type:'lowpass',f:300,q:.5,attack:.1})},
 paire(){const t=ctx.currentTime;bell(880,t,.09);bell(1318,t+.1,.08)},
 /* Fanfare des succès : mélodie montante claire. */
 fanfare(){const t=ctx.currentTime;[523,659,784,1047,784,1047,1319].forEach((f,i)=>{tone({f,type:'triangle',t:t+i*.13,dur:.9,gain:.1,attack:.01,release:.7,verb:1});bell(f*2,t+i*.13,.04)});tone({f:131,type:'sine',t,dur:1.6,gain:.14,release:1.2});noise({t:t+.6,dur:1.2,gain:.06,type:'highpass',f:5000,q:.5,attack:.3,verb:.6})},
 ecranTitre(){const t=ctx.currentTime;[294,440,587,740].forEach((f,i)=>tone({f,type:'triangle',t:t+i*.15,dur:2.2,gain:.08,attack:.05,release:1.8,verb:1.2}));noise({t,dur:1.4,gain:.07,type:'bandpass',f:300,sweepTo:2600,q:.9,attack:.4,verb:.6})}
};

window.renderAetheriumScore=async function(spec){
 const sc=SCENES[spec.scene];
 const period=spec.kind==='music'?sc.dur*.86*sc.prog.length:spec.kind==='amb'?24:spec.duration;
 const warm=spec.kind==='music'?period:spec.kind==='amb'?2:0;
 window.__audioRenderDuration=warm+period+.15;
 let seed=spec.seed>>>0||1;
 const oldRandom=Math.random;
 Math.random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 try{
  prefs={on:true,music:spec.kind==='music'?1:0,sfx:spec.kind==='sfx'?1:0,amb:spec.kind==='amb'?1:0};
  ensure();
  // La capture est séparée en trois familles; aucun autre bus ne doit fuiter.
  busMusic.gain.setValueAtTime(spec.kind==='music'?.75:0,0);
  busSfx.gain.setValueAtTime(spec.kind==='sfx'?.8:0,0);
  busAmb.gain.setValueAtTime(spec.kind==='amb'?.65:0,0);
  master.gain.setValueAtTime(.8,0);
  for(const k of ['music','sfx','amb'])reverbSends[k].gain.setValueAtTime(k===spec.kind?1:0,0);
  if(spec.kind==='music'){
   sceneId=spec.scene;sceneGain=ctx.createGain();sceneGain.connect(busMusic);
   sceneWet=ctx.createGain();sceneWet.connect(reverbSends.music);
   for(let n=0;n<sc.prog.length*2;n++){chordIndex=n;playChord(sc,.08+n*sc.dur*.86,sc.dur)}
  }else if(spec.kind==='amb'){
   sceneId=spec.scene;setAmbience(sc.amb,.1);
   for(let t=.15;t<warm+period;t+=.1)ambienceTick(.1,t);
  }else{
   if(typeof SFX[spec.name]!=='function')throw Error('Effet inconnu: '+spec.name);
   SFX[spec.name](spec.arg);
  }
  const b=await ctx.startRendering(),sr=b.sampleRate;
  const start=Math.floor(warm*sr),len=Math.floor(period*sr);
  const overlap=spec.kind==='sfx'?0:Math.floor(.45*sr),frames=len-overlap;
  const samples=new Float32Array(frames*2);
  let peak=0;
  for(let i=0;i<frames;i++)for(let c=0;c<2;c++){
   const d=b.getChannelData(c);let v=d[start+i]||0;
   if(i<overlap){const a=i/overlap;v=(d[start+frames+i]||0)*(1-a)+v*a}
   if(spec.kind==='sfx'){const fade=Math.min(1,i/(sr*.006),(frames-1-i)/(sr*.04));v*=Math.max(0,fade)}
   samples[i*2+c]=v;peak=Math.max(peak,Math.abs(v));
  }
  if(!Number.isFinite(peak)||peak<.00001)throw Error('Capture silencieuse: '+JSON.stringify(spec));
  const ceiling=spec.kind==='music'?.62:spec.kind==='amb'?.45:.70;
  const multiplier=Math.min(spec.kind==='sfx'?2.4:5,ceiling/peak);
  const pcm=new Int16Array(samples.length);
  for(let i=0;i<samples.length;i++)pcm[i]=Math.round(Math.max(-.99,Math.min(.99,samples[i]*multiplier))*32767);
  const bytes=new Uint8Array(pcm.buffer);let binary='';
  for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
  return {pcm:btoa(binary),peak:peak*multiplier,seconds:frames/sr};
 }finally{Math.random=oldRandom}
};
})();
