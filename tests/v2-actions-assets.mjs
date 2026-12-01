// Cohérence de la 2.0 : chaque action de l'interface a un gestionnaire, chaque fichier référencé existe.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join,dirname,basename} from 'node:path';

const ui=readFileSync('src/interface.js','utf8');
const html=readFileSync('index.html','utf8');

// 1. Actions : toute action émise (data-go ou button(...)) possède un gestionnaire a==='…'.
const emises=new Set([...ui.matchAll(/data-go="([A-Za-z]+)/g)].map(m=>m[1]));
for(const m of ui.matchAll(/button\('[^']*','([A-Za-z]+)'/g))emises.add(m[1]);
for(const m of html.matchAll(/data-go="([A-Za-z]+)/g))emises.add(m[1]);
const gerees=new Set([...ui.matchAll(/a==='([A-Za-z]+)'/g)].map(m=>m[1]));
for(const m of ui.matchAll(/\[((?:'[A-Za-z]+',?)+)\]\.includes\(a\)/g))for(const x of m[1].matchAll(/'([A-Za-z]+)'/g))gerees.add(x[1]);
assert.ok(emises.size>=50,'Le scan des actions trouve les actions de l’interface ('+emises.size+')');
const sansGestionnaire=[...emises].filter(a=>!gerees.has(a));
assert.deepEqual(sansGestionnaire,[],'Actions sans gestionnaire : '+sansGestionnaire.join(', '));

// 2. Navigation : quatre destinations (Jouer, Boosters, Collection, Succès).
const nav=ui.match(/const tabs=\[([\s\S]*?)\];/)?.[1]||'';
for(const label of ['Jouer','Boosters','Collection','Succès'])assert.ok(nav.includes(label),'Destination absente de la navigation : '+label);

// 3. Fichiers référencés par index.html et le manifeste.
const existe=p=>existsSync(p.replace(/^\.\//,'').replace(/\?.*$/,''));
for(const m of html.matchAll(/(?:href|src|srcset)="(\.\/[^"]+)"/g)){
  for(const part of m[1].split(',').map(s=>s.trim().split(' ')[0]))assert.ok(existe(part),'Fichier référencé par index.html introuvable : '+part);
}
const manifeste=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
for(const icon of manifeste.icons)assert.ok(existe(icon.src),'Icône du manifeste introuvable : '+icon.src);

// 4. Feuilles de style : chaque url() pointe vers un fichier présent.
for(const f of readdirSync('src').filter(f=>f.endsWith('.css'))){
  const css=readFileSync(join('src',f),'utf8');
  for(const m of css.matchAll(/url\(['"]?(\.\.\/[^'")?#]+)/g)){
    assert.ok(existsSync(join('src',m[1])),f+' : ressource introuvable '+m[1]);
  }
}

// 5. Visuels cités par nom dans l'interface : présents dans assets/.
const tous=new Map();
(function scan(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())scan(p);else tous.set(e.name,(tous.get(e.name)||[]).concat(p))}})('assets');
const noms=new Set([...ui.matchAll(/['"`]([a-z0-9][a-z0-9-]*\.(?:webp|png|svg))['"`]/g)].map(m=>m[1]));
assert.ok(noms.size>=15,'Le scan des visuels trouve les noms cités ('+noms.size+')');
for(const n of noms)assert.ok(tous.has(n),'Visuel cité dans interface.js introuvable : '+n);

// 6. Icônes passées à uiIcon('nom') et visuels des hubs (1080, 2172 et emblème 256/512).
for(const m of ui.matchAll(/uiIcon\('([a-z]+)'/g))assert.ok(existsSync('assets/ui-v2/hd/icons/'+m[1]+'.png'),'Icône introuvable : '+m[1]);
for(const n of ['epreuves','expeditions','circuits','confrontations'])for(const w of [1080,2172])assert.ok(existsSync('assets/ui-v2/hub/'+n+'-'+w+'.webp'),'Visuel du hub introuvable : '+n+'-'+w);
for(const s of [256,512])assert.ok(existsSync('assets/ui-v2/hub/icone-epreuves-'+s+'.webp'));

// 7. Silence : aucun moteur sonore.
assert.ok(!/AudioContext|new Audio\(|createOscillator/.test(ui),'Le jeu reste silencieux');
assert.ok(!existsSync('src/audio.js')&&!existsSync('assets/audio'));
console.log('AETHERIUM 2.0 — actions, navigation, fichiers et visuels cohérents OK');
