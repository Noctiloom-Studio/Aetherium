// Contrat de l'ambiance sonore : catalogue de scènes, bruitages, branchement dans index.html.
// Le moteur Web Audio lui-même est vérifié dans Chromium (démo ?demo-son) ; ici on contrôle la structure.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../src/ambiance-sonore.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/interface.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

const noop=()=>{};
const sandbox={
 location:{search:''},localStorage:{getItem:()=>null,setItem:noop},
 document:{readyState:'loading',addEventListener:noop,querySelector:()=>null,documentElement:{dataset:{}}},
 performance:{now:()=>0},setInterval:noop,setTimeout:noop,console
};
sandbox.window=sandbox;
vm.runInNewContext(source,sandbox);
const son=sandbox.AetheriumSon;
assert.ok(son,'AetheriumSon doit être exposé');

const AMB=new Set(['vent','etincelle','feu','goutte','grondement']);
const ids=Object.keys(son.SCENES);
assert.ok(ids.length>=14,'au moins 14 scènes sonores');
for(const [id,s] of Object.entries(son.SCENES)){
 assert.ok(son.MODES[s.mode],`scène ${id} : mode inconnu`);
 assert.ok(s.prog.length>=3&&s.prog.every(d=>Number.isInteger(d)&&d>=0&&d<7),`scène ${id} : progression invalide`);
 assert.ok(s.dur>=4&&s.dur<=12,`scène ${id} : durée d'accord hors limites`);
 assert.ok(s.root>=36&&s.root<=64,`scène ${id} : tonique hors tessiture`);
 assert.ok(Object.keys(s.amb).every(k=>AMB.has(k)&&s.amb[k]>=0&&s.amb[k]<=1),`scène ${id} : ambiance invalide`);
 assert.ok(typeof s.nom==='string'&&s.nom.length>2,`scène ${id} : nom manquant`);
}
for(const needed of ['title','hub','packs','collection','ach','rune','memory','lock','dig','alchemy','arena','reveal','forge'])
 assert.ok(ids.includes(needed),`scène obligatoire absente : ${needed}`);

// Chaque bruitage listé dans la démo existe réellement dans le moteur.
for(const [id] of son.SFX_LISTE)assert.ok(source.includes(id+'('),`bruitage sans définition : ${id}`);
// Les raretés du jeu ont toutes un bruitage.
for(const r of ['Common','Uncommon','Rare','Epic','Legendary'])assert.ok(source.includes('rarete'+r+'('),`rareté sans bruitage : ${r}`);

// Aucun fichier audio, aucun réseau, aucun accès à la sauvegarde du joueur.
assert.ok(!/new Audio\(|<audio|fetch\(|XMLHttpRequest/.test(source),'le moteur doit rester synthétique et hors réseau');
assert.ok(!/aetherium-(dev-)?save/.test(source),'les réglages sonores ne touchent pas à la sauvegarde');
assert.match(source,/aetherium-ambiance-sonore-v1/,'clé de réglages dédiée');
// Les options normales sont accessibles depuis le menu titre, sans bouton flottant.
assert.match(ui,/button\('Options','titleOptions','secondary'\)/);
assert.match(ui,/if\(a==='titleOptions'\)/);
assert.doesNotMatch(source,/ambiance-sonore-bouton|function buildButton/);
assert.match(son.optionsMarkup(),/data-audio-toggle aria-pressed="true"/);
for(const k of ['music','sfx','amb'])assert.ok(son.optionsMarkup().includes('data-vol="'+k+'"'));
const saved={...sandbox,localStorage:{getItem:()=>JSON.stringify({on:false,music:.25,sfx:0,amb:.8}),setItem:noop}};
saved.window=saved;vm.runInNewContext(source,saved);
assert.equal(saved.AetheriumSon.reglages.on,false);
assert.equal(saved.AetheriumSon.reglages.music,.25);
assert.match(saved.AetheriumSon.optionsMarkup(),/aria-pressed="false"/);
assert.match(saved.AetheriumSon.optionsMarkup(),/25%/);
// Le panneau de démonstration n'est affiché qu'en démo.
assert.match(source,/if\(DEMO\)buildPanel\(\)/);
// Branchement dans la page, avec chemin relatif.
assert.match(html,/<script src="\.\/src\/ambiance-sonore\.js[^"]*" defer><\/script>/);
console.log(`ambiance sonore : ${ids.length} scènes, ${son.SFX_LISTE.length} bruitages — OK`);
