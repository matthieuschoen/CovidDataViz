'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { StateMessage } from '@/components/ui/state-message';
import { filterRows, sortRows, toRow, type SortDir, type SortKey } from '@/lib/country-rows';
import { formatDate, formatNumber } from '@/lib/format';
import { countriesQuery } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { flagEmoji } from '@/lib/world';
import Link from 'next/link';

type Row = ReturnType<typeof toRow>;
type NumericKey = Exclude<SortKey, 'name'>;

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'confirmed', label: 'Cas cumulés' },
  { key: 'deaths', label: 'Décès' },
  { key: 'newConfirmed', label: 'Nouveaux cas' },
  { key: 'per100k', label: 'Cas / 100 000' },
  { key: 'fatality', label: 'Létalité' },
];

const SECONDARY = new Set<SortKey>(['newConfirmed', 'per100k', 'fatality']);
const hideOnSmall = (key: SortKey) =>
  key === 'newConfirmed'
    ? 'hidden md:table-cell'
    : SECONDARY.has(key)
      ? 'hidden lg:table-cell'
      : '';

const percent = (n: number) => `${n.toFixed(2).replace('.', ',')} %`;

function cell(key: NumericKey, r: Row): string {
  const v = r[key];
  if (v === null) return '—';
  if (key === 'fatality') return percent(v);
  return formatNumber(Math.round(v));
}

export function CountriesTable() {
  const router = useRouter();
  const { data, isPending, isError } = useQuery(countriesQuery());
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: 'confirmed',
    dir: 'desc',
  });

  const rows = useMemo(
    () => sortRows(filterRows((data ?? []).map(toRow), query), sort.key, sort.dir),
    [data, query, sort],
  );

  const barKey: NumericKey = sort.key === 'name' ? 'confirmed' : sort.key;
  const barMax = Math.max(1, ...rows.map((r) => r[barKey] ?? 0));

  function toggleSort(key: SortKey) {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 'desc' ? 'asc' : 'desc' }
        : { key, dir: key === 'name' ? 'asc' : 'desc' },
    );
  }

  const SortIcon = sort.dir === 'asc' ? ArrowUp : ArrowDown;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Pays</h1>
          <p className="mt-1 text-sm text-muted">
            {data
              ? `${data.length} pays et territoires · données au ${formatDate(data[0]?.date ?? '')}`
              : 'Chargement des données…'}
          </p>
        </div>
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Rechercher un pays</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un pays"
            className="h-10 w-full rounded-sm border border-border bg-surface pl-9 pr-3 text-sm placeholder:text-muted"
          />
        </label>
      </header>

      {isPending ? (
        <StateMessage state="loading" />
      ) : isError ? (
        <StateMessage state="error" />
      ) : data.length === 0 ? (
        <StateMessage state="empty" message="Aucune donnée importée pour l'instant" />
      ) : rows.length === 0 ? (
        <StateMessage state="empty" message={`Aucun pays ne correspond à « ${query} »`} />
      ) : (
        <div className="lg:overflow-visible">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky top-0 z-10 hidden w-10 border-b border-border bg-background md:table-cell"
                />
                {[{ key: 'name' as SortKey, label: 'Pays' }, null, ...COLUMNS].map((col, i) =>
                  col === null ? (
                    <th
                      key="bar"
                      scope="col"
                      className="sticky top-0 z-10 hidden border-b border-border bg-background lg:table-cell"
                    />
                  ) : (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={
                        sort.key === col.key
                          ? sort.dir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                      className={cn(
                        'sticky top-0 z-10 whitespace-nowrap border-b border-border bg-background p-0 align-bottom text-xs font-medium',
                        i > 1 && 'text-right',
                        i > 1 && hideOnSmall(col.key),
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={cn(
                          'group inline-flex w-full items-center gap-1.5 px-1 py-3 md:px-3',
                          i > 1 && 'justify-end',
                          sort.key === col.key
                            ? 'text-foreground'
                            : 'text-muted hover:text-foreground',
                        )}
                      >
                        {col.label}
                        <SortIcon
                          aria-hidden
                          className={cn(
                            'size-3.5',
                            sort.key === col.key ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                      </button>
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={r.iso3}
                  onClick={() => router.push(`/countries/${r.iso3}`)}
                  className="group cursor-pointer"
                >
                  <td className="hidden border-b border-border/50 pl-3 text-xs tabular-nums text-muted group-hover:bg-surface md:table-cell">
                    {i + 1}
                  </td>
                  <td className="border-b border-border/50 py-3 pr-2 pl-1 md:whitespace-nowrap md:pr-4 md:pl-3 group-hover:bg-surface">
                    <Link
                      href={`/countries/${r.iso3}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2.5 font-medium group-hover:text-accent"
                    >
                      <span aria-hidden className="text-base leading-none">
                        {flagEmoji(r.iso3)}
                      </span>
                      {r.name}
                    </Link>
                  </td>
                  <td className="hidden w-full border-b border-border/50 px-2 group-hover:bg-surface lg:table-cell">
                    <span className="block h-1.5 bg-surface-2" aria-hidden>
                      <span
                        className="block h-full bg-accent/80"
                        style={{ width: `${((r[barKey] ?? 0) / barMax) * 100}%` }}
                      />
                    </span>
                  </td>
                  {COLUMNS.map(({ key }) => (
                    <td
                      key={key}
                      className={cn(
                        'border-b border-border/50 px-3 text-right tabular-nums group-hover:bg-surface',
                        hideOnSmall(key),
                        sort.key === key && 'font-medium',
                        r[key as NumericKey] === 0 && 'text-muted',
                      )}
                    >
                      {cell(key as NumericKey, r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
