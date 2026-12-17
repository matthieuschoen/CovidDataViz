import {
  compareItemSchema,
  compareQuerySchema,
  countryLatestSchema,
  dailyStatSchema,
  summarySchema,
  timeSeriesQuerySchema,
} from '@covid/shared';
import type { FastifyInstance } from 'fastify';
import { prisma } from './db.js';
import {
  compareRouteSchema,
  countriesRouteSchema,
  summaryRouteSchema,
  timeSeriesRouteSchema,
} from './openapi.js';

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/summary', { schema: summaryRouteSchema }, async () => {
    const latest = await prisma.dailyStat.findFirst({
      orderBy: { date: 'desc' },
      select: { date: true },
    });
    if (!latest) {
      return summarySchema.parse({
        confirmed: 0,
        deaths: 0,
        recovered: 0,
        active: 0,
        lastUpdate: null,
      });
    }

    const { _sum: sum } = await prisma.dailyStat.aggregate({
      where: { date: latest.date },
      _sum: { confirmed: true, deaths: true, recovered: true },
    });
    const confirmed = sum.confirmed ?? 0;
    const deaths = sum.deaths ?? 0;
    const recovered = sum.recovered ?? 0;

    return summarySchema.parse({
      confirmed,
      deaths,
      recovered,
      active: Math.max(0, confirmed - deaths - recovered),
      lastUpdate: isoDate(latest.date),
    });
  });

  app.get('/api/countries', { schema: countriesRouteSchema }, async () => {
    const latest = await prisma.dailyStat.findFirst({
      orderBy: { date: 'desc' },
      select: { date: true },
    });
    if (!latest) return [];

    const stats = await prisma.dailyStat.findMany({
      where: { date: latest.date },
      include: { country: true },
      orderBy: { country: { name: 'asc' } },
    });

    return stats.map(({ country, date, confirmed, deaths, recovered, newConfirmed, newDeaths }) =>
      countryLatestSchema.parse({
        iso3: country.iso3,
        name: country.name,
        population: country.population,
        lat: country.lat,
        lon: country.lon,
        date: isoDate(date),
        confirmed,
        deaths,
        recovered,
        newConfirmed,
        newDeaths,
      }),
    );
  });

  app.get('/api/timeseries', { schema: timeSeriesRouteSchema }, async (req, reply) => {
    const query = timeSeriesQuerySchema.safeParse(req.query);
    if (!query.success) return reply.code(400).send({ error: 'country doit être un code ISO3' });

    const rows = await prisma.dailyStat.groupBy({
      by: ['date'],
      where: query.data.country ? { countryIso3: query.data.country } : undefined,
      _sum: { confirmed: true, deaths: true, recovered: true, newConfirmed: true, newDeaths: true },
      orderBy: { date: 'asc' },
    });

    return rows.map(({ date, _sum: s }) =>
      dailyStatSchema.parse({
        date: isoDate(date),
        confirmed: s.confirmed ?? 0,
        deaths: s.deaths ?? 0,
        recovered: s.recovered ?? 0,
        newConfirmed: s.newConfirmed ?? 0,
        newDeaths: s.newDeaths ?? 0,
      }),
    );
  });

  app.get('/api/compare', { schema: compareRouteSchema }, async (req, reply) => {
    const query = compareQuerySchema.safeParse(req.query);
    if (!query.success) {
      return reply.code(400).send({ error: 'countries doit contenir 1 à 5 codes ISO3' });
    }
    const codes = [...new Set(query.data.countries)];

    const [countries, stats] = await Promise.all([
      prisma.country.findMany({ where: { iso3: { in: codes } } }),
      prisma.dailyStat.findMany({
        where: { countryIso3: { in: codes } },
        orderBy: [{ countryIso3: 'asc' }, { date: 'asc' }],
      }),
    ]);

    return codes.flatMap((code) => {
      const country = countries.find((c) => c.iso3 === code);
      if (!country) return [];
      const series = stats
        .filter((s) => s.countryIso3 === code)
        .map((s) => ({ ...s, date: isoDate(s.date) }));
      return [compareItemSchema.parse({ country, series })];
    });
  });
}
