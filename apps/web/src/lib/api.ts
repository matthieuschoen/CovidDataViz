import {
  compareResponseSchema,
  countryLatestSchema,
  dailyStatSchema,
  summarySchema,
} from '@covid/shared';
import type { ZodType } from 'zod';
import { z } from 'zod';

const DEFAULT_API_URL = 'http://localhost:5000';
const baseUrl =
  (typeof window === 'undefined'
    ? (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL)
    : process.env.NEXT_PUBLIC_API_URL) ?? DEFAULT_API_URL;

export async function apiGet<T>(path: string, schema: ZodType<T>): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${path} : ${res.status}`);
  return schema.parse(await res.json());
}

export const api = {
  summary: () => apiGet('/api/summary', summarySchema),
  countries: () => apiGet('/api/countries', z.array(countryLatestSchema)),
  compare: (codes: string[]) =>
    apiGet(`/api/compare?countries=${codes.join(',')}`, compareResponseSchema),
  timeSeries: (country?: string) =>
    apiGet(`/api/timeseries${country ? `?country=${country}` : ''}`, z.array(dailyStatSchema)),
};
