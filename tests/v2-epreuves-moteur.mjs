// Règles des cinq épreuves de la 2.0 : difficultés, scores, rituels, énigmes et progression.
import assert from 'node:assert/strict';
import {DIFFICULTIES,trialRules,trialObjective,trialScore,trialReward,emptyTrialStats,recordTrialWin,masteryLevel,sanitizedTrialStats,TRIAL_COUNT} from '../src/trial-progress.js';
import {RUNE_RITUALS,runeRitualsFor,nextRuneRitual,runeExpectedAt} from '../src/rune-rituals.js';
import {MEMORY_RITUALS,memoryRitualsFor,nextMemoryRitual,buildMemoryDeck} from '../src/memory-rituals.js';
import {makeEtherPuzzle,etherRule,evaluateEtherAttempt,ETHER_STONES} from '../src/ether-lock-puzzles.js';
import {EXCAVATION_SITES,EXCAVATION_SIDE,EXCAVATION_TRAPS,makeExcavationSite,chooseExcavationGuide,countExcavationNeighbors} from '../src/excavation-sites.js';
import {ALCHEMY_RECIPE_COUNT,alchemyClue,rememberAlchemyRecipe,sanitizeAlchemyKnown,selectAlchemyRecipes} from '../src/alchemy-rituals.js';
import {alchemyRecipes} from '../src/alchemy-recipe-data.js';

const seeded=seed=>{let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}};
const melange=random=>items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const modes=['initiation','aventure','maitrise'];

// 1. Règles par épreuve et difficulté (cinq épreuves, trois difficultés).
assert.equal(TRIAL_COUNT,5);
const regles={
  0:[{maxErrors:5},{maxErrors:3},{maxErrors:2}],
  1:[{maxMoves:null},{maxMoves:null},{maxMoves:16}],
  2:[{maxAttempts:5},{maxAttempts:3},{maxAttempts:2}],
  3:[{safeTarget:8},{safeTarget:10},{safeTarget:12}],
  4:[{maxErrors:5},{maxErrors:3},{maxErrors:2}]
};
for(const [index,lignes] of Object.entries(regles))modes.forEach((mode,i)=>{
  assert.deepEqual(trialRules(Number(index),mode),lignes[i],'Règles de l’épreuve '+index+' en '+mode);
});
assert.deepEqual(trialRules(0,'inconnue'),{maxErrors:3},'Difficulté inconnue : règles d’Aventure');
assert.deepEqual(trialRules(9,'aventure'),{},'Épreuve inconnue : aucune règle');
assert.match(trialObjective(0,'maitrise'),/12 runes.*2 erreurs maximum/);
assert.match(trialObjective(1,'maitrise'),/8 paires.*16 coups maximum/);
assert.match(trialObjective(1,'aventure'),/sans limite de coups/);
assert.match(trialObjective(2,'initiation'),/3 cristaux.*5 essais maximum/);
assert.match(trialObjective(3,'maitrise'),/12 dalles sûres sur 25.*5 pièges/);
assert.match(trialObjective(4,'aventure'),/3 potions.*3 mélanges ratés maximum/);

// 2. Score : pénalités propres à chaque épreuve, plafonné entre 0 et 100.
assert.equal(trialScore(0,{errors:0}),100);
assert.equal(trialScore(0,{errors:1}),82,'Runes : 18 points par erreur');
assert.equal(trialScore(0,{errors:2}),64);
assert.equal(trialScore(1,{moves:8}),100,'Mémoire : aucune pénalité jusqu’à 8 coups');
assert.equal(trialScore(1,{moves:10}),92,'Mémoire : 4 points par coup au-delà de 8');
assert.equal(trialScore(1,{moves:16}),68);
assert.equal(trialScore(2,{attempts:1}),80,'Serrure : 20 points par essai');
assert.equal(trialScore(3,{hints:1}),90,'Fouilles : 10 points par sonde');
assert.equal(trialScore(4,{errors:2}),60,'Alchimie : 20 points par mélange raté');
assert.equal(trialScore(0,{errors:50}),0,'Le score ne descend pas sous 0');
assert.equal(trialScore(0,{errors:Number.NaN}),100,'Valeur non numérique ignorée');
assert.equal(trialScore(0,{errors:-4}),100,'Valeur négative ignorée');
assert.equal(trialScore(8,{errors:3}),100,'Épreuve inconnue : pas de pénalité');

// 3. Récompenses : base + bonus de difficulté (+5 pour un score d'au moins 90, hors Initiation).
const bases=[35,45,50,65,60];
const attendu={initiation:{parfait:0,bonus:0},aventure:{parfait:5,bonus:0},maitrise:{parfait:5,bonus:15}};
for(const base of bases)for(const mode of modes){
  assert.equal(trialReward(base,mode,89),base+attendu[mode].bonus,base+' '+mode+' sous 90');
  assert.equal(trialReward(base,mode,90),base+attendu[mode].bonus+(mode==='initiation'?0:5),base+' '+mode+' à 90');
}
assert.deepEqual(modes.map(m=>DIFFICULTIES.find(d=>d.id===m).bonus),[0,0,15]);

// 4. Progression : victoires, meilleur score, meilleure difficulté, titres de maîtrise.
let stats=emptyTrialStats();
assert.equal(stats.length,5);
stats=recordTrialWin(stats,2,'aventure',70);
stats=recordTrialWin(stats,2,'initiation',90);
assert.deepEqual(stats[2],{wins:2,bestScore:90,bestMode:'aventure'},'La meilleure difficulté ne régresse jamais');
stats=recordTrialWin(stats,2,'maitrise',60);
assert.deepEqual(stats[2],{wins:3,bestScore:90,bestMode:'maitrise'},'Le meilleur score reste le plus haut');
assert.deepEqual(stats[0],{wins:0,bestScore:0,bestMode:null},'Les autres épreuves sont intactes');
assert.deepEqual(sanitizedTrialStats('n’importe quoi'),emptyTrialStats());
assert.equal(sanitizedTrialStats([{wins:-1,bestScore:999,bestMode:'x'}])[0].wins,0,'Valeurs aberrantes ramenées à zéro');
const niveaux=[[0,'À découvrir'],[1,'Novice'],[2,'Novice'],[3,'Apprenti'],[7,'Apprenti'],[8,'Initié'],[19,'Initié'],[20,'Maître'],[500,'Maître']];
for(const [victoires,titre] of niveaux)assert.equal(masteryLevel(victoires).title,titre,victoires+' victoires');

// 5. Chemin runique : tout rituel est une permutation de 1 à 12.
assert.equal(RUNE_RITUALS.length,5);
for(const rituel of RUNE_RITUALS)assert.deepEqual([...rituel.order].sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1),rituel.id+' : permutation complète');
assert.deepEqual(runeRitualsFor('initiation').map(r=>r.id),['ascendant']);
assert.deepEqual(runeRitualsFor('aventure').map(r=>r.id),['ascendant','descendant','alternance']);
assert.deepEqual(runeRitualsFor('maitrise').map(r=>r.id),['ascendant','descendant','miroir','alternance','convergence']);
assert.deepEqual(RUNE_RITUALS.find(r=>r.id==='miroir').order.slice(0,6),[1,12,2,11,3,10]);
assert.deepEqual([...RUNE_RITUALS.find(r=>r.id==='convergence').order],[6,7,5,8,4,9,3,10,2,11,1,12],'Convergence : du centre vers les bords, jusqu’à 1 et 12');
assert.deepEqual([...RUNE_RITUALS.find(r=>r.id==='miroir').order],[1,12,2,11,3,10,4,9,5,8,6,7],'Miroir : alternance des extrêmes jusqu’au centre');
assert.deepEqual([...RUNE_RITUALS.find(r=>r.id==='alternance').order],[1,3,5,7,9,11,2,4,6,8,10,12]);
assert.deepEqual([...RUNE_RITUALS.find(r=>r.id==='descendant').order],[12,11,10,9,8,7,6,5,4,3,2,1]);
assert.equal(runeExpectedAt(RUNE_RITUALS[0],0),1);
assert.equal(runeExpectedAt(RUNE_RITUALS[0],12),null);
{const r=seeded(11);for(const mode of modes)for(let i=0;i<200;i++){
  const prec=nextRuneRitual(mode,null,r).id,suiv=nextRuneRitual(mode,prec,r).id;
  if(runeRitualsFor(mode).length>1)assert.notEqual(suiv,prec,'Pas deux fois le même rituel de suite en '+mode);
}}

// 6. Mémoire ancienne : seize tablettes, huit symboles en double exactement.
const symboles=Array.from({length:8},(_,i)=>({id:'s'+i,name:'Symbole '+i}));
assert.deepEqual(memoryRitualsFor('initiation').map(r=>r.id),['guided']);
assert.deepEqual(memoryRitualsFor('aventure').map(r=>r.id),['ancient','echoes','rives']);
assert.deepEqual(memoryRitualsFor('maitrise').map(r=>r.id),['ancient','glimpse']);
assert.equal(MEMORY_RITUALS.find(r=>r.id==='glimpse').previewMs,2400);
assert.ok(MEMORY_RITUALS.filter(r=>r.id!=='glimpse').every(r=>r.previewMs===0));
for(const rituel of MEMORY_RITUALS)for(let graine=1;graine<=40;graine++){
  const jeu=buildMemoryDeck(symboles,rituel,melange(seeded(graine)));
  assert.equal(jeu.length,16,rituel.id+' : seize tablettes');
  const compte=new Map();for(const t of jeu)compte.set(t.id,(compte.get(t.id)||0)+1);
  assert.equal(compte.size,8);assert.ok([...compte.values()].every(n=>n===2),rituel.id+' : chaque symbole exactement deux fois');
  assert.equal(new Set(jeu.map(t=>t.key)).size,16,rituel.id+' : clés uniques');
  if(rituel.id==='guided')for(let ligne=0;ligne<4;ligne++)assert.equal(new Set(jeu.slice(ligne*4,ligne*4+4).map(t=>t.id)).size,2,'Archives familières : deux paires par ligne');
  if(rituel.id==='echoes'){assert.equal(new Set(jeu.slice(0,8).map(t=>t.id)).size,8);assert.equal(new Set(jeu.slice(8).map(t=>t.id)).size,8,'Échos croisés : un exemplaire par moitié');}
  if(rituel.id==='rives')for(let ligne=0;ligne<4;ligne++){
    const l=jeu.slice(ligne*4,ligne*4+4);assert.ok(l.slice(0,2).every(t=>t.key.endsWith('-a'))&&l.slice(2).every(t=>t.key.endsWith('-b')),'Deux Rives : gauche et droite séparées');
  }
}
assert.throws(()=>buildMemoryDeck(symboles.slice(0,7),MEMORY_RITUALS[0],melange(seeded(1))),/huit symboles/);
assert.throws(()=>buildMemoryDeck(symboles,MEMORY_RITUALS[0],null),/mélangeur/);
{const r=seeded(5);for(const mode of ['aventure','maitrise']){const prec=nextMemoryRitual(mode,null,r).id;assert.notEqual(nextMemoryRitual(mode,prec,r).id,prec)}}

// 7. Serrure d'Éther : une seule combinaison gagnante, quelle que soit la graine et la difficulté.
for(const mode of modes)for(let graine=1;graine<=300;graine++){
  const p=makeEtherPuzzle(mode,seeded(graine));
  assert.equal(p.values.length,ETHER_STONES);assert.equal(new Set(p.values).size,ETHER_STONES,'Six cristaux différents');
  assert.ok(p.values.every(v=>v>=1&&v<=12));
  let gagnantes=0;
  for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)if(evaluateEtherAttempt(p,[a,b,c]).won)gagnantes++;
  assert.equal(gagnantes,1,mode+' graine '+graine+' : solution unique');
  const verdict=evaluateEtherAttempt(p,[...p.solution]);
  assert.ok(verdict.won&&verdict.difference===0&&verdict.matches===3);
  assert.ok(etherRule(p).length>10);
}
{const p=makeEtherPuzzle('aventure',seeded(3));
 assert.equal(evaluateEtherAttempt(p,[0,0,1]),null,'Cristaux en double refusés');
 assert.equal(evaluateEtherAttempt(p,[0,1]),null,'Trois cristaux exigés');
 assert.equal(evaluateEtherAttempt(p,[0,1,9]),null,'Cristal hors table refusé');
 assert.equal(makeEtherPuzzle('inconnue',seeded(3)).difficulty,'aventure');}

// 8. Fouilles interdites : cinq pièges, entrée sûre, voisinage exact, guide sans risque.
assert.equal(EXCAVATION_SIDE*EXCAVATION_SIDE,25);assert.equal(EXCAVATION_TRAPS,5);
assert.ok(EXCAVATION_SITES.length>=3);
for(const site of EXCAVATION_SITES){assert.equal(new Set(site.traps).size,5,site.id+' : cinq pièges distincts');assert.ok(site.traps.every(i=>i>=0&&i<25))}
for(let graine=1;graine<=400;graine++){
  const r=seeded(graine),site=makeExcavationSite(null,r);
  assert.equal(site.bombs.size,5,'Cinq pièges après rotation et miroir');
  assert.ok(!site.bombs.has(site.entrance),'L’entrée n’est jamais piégée');
  assert.ok(!site.bombs.has(site.artifactIndex)&&site.artifactIndex!==site.entrance,'L’artefact est sur une dalle sûre, hors entrée');
  for(let i=0;i<25;i++){
    let voisins=0;
    for(const piege of site.bombs)if(piege!==i&&Math.abs((piege%5)-(i%5))<=1&&Math.abs(Math.floor(piege/5)-Math.floor(i/5))<=1)voisins++;
    assert.equal(site.numbers[i],voisins,'Nombre de voisins exact en '+i);
    assert.equal(countExcavationNeighbors(site.bombs,i),voisins);
  }
  for(const choix of [()=>0,()=>0.5,()=>0.999]){
    const guide=chooseExcavationGuide(site,new Set(),choix);
    assert.ok(!site.bombs.has(guide.index),'Le guide ne désigne jamais un piège (tirage extrême)');
  }
  const dug=new Set([site.entrance]);
  for(let tour=0;tour<20;tour++){
    const guide=chooseExcavationGuide(site,dug,r);
    if(!guide){assert.equal(dug.size,20,'Le guide s’arrête quand les 20 dalles sûres sont ouvertes');break}
    assert.ok(!site.bombs.has(guide.index)&&!dug.has(guide.index),'Le guide ne désigne ni piège ni dalle ouverte');
    dug.add(guide.index);
  }
}
assert.notEqual(makeExcavationSite('cour-des-verriers',seeded(2)).id,'cour-des-verriers','Un site ne se répète pas immédiatement');
assert.equal(chooseExcavationGuide(null),null);

// 9. Laboratoire arcanique : vingt recettes (douze à deux essences, huit à trois), sélection et mémoire.
assert.equal(ALCHEMY_RECIPE_COUNT,20);assert.equal(alchemyRecipes.length,20);
assert.equal(alchemyRecipes.filter(r=>r[1].length===2).length,12);assert.equal(alchemyRecipes.filter(r=>r[1].length===3).length,8);
assert.equal(new Set(alchemyRecipes.map(r=>r[0])).size,20,'Noms de potions uniques');
assert.equal(new Set(alchemyRecipes.map(r=>r[1].join('-'))).size,20,'Combinaisons uniques');
// Chaque indice désigne une seule formule (le moteur le vérifie) ; une formule ne sert qu'au niveau de sa taille.
for(const recette of alchemyRecipes){
  const attenduModes=recette[1].length===3?['maitrise']:['initiation','aventure'];
  for(const mode of modes){
    if(!attenduModes.includes(mode)){assert.throws(()=>alchemyClue(mode,recette,0),/incompatible/,recette[0]+' refusée en '+mode);continue}
    for(const variante of [0,1,2]){
      const indice=alchemyClue(mode,recette,variante);
      assert.equal(indice.answerCount,1,'Indice sans ambiguïté : '+recette[0]+' '+mode+' '+variante);
      assert.deepEqual([...indice.required],recette[1]);
      assert.equal(indice.recipeName,recette[0]);
      assert.ok(indice.detail.length>20&&indice.title.length>5);
    }
  }
}
assert.throws(()=>alchemyClue('aventure',['Cassée',[0,0]]),/invalide/);
for(const [taille] of [[2],[3]])for(let graine=1;graine<=50;graine++){
  const r=seeded(graine),connues=[0,1,2,3,4,5,6,7].slice(0,graine%6);
  const choix=selectAlchemyRecipes(alchemyRecipes,taille,connues,melange(r));
  assert.equal(choix.length,3);assert.equal(new Set(choix.map(c=>c[0])).size,3,'Trois potions différentes');
  assert.ok(choix.every(c=>c[1].length===taille));
  const inconnues=alchemyRecipes.map((c,i)=>({c,i})).filter(e=>e.c[1].length===taille&&!connues.includes(e.i)).length;
  const nouvelles=choix.filter(c=>!connues.includes(alchemyRecipes.indexOf(c))).length;
  assert.equal(nouvelles,Math.min(3,inconnues),'Les formules inconnues passent en premier');
}
assert.deepEqual(rememberAlchemyRecipe([1],4),[1,4]);
assert.deepEqual(rememberAlchemyRecipe([1,4],4),[1,4],'Une formule déjà connue n’est pas dupliquée');
assert.deepEqual(rememberAlchemyRecipe([1],99),[1],'Identifiant invalide ignoré');
assert.deepEqual(rememberAlchemyRecipe([1],-1),[1]);
assert.deepEqual(sanitizeAlchemyKnown('x'),[]);
console.log('AETHERIUM 2.0 — règles, scores, rituels et énigmes des cinq épreuves OK');
