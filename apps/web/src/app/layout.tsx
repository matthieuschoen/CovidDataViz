import type { Metadata } from 'next';
import { AppHeader } from '@/components/layout/app-header';
import { Providers } from '@/components/providers/providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'CovidDataViz',
  description: 'Tableau de bord mondial des données Covid-19',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>
          <AppHeader />
          <main className="w-full px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
