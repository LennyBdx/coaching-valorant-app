import type { Metadata } from 'next';
import { MyAvailability } from '@/components/planning/MyAvailability';
import { TeamGate } from '@/components/ui/TeamGate';

export const metadata: Metadata = { title: 'My availability' };

export default function Page() {
  return <TeamGate><MyAvailability /></TeamGate>;
}
