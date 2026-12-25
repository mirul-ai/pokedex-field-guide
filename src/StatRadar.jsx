import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { display } from './pokemon.js';
import { STATS } from './components.jsx';

const FIRST_COLOR = 'var(--radar-first)';
const SECOND_COLOR = 'var(--radar-second)';

export default function StatRadar({ first, second }) {
  const firstName = display(first.name);
  const secondName = display(second.name);
  const data = STATS.map((stat, index) => ({
    stat,
    first: first.stats[index],
    second: second.stats[index],
  }));
  const maxStat = Math.max(100, Math.ceil(Math.max(...first.stats, ...second.stats) / 25) * 25);

  return (
    <figure className="stat-radar" aria-label={`Radar chart comparing ${firstName} and ${secondName}`}>
      <figcaption className="radar-caption">
        <span>Six base stats on a shared 0–{maxStat} scale</span>
        <div className="radar-legend">
          <span><i className="radar-swatch first" aria-hidden="true" />{firstName}</span>
          <span><i className="radar-swatch second" aria-hidden="true" />{secondName}</span>
        </div>
      </figcaption>
      <div className="radar-chart-container">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 320, height: 320 }}>
          <RadarChart data={data} outerRadius="69%" margin={{ top: 12, right: 20, bottom: 12, left: 20 }}>
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis dataKey="stat" tick={{ fill: 'var(--text)', fontSize: 12 }} />
            <PolarRadiusAxis
              angle={90}
              domain={[0, maxStat]}
              tickCount={5}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 10 }}
            />
            <Radar
              name={firstName}
              dataKey="first"
              stroke={FIRST_COLOR}
              fill={FIRST_COLOR}
              fillOpacity={0.28}
              strokeWidth={2.5}
              isAnimationActive={false}
            />
            <Radar
              name={secondName}
              dataKey="second"
              stroke={SECOND_COLOR}
              strokeDasharray="6 4"
              fill={SECOND_COLOR}
              fillOpacity={0.18}
              strokeWidth={2.5}
              isAnimationActive={false}
            />
            <Tooltip
              contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
              labelStyle={{ color: 'var(--text)' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
