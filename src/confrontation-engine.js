export const powerRanks = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const tiers = [
  { label: 'Initiation', playable: true, hp: 16, hpStep: 5, attack: 2, attackStep: 0.6, names: [
    'Éclat errant', 'Veilleur fêlé', 'Lucioles de silice', 'Traqueur des arches',
    'Sentinelle de verre', 'Porte-bouclier de quartz', 'Mante des vitraux',
    'Gardien du seuil', 'Chevalier des tessons', 'Vigile du premier pont',
  ] },
  { label: 'Aventure', playable: true, hp: 68, hpStep: 9, attack: 8, attackStep: 1.15, names: [
    'Rôdeur des corniches', 'Harponneur de cristal', 'Gardien des reflets',
    'Sculptrice de mirages', 'Chimère des passerelles', 'Templier de l’iris',
    'Siphonneur de prismes', 'Chasseur du défilé', 'Dueliste des galeries', 'Surveillante du grand vitrail',
  ] },
  { label: 'Maîtrise', playable: true, hp: 152, hpStep: 14, attack: 19, attackStep: 1.65, names: [
    'Colosse prismatique', 'Hydre de la faille', 'Juge des miroirs', 'Archiviste du vide',
    'Cavalier des fractures', 'Sibylle du quartz noir', 'Léviathan de silice',
    'Gardienne de l’écliptique', 'Héraut de la réfraction', 'Souverain des Marches',
  ] },
  { label: 'Ascension', playable: false, hp: 285, hpStep: 22, attack: 35, attackStep: 2.5, names: [
    'Arpenteur de l’horizon', 'Vigie de l’Anneau', 'Miroir sans visage', 'Écho du zénith',
    'Oracle du vide clair', 'Dragon de l’aube brisée', 'Sentinelle de l’antipode',
    'Sculpteur de constellations', 'Monarque du ciel creux', 'Cœur de la voûte',
  ] },
];

const openingPatterns = [
  ['garde', 'attaque', 'garde'],
  ['attaque', 'garde', 'charge', 'garde'],
];
const masteryPatterns = [
  ['riposte', 'charge', 'garde', 'siphon'],
  ['garde', 'riposte', 'attaque', 'riposte'],
  ['riposte', 'garde', 'charge', 'riposte'],
];

const adventureFinal = ['garde', 'riposte', 'siphon', 'charge'];
const masteryMidpoint = ['charge', 'attaque', 'attaque', 'siphon'];
const sovereignFinal = ['riposte', 'charge', 'siphon'];

const patterns = [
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

export const enemies = tiers.flatMap(({ label, playable, hp, hpStep, attack, attackStep, names }, tier) =>
  names.map((name, rank) => {
    const changingShield = tier === 2 && rank === powerRanks.length - 1;
    const isAdventureFinal = tier === 1 && rank === 9;
    const isMasteryMidpoint = tier === 2 && rank === 4;
    return {
      name, difficulty: label, power: powerRanks[rank], playable,
      hp: tier === 0 && rank < 2 ? 8 + rank : hp + rank * hpStep + (changingShield ? 105 : 0),
      attack: tier === 0 && rank < 2 ? 1 : Math.round(attack + rank * attackStep) + (changingShield ? 5 : isMasteryMidpoint || isAdventureFinal ? 4 : 0),
      pattern: isAdventureFinal ? adventureFinal
        : isMasteryMidpoint ? masteryMidpoint
        : tier === 0 && rank < 2 ? openingPatterns[rank]
        : tier === 2 && rank >= 7 ? masteryPatterns[rank - 7]
        : patterns[(rank + tier * 3) % patterns.length],
      usesBreach: playable && tier > 0,
      changingShield,
      enrages: rank === powerRanks.length - 1,
    };
  })
);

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

function secondPhase(battle) {
  return battle.enemyHp * 2 <= battle.enemy.hp;
}

export function enemyShield(battle) {
  if (!battle.enemy.changingShield) return null;
  return secondPhase(battle) ? 'spell' : 'attack';
}

export function intent(battle, offset = 0) {
  const turn = battle.turn + offset;
  if (battle.enemy.changingShield && secondPhase(battle)) {
    const start = battle.phaseStart ?? battle.turn;
    return sovereignFinal[(turn - start) % sovereignFinal.length];
  }
  const pattern = battle.enemy.enrages && secondPhase(battle)
    ? ['charge', 'siphon', 'attaque']
    : battle.enemy.pattern;
  return pattern[(turn - 1) % pattern.length];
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
  let incoming = { attaque: battle.enemy.attack, charge: Math.ceil(battle.enemy.attack * 1.6),
    siphon: Math.ceil(battle.enemy.attack / 2), garde: 0,
    riposte: action === 'attack' ? Math.ceil(battle.enemy.attack * 1.5) : 0 }[move];
  const guarding = action === 'guard';
  if (guarding) incoming = Math.floor(incoming / 4);
  const nextBreach = battle.enemy.usesBreach &&
    ((move === 'charge' && guarding) || (move === 'riposte' && action === 'spell'));
  const drain = move === 'siphon' && !guarding;
  const energyChange = { attack: 1, spell: -2, guard: 2 }[action];
  const energy = Math.max(0, Math.min(5, battle.energy + energyChange));
  return {
    damage,
    nextBreach,
    changesShield: battle.enemy.changingShield && !secondPhase(battle) &&
      damage < battle.enemyHp && (battle.enemyHp - damage) * 2 <= battle.enemy.hp,
    incoming: damage >= battle.enemyHp ? 0 : incoming,
    energy: damage >= battle.enemyHp || !drain ? energy : Math.max(0, energy - 1),
  };
}

export function playTurn(battle, action) {
  if (battle.status !== 'active' || !['attack', 'spell', 'guard'].includes(action) ||
      (action === 'spell' && battle.energy < 2)) return battle;
  const { damage, incoming, energy, nextBreach, changesShield } = turnOutcome(battle, action);
  const enemyHp = Math.max(0, battle.enemyHp - damage);
  if (!enemyHp) return { ...battle, enemyHp, energy, breach: false, status: 'win', log: damage + ' dégâts. Victoire !' };

  const hp = Math.max(0, battle.hp - incoming);
  const enraged = battle.enemy.enrages && battle.enemyHp * 2 > battle.enemy.hp && enemyHp * 2 <= battle.enemy.hp;
  const log = (damage ? damage + ' dégâts infligés. ' : 'Posture défensive. ') + incoming + ' dégâts subis.';
  const breach = Boolean(hp && nextBreach);
  const phaseLog = enraged ? (battle.enemy.changingShield
    ? ' Le Souverain change de protection.' : ' L’adversaire accélère ses assauts.') : '';
  return {
    ...battle, enemyHp, hp, energy, breach,
    phaseStart: changesShield ? battle.turn + 1 : battle.phaseStart, turn: battle.turn + 1, status: hp ? 'active' : 'loss',
    log: log + (hp ? phaseLog + (breach ? ' Brèche ouverte pour le prochain tour.' : '') : ' Alliance vaincue.'),
  };
}
