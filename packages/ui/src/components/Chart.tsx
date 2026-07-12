import { cx } from '../utils/cx';

export interface BarDatum {
  label: string;
  value: number;
  tone?: 'accent' | 'good' | 'warn' | 'bad' | 'info';
}

export interface BarChartProps {
  data: BarDatum[];
  max?: number;
  unit?: string;
  caption?: string;
}

export function BarChart({ data, max, unit = '', caption }: BarChartProps) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="ui-chart" role="img" aria-label={caption ?? 'Bar chart'} aria-description={data.map((d) => `${d.label}: ${d.value}${unit}`).join(', ')}>
      {data.map((d) => {
        const pct = Math.max(0, Math.min(100, (d.value / top) * 100));
        return (
          <div key={d.label} className="ui-chart__row">
            <span className="ui-chart__label">{d.label}</span>
            <span className="ui-chart__track">
              <span className={cx('ui-chart__bar', `ui-chart__bar--${d.tone ?? 'accent'}`)} style={{ width: `${pct}%` }} />
            </span>
            <span className="ui-chart__value">{d.value}{unit}</span>
          </div>
        );
      })}
    </div>
  );
}

export interface SparklineProps {
  points: number[];
  width?: number;
  height?: number;
  label?: string;
  tone?: 'accent' | 'good' | 'warn' | 'bad';
}

export function Sparkline({ points, width = 120, height = 36, label = 'Trend', tone = 'accent' }: SparklineProps) {
  if (points.length === 0) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = width / Math.max(1, points.length - 1);
  const coords = points.map((p, i) => {
    const x = i * step;
    const y = height - ((p - min) / range) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg className={`ui-spark ui-spark--${tone}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <polyline points={coords.join(' ')} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
