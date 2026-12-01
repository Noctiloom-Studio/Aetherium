// Boosters de la 2.0 : prix, taille, garanties, taux de finitions, achat en session.
import assert from 'node:assert/strict';
import {PACK_PRICE,CHROMATIC_RATE,HOLOGRAPHIC_RATE,CALLIGRAPHIC_RATE,RARITIES,rollFinish} from '../src/data.js';
import {BOOSTER_REGISTRY,drawCollectionPack,CARD_BY_ID} from '../src/collection-data.js';
import {createSessionInventory,collectSessionPack} from '../src/session-inventory.js';
import {duplicateDustReward} from '../src/duplicate-rewards.js';

assert.equal(PACK_PRICE,100,'Un booster coûte 100 Couronnes');
assert.equal(CHROMATIC_RATE,0.03);
assert.equal(HOLOGRAPHIC_RATE,0.02);
assert.equal(CALLIGRAPHIC_RATE,0.02);
assert.equal(Object.values(RARITIES).reduce((s,r)=>s+r.weight,0),100,'Les probabilités de rareté totalisent 100');

// Générateur déterministe.
const seeded=seed=>{let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}};

// Finitions : bornes exactes, une seule finition par carte.
assert.equal(rollFinish(()=>0.02999),'chromatic');
assert.equal(rollFinish(()=>0.03),'holographic');
assert.equal(rollFinish(()=>0.0499),'holographic');
assert.equal(rollFinish(()=>0.05),'calligraphic');
assert.equal(rollFinish(()=>0.0699),'calligraphic');
assert.equal(rollFinish(()=>0.07),'normal');

for(const [id,booster] of BOOSTER_REGISTRY){
  const rng=seeded(2026);
  const counts={normal:0,chromatic:0,holographic:0,calligraphic:0};
  const total=4000;
  for(let n=0;n<total;n++){
    const pack=drawCollectionPack(id,rng);
    assert.equal(pack.length,5,id+' : un booster contient cinq cartes');
    assert.ok(pack.every(d=>booster.pool.some(c=>c.id===d.id)),id+' : les cartes viennent de la collection');
    assert.notEqual(CARD_BY_ID.get(pack[4].id).rarity,'common',id+' : la dernière carte est au moins Inhabituelle');
    for(const d of pack)counts[d.finish]++;
  }
  const cards=total*5;
  assert.ok(Math.abs(counts.chromatic/cards-0.03)<0.01,id+' : Chromatique proche de 3 %');
  assert.ok(Math.abs(counts.holographic/cards-0.02)<0.008,id+' : Holographique proche de 2 %');
  assert.ok(Math.abs(counts.calligraphic/cards-0.02)<0.008,id+' : Calligraphique proche de 2 %');
}

// Achat en session : coût, refus si budget insuffisant, doublons convertis en Éclats.
const wallet={coins:300,dust:0,opened:0,owned:new Set()},inventory=createSessionInventory();
const rng=seeded(7);
const first=collectSessionPack(wallet,inventory,'origines',rng);
assert.equal(wallet.coins,200,'Un achat débite 100 Couronnes');
assert.equal(wallet.opened,1);
assert.equal(first.results.length,5);
assert.equal(first.newCount+first.duplicates,5);
assert.equal(first.dustEarned,first.results.reduce((s,r)=>s+r.dustGain,0),'Le récapitulatif somme les gains individuels');
collectSessionPack(wallet,inventory,'reflets-brises',rng);
collectSessionPack(wallet,inventory,'au-dela-du-verre',rng);
assert.equal(wallet.coins,0);
assert.equal(collectSessionPack(wallet,inventory,'origines',rng),null,'Sans 100 Couronnes, aucun achat');
assert.equal(wallet.coins,0,'Un achat refusé ne débite rien');
assert.equal(wallet.opened,3,'Un achat refusé ne compte pas');

// Un doublon rapporte les Éclats de sa rareté, une carte nouvelle aucun.
const w2={coins:1000,dust:0,opened:0,owned:new Set()},inv2=createSessionInventory();
let seenDuplicate=false;
for(let i=0;i<20&&!seenDuplicate;i++){
  const draw=collectSessionPack(w2,inv2,'origines',seeded(1));
  for(const r of draw.results){
    const expected=r.isNew?0:duplicateDustReward(CARD_BY_ID.get(r.id));
    assert.equal(r.dustGain,expected);
    if(!r.isNew)seenDuplicate=true;
  }
}
assert.ok(seenDuplicate,'Le scénario produit au moins un doublon');
assert.ok(w2.dust>0);
console.log('AETHERIUM 2.0 — boosters, garanties, finitions et achats OK');
