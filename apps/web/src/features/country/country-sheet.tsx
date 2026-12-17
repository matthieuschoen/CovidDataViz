'use client';

import type { CountryLatest } from '@covid/shared';
import { motion } from 'motion/react';
import { AnimatedNumber } from '@/components/motion/animated-number';
import { EvolutionChart } from '@/features/charts/evolution-chart';
import { countryName } from '@/lib/country-name';
import { formatDate, formatNumber } from '@/lib/format';
import { flagEmoji } from '@/lib/world';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
};
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <motion.div variants={item} className="flex flex-col border-l-2 border-accent py-1 pl-3">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted">{label}</span>
      <span className="text-xl font-medium">{children}</span>
    </motion.div>
  );
}

export function CountrySheet({ country, all }: { country: CountryLatest; all: CountryLatest[] }) {
  const rank =
    [...all].sort((a, b) => b.confirmed - a.confirmed).findIndex((c) => c.iso3 === country.iso3) +
    1;
  const per100k = country.population ? (country.confirmed / country.population) * 100_000 : null;
  const fatality = country.confirmed > 0 ? (country.deaths / country.confirmed) * 100 : null;

  return (
    <div className="flex flex-col gap-5 p-5">
      <header className="pr-10">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted">
          Fiche pays · {country.iso3}
        </p>
        <h2 className="text-3xl font-bold">
          <span aria-hidden className="mr-3">
            {flagEmoji(country.iso3)}
          </span>
          {countryName(country.iso3, country.name)}
        </h2>
        <p className="mt-1 text-xs text-muted">
          n°{rank} sur {all.length} pays en cas cumulés · données au {formatDate(country.date)}
        </p>
      </header>

      <motion.dl
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-4"
      >
        <Stat label="Cas cumulés">
          <dd>
            <AnimatedNumber value={country.confirmed} />
          </dd>
        </Stat>
        <Stat label="Décès cumulés">
          <dd>
            <AnimatedNumber value={country.deaths} />
          </dd>
        </Stat>
        <Stat label="Nouveaux cas (jour)">
          <dd>
            <AnimatedNumber value={country.newConfirmed} format={formatNumber} />
          </dd>
        </Stat>
        <Stat label="Nouveaux décès (jour)">
          <dd>
            <AnimatedNumber value={country.newDeaths} format={formatNumber} />
          </dd>
        </Stat>
        <Stat label="Cas pour 100 000 hab.">
          <dd>
            {per100k === null ? (
              '—'
            ) : (
              <AnimatedNumber value={per100k} format={(n) => formatNumber(Math.round(n))} />
            )}
          </dd>
        </Stat>
        <Stat label="Létalité apparente">
          <dd>
            {fatality === null ? (
              '—'
            ) : (
              <AnimatedNumber
                value={fatality}
                format={(n) => `${n.toFixed(2).replace('.', ',')} %`}
              />
            )}
          </dd>
        </Stat>
        <Stat label="Population">
          <dd>{country.population ? formatNumber(country.population) : '—'}</dd>
        </Stat>
      </motion.dl>

      <EvolutionChart key={country.iso3} country={country.iso3} />
    </div>
  );
}
