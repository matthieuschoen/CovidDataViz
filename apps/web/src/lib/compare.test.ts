import type { CompareItem } from '@covid/shared';
import { describe, expect, it } from 'vitest';
import { assignSlots, buildCompareRows, parseCodes } from './compare';

const point = (date: string, newConfirmed: number, confirmed = 0) => ({
  date,
  confirmed,
  deaths: 0,
  recovered: 0,
  newConfirmed,
  newDeaths: 0,
});
const item = (
  iso3: string,
  population: number | null,
  series: ReturnType<typeof point>[],
): CompareItem => ({
  country: { iso3, name: iso3, population, lat: null, lon: null },
  series,
});

describe('parseCodes', () => {
  it('normalise, déduplique et limite à 5 pays', () => {
    expect(parseCodes('fra, DEU,fra,xx,ITA,ESP,PRT,GBR')).toEqual([
      'FRA',
      'DEU',
      'ITA',
      'ESP',
      'PRT',
    ]);
  });
  it('retourne une liste vide sans paramètre', () => {
    expect(parseCodes(null)).toEqual([]);
  });
});

describe('assignSlots', () => {
  it('garde la couleur des pays déjà présents et remplit le premier trou', () => {
    expect(assignSlots(['FRA', 'DEU', 'ITA'], { FRA: 1, DEU: 2, ITA: 3 })).toEqual({
      FRA: 1,
      DEU: 2,
      ITA: 3,
    });
    expect(assignSlots(['FRA', 'ITA', 'ESP'], { FRA: 1, DEU: 2, ITA: 3 })).toEqual({
      FRA: 1,
      ITA: 3,
      ESP: 2,
    });
  });
});

describe('buildCompareRows', () => {
  const items = [
    item('FRA', 100, [point('2023-01-01', 10), point('2023-01-02', 30)]),
    item('DEU', null, [point('2023-01-02', 5)]),
  ];

  it('fusionne les dates et lisse les nouveaux cas sur 7 jours', () => {
    const rows = buildCompareRows(items, 'newConfirmed', false);
    expect(rows.map((r) => r.date)).toEqual(['2023-01-01', '2023-01-02']);
    expect(rows[1]?.FRA).toBe(20);
    expect(rows[1]?.DEU).toBe(5);
  });

  it('rapporte à 100 000 habitants et laisse un trou sans population', () => {
    const rows = buildCompareRows(items, 'confirmed', true);
    expect(rows[1]?.DEU).toBeNull();
    const cumulative = buildCompareRows(
      [item('FRA', 100, [point('2023-01-01', 0, 5)])],
      'confirmed',
      true,
    );
    expect(cumulative[0]?.FRA).toBe(5000);
  });
});
