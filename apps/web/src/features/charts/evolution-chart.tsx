'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Panel } from '@/components/ui/panel';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StateMessage } from '@/components/ui/state-message';
import { formatCompact, formatDate, formatNumber } from '@/lib/format';
import { timeSeriesQuery } from '@/lib/queries';
import { rollingMean } from '@/lib/series';

const SERIES = { newConfirmed: 'Nouveaux cas', newDeaths: 'Nouveaux décès' } as const;
type Series = keyof typeof SERIES;

const monthYear = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});

export function EvolutionChart({ country }: { country?: string }) {
  const [series, setSeries] = useState<Series>('newConfirmed');
  const { data, isPending, isError } = useQuery(timeSeriesQuery(country));

  const points = useMemo(() => {
    if (!data) return [];
    const smoothed = rollingMean(data.map((d) => d[series]));
    return data.map((d, i) => ({ date: d.date, value: smoothed[i] ?? 0 }));
  }, [data, series]);

  return (
    <Panel
      title={SERIES[series]}
      hint="par jour, moyenne sur 7 jours"
      actions={
        <SegmentedControl label="Série" value={series} options={SERIES} onChange={setSeries} />
      }
    >
      {isPending ? (
        <StateMessage state="loading" />
      ) : isError ? (
        <StateMessage state="error" />
      ) : points.length === 0 ? (
        <StateMessage state="empty" />
      ) : (
        <div className="h-64" role="img" aria-label={`Courbe : ${SERIES[series]} par jour`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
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
                width={48}
              />
              <Tooltip
                cursor={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as { date: string; value: number } | undefined;
                  if (!active || !p) return null;
                  return (
                    <div className="rounded-sm border border-border bg-surface px-2 py-1 text-xs shadow-lg">
                      <div className="text-muted">{formatDate(p.date)}</div>
                      <div className="font-medium">{formatNumber(Math.round(p.value))}</div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--accent)"
                strokeWidth={1.5}
                fill="var(--accent)"
                fillOpacity={0.12}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
