'use client';

import type { CountryLatest } from '@covid/shared';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { useMemo, useState } from 'react';
import { formatNumber } from '@/lib/format';
import { makeHeatLevel, metricValue, type Metric, type Mode } from '@/lib/metrics';
import { WORLD_FEATURES } from '@/lib/world';

const WIDTH = 960;
const HEIGHT = 480;

const SHAPES = (() => {
  const projection = geoNaturalEarth1().fitSize([WIDTH, HEIGHT], {
    type: 'FeatureCollection',
    features: WORLD_FEATURES,
  });
  const path = geoPath(projection);
  return WORLD_FEATURES.flatMap((f) => {
    const d = path(f);
    return d ? [{ key: f.properties.iso3 ?? f.properties.name, ...f.properties, d }] : [];
  });
})();

interface WorldMapProps {
  data: CountryLatest[];
  metric: Metric;
  mode: Mode;
  onSelect?: (iso3: string) => void;
}

export function WorldMap({ data, metric, mode, onSelect }: WorldMapProps) {
  const [hover, setHover] = useState<{ iso3?: string; name: string; x: number; y: number } | null>(
    null,
  );

  const { byIso, level } = useMemo(() => {
    const byIso = new Map(data.map((c) => [c.iso3, metricValue(c, metric, mode)]));
    return { byIso, level: makeHeatLevel([...byIso.values()]) };
  }, [data, metric, mode]);

  const hoverValue = hover?.iso3 ? byIso.get(hover.iso3) : undefined;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Carte du monde colorée selon l'intensité de la métrique choisie. Clique sur un pays pour ouvrir sa fiche."
        className="block h-auto w-full"
        onMouseLeave={() => setHover(null)}
      >
        {SHAPES.map((s) => {
          const hasData = s.iso3 ? byIso.has(s.iso3) : false;
          const l = s.iso3 ? level(byIso.get(s.iso3) ?? null) : -1;
          return (
            <path
              key={s.key}
              d={s.d}
              style={{ fill: l < 0 ? 'var(--surface-2)' : `var(--heat-${l})` }}
              stroke="var(--background)"
              strokeWidth={0.5}
              className={hasData ? 'cursor-pointer transition-opacity hover:opacity-70' : undefined}
              onClick={() => hasData && s.iso3 && onSelect?.(s.iso3)}
              onMouseMove={(e) => {
                const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                if (box)
                  setHover({
                    iso3: s.iso3,
                    name: s.name,
                    x: e.clientX - box.left,
                    y: e.clientY - box.top,
                  });
              }}
            />
          );
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-sm border border-border bg-surface px-2 py-1 text-xs shadow-lg"
          style={{ left: hover.x, top: hover.y - 10 }}
        >
          <span className="font-medium">{hover.name}</span>
          <span className="ml-2 text-muted">
            {hoverValue == null ? 'pas de donnée' : formatNumber(Math.round(hoverValue))}
          </span>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <span>Moins</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="h-2 w-5" style={{ background: `var(--heat-${l})` }} />
        ))}
        <span>Plus</span>
        <span className="ml-2 inline-flex items-center gap-1">
          <span className="h-2 w-5 bg-surface-2" /> pas de donnée
        </span>
      </div>
    </div>
  );
}
