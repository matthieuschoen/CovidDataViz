import type { CountryLatest } from '@covid/shared';
import { describe, expect, it } from 'vitest';
import { makeHeatLevel, metricValue } from './metrics';

const fra: CountryLatest = {
  iso3: 'FRA',
  name: 'France',
  population: 1_000_000,
  lat: 0,
  lon: 0,
  date: '2023-03-09',
  confirmed: 5000,
  deaths: 50,
  recovered: 0,
  newConfirmed: 10,
  newDeaths: 0,
};

describe('metricValue', () => {
  it('retourne la valeur brute en mode total', () => {
    expect(metricValue(fra, 'confirmed', 'absolute')).toBe(5000);
  });
  it('rapporte à 100 000 habitants', () => {
    expect(metricValue(fra, 'confirmed', 'per100k')).toBe(500);
  });
  it('retourne null sans population', () => {
    expect(metricValue({ ...fra, population: null }, 'confirmed', 'per100k')).toBeNull();
  });
});

describe('makeHeatLevel', () => {
  const level = makeHeatLevel([null, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
  it('distingue absence de donnée et zéro', () => {
    expect(level(null)).toBe(-1);
    expect(level(0)).toBe(0);
  });
  it('répartit les valeurs positives sur 1 à 4', () => {
    expect(level(1)).toBe(1);
    expect(level(8)).toBe(4);
  });
});
