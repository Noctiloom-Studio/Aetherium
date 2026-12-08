export const powerRanks = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const tiers = [
  { label: 'Initiation', playable: true, names: [
    'Éclat errant', 'Veilleur fêlé', 'Lucioles de silice', 'Traqueur des arches',
    'Sentinelle de verre', 'Porte-bouclier de quartz', 'Mante des vitraux',
    'Gardien du seuil', 'Chevalier des tessons', 'Vigile du premier pont',
  ] },
  { label: 'Aventure', playable: true, names: [
    'Rôdeur des corniches', 'Harponneur de cristal', 'Gardien des reflets',
    'Sculptrice de mirages', 'Chimère des passerelles', 'Templier de l’iris',
    'Siphonneur de prismes', 'Chasseur du défilé', 'Dueliste des galeries', 'Surveillante du grand vitrail',
  ] },
  { label: 'Maîtrise', playable: true, names: [
    'Colosse prismatique', 'Hydre de la faille', 'Juge des miroirs', 'Archiviste du vide',
    'Cavalier des fractures', 'Sibylle du quartz noir', 'Léviathan de silice',
    'Gardienne de l’écliptique', 'Héraut de la réfraction', 'Souverain des Marches',
  ] },
  { label: 'Ascension', playable: false, names: [
    'Arpenteur de l’horizon', 'Vigie de l’Anneau', 'Miroir sans visage', 'Écho du zénith',
    'Oracle du vide clair', 'Dragon de l’aube brisée', 'Sentinelle de l’antipode',
    'Sculpteur de constellations', 'Monarque du ciel creux', 'Cœur de la voûte',
  ] },
];

// Garde et attaque par rang, dans l’ordre des adversaires de chaque difficulté.
const enemyScores = [
  [[8,1], [9,1], [19,3], [26,4], [31,5], [38,6], [47,7], [54,8], [61,9], [63,8]],
  [[78,10], [88,11], [96,12], [105,13], [115,15], [128,16], [137,17], [147,18], [160,20], [177,23]],
  [[200,22], [215,22], [230,25], [250,26], [265,25], [285,29], [305,28], [335,35], [370,39], [525,44]],
  [[410,39], [426,40], [442,41], [459,43], [477,45], [496,46], [517,48], [539,49], [563,51], [590,53]],
];

// Saison 1 : cycles individuels, dans l’ordre exact des rangs.
// Les protections et phases propres à chaque adversaire seront traitées séparément.
const seasonOnePatterns = [
  [ // Initiation
    ['garde', 'attaque', 'garde'], // Éclat errant
    ['attaque', 'garde', 'charge', 'garde'], // Veilleur fêlé
    ['attaque', 'attaque', 'siphon'], // Lucioles de silice
    ['charge', 'attaque', 'garde'], // Traqueur des arches
    ['garde', 'garde', 'attaque'], // Sentinelle de verre
    ['garde', 'garde', 'charge', 'garde', 'attaque'], // Porte-bouclier de quartz
    ['siphon', 'attaque', 'siphon', 'garde'], // Mante des vitraux
    ['garde', 'attaque', 'charge', 'attaque'], // Gardien du seuil
    ['attaque', 'riposte', 'garde', 'attaque'], // Chevalier des tessons
    ['attaque', 'garde', 'attaque', 'charge'], // Vigile du premier pont
  ],
  [ // Aventure
    ['garde', 'attaque', 'garde', 'siphon'], // Rôdeur des corniches
    ['charge', 'attaque', 'charge', 'garde'], // Harponneur de cristal
    ['garde', 'garde', 'attaque', 'riposte'], // Gardien des reflets
    ['garde', 'attaque', 'riposte', 'siphon'], // Sculptrice de mirages
    ['attaque', 'charge', 'siphon', 'attaque'], // Chimère des passerelles
    ['garde', 'riposte', 'garde', 'charge'], // Templier de l’iris
    ['siphon', 'siphon', 'attaque', 'garde'], // Siphonneur de prismes
    ['attaque', 'attaque', 'charge', 'attaque', 'garde'], // Chasseur du défilé
    ['riposte', 'attaque', 'riposte', 'charge'], // Duelliste des galeries
    ['garde', 'riposte', 'siphon', 'charge'], // Surveillante du grand vitrail
  ],
  [ // Maîtrise
    ['attaque', 'garde', 'garde', 'riposte', 'charge'], // Colosse prismatique
    ['attaque', 'charge', 'attaque', 'charge', 'siphon'], // Hydre de la faille
    ['attaque', 'riposte', 'charge', 'attaque'], // Juge des miroirs
    ['siphon', 'attaque', 'siphon', 'riposte', 'siphon'], // Archiviste du vide
    ['charge', 'attaque', 'attaque', 'siphon'], // Cavalier des fractures
    ['siphon', 'garde', 'siphon', 'charge', 'riposte'], // Sibylle du quartz noir
    ['garde', 'charge', 'attaque', 'garde', 'charge'], // Léviathan de silice
    ['riposte', 'charge', 'attaque', 'siphon'], // Gardienne de l’écliptique
    ['garde', 'riposte', 'charge', 'attaque'], // Héraut de la réfraction
    ['riposte', 'garde', 'charge', 'riposte'], // Souverain des Marches
  ],
];

// Seuils de PV restants, protections et cycles locaux à chaque phase.
const phaseProfiles = {
  9: [{at:100}, {at:50, name:'Assaut', pattern:['charge','siphon','attaque']}],
  12: [{at:100, shield:'attack'}],
  13: [{at:100, shields:['attack','spell']}],
  14: [{at:100}, {at:50, name:'Frénésie', pattern:['charge','attaque','charge','siphon']}],
  19: [{at:100}, {at:50, name:'Vitrail brisé', pattern:['charge','siphon','attaque']}],
  20: [{at:100, shield:'attack'}],
  21: [{at:100}, {at:50, name:'Frénésie', pattern:['charge','attaque','charge','attaque','siphon']}],
  25: [{at:100, shield:'spell'}],
  26: [{at:100, shields:['attack',null]}, {at:50, name:'Assaut', shield:null, pattern:['charge','garde','attaque','siphon']}],
  27: [{at:100, shields:['attack','spell']}],
  28: [{at:100, shields:['attack',null,'spell',null]}],
  29: [
    {at:100, name:'Bastion', shield:'attack'},
    {at:70, name:'Réfraction', shield:'spell', pattern:['attaque','charge','riposte']},
    {at:30, name:'Fracture', pattern:['charge','attaque','siphon'], attackFactor:1.15},
  ],
};

// Ascension : comportement historique conservé, difficulté indisponible.
const ascensionPatterns = [
  ['attaque', 'garde', 'attaque'],
  ['attaque', 'charge', 'garde'],
  ['garde', 'attaque', 'siphon'],
  ['attaque', 'siphon', 'attaque', 'garde'],
  ['garde', 'charge', 'attaque'],
  ['attaque', 'garde', 'garde', 'charge'],
  ['siphon', 'attaque', 'charge'],
  ['attaque', 'charge', 'siphon', 'garde'],
  ['garde', 'siphon', 'charge', 'attaque'],
  ['attaque', 'garde', 'charge', 'siphon'],
];

export const enemies = tiers.flatMap(({ label, playable, names }, tier) =>
  names.map((name, rank) => {
    const phases = phaseProfiles[tier * 10 + rank] ?? [{at:100}];
    const changingShield = phases.some(phase=>phase.shield || phase.shields);
    const [hp, attack] = enemyScores[tier][rank];
    return {
      name, difficulty: label, power: powerRanks[rank], playable,
      hp, attack,
      pattern: tier < 3 ? seasonOnePatterns[tier][rank] : ascensionPatterns[(rank + tier * 3) % ascensionPatterns.length],
      usesBreach: playable && tier > 0,
      phases, changingShield,
      enrages: phases.length > 1 || (!playable && rank === powerRanks.length - 1),
    };
  })
);

// Disponibilité publique indépendante du catalogue et des simulations internes.
export const RELEASED_CONFRONTATION_COUNT = 10;
export const isConfrontationAvailable = rank => Number.isInteger(rank) && rank >= 0 &&
  rank < RELEASED_CONFRONTATION_COUNT && enemies[rank]?.playable === true;
export function createReleasedBattle(team, rank = 0) {
  if (!isConfrontationAvailable(rank)) throw Error('Rang indisponible');
  return createBattle(team, rank);
}

export function stats(card) {
  return { attack: card.attack, health: card.health, flux: card.flux ?? Math.max(1, Math.round((card.attack + card.health) / 4)) };
}

export function createBattle(team, rank = 0) {
  if (!Array.isArray(team) || team.length < 1 || team.length > 4 ||
      new Set(team.map(card => card.type)).size !== team.length ||
      !team.some(card => card.type === 'Héros' || card.type === 'Créature')) {
    throw Error('Alliance invalide');
  }
  const enemy = enemies[rank];
  if (!enemy?.playable) throw Error('Rang indisponible');
  const sum = value => team.reduce((total, card) => total + value(card), 0);
  const maxHealth = sum(card => card.health);
  return {
    enemy, turn: 1, phaseStart: null, hp: maxHealth, maxHealth, enemyHp: enemy.hp,
    attack: Math.max(1, sum(card => ['Héros', 'Créature'].includes(card.type) ? card.attack : card.type === 'Artefact' ? Math.ceil(card.attack / 3) : 0)),
    spell: Math.max(1, sum(card => stats(card).flux * (card.type === 'Sort' ? 2 : 1))),
    energy: 3, breach: false, status: 'active', log: 'La confrontation commence.',
  };
}

// Integer comparisons avoid rounding errors at exact phase thresholds.
export function enemyPhase(battle) {
  const phases = battle.enemy.phases;
  let index = 0;
  for (let i=1; i<phases.length; i++) {
    if (battle.enemyHp * 100 <= battle.enemy.hp * phases[i].at) index = i;
  }
  return {...phases[index], index, count:phases.length};
}

function phaseTurn(battle, offset=0) {
  return Math.max(0, battle.turn + offset - (battle.phaseStart ?? (enemyPhase(battle).index ? battle.turn : 1)));
}

export function enemyShield(battle, offset=0) {
  const phase = enemyPhase(battle);
  return phase.shields ? phase.shields[phaseTurn(battle,offset) % phase.shields.length] : phase.shield ?? null;
}

export function intent(battle, offset = 0) {
  const pattern = enemyPhase(battle).pattern ?? battle.enemy.pattern;
  return pattern[phaseTurn(battle,offset) % pattern.length];
}

export function turnOutcome(battle, action) {
  const move = intent(battle);
  const baseDamage = action === 'spell' ? battle.spell
    : action === 'attack' ? (move === 'riposte' ? 0 : move === 'garde' ? Math.max(1, Math.floor(battle.attack / 2)) : battle.attack)
    : 0;
  const shield = enemyShield(battle);
  let damage = baseDamage;
  if (battle.breach) damage = Math.floor(damage * 1.5);
  else if (action === shield && damage) damage = Math.max(1, Math.floor(damage / 2));
  const strength = battle.enemy.attack * (enemyPhase(battle).attackFactor ?? 1);
  let incoming = { attaque: Math.ceil(strength), charge: Math.ceil(strength * 1.6),
    siphon: Math.ceil(strength / 2), garde: 0,
    riposte: action === 'attack' ? Math.ceil(strength * 1.5) : 0 }[move];
  const guarding = action === 'guard';
  if (guarding) incoming = Math.floor(incoming / 4);
  const nextBreach = battle.enemy.usesBreach &&
    ((move === 'charge' && guarding) || (move === 'riposte' && action === 'spell'));
  const drain = move === 'siphon' && !guarding;
  const energyChange = { attack: 1, spell: -2, guard: 2 }[action];
  const energy = Math.max(0, Math.min(5, battle.energy + energyChange));
  const projected = {...battle, enemyHp:Math.max(0,battle.enemyHp-damage), turn:battle.turn+1};
  const nextPhase = enemyPhase(projected);
  const changesPhase = projected.enemyHp > 0 && nextPhase.index !== enemyPhase(battle).index;
  if (changesPhase) projected.phaseStart = projected.turn;
  return {
    damage,
    nextBreach,
    changesPhase,
    nextPhase: changesPhase ? nextPhase.name : null,
    nextIntent: projected.enemyHp > 0 ? intent(projected) : null,
    changesShield: projected.enemyHp > 0 && enemyShield(battle) !== enemyShield(projected),
    incoming: damage >= battle.enemyHp ? 0 : incoming,
    energy: damage >= battle.enemyHp || !drain ? energy : Math.max(0, energy - 1),
  };
}

export function playTurn(battle, action) {
  if (battle.status !== 'active' || !['attack', 'spell', 'guard'].includes(action) ||
      (action === 'spell' && battle.energy < 2)) return battle;
  const { damage, incoming, energy, nextBreach, changesPhase, nextPhase } = turnOutcome(battle, action);
  const enemyHp = Math.max(0, battle.enemyHp - damage);
  if (!enemyHp) return { ...battle, enemyHp, energy, breach: false, status: 'win', log: damage + ' dégâts. Victoire !' };

  const hp = Math.max(0, battle.hp - incoming);
  const log = (damage ? damage + ' dégâts infligés. ' : 'Posture défensive. ') + incoming + ' dégâts subis.';
  const breach = Boolean(hp && nextBreach);
  const phaseLog = changesPhase ? ' Nouvelle phase : ' + nextPhase + '.' : '';
  return {
    ...battle, enemyHp, hp, energy, breach,
    phaseStart: changesPhase ? battle.turn + 1 : battle.phaseStart, turn: battle.turn + 1, status: hp ? 'active' : 'loss',
    log: log + (hp ? phaseLog + (breach ? ' Brèche ouverte pour le prochain tour.' : '') : ' Alliance vaincue.'),
  };
}
