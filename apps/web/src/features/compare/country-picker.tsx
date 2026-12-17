'use client';

import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { countryName } from '@/lib/country-name';
import { MAX_COMPARE } from '@/lib/compare';
import { flagEmoji } from '@/lib/world';

interface Option {
  iso3: string;
  name: string;
}

interface CountryPickerProps {
  options: Option[];
  selected: string[];
  slots: Record<string, number>;
  onAdd: (iso3: string) => void;
  onRemove: (iso3: string) => void;
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function CountryPicker({ options, selected, slots, onAdd, onRemove }: CountryPickerProps) {
  const [query, setQuery] = useState('');
  const full = selected.length >= MAX_COMPARE;

  const matches = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return options
      .filter((o) => !selected.includes(o.iso3))
      .filter((o) => normalize(o.name).includes(q) || o.iso3.toLowerCase() === q)
      .slice(0, 8);
  }, [options, selected, query]);

  const nameOf = (iso3: string) =>
    countryName(iso3, options.find((o) => o.iso3 === iso3)?.name ?? iso3);

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-2" aria-label="Pays comparés">
        {selected.map((iso3) => (
          <li
            key={iso3}
            className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface py-1 pl-2.5 pr-1 text-sm"
          >
            <span
              aria-hidden
              className="size-2.5 rounded-full"
              style={{ background: `var(--series-${slots[iso3] ?? 1})` }}
            />
            <span aria-hidden>{flagEmoji(iso3)}</span>
            {nameOf(iso3)}
            <button
              type="button"
              onClick={() => onRemove(iso3)}
              aria-label={`Retirer ${nameOf(iso3)}`}
              className="inline-flex size-6 items-center justify-center rounded-sm text-muted hover:bg-surface-2 hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <div className="relative w-full sm:w-80">
        <label>
          <span className="sr-only">Ajouter un pays à comparer</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            disabled={full}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={full ? `${MAX_COMPARE} pays maximum` : 'Ajouter un pays'}
            className="h-10 w-full rounded-sm border border-border bg-surface pl-9 pr-3 text-sm placeholder:text-muted disabled:opacity-60"
          />
        </label>
        {matches.length > 0 && (
          <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-sm border border-border bg-surface shadow-lg">
            {matches.map((o) => (
              <li key={o.iso3}>
                <button
                  type="button"
                  onClick={() => {
                    onAdd(o.iso3);
                    setQuery('');
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-surface-2"
                >
                  <span aria-hidden>{flagEmoji(o.iso3)}</span>
                  {countryName(o.iso3, o.name)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
