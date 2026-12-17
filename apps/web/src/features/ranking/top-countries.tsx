import type { CountryLatest } from '@covid/shared';
import { countryName } from '@/lib/country-name';
import { formatNumber } from '@/lib/format';
import { metricValue, type Metric, type Mode } from '@/lib/metrics';

interface TopCountriesProps {
  data: CountryLatest[];
  metric: Metric;
  mode: Mode;
  limit?: number;
  onSelect?: (iso3: string) => void;
}

export function TopCountries({ data, metric, mode, limit = 8, onSelect }: TopCountriesProps) {
  const rows = data
    .map((c) => ({
      iso3: c.iso3,
      name: countryName(c.iso3, c.name),
      value: metricValue(c, metric, mode),
    }))
    .filter((r): r is typeof r & { value: number } => r.value !== null && r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
  const max = rows[0]?.value ?? 1;

  return (
    <ol className="flex flex-col gap-2.5 text-xs">
      {rows.map((r, i) => (
        <li key={r.iso3} className="grid grid-cols-[1.25rem_1fr_auto] items-center gap-x-2 gap-y-1">
          <span className="text-muted">{i + 1}</span>
          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(r.iso3)}
              className="truncate text-left hover:text-accent"
            >
              {r.name}
            </button>
          ) : (
            <span className="truncate">{r.name}</span>
          )}
          <span className="tabular-nums">{formatNumber(Math.round(r.value))}</span>
          <span className="col-span-2 col-start-2 h-1 bg-border">
            <span
              className="block h-full bg-accent"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ol>
  );
}
