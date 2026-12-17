'use client';

import { useQuery } from '@tanstack/react-query';
import { StateMessage } from '@/components/ui/state-message';
import { formatDate } from '@/lib/format';
import { summaryQuery } from '@/lib/queries';
import { KpiCard } from './kpi-card';

export function KpiGrid() {
  const { data, isPending, isError } = useQuery(summaryQuery());

  if (isPending) return <StateMessage state="loading" />;
  if (isError) return <StateMessage state="error" />;
  if (!data.lastUpdate)
    return <StateMessage state="empty" message="Aucune donnée importée pour l'instant" />;

  return (
    <div className="flex flex-col gap-3">
      <dl className="sr-only">
        <dt>Dernière mise à jour</dt>
        <dd>{data.lastUpdate}</dd>
      </dl>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Cas confirmés" value={data.confirmed} />
        <KpiCard label="Décès" value={data.deaths} />
        <KpiCard label="Guéris" value={data.recovered} />
        <KpiCard label="Cas actifs" value={data.active} />
      </div>
      <p className="text-xs text-muted">Dernière mise à jour : {formatDate(data.lastUpdate)}</p>
    </div>
  );
}
