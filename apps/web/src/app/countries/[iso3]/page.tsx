import { notFound } from 'next/navigation';
import { CountryDetail } from '@/features/country/country-detail';

export default async function CountryPage({ params }: { params: Promise<{ iso3: string }> }) {
  const { iso3 } = await params;
  if (!/^[A-Za-z]{3}$/.test(iso3)) notFound();
  return <CountryDetail iso3={iso3.toUpperCase()} />;
}
