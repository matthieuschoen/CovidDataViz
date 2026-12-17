'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { Panel } from '@/components/ui/panel';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StateMessage } from '@/components/ui/state-message';
import {
  assignSlots,
  COMPARE_METRICS,
  MAX_COMPARE,
  parseCodes,
  type CompareMetric,
} from '@/lib/compare';
import { MODES, type Mode } from '@/lib/metrics';
import { compareQuery, countriesQuery } from '@/lib/queries';
import { CompareChart } from './compare-chart';
import { CompareTable } from './compare-table';
import { CountryPicker } from './country-picker';

const DEFAULT_COUNT = 3;

export function CompareView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [metric, setMetric] = useState<CompareMetric>('newConfirmed');
  const [mode, setMode] = useState<Mode>('absolute');
  const slotsRef = useRef<Record<string, number>>({});

  const countries = useQuery(countriesQuery());

  const fromUrl = parseCodes(params.get('countries'));
  const defaults = useMemo(
    () =>
      [...(countries.data ?? [])]
        .sort((a, b) => b.confirmed - a.confirmed)
        .slice(0, DEFAULT_COUNT)
        .map((c) => c.iso3),
    [countries.data],
  );
  const codes = fromUrl.length > 0 ? fromUrl : defaults;

  const slots = useMemo(() => assignSlots(codes, slotsRef.current), [codes]);
  slotsRef.current = slots;

  const compare = useQuery({ ...compareQuery(codes), placeholderData: keepPreviousData });

  function update(next: string[]) {
    const search = next.length ? `?countries=${next.join(',')}` : '';
    router.replace(`${pathname}${search}`, { scroll: false });
  }

  const selectedCountries = codes.flatMap((c) => countries.data?.find((x) => x.iso3 === c) ?? []);
  const items = (compare.data ?? []).filter((i) => codes.includes(i.country.iso3));

  const controls = (
    <div className="flex max-w-full flex-wrap gap-2">
      <SegmentedControl
        label="Métrique"
        value={metric}
        options={COMPARE_METRICS}
        onChange={setMetric}
      />
      <SegmentedControl label="Mode d'affichage" value={mode} options={MODES} onChange={setMode} />
    </div>
  );

  return (
    <section className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Comparer</h1>
        <p className="mt-1 text-sm text-muted">
          Jusqu&apos;à {MAX_COMPARE} pays côte à côte. La sélection est dans l&apos;adresse de la
          page, tu peux la partager.
        </p>
      </header>

      {countries.isPending ? (
        <StateMessage state="loading" />
      ) : countries.isError ? (
        <StateMessage state="error" />
      ) : (
        <>
          <CountryPicker
            options={countries.data.map((c) => ({ iso3: c.iso3, name: c.name }))}
            selected={codes}
            slots={slots}
            onAdd={(iso3) => update([...codes, iso3].slice(0, MAX_COMPARE))}
            onRemove={(iso3) => update(codes.filter((c) => c !== iso3))}
          />

          {codes.length === 0 ? (
            <StateMessage state="empty" message="Ajoute un pays pour lancer la comparaison" />
          ) : (
            <>
              <Panel
                title={COMPARE_METRICS[metric]}
                hint={metric.startsWith('new') ? 'par jour, moyenne sur 7 jours' : undefined}
                actions={controls}
              >
                {compare.isPending ? (
                  <StateMessage state="loading" />
                ) : compare.isError ? (
                  <StateMessage state="error" />
                ) : (
                  <CompareChart
                    items={items}
                    slots={slots}
                    metric={metric}
                    per100k={mode === 'per100k'}
                    label={COMPARE_METRICS[metric]}
                  />
                )}
              </Panel>
              <Panel title="Dernières valeurs">
                <CompareTable countries={selectedCountries} slots={slots} />
              </Panel>
            </>
          )}
        </>
      )}
    </section>
  );
}
