import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  dailyStat: { findFirst: vi.fn(), aggregate: vi.fn(), findMany: vi.fn(), groupBy: vi.fn() },
  country: { findMany: vi.fn() },
  $queryRaw: vi.fn(),
}));
vi.mock('./db.js', () => ({ prisma }));

import { buildApp } from './app.js';

const LATEST = { date: new Date('2023-03-09T00:00:00Z') };

describe('API', () => {
  beforeEach(() => vi.resetAllMocks());

  it('GET /api/summary retourne les KPI à la dernière date', async () => {
    prisma.dailyStat.findFirst.mockResolvedValue(LATEST);
    prisma.dailyStat.aggregate.mockResolvedValue({
      _sum: { confirmed: 1000, deaths: 100, recovered: 400 },
    });
    const app = await buildApp();
    const res = await app.inject('/api/summary');
    expect(res.json()).toEqual({
      confirmed: 1000,
      deaths: 100,
      recovered: 400,
      active: 500,
      lastUpdate: '2023-03-09',
    });
  });

  it('GET /api/summary retourne des zéros quand la base est vide', async () => {
    prisma.dailyStat.findFirst.mockResolvedValue(null);
    const app = await buildApp();
    expect((await app.inject('/api/summary')).json()).toMatchObject({
      confirmed: 0,
      lastUpdate: null,
    });
  });

  it('GET /api/countries retourne les pays avec leurs dernières stats', async () => {
    prisma.dailyStat.findFirst.mockResolvedValue(LATEST);
    prisma.dailyStat.findMany.mockResolvedValue([
      {
        date: LATEST.date,
        confirmed: 10,
        deaths: 1,
        recovered: 2,
        newConfirmed: 3,
        newDeaths: 0,
        country: { iso3: 'FRA', name: 'France', population: 67, lat: 46.2, lon: 2.2 },
      },
    ]);
    const app = await buildApp();
    expect((await app.inject('/api/countries')).json()).toEqual([
      {
        iso3: 'FRA',
        name: 'France',
        population: 67,
        lat: 46.2,
        lon: 2.2,
        date: '2023-03-09',
        confirmed: 10,
        deaths: 1,
        recovered: 2,
        newConfirmed: 3,
        newDeaths: 0,
      },
    ]);
  });

  it('GET /api/countries retourne [] quand la base est vide', async () => {
    prisma.dailyStat.findFirst.mockResolvedValue(null);
    const app = await buildApp();
    expect((await app.inject('/api/countries')).json()).toEqual([]);
  });

  it('GET /api/timeseries retourne la série mondiale triée par date', async () => {
    prisma.dailyStat.groupBy.mockResolvedValue([
      {
        date: LATEST.date,
        _sum: { confirmed: 10, deaths: 1, recovered: 2, newConfirmed: 3, newDeaths: 0 },
      },
    ]);
    const app = await buildApp();
    expect((await app.inject('/api/timeseries')).json()).toEqual([
      { date: '2023-03-09', confirmed: 10, deaths: 1, recovered: 2, newConfirmed: 3, newDeaths: 0 },
    ]);
  });

  it('GET /api/timeseries filtre par pays', async () => {
    prisma.dailyStat.groupBy.mockResolvedValue([]);
    const app = await buildApp();
    await app.inject('/api/timeseries?country=fra');
    expect(prisma.dailyStat.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({ where: { countryIso3: 'FRA' } }),
    );
  });

  it('GET /api/timeseries refuse un code pays invalide', async () => {
    const app = await buildApp();
    expect((await app.inject('/api/timeseries?country=FR')).statusCode).toBe(400);
  });

  it('GET /docs/json expose la spécification OpenAPI avec tous les endpoints', async () => {
    const app = await buildApp();
    const res = await app.inject('/docs/json');
    const spec = res.json();
    expect(spec.openapi).toMatch(/^3\./);
    expect(Object.keys(spec.paths)).toEqual(
      expect.arrayContaining(['/health', '/api/summary', '/api/countries', '/api/timeseries']),
    );
    expect(spec.paths['/api/timeseries'].get.parameters[0].name).toBe('country');
  });

  it('GET /docs affiche la page Swagger UI', async () => {
    const app = await buildApp();
    const res = await app.inject('/docs/');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
  });

  describe('cache et compression', () => {
    const rows = Array.from({ length: 40 }, (_, i) => ({
      date: LATEST.date,
      confirmed: 10 + i,
      deaths: 1,
      recovered: 2,
      newConfirmed: 3,
      newDeaths: 0,
      country: {
        iso3: `C${String(i).padStart(2, '0')}`,
        name: `Pays ${i}`,
        population: 67,
        lat: 1,
        lon: 2,
      },
    }));

    it('ajoute Cache-Control et un ETag aux réponses /api', async () => {
      prisma.dailyStat.findFirst.mockResolvedValue(LATEST);
      prisma.dailyStat.findMany.mockResolvedValue(rows);
      const app = await buildApp();
      const res = await app.inject('/api/countries');
      expect(res.headers['cache-control']).toMatch(/public, max-age=\d+/);
      expect(res.headers.etag).toBeTruthy();
    });

    it('répond 304 quand le client connaît déjà la version', async () => {
      prisma.dailyStat.findFirst.mockResolvedValue(LATEST);
      prisma.dailyStat.findMany.mockResolvedValue(rows);
      const app = await buildApp();
      const first = await app.inject('/api/countries');
      const again = await app.inject({
        url: '/api/countries',
        headers: { 'if-none-match': String(first.headers.etag) },
      });
      expect(again.statusCode).toBe(304);
    });

    it('compresse les grosses réponses en gzip', async () => {
      prisma.dailyStat.findFirst.mockResolvedValue(LATEST);
      prisma.dailyStat.findMany.mockResolvedValue(rows);
      const app = await buildApp();
      const res = await app.inject({
        url: '/api/countries',
        headers: { 'accept-encoding': 'gzip' },
      });
      expect(res.headers['content-encoding']).toBe('gzip');
    });

    it('ne met pas /health en cache', async () => {
      prisma.$queryRaw.mockResolvedValue([]);
      const app = await buildApp();
      expect((await app.inject('/health')).headers['cache-control']).toBeUndefined();
    });
  });

  describe('GET /api/compare', () => {
    const country = (iso3: string, name: string) => ({
      iso3,
      name,
      population: 100,
      lat: 1,
      lon: 2,
    });
    const stat = (countryIso3: string, day: string, confirmed: number) => ({
      id: 1,
      countryIso3,
      date: new Date(`${day}T00:00:00Z`),
      confirmed,
      deaths: 0,
      recovered: 0,
      newConfirmed: 1,
      newDeaths: 0,
    });

    it("retourne la série de chaque pays dans l'ordre demandé", async () => {
      prisma.country.findMany.mockResolvedValue([
        country('DEU', 'Germany'),
        country('FRA', 'France'),
      ]);
      prisma.dailyStat.findMany.mockResolvedValue([
        stat('DEU', '2023-03-08', 5),
        stat('DEU', '2023-03-09', 6),
        stat('FRA', '2023-03-09', 9),
      ]);
      const app = await buildApp();
      const body = (await app.inject('/api/compare?countries=fra,deu')).json();
      expect(body.map((i: { country: { iso3: string } }) => i.country.iso3)).toEqual([
        'FRA',
        'DEU',
      ]);
      expect(body[0].series).toHaveLength(1);
      expect(body[1].series.map((p: { date: string }) => p.date)).toEqual([
        '2023-03-08',
        '2023-03-09',
      ]);
    });

    it('ignore les codes inconnus', async () => {
      prisma.country.findMany.mockResolvedValue([country('FRA', 'France')]);
      prisma.dailyStat.findMany.mockResolvedValue([]);
      const app = await buildApp();
      const body = (await app.inject('/api/compare?countries=FRA,ZZZ')).json();
      expect(body).toHaveLength(1);
    });

    it('refuse plus de 5 pays', async () => {
      const app = await buildApp();
      const res = await app.inject('/api/compare?countries=AAA,BBB,CCC,DDD,EEE,FFF');
      expect(res.statusCode).toBe(400);
    });

    it('refuse une requête sans pays', async () => {
      const app = await buildApp();
      expect((await app.inject('/api/compare')).statusCode).toBe(400);
    });
  });
});
