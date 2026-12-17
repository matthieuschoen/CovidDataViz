import type { Feature, Geometry } from 'geojson';
import isoCountries from 'i18n-iso-countries';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';

export type WorldFeature = Feature<Geometry, { name: string; iso3?: string }>;

const topology = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;

export const WORLD_FEATURES: WorldFeature[] = feature(topology, topology.objects.countries)
  .features.filter((f) => f.id !== '010')
  .map((f) => ({
    ...f,
    properties: {
      name: f.properties.name,
      iso3: typeof f.id === 'string' ? isoCountries.numericToAlpha3(f.id) : undefined,
    },
  }));

export function flagEmoji(iso3: string): string {
  const alpha2 = isoCountries.alpha3ToAlpha2(iso3);
  if (!alpha2) return '';
  return String.fromCodePoint(...[...alpha2].map((c) => 127397 + c.charCodeAt(0)));
}
