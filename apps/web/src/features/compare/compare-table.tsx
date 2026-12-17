import type { CountryLatest } from '@covid/shared';
import { toRow } from '@/lib/country-rows';
import { formatNumber } from '@/lib/format';
import { flagEmoji } from '@/lib/world';

interface CompareTableProps {
  countries: CountryLatest[];
  slots: Record<string, number>;
}

const percent = (n: number) => `${n.toFixed(2).replace('.', ',')} %`;

export function CompareTable({ countries, slots }: CompareTableProps) {
  const rows = countries.map(toRow);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">Dernières statistiques des pays comparés</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted">
            <th scope="col" className="py-3 pr-3 font-medium">
              Pays
            </th>
            <th scope="col" className="px-3 py-3 text-right font-medium">
              Cas cumulés
            </th>
            <th scope="col" className="px-3 py-3 text-right font-medium">
              Décès
            </th>
            <th scope="col" className="hidden px-3 py-3 text-right font-medium md:table-cell">
              Cas / 100 000
            </th>
            <th scope="col" className="hidden px-3 py-3 text-right font-medium md:table-cell">
              Létalité
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.iso3} className="border-b border-border/50">
              <th scope="row" className="py-3 pr-3 text-left font-medium">
                <span className="inline-flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full"
                    style={{ background: `var(--series-${slots[r.iso3] ?? 1})` }}
                  />
                  <span aria-hidden>{flagEmoji(r.iso3)}</span>
                  {r.name}
                </span>
              </th>
              <td className="px-3 text-right tabular-nums">{formatNumber(r.confirmed)}</td>
              <td className="px-3 text-right tabular-nums">{formatNumber(r.deaths)}</td>
              <td className="hidden px-3 text-right tabular-nums md:table-cell">
                {r.per100k === null ? '—' : formatNumber(Math.round(r.per100k))}
              </td>
              <td className="hidden px-3 text-right tabular-nums md:table-cell">
                {r.fatality === null ? '—' : percent(r.fatality)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
