'use client';

import dynamic from 'next/dynamic';
import { StateMessage } from '@/components/ui/state-message';

export const CountryGlobe = dynamic(() => import('./country-globe-canvas'), {
  ssr: false,
  loading: () => <StateMessage state="loading" message="Chargement du globe…" className="p-6" />,
});
