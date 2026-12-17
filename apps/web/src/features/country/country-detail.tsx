'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StateMessage } from '@/components/ui/state-message';
import { countriesQuery } from '@/lib/queries';
import { CountryGlobe } from './country-globe';
import { CountrySheet } from './country-sheet';

export function CountryDetail({ iso3 }: { iso3: string }) {
  const router = useRouter();
  const { data, isPending, isError } = useQuery(countriesQuery());
  const country = data?.find((c) => c.iso3 === iso3);

  return (
    <div className="flex flex-col gap-3">
      <Link
        href="/countries"
        className="inline-flex w-fit items-center gap-1.5 text-xs uppercase tracking-widest text-muted hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden /> Tous les pays
      </Link>

      {isPending ? (
        <StateMessage state="loading" />
      ) : isError ? (
        <StateMessage state="error" />
      ) : !country ? (
        <StateMessage state="empty" message={`Pays introuvable : ${iso3}`} />
      ) : (
        <div className="grid overflow-hidden rounded-sm border border-border bg-surface lg:grid-cols-[1.3fr_1fr]">
          <div className="relative h-[45vh] lg:h-[calc(100vh-10rem)] lg:min-h-[520px]">
            <CountryGlobe
              iso3={iso3}
              data={data}
              onSelect={(code) => router.push(`/countries/${code}`)}
            />
          </div>
          <div className="border-t border-border lg:border-l lg:border-t-0">
            <CountrySheet key={iso3} country={country} all={data} />
          </div>
        </div>
      )}
    </div>
  );
}
