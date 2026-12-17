'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Panel } from '@/components/ui/panel';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StateMessage } from '@/components/ui/state-message';
import { CountryOverlay } from '@/features/country/country-overlay';
import { WorldMap } from '@/features/map/world-map';
import { TopCountries } from '@/features/ranking/top-countries';
import { METRICS, MODES, type Metric, type Mode } from '@/lib/metrics';
import { countriesQuery } from '@/lib/queries';

export function WorldOverview() {
  const [metric, setMetric] = useState<Metric>('confirmed');
  const [mode, setMode] = useState<Mode>('absolute');
  const [selected, setSelected] = useState<string | null>(null);
  const { data, isPending, isError } = useQuery(countriesQuery());

  const controls = (
    <div className="flex max-w-full flex-wrap gap-2">
      <SegmentedControl label="Métrique" value={metric} options={METRICS} onChange={setMetric} />
      <SegmentedControl label="Mode d'affichage" value={mode} options={MODES} onChange={setMode} />
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Intensité par pays" actions={controls} className="lg:col-span-2">
        {isPending ? (
          <StateMessage state="loading" />
        ) : isError ? (
          <StateMessage state="error" />
        ) : data.length === 0 ? (
          <StateMessage state="empty" message="Aucune donnée importée pour l'instant" />
        ) : (
          <WorldMap data={data} metric={metric} mode={mode} onSelect={setSelected} />
        )}
      </Panel>
      <Panel title="Top 8 pays" hint={METRICS[metric]}>
        {data && data.length > 0 ? (
          <TopCountries data={data} metric={metric} mode={mode} onSelect={setSelected} />
        ) : (
          <StateMessage state={isError ? 'error' : isPending ? 'loading' : 'empty'} />
        )}
      </Panel>
      <CountryOverlay
        iso3={selected}
        data={data ?? []}
        onClose={() => setSelected(null)}
        onSelect={setSelected}
      />
    </div>
  );
}
