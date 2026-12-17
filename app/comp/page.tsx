import type { Metadata } from 'next';
import { ComposIndex } from '@/components/layout/MapIndex';
import { TeamGate } from '@/components/ui/TeamGate';

export const metadata: Metadata = { title: 'Compos', description: 'The five agents we play on each map.' };

export default function Page() {
  return <TeamGate><ComposIndex /></TeamGate>;
}
