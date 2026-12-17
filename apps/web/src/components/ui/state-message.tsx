import { AlertTriangle, Inbox, Loader } from 'lucide-react';
import { cn } from '@/lib/utils';

const states = {
  loading: { Icon: Loader, label: 'Chargement…', tone: 'text-muted', spin: true },
  empty: { Icon: Inbox, label: 'Aucune donnée', tone: 'text-muted', spin: false },
  error: { Icon: AlertTriangle, label: 'Impossible de charger les données', tone: 'text-critical', spin: false },
} as const;

interface StateMessageProps {
  state: keyof typeof states;
  message?: string;
  className?: string;
}

export function StateMessage({ state, message, className }: StateMessageProps) {
  const { Icon, label, tone, spin } = states[state];
  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      className={cn('flex items-center gap-2 py-6 text-xs', tone, className)}
    >
      <Icon className={cn('size-4', spin && 'animate-spin')} aria-hidden />
      <span>{message ?? label}</span>
    </div>
  );
}
