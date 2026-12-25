import { Link } from 'react-router-dom';
import { useApp } from './state.jsx';
import { display, number, sample } from './pokemon.js';
import { matchup, total } from './typeChart.js';

export const STATS = [
  'HP',
  'Attack',
  'Defense',
  'Sp. Attack',
  'Sp. Defense',
  'Speed'
];

export function Artwork({
  p,
  className = '',
  silhouette = false
}) {
  return (
    <div
      className={
        'art ' +
        className +
        (silhouette ? ' silhouette' : '')
      }
    >
      <img
        src={p.art}
        alt={
          silhouette
            ? 'Mystery Pokémon silhouette'
            : display(p.name)
        }
        loading="lazy"
        onError={e => {
          const local = sample.find(x => x.id === p.id);

          if (
            local &&
            e.currentTarget.getAttribute('src') !== local.art
          ) {
            e.currentTarget.src = local.art;
          } else {
            e.currentTarget.style.display = 'none';
          }
        }}
      />

      <span aria-hidden="true" className="art-fallback">
        ◉
      </span>
    </div>
  );
}

export function Types({ types }) {
  return (
    <div className="types">
      {types.map(t => (
        <span
          key={t}
          className={'badge type-' + t}
        >
          {display(t)}
        </span>
      ))}
    </div>
  );
}

export function TeamButton({ p }) {
  const { team, toggle } = useApp();

  const selected = team.some(x => x.id === p.id);

  const full = team.length === 6 && !selected;

  return (
    <button
      className={selected ? 'secondary' : 'primary'}
      disabled={full}
      title={full ? 'Team is full (6/6)' : undefined}
      onClick={() => toggle(p)}
    >
      {selected
        ? '− Remove'
        : full
          ? 'Team full'
          : '+ Team'}
    </button>
  );
}

export function PokemonCard({ p }) {
  return (
    <article className="pokemon-card">
      <Link
        to={'/pokemon/' + p.id}
        className="card-link"
      >
        <Artwork p={p} />

        <div className="card-info">
          <small>{number(p.id)}</small>

          <h2>{display(p.name)}</h2>

          <Types types={p.types} />

          <p className="stat-total">
            Base stat total <strong>{total(p)}</strong>
          </p>
        </div>
      </Link>

      <TeamButton p={p} />
    </article>
  );
}

export function StatBars({ stats }) {
  return (
    <div className="stats">
      {stats.map((v, i) => (
        <div className="stat-row" key={i}>
          <span>{STATS[i]}</span>

          <div className="track">
            <span
              style={{
                width: Math.min((v / 255) * 100, 100) + '%'
              }}
            />
          </div>

          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}

export function Matchups({ types }) {
  const all = matchup(types);

  return (
    <div className="matchups">
      {[
        ['Weak to', m => m > 1],
        ['Resistant to', m => m > 0 && m < 1],
        ['Immune to', m => m === 0]
      ].map(([title, check]) => (
        <div key={title}>
          <h3>{title}</h3>

          <div className="types">
            {all
              .filter(x => check(x.multiplier))
              .map(x => (
                <span
                  className={'badge type-' + x.type}
                  key={x.type}
                >
                  {display(x.type)} ·{' '}

                  {x.multiplier === 0.25
                    ? '¼'
                    : x.multiplier === 0.5
                      ? '½'
                      : x.multiplier}×
                </span>
              ))}

            {!all.some(x => check(x.multiplier)) && (
              <span className="muted">None</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Skeletons() {
  return (
    <div
      className="card-grid"
      role="status"
      aria-label="Loading Pokémon"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <div className="skeleton" key={i} />
      ))}
    </div>
  );
}

export function Message({ title, children }) {
  return (
    <section className="panel message">
      <h2>{title}</h2>

      {children}
    </section>
  );
}