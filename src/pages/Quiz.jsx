import { useCallback, useEffect, useState } from 'react';
import { sample, display } from '../pokemon.js';
import { Artwork } from '../components.jsx';
import { useApp } from '../state.jsx';
import { useTitle } from '../hooks.js';

function shuffled(items) {
  const a = [...items];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
}

function makeGame() {
  return shuffled(sample)
    .slice(0, 8)
    .map(p => ({
      p,
      choices: shuffled([
        p,
        ...shuffled(
          sample.filter(x => x.id !== p.id)
        ).slice(0, 3)
      ])
    }));
}

export default function Quiz() {
  useTitle('Quiz');

  const { best, setBest } = useApp();

  const [rounds, setRounds] = useState(makeGame);
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [top, setTop] = useState(0);

  const done = round >= rounds.length;
  const current = rounds[round];

  const choose = useCallback(
    id => {
      if (done || answer !== null) {
        return;
      }

      setAnswer(id);

      if (id === current.p.id) {
        setScore(s => s + 1);
        setStreak(streak + 1);
        setTop(Math.max(top, streak + 1));
      } else {
        setStreak(0);
      }
    },
    [done, answer, current, streak, top]
  );

  const next = useCallback(() => {
    if (answer === null || done) {
      return;
    }

    setRound(r => r + 1);
    setAnswer(null);
  }, [answer, done]);

  useEffect(() => {
    if (done) {
      setBest(b => Math.max(b, score));
    }
  }, [done, score, setBest]);

  useEffect(() => {
    function onKey(e) {
      if (
        e.target?.matches?.('input,select,textarea') ||
        e.repeat
      ) {
        return;
      }

      if (
        !done &&
        ['1', '2', '3', '4'].includes(e.key)
      ) {
        e.preventDefault();

        choose(
          current.choices[Number(e.key) - 1].id
        );
      }

      if (
        e.key === 'Enter' &&
        answer !== null &&
        !done
      ) {
        e.preventDefault();
        next();
      }
    }

    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [choose, next, answer, done, current]);

  function replay() {
    setRounds(makeGame());
    setRound(0);
    setAnswer(null);
    setScore(0);
    setStreak(0);
    setTop(0);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRAINER CHALLENGE</p>

          <h1>Who's that Pokémon?</h1>

          <p>
            Identify the silhouette in eight rounds.
            Use keys 1–4 and Enter.
          </p>
        </div>

        <strong>Best score: {best}/8</strong>
      </div>

      {done ? (
        <section className="panel quiz-panel">
          <h2>Game complete!</h2>

          <div className="final-score">
            {score}/8
          </div>

          <p>
            Accuracy: {Math.round((score / 8) * 100)}%
            {' · '}Best streak: {top}
            {' · '}Record: {Math.max(best, score)}/8
          </p>

          <button
            className="primary"
            onClick={replay}
          >
            Play again
          </button>
        </section>
      ) : (
        <section className="panel quiz-panel">

          <div className="quiz-progress">
            <strong>Round {round + 1}/8</strong>

            <span>
              Score {score}
              {' · '}Streak {streak}
              {' · '}Best streak {top}
            </span>
          </div>

          <div className="track">
            <span
              style={{
                width: ((round + 1) / 8) * 100 + '%'
              }}
            />
          </div>

          <Artwork
            p={current.p}
            silhouette={answer === null}
            className="quiz-art"
          />

          <div className="quiz-choices">
            {current.choices.map((p, i) => (
              <button
                className={
                  answer !== null
                    ? p.id === current.p.id
                      ? 'correct'
                      : p.id === answer
                        ? 'wrong'
                        : 'secondary'
                    : 'secondary'
                }
                disabled={answer !== null}
                key={p.id}
                onClick={() => choose(p.id)}
              >
                {i + 1}. {display(p.name)}{' '}

                {answer !== null && p.id === current.p.id
                  ? '✓'
                  : answer === p.id
                    ? '✗'
                    : ''}
              </button>
            ))}
          </div>

          <p
            className="quiz-feedback"
            aria-live="polite"
          >
            {answer === null
              ? 'Choose one answer.'
              : answer === current.p.id
                ? 'Correct! It is ' +
                  display(current.p.name) + '.'
                : 'Incorrect. The answer is ' +
                  display(current.p.name) + '.'}
          </p>

          {answer !== null && (
            <button
              className="primary"
              onClick={next}
            >
              {round === 7 ? 'See results' : 'Next round'} →
            </button>
          )}

        </section>
      )}
    </>
  );
}