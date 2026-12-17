import { Panel } from '@/components/ui/panel';
import { StateMessage } from '@/components/ui/state-message';

export default function Page() {
  return (
    <Panel title="Comparer">
      <StateMessage state="empty" message="Coming ..." />
    </Panel>
  );
}
