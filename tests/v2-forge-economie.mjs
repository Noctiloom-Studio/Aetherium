// Forge, Éclats et récompenses des épreuves de la 2.0.
import assert from 'node:assert/strict';
import {CRAFT_COSTS,getCraftCost,craftCard} from '../src/crafting.js';
import {DUPLICATE_DUST,duplicateDustReward} from '../src/duplicate-rewards.js';
import {CARDS,CARD_BY_ID} from '../src/collection-data.js';
import {createSessionInventory,forgeSessionCard} from '../src/session-inventory.js';
import {DIFFICULTIES,trialReward} from '../src/trial-progress.js';

// Valeurs de la Forge et des doublons, par rareté.
assert.deepEqual({...CRAFT_COSTS},{common:20,uncommon:45,rare:100,epic:220,legendary:450});
assert.deepEqual({...DUPLICATE_DUST},{common:5,uncommon:7,rare:10,epic:15,legendary:25});
for(const card of CARDS.filter(c=>!c.signature)){
  assert.equal(getCraftCost(card),CRAFT_COSTS[card.rarity],'Coût de fabrication de '+card.name);
  assert.equal(duplicateDustReward(card),DUPLICATE_DUST[card.rarity]);
}
const signature=CARD_BY_ID.get(72);
assert.equal(getCraftCost(signature),null,'La Signature ne se fabrique jamais');
assert.equal(craftCard({dust:9999,owned:{}},signature).ok,false);

// Fabrication d'une carte non possédée.
const commune=CARDS.find(c=>c.rarity==='common');
assert.equal(craftCard({dust:19,owned:{}},commune).ok,false,'Éclats insuffisants');
const ok=craftCard({dust:25,owned:{}},commune);
assert.equal(ok.ok,true);
assert.equal(ok.state.dust,5);
assert.equal(ok.state.owned[commune.id],1);
assert.equal(craftCard({dust:500,owned:{[commune.id]:1}},commune).ok,false,'Une carte déjà possédée ne se refabrique pas');

// Même transaction côté session : le portefeuille est débité, la carte découverte.
const wallet={coins:0,dust:100,opened:0,owned:new Set()},inventory=createSessionInventory();
const res=forgeSessionCard(wallet,inventory,commune.id,'discovery');
assert.equal(res.ok,true);
assert.equal(wallet.dust,80);
assert.ok(wallet.owned.has(commune.id));
assert.equal(forgeSessionCard(wallet,inventory,9999,'discovery').ok,false,'Carte inconnue refusée');
assert.equal(forgeSessionCard(wallet,inventory,72,'discovery').ok,false,'Signature refusée à la Forge');
assert.equal(wallet.dust,80,'Un refus ne débite rien');

// Récompenses des épreuves : base + bonus de difficulté + 5 pour un score parfait (hors Initiation).
const bonus=Object.fromEntries(DIFFICULTIES.map(d=>[d.id,d.bonus]));
assert.deepEqual(DIFFICULTIES.map(d=>d.id),['initiation','aventure','maitrise']);
assert.deepEqual(bonus,{initiation:0,aventure:0,maitrise:15},'Bonus de difficulté : 0, 0 et 15 Couronnes');
for(const base of [35,45,50,60,65]){
  assert.equal(trialReward(base,'initiation',100),base+bonus.initiation,'Pas de bonus de perfection en Initiation');
  assert.equal(trialReward(base,'aventure',89),base+bonus.aventure);
  assert.equal(trialReward(base,'aventure',90),base+bonus.aventure+5);
  assert.equal(trialReward(base,'maitrise',100),base+bonus.maitrise+5);
  assert.equal(trialReward(base,'inconnue',50),trialReward(base,'aventure',50),'Difficulté inconnue : repli sur Aventure');
}
console.log('AETHERIUM 2.0 — Forge, Éclats et récompenses des épreuves OK');
