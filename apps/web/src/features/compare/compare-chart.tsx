'use client';

import type { CompareItem } from '@covid/shared';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildCompareRows, type CompareMetric } from '@/lib/compare';
import { countryName } from '@/lib/country-name';
import { formatCompact, formatDate, formatNumber } from '@/lib/format';

interface CompareChartProps {
  items: CompareItem[];
  slots: Record<string, number>;
  metric: CompareMetric;
  per100k: boolean;
  label: string;
}

const monthYear = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});

export function CompareChart({ items, slots, metric, per100k, label }: CompareChartProps) {
  const rows = useMemo(() => buildCompareRows(items, metric, per100k), [items, metric, per100k]);
  const names = useMemo(
    () =>
      Object.fromEntries(
        items.map((i) => [i.country.iso3, countryName(i.country.iso3, i.country.name)]),
      ),
    [items],
  );

  return (
    <div className="h-80" role="img" aria-label={`Courbes comparées : ${label}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => monthYear.format(new Date(`${d}T00:00:00Z`))}
            tick={{ fill: 'var(--muted)', fontSize: 11 }}
            stroke="var(--border)"
            minTickGap={48}
          />
          <YAxis
            tickFormatter={(v: number) => formatCompact(v)}
            tick={{ fill: 'var(--muted)', fontSize: 11 }}
            stroke="var(--border)"
            width={52}
          />
          <Tooltip
            cursor={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
            content={({ active, payload, label: date }) => {
              if (!active || !payload?.length) return null;
              const lines = payload
                .filter((p) => typeof p.value === 'number')
                .sort((a, b) => Number(b.value) - Number(a.value));
              return (
                <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs shadow-lg">
                  <div className="mb-1 text-muted">{formatDate(String(date))}</div>
                  {lines.map((p) => (
                    <div key={String(p.dataKey)} className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: p.color }} />
                      <span>{names[String(p.dataKey)]}</span>
                      <span className="ml-auto pl-4 font-medium tabular-nums">
                        {formatNumber(Math.round(Number(p.value)))}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          {items.map(({ country }) => (
            <Line
              key={country.iso3}
              type="monotone"
              dataKey={country.iso3}
              stroke={`var(--series-${slots[country.iso3] ?? 1})`}
              strokeWidth={1.75}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
