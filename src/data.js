export const RARITIES={common:{label:'Commune',weight:55,color:'#f9fbff'},uncommon:{label:'Inhabituelle',weight:27,color:'#59bd98'},rare:{label:'Rare',weight:12,color:'#64aeed'},epic:{label:'Épique',weight:5,color:'#c48bea'},legendary:{label:'Légendaire',weight:1,color:'#eebd68'}};
const definitions=[
['Veilleuse de Nacre','Héros','common','Elle guide les égarés à travers les ruines englouties.'],
['Sylve, l’Éclaireuse','Héros','common','Elle connaît les sentiers que les cartes ont oubliés.'],
['Golem de Rouille','Créature','common','Les anciennes forges battent encore dans son cœur.'],
['Floraison Cendrée','Sort','common','Même les terres mortes se souviennent du printemps.'],
['Épée de Brume','Artefact','common','La lame se révèle seulement au dernier instant.'],
['Feu Follet','Créature','common','Il attire les curieux là où la nuit prend racine.'],
['Archiviste Nocturne','Héros','uncommon','Gardien des livres d’avant le premier soleil.'],
['Cerf des Lueurs','Créature','uncommon','Ses bois portent les souvenirs de toute une forêt.'],
['Méduse d’Éther','Créature','uncommon','Elle danse au-dessus des courants de magie sauvage.'],
['Lame Prismatique','Artefact','uncommon','Chaque reflet montre une autre destinée.'],
['Chant des Cendres','Sort','uncommon','La dernière mélodie des cités disparues.'],
['Gardienne de Jade','Héros','uncommon','Son serment est gravé dans les temples de verre.'],
['Roi des Lucioles','Héros','rare','Son royaume naît chaque soir et meurt à l’aube.'],
['Horloge du Néant','Artefact','rare','Elle compte les secondes qui n’ont pas existé.'],
['Dragon de Cristal','Créature','rare','Statue vivante au souffle de glace lumineuse.'],
['Oracle des Marées','Héros','rare','Elle entend l’avenir au creux des vagues.'],
['Pluie Astrale','Sort','rare','Le ciel répond aux appels des anciens mages.'],
['Lion d’Obsidienne','Créature','rare','Sa crinière brûle sans laisser de fumée.'],
['Éclipse Vivante','Sort','epic','Le jour et la nuit s’ouvrent comme deux portes.'],
['Reine des Ronces','Héros','epic','Elle protège les jardins aux fleurs stellaires.'],
['Cœur du Colosse','Artefact','epic','Un noyau capable de réveiller une cité volante.'],
['Astra, Reine Fractale','Héros','legendary','Souveraine des mille mondes brisés.'],
['Vyrath, Fléau Céleste','Créature','legendary','Un dragon dont le rugissement ébranle les étoiles.'],
['Dernière Étoile','Sort','legendary','La lumière interdite à tous les dieux.']
];
// Éclat, Garde, Flux par identifiant de carte de la Saison 1.
const seasonOneStats = [
  // Cartes 1 à 24
  [3,8,2], [5,4,4], [5,9,2], [7,8,4],
  [8,9,4], [8,5,4], [10,12,14], [11,19,7],
  [13,13,12], [18,12,8], [14,14,12], [13,21,6],
  [29,19,8], [27,23,14], [25,26,13], [21,21,17],
  [25,16,21], [30,20,9], [31,22,25], [31,29,17],
  [33,27,19], [38,27,20], [40,31,16], [36,25,30],
  // Cartes 25 à 48
  [12,5,4], [7,5,2], [6,6,6], [7,6,6],
  [6,12,3], [9,6,2], [17,12,8], [10,23,5],
  [12,16,13], [14,20,8], [13,15,12], [17,11,8],
  [21,29,10], [25,20,16], [21,22,17], [25,29,13],
  [22,31,10], [30,20,10], [27,38,13], [31,30,21],
  [24,29,24], [27,42,18], [29,45,16], [36,36,24],
  // Cartes 49 à 72
  [4,7,3], [4,12,3], [6,8,7], [7,10,3],
  [5,7,6], [9,7,6], [15,11,13], [11,18,11],
  [15,20,7], [14,16,11], [15,13,11], [12,21,6],
  [25,24,12], [24,27,12], [23,22,17], [25,24,17],
  [25,26,15], [22,31,10], [24,30,24], [25,38,16],
  [31,35,18], [30,32,27], [32,33,26], [39,34,21],
];

export function seasonOneCardStats(id) {
  const [attack, health, flux] = seasonOneStats[id - 1];
  return { attack, health, flux };
}

export const CARDS = definitions.map(([name,type,rarity,lore],index) => {
  const id = index + 1;
  return { id,name,type,rarity,lore,...seasonOneCardStats(id),series:'Origines' };
});
export const PACK_PRICE=100;
export const CHROMATIC_RATE=0.03;
export const HOLOGRAPHIC_RATE=0.02;
export const CALLIGRAPHIC_RATE=0.02;
export const FINISH_RATES=Object.freeze({
  chromatic:CHROMATIC_RATE,
  holographic:HOLOGRAPHIC_RATE,
  calligraphic:CALLIGRAPHIC_RATE
});
// One finish per card. Keep the historical 3% chromatic chance unchanged,
// and use a single independent finish roll per card to avoid stacked effects.
export function rollFinish(rng=Math.random){
  const chance=rng();
  if(chance<CHROMATIC_RATE)return 'chromatic';
  if(chance<CHROMATIC_RATE+HOLOGRAPHIC_RATE)return 'holographic';
  if(chance<CHROMATIC_RATE+HOLOGRAPHIC_RATE+CALLIGRAPHIC_RATE)return 'calligraphic';
  return 'normal';
}
export function rollRarity(rng=Math.random,guaranteed=false){let pool=guaranteed?[['uncommon',65],['rare',25],['epic',8],['legendary',2]]:Object.entries(RARITIES).map(([k,v])=>[k,v.weight]);let value=rng()*100;for(const [rarity,weight] of pool){value-=weight;if(value<0)return rarity;}return 'common'}
/* Keep independent rarity rolls and Chromatic odds. Within each rarity, show
   another card from the same sealed packet whenever one is available.
   Once a rarity is exhausted, duplicates remain possible; no rarity is changed. */
export function drawPackFromPool(pool,rng=Math.random){
  const alreadyInPack=new Set();
  return Array.from({length:5},(_,i)=>{
    const rarity=rollRarity(rng,i===4);
    const ofRarity=pool.filter(card=>card.rarity===rarity);
    const fresh=ofRarity.filter(card=>!alreadyInPack.has(card.id));
    const available=fresh.length?fresh:ofRarity;
    const card=available[Math.floor(rng()*available.length)];
    if(!card)throw new Error('Booster : aucune carte disponible pour '+rarity);
    alreadyInPack.add(card.id);
    const finish=rollFinish(rng);
    return {id:card.id,shiny:finish==='chromatic',finish};
  });
}
export function drawPack(rng=Math.random){return drawPackFromPool(CARDS,rng)}
