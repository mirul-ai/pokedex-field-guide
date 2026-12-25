import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getIndex, getCards, sample, display } from '../pokemon.js';
import { TYPES } from '../typeChart.js';
import { filterRoster } from '../filterRoster.js';
import { PokemonCard, Skeletons, Message } from '../components.jsx';
import { useTitle, useAsync } from '../hooks.js';

export default function Guide() {
  useTitle('Field guide');

  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';

  const type = TYPES.includes(params.get('type'))
    ? params.get('type')
    : 'all';

  const sort = params.get('sort') === 'name'
    ? 'name'
    : 'number';

  const view = params.get('view') === 'list'
    ? 'list'
    : 'grid';

  const page = Math.max(
    1,
    parseInt(params.get('page') || '1', 10) || 1
  );

  const [source, setSource] = useState('live');
  const [failed, setFailed] = useState(false);

  const offline = source === 'sample' || failed;

  function update(key, value) {
    setParams(prev => {
      const next = new URLSearchParams(prev);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      if (['q', 'type', 'sort'].includes(key)) {
        next.delete('page');
      }

      return next;
    });
  }

  const index = useAsync(
    async signal =>
      offline ? sample : await getIndex(type, signal),
    [offline, type]
  );

  const all = index.status === 'ready'
    ? filterRoster(index.data, q, type, sort)
    : [];

  const pages = Math.max(1, Math.ceil(all.length / 12));

  const current = Math.min(page, pages);

  const entries = all.slice(
    (current - 1) * 12,
    current * 12
  );

  const signature = entries.map(p => p.id).join(',');

  const cards = useAsync(
    async signal => {
      if (!entries.length) {
        return [];
      }

      return offline
        ? entries
        : getCards(entries, signal);
    },
    [signature, offline]
  );

  useEffect(() => {
    if (
      !offline &&
      (index.status === 'error' || cards.status === 'error')
    ) {
      setFailed(true);
    }
  }, [index.status, cards.status, offline]);

  const busy =
    index.status === 'loading' ||
    cards.status === 'loading';

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRAINER'S REFERENCE</p>

          <h1>Field guide</h1>

          <p>
            Discover Pokémon, explore their strengths and
            build your squad.
          </p>
        </div>

        <button
          className="secondary"
          onClick={() => {
            setFailed(false);
            setSource(offline ? 'live' : 'sample');
          }}
        >
          {offline ? 'Try live data' : 'Use classroom sample'}
        </button>
      </div>

      {offline ? (
        <div className="notice" role="status">
          {failed
            ? 'PokéAPI is unavailable. Showing'
            : 'You are viewing'}
          {' '}the bundled 25-Pokémon classroom sample.
        </div>
      ) : (
        <p className="source-label">
          <span className="dot" />
          {' '}Live PokéAPI catalogue
        </p>
      )}

      <section
        className="panel filters"
        aria-label="Catalogue filters"
      >
        <label>
          Search

          <input
            type="search"
            placeholder="Name or Pokédex number"
            value={q}
            onChange={e => update('q', e.target.value)}
          />
        </label>

        <label>
          Type

          <select
            value={type}
            onChange={e => update('type', e.target.value)}
          >
            <option value="all">All types</option>

            {TYPES.map(t => (
              <option key={t} value={t}>
                {display(t)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Sort

          <select
            value={sort}
            onChange={e => update('sort', e.target.value)}
          >
            <option value="number">Pokédex number</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>

        <div className="view-switch" aria-label="Layout">
          <button
            className={view === 'grid' ? 'primary' : 'secondary'}
            aria-pressed={view === 'grid'}
            onClick={() => update('view', 'grid')}
          >
            Grid
          </button>

          <button
            className={view === 'list' ? 'primary' : 'secondary'}
            aria-pressed={view === 'list'}
            onClick={() => update('view', 'list')}
          >
            List
          </button>
        </div>
      </section>

      <div className="results-line" aria-live="polite">
        {busy
          ? 'Loading Pokémon…'
          : all.length + ' Pokémon found'}

        {!busy && all.length > 0 && (
          <small>
            Page {current} of {pages}
          </small>
        )}
      </div>

      {busy ? (
        <Skeletons />
      ) : all.length === 0 ? (
        <Message title="No matching Pokémon">
          <p>Try another name or type.</p>

          <button onClick={() => setParams({})}>
            Reset filters
          </button>
        </Message>
      ) : cards.status === 'ready' ? (
        <div
          className={
            view === 'list' ? 'card-list' : 'card-grid'
          }
        >
          {cards.data
            .filter(p => entries.some(x => x.id === p.id))
            .map(p => (
              <PokemonCard key={p.id} p={p} />
            ))}
        </div>
      ) : (
        <p role="status">Loading…</p>
      )}

      {!busy && pages > 1 && (
        <nav
          className="pagination"
          aria-label="Catalogue pages"
        >
          <button
            disabled={current === 1}
            onClick={() => update('page', String(current - 1))}
          >
            Previous
          </button>

          <span>
            {current} / {pages}
          </span>

          <button
            disabled={current === pages}
            onClick={() => update('page', String(current + 1))}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}