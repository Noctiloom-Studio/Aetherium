import {assertProductionSave} from './save-contract.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const asModule=source=>'data:text/javascript;charset=utf-8,'+encodeURIComponent(read(source));
const data=await import(asModule('src/data.js'));
const {CHROMATIC_RATE,PACK_PRICE}=data;
const {CARDS,REFLETS_CARDS}=await import('../src/collection-data.js');
const {SEASONS,CARDS_PER_COLLECTION,COLLECTIONS_PER_SEASON,CARDS_PER_SEASON,seasonById,
  collectionById,cardsForCollection,collectionForCard,seasonProgress}=await import(asModule('src/seasons.js'));
const {codexProgress,filterCodex}=await import(asModule('src/codex.js'));
assert.equal(CARDS.length,72,'Three published collections contain 72 unique cards');
assert.equal(REFLETS_CARDS.length,24,'The second collection has 24 cards');
assert.equal(CARDS_PER_COLLECTION,24);
assert.equal(COLLECTIONS_PER_SEASON,3);
assert.equal(CARDS_PER_SEASON,72);
assert.equal(SEASONS.length,2,'Marches de Verre and Plateau Nébuleux in the roadmap');
assert.deepEqual(SEASONS.map(s=>s.title),['Les Marches de Verre','Le Plateau Nébuleux']);
for(const season of SEASONS){
 assert.equal(season.plannedCards,72);
 assert.equal(season.collections.length,3);
 assert.ok(season.collections.every(p=>p.plannedCards===24));
 assert.ok(season.collections.at(-1).signature,'Final collection reserves its Signature slot');
}
assert.equal(seasonById('marches-de-verre').number,1);
assert.equal(collectionById('marches-de-verre','origines').title,'Origines');
assert.equal(collectionById('marches-de-verre','reflets-brises').released,true);
assert.equal(collectionById('marches-de-verre','au-dela-du-verre').released,true);
assert.equal(cardsForCollection(CARDS,'marches-de-verre','origines').length,24);
assert.deepEqual(cardsForCollection(CARDS,'marches-de-verre','origines').map(c=>c.id),CARDS.slice(0,24).map(c=>c.id),
 'The first collection contains all existing cards in their original order');
assert.equal(cardsForCollection(CARDS,'marches-de-verre','reflets-brises').length,24);
assert.equal(cardsForCollection(CARDS,'marches-de-verre','au-dela-du-verre').length,24);
assert.equal(cardsForCollection(CARDS,'plateau-nebuleux','plateau-1').length,0);
assert.equal(cardsForCollection(CARDS,'not-a-season','origines').length,0);
assert.equal(collectionForCard(CARDS[0]).collection.id,'origines');
assert.equal(collectionForCard(CARDS[23]).season.id,'marches-de-verre');
assert.equal(collectionForCard({id:72}).collection.id,'au-dela-du-verre','Signature appears in the Codex');
const owned={1:2,6:1,7:1,22:1},shiny={1:true,6:true,22:true,3:true};
assert.deepEqual(seasonProgress(CARDS,owned,shiny,'marches-de-verre'),{
 planned:72,released:72,discovered:4,chromatic:3,
 collectionsReleased:3,collectionsPlanned:3,percentReleased:100,percentCollected:6
});
assert.deepEqual(seasonProgress(CARDS,owned,shiny,'plateau-nebuleux'),{
 planned:72,released:0,discovered:0,chromatic:0,
 collectionsReleased:0,collectionsPlanned:3,percentReleased:0,percentCollected:0
});
assert.deepEqual(codexProgress(CARDS,owned,shiny),{
 total:72,discovered:4,chromatic:3,missing:68,percent:6,chromaticPercent:4
},'Counters include all three 24-card collections');
assert.deepEqual(codexProgress([],owned,shiny),{
 total:0,discovered:0,chromatic:0,missing:0,percent:0,chromaticPercent:0
});
const origines=cardsForCollection(CARDS,'marches-de-verre','origines');
assert.equal(filterCodex(origines,{discovery:'collected',owned,shiny}).length,4);
assert.equal(filterCodex(origines,{discovery:'missing',owned,shiny}).length,20);
assert.equal(filterCodex(origines,{finish:'chromatic',owned,shiny}).length,3);
assert.equal(filterCodex(origines,{query:'Eclaireuse'}).length,1,'Search ignores accents');
assert.equal(filterCodex(origines,{type:'Héros',rarity:'legendary'}).length,1);
assert.equal(filterCodex(origines,{finish:'chromatic',discovery:'missing',owned,shiny}).length,0);
assert.equal(filterCodex([],{query:'dragon'}).length,0,'No future catalog is fabricated');
assert.equal(CHROMATIC_RATE,0.03,'Chromatic probability unchanged');
assert.equal(PACK_PRICE,100,'Booster price unchanged');
const main=read('src/main.js'),html=read('index.html'),css=read('src/codex.css');
for(const control of ['codex-season-list','codex-collection-list','codex-season-title',
 'codex-season-publication','codex-season-discovered','codex-season-published-track',
 'codex-upcoming','codex-upcoming-title','codex-upcoming-note','collection-layout',
 'codex-progress-discovered','codex-progress-chromatic',
 'codex-results','codex-chapter-title']){
 assert.ok(html.includes('id="'+control+'"'),'Codex includes '+control);
}
assert.ok(html.includes('class="codex-discovery-tabs"'),'Discovery tabs remain present');
assert.ok(html.includes('id="codex-milestones"')&&html.includes('id="codex-milestones-list"'),
 'Released collections offer an expandable discovery journal');
assert.ok(main.includes('renderCollectionMilestones(availableCards)'),
 'Season collections render actual unique-card milestones');
assert.ok(html.includes('src/codex.css?v=au-dela-pilot-49'),'Season CSS is cache-busted');
assert.ok(html.includes('src/main.js?v='),'Season JS is cache-busted');
assert.ok(main.includes("from './seasons.js?v=seasons-09'"),'Main imports season catalogue');
assert.ok(main.includes("from './codex.js'"),'Main imports filtering and counts');
assert.ok(main.includes('function renderCodexSeasons()'),'Season controls are wired');
assert.ok(main.includes('function renderCollection()'),'Collection panel remains reactive');
assert.ok(main.includes('cardsForCollection(CARDS,activeSeason,activeCollection)'),
 'Only released cards can enter active gallery');
assert.ok(main.includes("$('#collection-layout').hidden=isUpcoming"),
 'Upcoming collections hide real card controls');
assert.ok(main.includes("$('#codex-upcoming').hidden=!isUpcoming"),
 'Upcoming seasons have a dedicated preview panel');
assert.ok(main.includes('renderCodexSeasons();'),'Season navigation drives Codex');
assert.ok(!main.includes('activeChapter')&&!main.includes('CODEX_CHAPTERS'),'Old 6-card chapters removed');
assert.ok(main.includes('function inspectSealed('),'Undiscovered cards still have an inspection state');
assert.ok(main.includes('function addCodexNavigation('),'Inspection supports turning pages');
assert.ok(main.includes('filterCodex(availableCards,'),'Gallery filters selected release only');
assert.ok(main.includes("if(reallyLocked)inspectSealed(c)"),'Sealed cards do not reveal artwork');
assertProductionSave(main);
assert.ok(css.includes('@media(max-width:850px)'),'Mobile season navigation exists');
assert.ok(css.includes('prefers-reduced-motion'),'Reduced motion supported');
assert.ok(css.includes('#page-collection .codex-season-list'),'Season selector styled');
assert.ok(css.includes('#page-collection #collection-layout[hidden]'),
 'Future collection hides inaccessible gallery and filter panels');
assert.ok(css.includes('.codex-sealed-art'),'Existing card silhouettes preserved');
assert.ok(main.includes("target.showPopover()")&&main.includes("inspectorShell.hidePopover()"),
 'Codex inspector still uses top-layer popover on mobile');
assert.match(html,/<section id="page-collection" class="page">\s*<div id="sheet-scrim"/,
 'Mobile scrim retained in correct context');
assert.ok(!html.includes('</main><div id="sheet-scrim"'),
 'Scrim cannot cover inspected image');
assert.ok(!read('src/seasons.js').includes('localStorage'),'Season metadata cannot mutate saves');
assert.ok(!read('src/codex.js').includes('localStorage'),'Codex helpers cannot mutate saves');
const artSource=read('src/card-art.js');
const {CARD_ART,applyCardIllustration}=await import('../src/card-art.js');
for(const card of CARDS){
  const approved=CARD_ART[card.id],expectedFull=card.id>=49?1024:1138;
  assert.equal(approved.thumbnailWidth,350);
  assert.equal(approved.fullWidth,expectedFull);
  const img={style:{},removeAttribute(name){delete this[name]}};
  applyCardIllustration(img,card);
  assert.equal(img.srcset,approved.thumbnail+'?v='+approved.version+' 350w, '+approved.full+'?v='+approved.version+' '+expectedFull+'w',
    'Gallery retains original HD dimensions: '+card.id);
}
assert.ok(artSource.includes("(max-width: 589px)")&&artSource.includes("(max-width: 850px)"),
  'Source selection respects the mobile two- and three-column layouts');
assert.ok(artSource.includes("img.removeAttribute('srcset')"),
  'Fallback illustrations clear responsive candidates');
assert.ok(main.includes("applyCardIllustration(revealedImage,item.card,{shiny:item.shiny,size:'full'})"),
  'Single booster reveal loads the full HD illustration');
assert.ok(main.includes("applyCardIllustration(img,c,{shiny:chromatic,size:'full'})"),
  'Full-screen Codex inspection keeps the original HD illustration');
const theme=read('src/theme.css'),mobile=read('src/mobile.css'),chromaticCSS=read('src/chromatic.css');
assert.ok(theme.includes('.card .info:before{content:"◆"'),'Card ornament belongs to the info band');
assert.ok(theme.includes('.card .info{position:relative;'),'Info band is the ornament anchor');
assert.ok(theme.includes('top:-8px'),'Ornament stays at the image/info boundary');
assert.ok(!theme.includes('.card:before{content:"◆"'),'Cards no longer use fixed bottom offsets');
assert.ok(!theme.includes('.card:before{bottom:'),'No obsolete phone ornament positioning');
assert.ok(!mobile.includes('.gallery .card:before{bottom:'),'Mobile no longer positions ornaments by card height');
assert.ok(mobile.includes('.gallery .card .info{padding:17px'),'Phone titles have room under their ornament');
assert.ok(chromaticCSS.includes('.card.is-chromatic .info:before'),'Chromatic ornament follows the info band');
assert.ok(!chromaticCSS.includes('.card.is-chromatic:before{'),'Chromatic cards do not revive the faulty placement');
assert.ok(css.includes('.card.is-sealed .info:before'),'Sealed cards use the same aligned ornament');
assert.ok(html.includes('theme.css?v=card-ornament-1')&&html.includes('mobile.css?v=inspector-layer-3'),
  'Caches refreshed for both the card ornament and mobile inspection layers');
console.log('AETHERIUM : trois collections publiées, 72 cartes, filtres, HD et sauvegardes OK');
