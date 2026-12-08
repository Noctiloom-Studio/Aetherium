import {artFor} from './art.js';
import {REFLETS_GALLERY_ART} from './reflets-gallery.js';
import {AU_DELA_GALLERY_ART} from './au-dela-gallery.js';

// Source of truth for authored artwork. Add an entry for every approved card;
// the remaining cards keep their temporary atlas visuals until replaced.
// Dedicated artwork: 24 cards each for Origines, Reflets brisés and Au-delà du Verre.
export const CARD_ART = Object.freeze({
  1: Object.freeze({
    thumbnail: './assets/cards/veilleuse-de-nacre-thumb.webp',
    full: './assets/cards/veilleuse-de-nacre.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  2: Object.freeze({thumbnail: './assets/cards/sylve-eclaireuse-thumb.webp', full: './assets/cards/sylve-eclaireuse.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  3: Object.freeze({thumbnail: './assets/cards/golem-de-rouille-thumb.webp', full: './assets/cards/golem-de-rouille.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  4: Object.freeze({thumbnail: './assets/cards/floraison-cendree-thumb.webp', full: './assets/cards/floraison-cendree.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  5: Object.freeze({thumbnail: './assets/cards/epee-de-brume-thumb.webp', full: './assets/cards/epee-de-brume.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  6: Object.freeze({thumbnail: './assets/cards/feu-follet-thumb.webp', full: './assets/cards/feu-follet.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  7: Object.freeze({thumbnail: './assets/cards/archiviste-nocturne-thumb.webp', full: './assets/cards/archiviste-nocturne.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  8: Object.freeze({thumbnail: './assets/cards/cerf-des-lueurs-thumb.webp', full: './assets/cards/cerf-des-lueurs.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  9: Object.freeze({thumbnail: './assets/cards/meduse-d-ether-thumb.webp', full: './assets/cards/meduse-d-ether.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  10: Object.freeze({thumbnail: './assets/cards/lame-prismatique-thumb.webp', full: './assets/cards/lame-prismatique.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  11: Object.freeze({thumbnail: './assets/cards/chant-des-cendres-thumb.webp', full: './assets/cards/chant-des-cendres.webp', thumbnailWidth:350, fullWidth:1138, version:'20261116-unframed'}),
  12: Object.freeze({thumbnail: './assets/cards/gardienne-de-jade-thumb.webp', full: './assets/cards/gardienne-de-jade.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  13: Object.freeze({thumbnail: './assets/cards/roi-des-lucioles-thumb.webp', full: './assets/cards/roi-des-lucioles.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  14: Object.freeze({thumbnail: './assets/cards/horloge-du-neant-thumb.webp', full: './assets/cards/horloge-du-neant.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  15: Object.freeze({thumbnail: './assets/cards/dragon-de-cristal-thumb.webp', full: './assets/cards/dragon-de-cristal.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  16: Object.freeze({thumbnail: './assets/cards/oracle-des-marees-thumb.webp', full: './assets/cards/oracle-des-marees.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  17: Object.freeze({thumbnail: './assets/cards/pluie-astrale-thumb.webp', full: './assets/cards/pluie-astrale.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  18: Object.freeze({thumbnail: './assets/cards/lion-d-obsidienne-thumb.webp', full: './assets/cards/lion-d-obsidienne.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  19: Object.freeze({thumbnail: './assets/cards/eclipse-vivante-thumb.webp', full: './assets/cards/eclipse-vivante.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  20: Object.freeze({thumbnail: './assets/cards/reine-des-ronces-thumb.webp', full: './assets/cards/reine-des-ronces.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  21: Object.freeze({thumbnail: './assets/cards/coeur-du-colosse-thumb.webp', full: './assets/cards/coeur-du-colosse.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b02'}),
  22: Object.freeze({thumbnail: './assets/cards/astra-reine-fractale-thumb.webp', full: './assets/cards/astra-reine-fractale.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b03'}),
  23: Object.freeze({thumbnail: './assets/cards/vyrath-fleau-celeste-thumb.webp', full: './assets/cards/vyrath-fleau-celeste.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b03'}),
  24: Object.freeze({thumbnail: './assets/cards/derniere-etoile-thumb.webp', full: './assets/cards/derniere-etoile.webp', thumbnailWidth:350, fullWidth:1138, version:'origines-b03'}),
  ...Object.fromEntries(REFLETS_GALLERY_ART.map(card=>[
    card.id,Object.freeze({thumbnail:card.thumb,full:card.hd,thumbnailWidth:350,fullWidth:1138,version:'reflets-release-1'})
  ])),
  ...Object.fromEntries(AU_DELA_GALLERY_ART.map(card=>[
    card.id,Object.freeze({thumbnail:card.thumb,full:card.hd,thumbnailWidth:350,fullWidth:1024,version:'au-dela-release-1'})
  ]))
});

const REFERENCE_ART=[3,1,10,9,7,5,4,2,5,8,6,11,0,7,0,1,8,6,4,11,10,11,0,8];
const REFERENCE_ATLAS='./assets/cards/reference-atlas.webp';
const BLANK_PIXEL='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

export function hasApprovedArt(id){return Object.hasOwn(CARD_ART,id)}

/** Précharge et décode les illustrations avant leur affichage (booster, Codex).
 *  size 'full' : même URL que applyCardIllustration (avec version) ;
 *  size 'thumbnail' : même URL que la grille du Codex (finishArt, sans version).
 *  Les objets Image sont gardés en référence pour que le décodage reste en cache. */
const preloaded=new Map();
export function preloadCardIllustrations(cards,size='full'){
  for(const card of cards){
    const approved=CARD_ART[card.id];
    if(!approved)continue;
    const src=size==='full'?approved.full+'?v='+approved.version:approved.thumbnail;
    if(preloaded.has(src)){
      // Rafraîchit l'ordre de réutilisation sans relancer le chargement.
      const existing=preloaded.get(src);preloaded.delete(src);preloaded.set(src,existing);continue;
    }
    const img=new Image();
    img.decoding='async';
    img.src=src;
    preloaded.set(src,img);
    if(typeof img.decode==='function')img.decode().catch(()=>{});
  }
  // Les grandes illustrations décodées coûtent beaucoup plus de mémoire.
  // Garder les dernières utilisées, sans modifier la qualité des images visibles.
  for(const [kind,limit] of [['full',12],['thumbnail',24]]){
    const keys=[...preloaded.keys()].filter(src=>(src.includes('?v=')?'full':'thumbnail')===kind);
    for(const src of keys.slice(0,Math.max(0,keys.length-limit)))preloaded.delete(src);
  }
}

/** Apply the same art consistently in the collection, inspector and booster. */
const codexCandidates=new WeakMap();
const codexWaiting=new WeakSet();
export function upgradeCodexIllustration(img){
  const candidate=img&&codexCandidates.get(img);
  if(!candidate)return;
  // Do not cancel the first, lightweight request in favour of a large image.
  if(!img.complete||!img.naturalWidth){
    if(!codexWaiting.has(img)){
      codexWaiting.add(img);
      img.addEventListener('load',()=>{
        codexWaiting.delete(img);
        if(img.closest('.codex-near-view'))upgradeCodexIllustration(img);
      },{once:true});
    }
    return;
  }
  const width=Math.ceil(img.getBoundingClientRect().width);
  if(width>0){codexCandidates.delete(img);img.sizes=width+'px';img.srcset=candidate;}
}
export function applyCardIllustration(img,card,{shiny=false,size='thumbnail',delivery='default'}={}){
  img.alt='Illustration de '+card.name;
  img.decoding='async';
  img.loading=size==='full'||delivery==='codex'?'eager':'lazy';
  codexCandidates.delete(img);
  img.style.backgroundImage='none';
  img.style.backgroundSize='';
  img.style.backgroundPosition='';
  img.style.backgroundRepeat='';
  // Preserve every original HD illustration. Chromatic foil is a separate CSS layer.
  img.style.filter='none';
  img.style.imageRendering='auto';
  img.style.objectFit='cover';
  img.onerror=null;
  // An <img> element can be reused when switching a finish or inspecting a card.
  // Remove stale responsive candidates before assigning a new illustration.
  img.removeAttribute('srcset');
  img.removeAttribute('sizes');
  const approved=CARD_ART[card.id];
  if(approved){
    const version='?v='+approved.version;
    const candidates=approved.thumbnail+version+' '+approved.thumbnailWidth+'w, '+approved.full+version+' '+approved.fullWidth+'w';
    if(size==='thumbnail'){
      // Mobile cards can occupy ~150–220 CSS pixels at 3x density.
      // Let the browser select the original 1138px illustration when a
      // 350px miniature would otherwise appear soft or pixelated.
      img.sizes='(max-width: 589px) calc((100vw - 56px) / 2), (max-width: 850px) calc((100vw - 80px) / 3), (max-width: 1200px) 175px, 220px';
      if(delivery==='codex'){
        codexCandidates.set(img,candidates);
        img.removeAttribute('sizes');
      }else img.srcset=candidates;
    }
    img.src=(size==='full'?approved.full:approved.thumbnail)+version;
    img.onerror=()=>{
      // A broken high-density candidate must not replace an approved HD
      // illustration with an unrelated procedural background. First try
      // the other authored size without the browser's stale srcset.
      codexCandidates.delete(img);
      const failedSource=img.currentSrc||img.src||'';
      const failedFull=failedSource.includes(approved.full.replace(/^\./,''));
      const alternate=(failedFull?approved.thumbnail:approved.full)+version;
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.onerror=()=>{
        img.onerror=null;
        img.style.filter='none';
        img.style.imageRendering='pixelated';
        // Fallback art is neutral: a Chromatique changes only the CSS finish.
        img.src=artFor(card,false);
      };
      img.src=alternate;
    };
    return;
  }
  // Reference tiles are only placeholders: they must never masquerade as
  // individually illustrated final cards.
  const index=REFERENCE_ART[card.id-1]??0;
  const column=index%4, row=Math.floor(index/4);
  img.src=BLANK_PIXEL;
  img.style.backgroundImage='url("'+REFERENCE_ATLAS+'"),url("'+artFor(card,shiny)+'")';
  img.style.backgroundSize='400% 300%,100% 100%';
  img.style.backgroundPosition=(column/3*100)+'% '+(row/2*100)+'%,center';
  img.style.backgroundRepeat='no-repeat';
  img.style.imageRendering='pixelated';
}
