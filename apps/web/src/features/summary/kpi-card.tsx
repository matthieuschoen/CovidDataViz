import { AnimatedNumber } from '@/components/motion/animated-number';
import { formatNumber } from '@/lib/format';

interface KpiCardProps {
  label: string;
  value: number;
}

export function KpiCard({ label, value }: KpiCardProps) {
  return (
    <div className="flex flex-col border-l-2 border-accent py-1 pl-3">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted">{label}</span>
      <span className="text-2xl font-medium" title={formatNumber(value)}>
        <AnimatedNumber value={value} />
      </span>
    </div>
  );
}
