import { cn } from '@/lib/utils';

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-sm border border-border">
      {(Object.keys(options) as T[]).map((key) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={key === value}
          onClick={() => onChange(key)}
          className={cn(
            'whitespace-nowrap px-2.5 py-1 text-[11px] uppercase tracking-wider transition-colors',
            key === value ? 'bg-surface-2 text-foreground' : 'text-muted hover:text-foreground',
          )}
        >
          {options[key]}
        </button>
      ))}
    </div>
  );
}
