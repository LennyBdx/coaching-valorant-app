import type { Metadata } from 'next';
import { TeamPlanning } from '@/components/planning/TeamPlanning';
import { TeamGate } from '@/components/ui/TeamGate';

export const metadata: Metadata = { title: 'Planning', description: 'When the whole team is available.' };

export default function Page() {
  return <TeamGate><TeamPlanning /></TeamGate>;
}
