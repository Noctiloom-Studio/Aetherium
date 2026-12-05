// Chargement : la liste modulepreload de index.html doit rester identique au graphe réel des imports,
// et chaque module doit être référencé par une seule adresse (sinon il est chargé et exécuté deux fois).
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const entry=/<script type="module" src="\.\/(src\/interface\.js)[^"]*"/.exec(html)?.[1];
assert.ok(entry,'module d’entrée introuvable');
const seen=new Set();
(function walk(url){
 if(seen.has(url))return;seen.add(url);
 const file=url.split('?')[0],src=fs.readFileSync(path.join(root,file),'utf8');
 for(const m of src.matchAll(/(?:import|export)\s*(?:[^'"`;]*?from\s*)?['"](\.[^'"]+)['"]/g))
  walk(path.posix.normalize(path.posix.join(path.posix.dirname(file),m[1])));
})(entry);
const byFile=new Map();
for(const u of seen){const f=u.split('?')[0];byFile.set(f,[...(byFile.get(f)||[]),u])}
for(const [f,urls] of byFile)assert.equal(urls.length,1,f+' est importé avec plusieurs adresses : '+urls.join(' | '));
const preloaded=new Set([...html.matchAll(/<link rel="modulepreload" href="\.\/([^"]+)">/g)].map(m=>m[1]));
const expected=new Set([...seen].filter(u=>u!==entry));
assert.deepEqual([...expected].filter(u=>!preloaded.has(u)),[],'modules à ajouter à la liste modulepreload de index.html');
assert.deepEqual([...preloaded].filter(u=>!expected.has(u)),[],'entrées modulepreload inutiles ou périmées dans index.html');
console.log('AETHERIUM — chargement : '+expected.size+' modules préchargés, une seule adresse par module OK');
