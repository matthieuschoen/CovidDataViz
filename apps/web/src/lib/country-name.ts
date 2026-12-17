import isoCountries from 'i18n-iso-countries';
import fr from 'i18n-iso-countries/langs/fr.json';

isoCountries.registerLocale(fr);

export function countryName(iso3: string, fallback: string): string {
  return isoCountries.getName(iso3, 'fr') ?? fallback;
}
