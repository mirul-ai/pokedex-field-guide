export const TYPES =
  'normal fire water electric grass ice fighting poison ground flying psychic bug rock ghost dragon dark steel fairy'
    .split(' ');

const chart = {
  normal: [
    '',
    'rock steel',
    'ghost'
  ],

  fire: [
    'grass ice bug steel',
    'fire water rock dragon',
    ''
  ],

  water: [
    'fire ground rock',
    'water grass dragon',
    ''
  ],

  electric: [
    'water flying',
    'electric grass dragon',
    'ground'
  ],

  grass: [
    'water ground rock',
    'fire grass poison flying bug dragon steel',
    ''
  ],

  ice: [
    'grass ground flying dragon',
    'fire water ice steel',
    ''
  ],

  fighting: [
    'normal ice rock dark steel',
    'poison flying psychic bug fairy',
    'ghost'
  ],

  poison: [
    'grass fairy',
    'poison ground rock ghost',
    'steel'
  ],

  ground: [
    'fire electric poison rock steel',
    'grass bug',
    'flying'
  ],

  flying: [
    'grass fighting bug',
    'electric rock steel',
    ''
  ],

  psychic: [
    'fighting poison',
    'psychic steel',
    'dark'
  ],

  bug: [
    'grass psychic dark',
    'fire fighting poison flying ghost steel fairy',
    ''
  ],

  rock: [
    'fire ice flying bug',
    'fighting ground steel',
    ''
  ],

  ghost: [
    'psychic ghost',
    'dark',
    'normal'
  ],

  dragon: [
    'dragon',
    'steel',
    'fairy'
  ],

  dark: [
    'psychic ghost',
    'fighting dark fairy',
    ''
  ],

  steel: [
    'ice rock fairy',
    'fire water electric steel',
    ''
  ],

  fairy: [
    'fighting dragon dark',
    'fire poison steel',
    ''
  ]
};

export function damage(attack, defenders) {
  const [
    strong = '',
    weak = '',
    immune = ''
  ] = chart[attack] || [];

  return defenders.reduce(
    (m, t) =>
      m * (
        immune.split(' ').includes(t)
          ? 0
          : strong.split(' ').includes(t)
            ? 2
            : weak.split(' ').includes(t)
              ? 0.5
              : 1
      ),
    1
  );
}

export function matchup(types) {
  return TYPES.map(type => ({
    type,
    multiplier: damage(type, types)
  }));
}

export const total = p =>
  p.stats.reduce((a, b) => a + b, 0);

export function teamAnalysis(team) {
  const coverage = TYPES.filter(def =>
    team.some(p =>
      p.types.some(atk =>
        damage(atk, [def]) > 1
      )
    )
  );

  const weaknesses = TYPES
    .map(type => ({
      type,
      count: team.filter(
        p => damage(type, p.types) > 1
      ).length
    }))
    .filter(x => x.count >= 2);

  const avgStats = Array.from(
    { length: 6 },
    (_, i) =>
      team.length
        ? Math.round(
            team.reduce(
              (n, p) => n + p.stats[i],
              0
            ) / team.length
          )
        : 0
  );

  return {
    coverage,
    weaknesses,
    avgStats,

    average: team.length
      ? Math.round(
          team.reduce(
            (n, p) => n + total(p),
            0
          ) / team.length
        )
      : 0
  };
}
