import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MatchNotes } from '@/components/notes/MatchNotes';
import { TeamGate } from '@/components/ui/TeamGate';
import { getMapBySlug } from '@/lib/data/maps';

interface Props { params: { map: string } }

export function generateMetadata({ params }: Props): Metadata {
  const map = getMapBySlug(params.map);
  return map ? { title: `${map.name} match notes` } : {};
}

export default function Page({ params }: Props) {
  const map = getMapBySlug(params.map);
  if (!map) notFound();
  return <TeamGate><MatchNotes key={map.slug} map={map} /></TeamGate>;
}
