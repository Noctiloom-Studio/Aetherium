import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8'),manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
assert.equal(manifest.id,'/Aetherium/');assert.equal(manifest.start_url,'./#jouer');assert.equal(manifest.scope,'./');
for(const icon of manifest.icons){const bytes=readFileSync(icon.src),[w,h]=icon.sizes.split('x').map(Number);assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes.readUInt32BE(16),w);assert.equal(bytes.readUInt32BE(20),h);}
assert.ok(html.includes('manifest.webmanifest?v=arcane-launch-1'));
assert.ok(html.includes('<script src="./noctiloom-pwa.js" defer></script>'));
assert.ok(html.includes('<script src="./noctiloom-profil.js"></script>'));
assert.ok(readFileSync('src/interface.js','utf8').includes('!DEV_PREVIEW&&partageAutorise'));
console.log('Identité PWA et intégration plateforme vérifiées');
