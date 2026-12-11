// Contrôle des illustrations du Codex et de leur association aux saisons.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../src/interface.js',import.meta.url),'utf8');
for(const id of ['marches-de-verre','plateau-nebuleux']){
 const name='codex-'+id+'.webp';
 assert.ok(ui.includes("'"+id+"':'"+name+"'"),'Association absente : '+id);
 const img=readFileSync(new URL('../assets/scenery/'+name,import.meta.url));
 assert.equal(img.toString('ascii',0,4),'RIFF');
 assert.equal(img.toString('ascii',8,12),'WEBP');
 assert.equal(img.readUInt32LE(4)+8,img.length);
}
assert.ok(!ui.includes("scenery+'reference-left.webp"));
console.log('Bannières du Codex : OK');
