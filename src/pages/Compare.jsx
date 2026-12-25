import { useSearchParams } from 'react-router-dom';
import { useApp } from '../state.jsx';
import { sample, display, getCards } from '../pokemon.js';
import { Artwork, Types, Matchups, STATS } from '../components.jsx';
import { useTitle, useAsync } from '../hooks.js';
import { total } from '../typeChart.js';
import StatRadar from '../StatRadar.jsx';

export default function Compare() {
  useTitle('Compare');

  const { team } = useApp();
  const [params, setParams] = useSearchParams();

  const base = [
    ...new Map(
      [...sample, ...team].map(p => [p.id, p])
    ).values()
  ];

  const requested = [
    params.get('a'),
    params.get('b')
  ].filter(
    id =>
      id &&
      /^\d+$/.test(id) &&
      !base.some(p => String(p.id) === id)
  );

  const extra = useAsync(
    signal =>
      getCards(
        requested.map(id => ({ id: Number(id) })),
        signal
      ),
    [requested.join(',')]
  );

  const pool = [
    ...new Map(
      [...base, ...(extra.data || [])].map(p => [p.id, p])
    ).values()
  ].sort((a, b) => a.id - b.id);

  const a =
    pool.find(p => String(p.id) === params.get('a')) ||
    pool[0];

  const b =
    pool.find(
      p => String(p.id) === params.get('b') && p.id !== a.id
    ) ||
    pool.find(p => p.id !== a.id);

  function choose(side, id) {
    setParams({
      a: String(side === 'a' ? id : a.id),
      b: String(side === 'b' ? id : b.id)
    });
  }

  const ta = total(a);
  const tb = total(b);

  if (requested.length && extra.status === 'loading') {
    return (
      <section className="panel">
        <h1>Compare Pokémon</h1>
        <p role="status">Loading selected Pokémon…</p>
      </section>
    );
  }

  return (
    <>
      {extra.status === 'error' && (
        <p className="notice">
          Could not load the requested live Pokémon.
          Choose from the available sample or team members.
        </p>
      )}

      <div className="page-heading">
        <div>
          <p className="eyebrow">SIDE BY SIDE</p>
          <h1>Compare Pokémon</h1>
          <p>Compare typing, base stats and defensive matchups.</p>
        </div>

        <button
          onClick={() =>
            setParams({
              a: String(b.id),
              b: String(a.id)
            })
          }
        >
          ⇄ Swap
        </button>
      </div>

      <div className="two-col compare-cards">
        {[
          [a, b, 'a', 'First Pokémon'],
          [b, a, 'b', 'Second Pokémon']
        ].map(([p, other, side, label]) => (
          <section className="panel" key={side}>
            <label>
              {label}

              <select
                value={p.id}
                onChange={e => choose(side, e.target.value)}
              >
                {pool.map(x => (
                  <option
                    key={x.id}
                    value={x.id}
                    disabled={x.id === other.id}
                  >
                    {display(x.name)}
                  </option>
                ))}
              </select>
            </label>

            <Artwork p={p} />

            <h2>{display(p.name)}</h2>

            <Types types={p.types} />

            <p>
              Base stat total: <strong>{total(p)}</strong>
            </p>
          </section>
        ))}
      </div>

      <section className="panel">
        <h2>Base stat comparison</h2>

        <StatRadar first={a} second={b} />

        <div className="compare-stats">
          <div className="compare-row stat-header">
            <strong>{display(a.name)}</strong>
            <span>Stat</span>
            <strong>{display(b.name)}</strong>
          </div>

          {STATS.map((name, i) => (
            <div className="compare-row" key={name}>
              <div
                className={
                  'mirror left ' +
                  (a.stats[i] > b.stats[i] ? 'winner' : '')
                }
              >
                <span>{a.stats[i]}</span>

                <div className="track">
                  <i
                    style={{
                      width: (a.stats[i] / 255) * 100 + '%'
                    }}
                  />
                </div>
              </div>

              <span>{name}</span>

              <div
                className={
                  'mirror ' +
                  (b.stats[i] > a.stats[i] ? 'winner' : '')
                }
              >
                <div className="track">
                  <i
                    style={{
                      width: (b.stats[i] / 255) * 100 + '%'
                    }}
                  />
                </div>

                <span>{b.stats[i]}</span>
              </div>
            </div>
          ))}

          <div className="compare-row">
            <strong>{ta}</strong>
            <strong>Total</strong>
            <strong>{tb}</strong>
          </div>
        </div>

        <p>
          {ta === tb
            ? 'Both Pokémon have the same base stat total.'
            : display(ta > tb ? a.name : b.name) +
              ' has the higher base stat total by ' +
              Math.abs(ta - tb) +
              '.'}
        </p>
      </section>

      <div className="two-col">
        {[a, b].map(p => (
          <section className="panel" key={p.id}>
            <h2>{display(p.name)} matchups</h2>

            <Matchups types={p.types} />
          </section>
        ))}
      </div>
    </>
  );
}