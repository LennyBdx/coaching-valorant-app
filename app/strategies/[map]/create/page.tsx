import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StratCreate } from '@/components/strategy/StratScreens';
import { TeamGate } from '@/components/ui/TeamGate';
import { getMapBySlug } from '@/lib/data/maps';

interface Props { params: { map: string } }

export function generateMetadata({ params }: Props): Metadata {
  const map = getMapBySlug(params.map);
  return map ? { title: `New strat on ${map.name}` } : {};
}

export default function Page({ params }: Props) {
  const map = getMapBySlug(params.map);
  if (!map) notFound();
  return <TeamGate><StratCreate key={map.slug} map={map} /></TeamGate>;
}
