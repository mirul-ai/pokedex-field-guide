import rawSample from './classroom-pokemon.json';

function sampleEvolution(entries) {
  return entries.reduceRight(
    (next, entry) => ({
      id: entry.id,
      name: entry.name,
      requirements: entry.requirement
        ? [entry.requirement]
        : [],
      children: next ? [next] : []
    }),
    null
  );
}

export const sample = rawSample.map(p => ({
  ...p,
  art: import.meta.env.BASE_URL + 'pokemon/' + p.id + '.webp',
  stats: p.stats.map(s => s.value),
  abilities: p.abilities.map(a => a.name),
  growth: p.growthRate,
  capture: p.captureRate,
  happiness: p.baseHappiness,
  evolution: sampleEvolution(p.evolution)
}));

const API = 'https://pokeapi.co/api/v2/';

export const display = s =>
  String(s ?? 'Unknown')
    .replaceAll('-', ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

export const number = id =>
  '#' + String(id).padStart(3, '0');

export const artFor = id =>
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' +
  id +
  '.png';

export async function request(path, signal) {
  const res = await fetch(
    path.startsWith('https://') ? path : API + path,
    { signal }
  );

  if (!res.ok) {
    const error = new Error(
      res.status === 404
        ? 'Pokémon not found'
        : 'Network request failed'
    );

    error.status = res.status;

    throw error;
  }

  return res.json();
}

export function formatPokemon(p) {
  return {
    id: p.id,
    name: p.name,
    types: p.types.map(t => t.type.name),
    stats: p.stats.map(t => t.base_stat),

    art:
      p.sprites.other['official-artwork'].front_default ||
      p.sprites.front_default ||
      artFor(p.id),

    height: p.height / 10,
    weight: p.weight / 10,
    abilities: p.abilities.map(a => a.ability.name)
  };
}

function chain(n) {
  return {
    id: Number(
      n.species.url
        .split('/')
        .filter(Boolean)
        .at(-1)
    ),

    name: n.species.name,
    requirements: n.evolution_details,
    children: n.evolves_to.map(chain)
  };
}

export async function fetchDetails(id, signal) {
  const p = await request('pokemon/' + id + '/', signal);

  const s = await request(p.species.url, signal);

  const e = await request(s.evolution_chain.url, signal);

  return {
    ...formatPokemon(p),

    description:
      s.flavor_text_entries
        .find(x => x.language.name === 'en')
        ?.flavor_text.replace(/[\n\f]/g, ' ') ||
      'No description available.',

    habitat: s.habitat?.name || 'unknown',
    eggGroups: s.egg_groups.map(x => x.name),
    growth: s.growth_rate?.name,
    capture: s.capture_rate,
    happiness: s.base_happiness,
    evolution: chain(e.chain)
  };
}

const idFrom = url =>
  Number(
    url
      .split('/')
      .filter(Boolean)
      .at(-1)
  );

export async function getIndex(type, signal) {
  const data = await request(
    type === 'all'
      ? 'pokemon/?limit=1025'
      : 'type/' + type + '/',
    signal
  );

  return (
    type === 'all'
      ? data.results
      : data.pokemon.map(x => x.pokemon)
  )
    .map(p => ({
      id: idFrom(p.url),
      name: p.name
    }))
    .filter(p => p.id <= 1025);
}

export async function getCards(entries, signal) {
  return Promise.all(
    entries.map(async p =>
      formatPokemon(
        await request('pokemon/' + p.id + '/', signal)
      )
    )
  );
}