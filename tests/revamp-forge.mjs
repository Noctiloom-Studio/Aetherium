import assert from 'node:assert/strict';
import {createSessionInventory,forgeSessionCard,sessionCopies} from '../src/session-inventory.js';
import {finishQuantity} from '../src/finishes.js';
const wallet={coins:300,dust:1000,opened:0,owned:new Set()},inv=createSessionInventory();
assert.equal(forgeSessionCard(wallet,inv,72,'discovery').ok,false);
assert.equal(forgeSessionCard(wallet,inv,1,'chromatic').ok,false);
assert.equal(wallet.dust,1000);
assert.deepEqual(forgeSessionCard(wallet,inv,1,'discovery'),{ok:true,cost:20,id:1,finish:'normal'});
assert.equal(wallet.dust,980);assert.equal(sessionCopies(inv),1);assert.equal(wallet.owned.has(1),true);
assert.equal(forgeSessionCard(wallet,inv,1,'discovery').ok,false);
assert.equal(forgeSessionCard(wallet,inv,1,'normal').ok,false);
for(const [finish,cost] of [['calligraphic',45],['chromatic',35],['holographic',55]]){
 const before=wallet.dust;
 assert.equal(forgeSessionCard(wallet,inv,1,finish).ok,true);
 assert.equal(wallet.dust,before-cost);
 assert.equal(finishQuantity(inv.finishCounts,finish,1),1);
 assert.equal(forgeSessionCard(wallet,inv,1,finish).ok,false);
 assert.equal(wallet.dust,before-cost);
}
assert.equal(sessionCopies(inv),4);assert.equal(inv.owned[1],4);assert.equal(inv.shiny[1],true);
wallet.dust=0;const before=JSON.stringify(inv);
assert.equal(forgeSessionCard(wallet,inv,2,'discovery').ok,false);
assert.equal(JSON.stringify(inv),before);assert.equal(wallet.dust,0);
assert.equal(wallet.coins,300);assert.equal(wallet.opened,0);
console.log('Transactions de Forge vérifiées');
