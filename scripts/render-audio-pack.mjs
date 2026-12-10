// Production hors navigateur joueur : Chromium OfflineAudioContext + FFmpeg.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
const root=new URL('../',import.meta.url);
const score=await readFile(new URL('scripts/audio-score-offline.js',root),'utf8');
const out=new URL('assets/sound-v2/',root);
const scenes=['title','hub','trials','packs','collection','codex','forge','ach','profile','rune','memory','lock','dig','alchemy','arena','reveal'];
const effects={aetheric:4.7,clic:.55,onglet:1.9,retour:1.4,ouvrir:2,refus:.75,page:.85,parchemin:3.3,selection:1.8,booster:4.2,retourne:.7,tas:.6,rareteCommon:3.4,rareteUncommon:3.6,rareteRare:3.7,rareteEpic:4.2,rareteLegendary:5.7,nouvelle:3.6,tablette:.7,sceau:3.5,fouille:.8,sonde:2.8,flacon:1.8,melange:2.6,forge:3.8,frappe:.8,garde:2.1,sort:3.8,succesMini:3.6,victoire:4.6,echec:2.9,paire:3.6,fanfare:4.8,ecranTitre:4.8};
const specs=[];
for(const scene of scenes)for(const kind of ['music','amb'])specs.push({scene,kind,name:scene});
for(const [name,duration] of Object.entries(effects))specs.push({kind:'sfx',name,duration});
for(let i=1;i<=12;i++)specs.push({kind:'sfx',name:'rune',arg:i,file:'rune-'+i,duration:3.5});
for(let i=0;i<6;i++)specs.push({kind:'sfx',name:'cristal',arg:i,file:'cristal-'+i,duration:2.8});
const manifest={version:2,format:'mp3',sampleRate:44100,files:[]};
for(const kind of ['music','amb','sfx'])await mkdir(new URL(kind+'/',out),{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(let i=0;i<specs.length;i++){
  const spec={...specs[i],seed:0x45d9f3b+i*7919};
  const page=await browser.newPage();
  let rendered;
  try{
   await page.goto('about:blank');
   await page.addScriptTag({content:score});
   rendered=await page.evaluate(spec=>window.renderAetheriumScore(spec),spec);
  }finally{await page.close()}
  const path=spec.kind+'/'+(spec.file||spec.name)+'.mp3';
  const file=new URL(path,out);
  const pcm=Buffer.from(rendered.pcm,'base64');
  const enc=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','s16le','-ar','44100','-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a',spec.kind==='amb'?'64k':'96k','-map_metadata','-1',file.pathname],{input:pcm,maxBuffer:4*1024*1024});
  if(enc.status!==0)throw Error('FFmpeg '+path+' '+enc.stderr?.toString());
  const bytes=(await readFile(file)).length;
  if(bytes<1000||rendered.peak>.71)throw Error('Asset invalide '+path);
  manifest.files.push({path,bytes,seconds:+rendered.seconds.toFixed(3),peak:+rendered.peak.toFixed(4)});
  console.log((i+1)+'/'+specs.length,path,bytes,'octets, peak',rendered.peak.toFixed(3));
 }
 await writeFile(new URL('manifest.json',out),JSON.stringify(manifest,null,2)+'\n');
 console.log('Pack audio :',manifest.files.length,'fichiers,',manifest.files.reduce((s,f)=>s+f.bytes,0),'octets.');
}finally{await browser.close()}
