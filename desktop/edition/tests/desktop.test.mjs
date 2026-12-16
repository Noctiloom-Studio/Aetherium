import test from 'node:test'
import assert from 'node:assert/strict'
import {isDevelopmentPreview} from '../src/save-backup.js'
import {CARDS} from '../src/collection-data.js'
import {FINISH_KEYS} from '../src/finishes.js'

test('Le paquet autonome reconnaît son origine sans transformer un aperçu en production',()=>{
  assert.equal(isDevelopmentPreview(new URL('aetherium://local/index.html')),false)
  for(const url of ['http://localhost:8123/','aetherium://other/index.html','https://local/index.html'])
    assert.equal(isDevelopmentPreview(new URL(url)),true)
})
test('Catalogue et finitions du Sanctuaire',()=>{
  assert.equal(CARDS.length,72)
  assert.deepEqual(FINISH_KEYS,['normal','calligraphic','chromatic','holographic','aetheric'])
})
