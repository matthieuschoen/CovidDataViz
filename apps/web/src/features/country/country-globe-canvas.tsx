'use client';

import type { CountryLatest } from '@covid/shared';
import { geoCentroid } from 'd3-geo';
import { useTheme } from 'next-themes';
import { useEffect, useMemo, useRef, useState } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { MeshPhongMaterial } from 'three';
import { makeHeatLevel, metricValue } from '@/lib/metrics';
import { WORLD_FEATURES, type WorldFeature } from '@/lib/world';

interface Palette {
  heat: string[];
  empty: string;
  accent: string;
  selected: string;
  surface: string;
  border: string;
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    heat: [0, 1, 2, 3, 4].map((i) => v(`--heat-${i}`)),
    empty: v('--surface-2'),
    accent: v('--accent'),
    selected: v('--foreground'),
    surface: v('--surface'),
    border: v('--border'),
  };
}

interface Props {
  iso3: string;
  data: CountryLatest[];
  onSelect?: (iso3: string) => void;
}

export default function CountryGlobeCanvas({ iso3, data, onSelect }: Props) {
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);
  const [palette, setPalette] = useState<Palette | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => setPalette(readPalette()), [resolvedTheme]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const material = useMemo(
    () =>
      palette
        ? new MeshPhongMaterial({ color: palette.surface, emissive: palette.surface, shininess: 0 })
        : undefined,
    [palette],
  );

  const level = useMemo(() => {
    const byIso = new Map(data.map((c) => [c.iso3, metricValue(c, 'confirmed', 'per100k')]));
    const heat = makeHeatLevel([...byIso.values()]);
    return (code?: string) => (code ? heat(byIso.get(code) ?? null) : -1);
  }, [data]);

  useEffect(() => {
    const target = WORLD_FEATURES.find((f) => f.properties.iso3 === iso3);
    if (!target || !globe.current) return;
    const [lng, lat] = geoCentroid(target);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    globe.current.pointOfView({ lat, lng, altitude: 1.7 }, reduce ? 0 : 1400);
  }, [iso3, ready]);

  const colorOf = (f: WorldFeature) => {
    if (!palette) return '#000';
    if (f.properties.iso3 === iso3) return palette.selected;
    const l = level(f.properties.iso3);
    return l < 0 ? palette.empty : (palette.heat[l] ?? palette.empty);
  };

  return (
    <div ref={box} className="absolute inset-0">
      {palette && size.width > 0 && (
        <Globe
          ref={globe}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          atmosphereColor={palette.accent}
          atmosphereAltitude={0.16}
          polygonsData={WORLD_FEATURES}
          polygonCapColor={(f) => colorOf(f as WorldFeature)}
          polygonSideColor={() => 'rgba(0,0,0,0.25)'}
          polygonStrokeColor={() => palette.border}
          polygonAltitude={(f) => ((f as WorldFeature).properties.iso3 === iso3 ? 0.07 : 0.008)}
          polygonsTransitionDuration={500}
          polygonLabel={(f) => (f as WorldFeature).properties.name}
          onPolygonClick={(f) => {
            const code = (f as WorldFeature).properties.iso3;
            if (code && data.some((c) => c.iso3 === code)) onSelect?.(code);
          }}
          globeMaterial={material}
          onGlobeReady={() => {
            setReady(true);
            const controls = globe.current?.controls();
            if (controls) {
              controls.enableZoom = false;
              controls.autoRotate = false;
            }
          }}
        />
      )}
    </div>
  );
}
