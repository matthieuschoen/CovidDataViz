'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Monde' },
  { href: '/countries', label: 'Pays' },
  { href: '/compare', label: 'Comparer' },
  { href: '/ranking', label: 'Classement' },
] as const;

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border">
      <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-mantrope text-sm font-bold tracking-[0.14em] before:mr-2.5 before:inline-block before:size-2 before:rounded-full before:bg-accent before:shadow-[0_0_10px_var(--accent)]"
        >
          CovidDataViz
        </Link>
        <nav aria-label="Navigation principale" className="flex flex-wrap gap-1 sm:mr-auto">
          {NAV.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-sm px-2.5 py-1 text-xs uppercase tracking-widest transition-colors',
                  active ? 'bg-surface-2 text-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
