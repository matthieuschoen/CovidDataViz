import { queryOptions } from '@tanstack/react-query';
import { api } from './api';

export const summaryQuery = () => queryOptions({ queryKey: ['summary'], queryFn: api.summary });
export const countriesQuery = () =>
  queryOptions({ queryKey: ['countries'], queryFn: api.countries });
export const timeSeriesQuery = (country?: string) =>
  queryOptions({
    queryKey: ['timeseries', country ?? 'world'],
    queryFn: () => api.timeSeries(country),
  });
export const compareQuery = (codes: string[]) =>
  queryOptions({
    queryKey: ['compare', codes.join(',')],
    queryFn: () => api.compare(codes),
    enabled: codes.length > 0,
  });
