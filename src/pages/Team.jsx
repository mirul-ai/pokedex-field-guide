import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../state.jsx';
import { sample, display } from '../pokemon.js';
import { TYPES, teamAnalysis, total } from '../typeChart.js';
import { Artwork, Types, TeamButton, StatBars } from '../components.jsx';
import { useTitle } from '../hooks.js';

export default function Team() {
  useTitle('Team builder');

  const { team, clear } = useApp();

  const [q, setQ] = useState('');

  const analysis = teamAnalysis(team);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVE SQUAD</p>

          <h1>Team builder</h1>

          <p>
            Choose up to six Pokémon and explore how
            their types work together.
          </p>
        </div>

        <button
          disabled={!team.length}
          onClick={() => {
            if (confirm('Clear all six team slots?')) {
              clear();
            }
          }}
        >
          Clear team
        </button>
      </div>

      <div className="slots">
        {Array.from({ length: 6 }, (_, i) => {
          const p = team[i];

          return p ? (
            <article className="panel slot" key={i}>
              <Artwork p={p} />

              <Link to={'/pokemon/' + p.id}>
                {display(p.name)}
              </Link>

              <Types types={p.types} />

              <TeamButton p={p} />
            </article>
          ) : (
            <button
              key={i}
              className="empty-slot"
              onClick={() => {
                document
                  .getElementById('picker')
                  .scrollIntoView({ behavior: 'smooth' });

                document
                  .getElementById('picker-search')
                  .focus();
              }}
            >
              +
              <span>Slot {i + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="summary-grid">
        {[
          ['Members', team.length + '/6'],
          ['Average stat total', analysis.average],
          ['Coverage', analysis.coverage.length + '/18'],
          ['Shared weaknesses', analysis.weaknesses.length]
        ].map(([label, value]) => (
          <div className="panel metric" key={label}>
            <span>{label}</span>

            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Super-effective coverage</h2>

          <div className="coverage">
            {TYPES.map(t => (
              <span
                key={t}
                className={
                  analysis.coverage.includes(t)
                    ? 'covered'
                    : ''
                }
              >
                {analysis.coverage.includes(t) ? '✓' : '—'}
                {' '}{display(t)}
              </span>
            ))}
          </div>

          <p className="muted">
            Covered types are hit super-effectively by
            at least one member’s own types.
          </p>

          <h3>Shared weaknesses</h3>

          {analysis.weaknesses.length ? (
            <ul>
              {analysis.weaknesses.map(w => (
                <li key={w.type}>
                  {display(w.type)} — {w.count} members
                </li>
              ))}
            </ul>
          ) : (
            <p>No shared weaknesses.</p>
          )}
        </section>

        <section className="panel">
          <h2>Average base stats</h2>

          <StatBars stats={analysis.avgStats} />
        </section>
      </div>

      <section className="panel" id="picker">
        <h2>Choose Pokémon</h2>

        <label>
          Search sample

          <input
            id="picker-search"
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Find a Pokémon"
          />
        </label>

        <div className="picker-list">
          {sample
            .filter(p =>
              p.name.includes(q.trim().toLowerCase())
            )
            .map(p => (
              <div className="picker-row" key={p.id}>
                <Artwork p={p} />

                <div>
                  <Link to={'/pokemon/' + p.id}>
                    {display(p.name)}
                  </Link>

                  <Types types={p.types} />
                </div>

                <small>{total(p)} BST</small>

                <TeamButton p={p} />
              </div>
            ))}
        </div>
      </section>
    </>
  );
}