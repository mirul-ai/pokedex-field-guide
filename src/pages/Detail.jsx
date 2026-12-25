import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { sample, fetchDetails, display, number } from '../pokemon.js';
import { total } from '../typeChart.js';

import {
  Artwork,
  Types,
  TeamButton,
  StatBars,
  Matchups,
  Message
} from '../components.jsx';

import { useAsync, useTitle } from '../hooks.js';

function requirement(d) {
  if (!d) return '';

  if (typeof d === 'string') return d;

  const chunks = [];

  if (d.min_level) {
    chunks.push('Level ' + d.min_level);
  }

  if (d.item) {
    chunks.push('Use ' + display(d.item.name));
  }

  if (d.held_item) {
    chunks.push('Hold ' + display(d.held_item.name));
  }

  if (d.min_happiness) {
    chunks.push('Friendship ' + d.min_happiness);
  }

  if (d.min_affection) {
    chunks.push('Affection ' + d.min_affection);
  }

  if (d.min_beauty) {
    chunks.push('Beauty ' + d.min_beauty);
  }

  if (d.time_of_day) {
    chunks.push(d.time_of_day);
  }

  if (d.location) {
    chunks.push(display(d.location.name));
  }

  if (d.known_move) {
    chunks.push('Know ' + display(d.known_move.name));
  }

  if (d.known_move_type) {
    chunks.push(
      'Know ' + display(d.known_move_type.name) + ' move'
    );
  }

  if (d.needs_overworld_rain) {
    chunks.push('Rain');
  }

  if (d.turn_upside_down) {
    chunks.push('Turn upside down');
  }

  return (
    chunks.join(' · ') ||
    display(d.trigger?.name || 'Special evolution')
  );
}

function Evolution({ node, current }) {
  return (
    <div className="evolution-node">

      {node.requirements?.length > 0 && (
        <small>
          {node.requirements.map(requirement).join(' or ')}
        </small>
      )}

      <Link
        className={
          'evolution-link ' +
          (node.id === current ? 'current' : '')
        }
        to={'/pokemon/' + node.id}
      >
        {display(node.name)}
        {node.id === current ? ' (current)' : ''}
      </Link>

      {node.children?.length > 0 && (
        <div className="evolution-children">
          {node.children.map(child => (
            <Evolution
              key={child.id}
              node={child}
              current={current}
            />
          ))}
        </div>
      )}

    </div>
  );
}

export default function Detail() {
  const { id } = useParams();

  const [retry, setRetry] = useState(0);

  const local = sample.find(
    p => String(p.id) === id || p.name === id
  );

  const state = useAsync(
    async signal => {
      try {
        return {
          p: await fetchDetails(id, signal),
          offline: false
        };
      } catch (error) {
        if (local) {
          return {
            p: local,
            offline: true
          };
        }

        throw error;
      }
    },
    [id, retry]
  );

  const p = state.data?.p;

  useTitle(p ? display(p.name) : 'Pokémon detail');

  if (state.status === 'loading') {
    return (
      <Message title="Loading Pokémon…">
        <p role="status">
          Retrieving stats and species facts.
        </p>
      </Message>
    );
  }

  if (state.status === 'error') {
    return (
      <Message
        title={
          state.error?.status === 404
            ? 'Pokémon not found'
            : 'Could not load Pokémon'
        }
      >
        <p>Check the address or try again.</p>

        <button onClick={() => setRetry(n => n + 1)}>
          Retry
        </button>

        <Link to="/">Back to field guide</Link>
      </Message>
    );
  }

  return (
    <>
      <Link className="back" to="/">
        ← Field guide
      </Link>

      {state.data.offline && (
        <p className="notice">
          Using offline sample facts.
        </p>
      )}

      <section className="detail-hero panel">
        <Artwork p={p} />

        <div>
          <p className="eyebrow">{number(p.id)}</p>

          <h1>{display(p.name)}</h1>

          <Types types={p.types} />

          <p>{p.description}</p>

          <div className="actions">
            <TeamButton p={p} />

            <Link
              className="button secondary"
              to={'/compare?a=' + p.id}
            >
              Compare
            </Link>
          </div>
        </div>
      </section>

      <div className="two-col">

        <section className="panel">
          <h2>
            Base stats
            <span className="muted"> · {total(p)}</span>
          </h2>

          <StatBars stats={p.stats} />
        </section>

        <section className="panel">
          <h2>Pokémon profile</h2>

          <dl className="facts">
            <dt>Height</dt>
            <dd>{p.height} m</dd>

            <dt>Weight</dt>
            <dd>{p.weight} kg</dd>

            <dt>Abilities</dt>
            <dd>{p.abilities.map(display).join(', ')}</dd>

            <dt>Habitat</dt>
            <dd>{display(p.habitat)}</dd>
          </dl>
        </section>

        <section className="panel">
          <h2>Defensive matchups</h2>

          <Matchups types={p.types} />
        </section>

        <section className="panel">
          <h2>Training facts</h2>

          <dl className="facts">
            <dt>Egg groups</dt>
            <dd>
              {p.eggGroups?.map(display).join(', ') || 'Unknown'}
            </dd>

            <dt>Growth rate</dt>
            <dd>{display(p.growth)}</dd>

            <dt>Capture rate</dt>
            <dd>{p.capture ?? 'Unknown'}</dd>

            <dt>Base happiness</dt>
            <dd>{p.happiness ?? 'Unknown'}</dd>
          </dl>
        </section>

      </div>

      <section className="panel">
        <h2>Evolution chain</h2>

        {p.evolution ? (
          <Evolution
            node={p.evolution}
            current={p.id}
          />
        ) : (
          <p>Evolution data unavailable.</p>
        )}
      </section>
    </>
  );
}