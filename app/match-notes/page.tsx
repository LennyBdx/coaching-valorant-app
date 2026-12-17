import type { Metadata } from 'next';
import { MatchNotesIndex } from '@/components/layout/MapIndex';
import { TeamGate } from '@/components/ui/TeamGate';

export const metadata: Metadata = { title: 'Match notes', description: 'Results and notes, map by map.' };

export default function Page() {
  return <TeamGate><MatchNotesIndex /></TeamGate>;
}
