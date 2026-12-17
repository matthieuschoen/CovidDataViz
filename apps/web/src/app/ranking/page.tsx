import { Panel } from '@/components/ui/panel';
import { StateMessage } from '@/components/ui/state-message';

export default function Page() {
  return (
    <Panel title="Classement">
      <StateMessage state="empty" message="À venir" />
    </Panel>
  );
}
