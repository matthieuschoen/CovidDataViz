import type { CountryLatest } from '@covid/shared';

export const METRICS = {
  confirmed: 'Cas cumulés',
  newConfirmed: 'Nouveaux cas',
  deaths: 'Décès cumulés',
} as const;
export type Metric = keyof typeof METRICS;

export const MODES = { absolute: 'Total', per100k: 'Pour 100 000' } as const;
export type Mode = keyof typeof MODES;

export function metricValue(c: CountryLatest, metric: Metric, mode: Mode): number | null {
  const raw = c[metric];
  if (mode === 'absolute') return raw;
  return c.population && c.population > 0 ? (raw / c.population) * 100_000 : null;
}

export function makeHeatLevel(values: (number | null)[]): (v: number | null) => number {
  const positives = values.filter((v): v is number => v !== null && v > 0).sort((a, b) => a - b);
  const q = (p: number) => positives[Math.floor(p * (positives.length - 1))] ?? 0;
  const thresholds = [q(0.25), q(0.5), q(0.75)];
  return (v) => {
    if (v === null) return -1;
    if (v <= 0) return 0;
    return 1 + thresholds.filter((t) => v > t).length;
  };
}
