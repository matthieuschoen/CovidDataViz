import { Suspense } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { StateMessage } from '@/components/ui/state-message';
import { CompareView } from '@/features/compare/compare-view';

export default function ComparePage() {
  return (
    <Reveal>
      <Suspense fallback={<StateMessage state="loading" />}>
        <CompareView />
      </Suspense>
    </Reveal>
  );
}
