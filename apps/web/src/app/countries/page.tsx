import { Reveal } from '@/components/motion/reveal';
import { CountriesTable } from '@/features/country/countries-table';

export default function CountriesPage() {
  return (
    <Reveal>
      <CountriesTable />
    </Reveal>
  );
}
