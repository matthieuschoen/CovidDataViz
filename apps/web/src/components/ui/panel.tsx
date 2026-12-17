import { cn } from '@/lib/utils';

interface PanelProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: string;
  hint?: string;
  actions?: React.ReactNode;
}

export function Panel({ title, hint, actions, className, children, ...props }: PanelProps) {
  return (
    <section className={cn('min-w-0 rounded-sm border border-border bg-surface p-4', className)} {...props}>
      {(title || hint || actions) && (
        <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2">
          {title && (
            <h2 className="text-[11px] font-medium uppercase tracking-[0.1em]">{title}</h2>
          )}
          {hint && <span className="text-xs text-muted">{hint}</span>}
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
