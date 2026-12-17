import { Reveal } from '@/components/motion/reveal';
import { Panel } from '@/components/ui/panel';
import { EvolutionChart } from '@/features/charts/evolution-chart';
import { WorldOverview } from '@/features/dashboard/world-overview';
import { KpiGrid } from '@/features/summary/kpi-grid';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      <Reveal>
        <Panel title="Monde" hint="cumul, dernière date">
          <KpiGrid />
        </Panel>
      </Reveal>
      <Reveal delay={0.1}>
        <WorldOverview />
      </Reveal>
      <Reveal delay={0.2}>
        <EvolutionChart />
      </Reveal>
    </div>
  );
}
