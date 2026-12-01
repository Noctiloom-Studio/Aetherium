import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const assets=[
  [
    "epreuves-1080",
    227632,
    "057dd714d5e910778b53ef0480c8689f0ee4dc91"
  ],
  [
    "epreuves-2000",
    491380,
    "b5bbcb306f5a14c2f0c6c254473564dd9010c3b3"
  ],
  [
    "expeditions-1080",
    231488,
    "4313325ffa111a467b36bb9e33f13b2896e8f781"
  ],
  [
    "expeditions-2000",
    502276,
    "21c488ee1fef69e1f3db3107bd63cd54cc5230fe"
  ],
  [
    "circuits-1080",
    228514,
    "d6b3987eb614d63e811cad38d29023711fda4d8f"
  ],
  [
    "circuits-2000",
    494570,
    "d6edd9f5b622ae6060da92567fb7f55c461b3545"
  ],
  [
    "confrontations-1080",
    228088,
    "458399b3f0247e70a78d1876379f30ba77b08758"
  ],
  [
    "confrontations-2000",
    492242,
    "28dde7cda49b72b8edf224032807ea8d1969fa23"
  ],
  [
    "icone-epreuves-256",
    25568,
    "0f4f2d0f760527957b7a259ca91fe9c63d1cdbaf"
  ],
  [
    "icone-epreuves-512",
    68882,
    "2239e2ced6dd69f8a4ebce807bfd393a6df42456"
  ],
  [
    "icone-epreuves-1254",
    269022,
    "94613c869ac033308cd04c319142fb2a071040f9"
  ]
];
for(const [name,size,sha] of assets){
 const bytes=readFileSync('assets/ui-v2/hub/'+name+'.webp');
 assert.equal(bytes.length,size,name);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF',name);
 assert.equal(bytes.subarray(8,12).toString(),'WEBP',name);
 assert.equal(createHash('sha1').update('blob '+size+'\0').update(bytes).digest('hex'),sha,name);
}
console.log('11 ressources HD du hub vérifiées octet par octet');
