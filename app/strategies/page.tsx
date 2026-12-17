import type { Metadata } from 'next';
import { StrategiesIndex } from '@/components/layout/MapIndex';
import { TeamGate } from '@/components/ui/TeamGate';

export const metadata: Metadata = { title: 'Strategies', description: 'The team strat book, map by map.' };

export default function Page() {
  return <TeamGate><StrategiesIndex /></TeamGate>;
}
