import { describe, expect, it } from 'vitest';
import { filterRows, sortRows, type CountryRow } from './country-rows';

const row = (o: Partial<CountryRow>): CountryRow => ({
  iso3: 'XXX',
  name: 'X',
  confirmed: 0,
  deaths: 0,
  newConfirmed: 0,
  per100k: null,
  fatality: null,
  ...o,
});
const rows = [
  row({ iso3: 'FRA', name: 'France', confirmed: 50, per100k: 5 }),
  row({ iso3: 'DEU', name: 'Allemagne', confirmed: 80, per100k: null }),
  row({ iso3: 'CIV', name: "Côte d'Ivoire", confirmed: 10, per100k: 1 }),
];

describe('sortRows', () => {
  it('trie par nombre décroissant', () => {
    expect(sortRows(rows, 'confirmed', 'desc').map((r) => r.iso3)).toEqual(['DEU', 'FRA', 'CIV']);
  });
  it('trie par nom en français', () => {
    expect(sortRows(rows, 'name', 'asc').map((r) => r.iso3)).toEqual(['DEU', 'CIV', 'FRA']);
  });
  it('garde les valeurs inconnues en fin de liste dans les deux sens', () => {
    expect(sortRows(rows, 'per100k', 'desc').at(-1)?.iso3).toBe('DEU');
    expect(sortRows(rows, 'per100k', 'asc').at(-1)?.iso3).toBe('DEU');
  });
});

describe('filterRows', () => {
  it('ignore la casse et les accents', () => {
    expect(filterRows(rows, 'cote').map((r) => r.iso3)).toEqual(['CIV']);
  });
  it('cherche aussi par code ISO3', () => {
    expect(filterRows(rows, 'fra').map((r) => r.iso3)).toEqual(['FRA']);
  });
});
