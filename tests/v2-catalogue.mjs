// Contrat du catalogue et des saisons de la 2.0 : identifiants, collections, Signature.
import assert from 'node:assert/strict';
import {CARDS,CARD_BY_ID,BOOSTER_REGISTRY,boosterById} from '../src/collection-data.js';
import {SEASONS,CARDS_PER_COLLECTION,CARDS_PER_SEASON,collectionById,cardsForCollection} from '../src/seasons.js';

// Saison I publiée : 72 cartes, identifiants 1 à 72, sans trou ni doublon.
assert.equal(CARDS.length,72,'La saison I publie 72 cartes');
assert.deepEqual(CARDS.map(c=>c.id),Array.from({length:72},(_,i)=>i+1),'Identifiants 1 à 72, dans l’ordre');
assert.equal(new Set(CARDS.map(c=>c.name)).size,72,'Chaque carte porte un nom unique');
assert.equal(CARD_BY_ID.size,72);
assert.equal(CARDS_PER_COLLECTION,24);
assert.equal(CARDS_PER_SEASON,72);

// Saisons : I publiée, II réservée (73 à 144) et non jouable.
const [s1,s2]=SEASONS;
assert.equal(s1.id,'marches-de-verre');
assert.equal(s2.id,'plateau-nebuleux');
assert.ok(s1.collections.every(c=>c.released),'Les trois collections de la saison I sont publiées');
assert.ok(s2.collections.every(c=>!c.released),'La saison II n’est pas publiée');
assert.deepEqual([s2.collections[0].first,s2.collections.at(-1).last],[73,144],'La saison II réserve les identifiants 73 à 144');
assert.ok(!CARDS.some(c=>c.id>72),'Aucune carte de la saison II ne fuit dans le catalogue');
assert.ok(!BOOSTER_REGISTRY.has('plateau-1'),'Aucun booster pour une collection non publiée');
assert.equal(boosterById('plateau-1'),null);

// Les trois collections : plages d’identifiants fixes, 24 cartes chacune.
const plages={origines:[1,24],'reflets-brises':[25,48],'au-dela-du-verre':[49,72]};
for(const [id,[first,last]] of Object.entries(plages)){
  const col=collectionById('marches-de-verre',id);
  assert.ok(col,'Collection présente : '+id);
  assert.deepEqual([col.first,col.last],[first,last],'Plage de '+id);
  assert.equal(cardsForCollection(CARDS,'marches-de-verre',id).length,24,id+' compte 24 cartes');
}

// Signature : une seule, la carte 72, légendaire, jamais dans un booster.
const signatures=CARDS.filter(c=>c.signature===true);
assert.deepEqual(signatures.map(c=>c.id),[72],'La seule carte Signature est la numéro 72');
assert.equal(signatures[0].rarity,'legendary');
for(const [id,booster] of BOOSTER_REGISTRY){
  assert.ok(!booster.pool.some(c=>c.signature===true),'La Signature n’entre jamais dans le booster '+id);
}
assert.equal(boosterById('au-dela-du-verre').pool.length,23,'Au-delà du Verre : 23 cartes en booster');
assert.equal(boosterById('origines').pool.length,24);
assert.equal(boosterById('reflets-brises').pool.length,24);

// Raretés des cartes : valeurs connues uniquement.
const raretes=new Set(['common','uncommon','rare','epic','legendary']);
assert.ok(CARDS.every(c=>raretes.has(c.rarity)),'Toutes les raretés sont connues');
console.log('AETHERIUM 2.0 — catalogue, saisons, collections et Signature OK');
