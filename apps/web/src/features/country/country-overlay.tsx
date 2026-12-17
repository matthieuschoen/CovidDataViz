'use client';

import type { CountryLatest } from '@covid/shared';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { countryName } from '@/lib/country-name';
import { CountryGlobe } from './country-globe';
import { CountrySheet } from './country-sheet';

interface CountryOverlayProps {
  iso3: string | null;
  data: CountryLatest[];
  onClose: () => void;
  onSelect: (iso3: string) => void;
}

export function CountryOverlay({ iso3, data, onClose, onSelect }: CountryOverlayProps) {
  const country = iso3 ? data.find((c) => c.iso3 === iso3) : undefined;

  return (
    <Dialog.Root open={iso3 !== null} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {country && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-50 overflow-hidden border-border bg-surface lg:inset-6 lg:rounded-sm lg:border"
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Dialog.Title className="sr-only">
                  Fiche pays : {countryName(country.iso3, country.name)}
                </Dialog.Title>
                <Dialog.Close
                  aria-label="Fermer la fiche"
                  className="absolute right-3 top-3 z-20 inline-flex size-8 items-center justify-center rounded-sm border border-border bg-surface text-muted transition-colors hover:text-foreground"
                >
                  <X className="size-4" />
                </Dialog.Close>

                <div className="grid h-full grid-rows-[40%_1fr] lg:grid-cols-[1.3fr_1fr] lg:grid-rows-1">
                  <div className="relative min-h-0 overflow-hidden">
                    <CountryGlobe iso3={country.iso3} data={data} onSelect={onSelect} />
                  </div>
                  <aside className="min-h-0 overflow-y-auto border-t border-border lg:border-l lg:border-t-0">
                    <CountrySheet key={country.iso3} country={country} all={data} />
                  </aside>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
