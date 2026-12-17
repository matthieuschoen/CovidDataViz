import type { CountryLatest } from '@covid/shared';
import { countryName } from './country-name';

export interface CountryRow {
  iso3: string;
  name: string;
  confirmed: number;
  deaths: number;
  newConfirmed: number;
  per100k: number | null;
  fatality: number | null;
}

export type SortKey = 'name' | 'confirmed' | 'deaths' | 'newConfirmed' | 'per100k' | 'fatality';
export type SortDir = 'asc' | 'desc';

export function toRow(c: CountryLatest): CountryRow {
  return {
    iso3: c.iso3,
    name: countryName(c.iso3, c.name),
    confirmed: c.confirmed,
    deaths: c.deaths,
    newConfirmed: c.newConfirmed,
    per100k: c.population && c.population > 0 ? (c.confirmed / c.population) * 100_000 : null,
    fatality: c.confirmed > 0 ? (c.deaths / c.confirmed) * 100 : null,
  };
}

export function sortRows(rows: CountryRow[], key: SortKey, dir: SortDir): CountryRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === null && y === null) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    if (typeof x === 'string' && typeof y === 'string') return sign * x.localeCompare(y, 'fr');
    return sign * ((x as number) - (y as number));
  });
}

export function filterRows(rows: CountryRow[], query: string): CountryRow[] {
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  const q = norm(query.trim());
  return q
    ? rows.filter((r) => norm(r.name).includes(q) || r.iso3.toLowerCase().includes(q))
    : rows;
}
