import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const main=read('src/main.js'),html=read('index.html'),css=read('src/trial-hub.css'),module=read('src/trial-mobile-play.js');
assert.ok(html.includes('id="trial-mobile-info"')&&html.includes('id="expedition-mobile-story"'));
assert.ok(main.includes('mountTrialMobilePlay();'));
assert.ok(module.includes('dialog.showModal()')&&module.includes('node.cloneNode(true)'),'Reading does not detach or mutate game state');
for(const selector of ['.trial-objective','.memory-fresco','.alchemy-grimoire','.trial-records','.expedition-description','.expedition-after'])assert.ok(module.includes(selector),'Reading retains '+selector);
assert.ok(module.includes('Math.max(44,'),'Never intentionally shrink interactive cells below 44px');
assert.ok(module.includes('window.visualViewport')&&module.includes('ResizeObserver'),'Recalculate after viewport and game changes');
assert.ok(css.includes('--mobile-board-width')&&css.includes('width:min(100%,'));
assert.ok(css.includes('@media(max-width:850px)'));
assert.ok(main.includes("if(!mobileView.matches)target.scrollIntoView"),'Mobile launches preserve the return control');
assert.ok(main.includes('grant(earned)'),'Rewards remain wired');
assert.ok(html.includes('class="future-difficulty" disabled'),'Ascension remains unavailable');
console.log('Mobile trial fit and reading-sheet wiring OK');

assert.ok(!main.includes("el('div','excavation-meter')"),'Fouilles no longer render the redundant progress bars');
assert.ok(main.includes("safe+' / '+safeTarget+' cases sûres'"),'The numeric counter remains live');
assert.ok(css.includes('#app:has(#page-jouer.active.mobile-play-ready[data-trial-view="play"])>footer{display:none}'),'The footer does not add a scroll tail during mobile play');
assert.ok(css.includes('min-height:100dvh')&&css.includes('padding-bottom:calc(64px + env(safe-area-inset-bottom,0px) + 6px)'),'Viewport and nav clearance are handled without locking scrolling');

// Le groupe Aventures possède désormais un attribut ARIA et trois activités.
const start=html.indexOf('<div class="trial-hub-portals"');
const end=html.indexOf('<div class="trial-subpage-back"',start);
assert.ok(start>=0&&end>start,'Le groupe Aventures est présent');
const portals=html.slice(start,end);
assert.ok(portals.includes('aria-labelledby="trial-adventures-title"')&&portals.includes('id="trial-adventures-title"'),'Le groupe possède un titre accessible');
assert.equal((portals.match(/class="expedition-portal(?: [^"]*)?"/g)||[]).length,3,'Trois activités utilisent le même panneau');
assert.equal((portals.match(/class="expedition-portal-button"/g)||[]).length,3,'Trois boutons partagent le même style');
for(const id of ['expedition-shortcut','circuit-shortcut','confrontation-shortcut']){
 assert.equal((portals.match(new RegExp('id="'+id+'"','g'))||[]).length,1,'Accès unique : '+id);
}
assert.ok(main.includes("$('#circuit-shortcut').addEventListener('click',showCircuits)"),'Le circuit est relié à son écran');
assert.ok(portals.includes('data-go="expeditions"'),'Les expéditions conservent leur navigation');
assert.ok(main.includes('mountConfrontations({')&&read('src/confrontations.js').includes("shortcut.addEventListener('click'"),'Les confrontations possèdent un gestionnaire actif');
assert.ok(!/shortcut-progress/.test(portals)&&!main.includes('expedition-shortcut-progress')&&!main.includes('circuit-shortcut-progress'),'No active itinerary or stage in the hub');

assert.equal((html.match(/class="difficulty-emblem"/g)||[]).length,4,'Four visual difficulty seals');
assert.ok(main.includes("el('span','game-choice-name',entry.name)"),'Clean names without duplicate numbering');
assert.ok(css.includes('repeat(6,minmax(0,1fr))')&&css.includes('grid-column:span 3'),'Portrait grid keeps all five games accessible');
// Les illustrations individuelles ont remplacé les anciennes planches.
for(const asset of ['initiation.webp','aventure-mine.webp','maitrise.webp','ascension.webp','expeditions.webp','circuits.webp']){
 assert.ok(css.includes('assets/minigames/'+asset)&&existsSync('assets/minigames/'+asset),'Illustration présente et utilisée : '+asset);
}
assert.ok(read('src/confrontations.css').includes('assets/minigames/confrontations-arena.svg')&&existsSync('assets/minigames/confrontations-arena.svg'),'Illustration des confrontations présente et utilisée');

assert.ok(main.includes("'chemin-runique.webp'")&&main.includes("art.addEventListener('load'")&&main.includes("art.addEventListener('error'"),'Progressive artwork with existing emblem fallback');
assert.ok(css.includes('.game-choice.has-trial-art::before{')&&css.includes('visibility:hidden;filter:none')&&css.includes('position:absolute;inset:0;width:100%;height:100%')&&css.includes('object-fit:cover'),'Individual artwork does not change the tile grid');

assert.ok(main.includes("el('span','trial-art-shade')")&&css.includes('.trial-art-shade'),'Full-card art keeps a contrast layer behind real text');

// Ce contrôle est exécuté par le workflow dev existant : inclure le contrat de succès.
await import('./noctiloom-succes-smoke.mjs');
