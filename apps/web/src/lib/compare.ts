import type { CompareItem } from '@covid/shared';
import { rollingMean } from './series';

export const MAX_COMPARE = 5;

export const COMPARE_METRICS = {
  newConfirmed: 'Nouveaux cas',
  newDeaths: 'Nouveaux décès',
  confirmed: 'Cas cumulés',
  deaths: 'Décès cumulés',
} as const;
export type CompareMetric = keyof typeof COMPARE_METRICS;

export type CompareRow = { date: string } & Record<string, number | string | null>;

export function parseCodes(param: string | null): string[] {
  if (!param) return [];
  const codes = param
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{3}$/.test(c));
  return [...new Set(codes)].slice(0, MAX_COMPARE);
}

export function assignSlots(
  codes: string[],
  previous: Record<string, number>,
): Record<string, number> {
  const slots: Record<string, number> = {};
  const used = new Set<number>();
  for (const code of codes) {
    const slot = previous[code];
    if (slot !== undefined && !used.has(slot)) {
      slots[code] = slot;
      used.add(slot);
    }
  }
  for (const code of codes) {
    if (slots[code] !== undefined) continue;
    let slot = 1;
    while (used.has(slot)) slot += 1;
    slots[code] = slot;
    used.add(slot);
  }
  return slots;
}

export function buildCompareRows(
  items: CompareItem[],
  metric: CompareMetric,
  per100k: boolean,
): CompareRow[] {
  const rows = new Map<string, CompareRow>();
  const smooth = metric === 'newConfirmed' || metric === 'newDeaths';

  for (const { country, series } of items) {
    const raw = series.map((p) => p[metric]);
    const values = smooth ? rollingMean(raw) : raw;
    const population = country.population;
    series.forEach((point, i) => {
      const row = rows.get(point.date) ?? ({ date: point.date } as CompareRow);
      const value = values[i] ?? 0;
      row[country.iso3] = per100k ? (population ? (value / population) * 100_000 : null) : value;
      rows.set(point.date, row);
    });
  }

  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}
