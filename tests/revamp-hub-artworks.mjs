import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const assets=[
  [
    "epreuves-1080",
    166538,
    "16d9353f8329da80878ab1adcc830bb771f5c7b2"
  ],
  [
    "epreuves-2172",
    506068,
    "a0c2e087f6d12845827c82a37557a8976bd16e71"
  ],
  [
    "expeditions-1080",
    168404,
    "03646ee743b5646436d18dc19b4f831e11ce0dd1"
  ],
  [
    "expeditions-2172",
    514064,
    "9cb1c8c28a3d276c57346cb1954ad47791d4bb7f"
  ],
  [
    "circuits-1080",
    173780,
    "df4aaeb27af62556c37292deb2ad26de59e6671f"
  ],
  [
    "circuits-2172",
    528368,
    "9620be93acdbcc1064707edbd634b038dbd4a012"
  ],
  [
    "confrontations-1080",
    199838,
    "5165944f3ce8dce4bf886133cb3c698d975cfb02"
  ],
  [
    "confrontations-2172",
    623528,
    "9fe47d2541f59bdd1d4fd4c990e4b58544588751"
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
