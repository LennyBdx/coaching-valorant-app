import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StratEdit } from '@/components/strategy/StratScreens';
import { TeamGate } from '@/components/ui/TeamGate';
import { getMapBySlug } from '@/lib/data/maps';

interface Props { params: { map: string; id: string } }

export function generateMetadata({ params }: Props): Metadata {
  const map = getMapBySlug(params.map);
  return map ? { title: `Edit a ${map.name} strat` } : {};
}

export default function Page({ params }: Props) {
  const map = getMapBySlug(params.map);
  if (!map) notFound();
  return <TeamGate><StratEdit key={map.slug} map={map} id={params.id} /></TeamGate>;
}
