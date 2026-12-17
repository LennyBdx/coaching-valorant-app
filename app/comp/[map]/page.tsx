import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompoList } from '@/components/comp/CompoScreens';
import { TeamGate } from '@/components/ui/TeamGate';
import { getMapBySlug } from '@/lib/data/maps';

interface Props { params: { map: string } }

export function generateMetadata({ params }: Props): Metadata {
  const map = getMapBySlug(params.map);
  return map ? { title: `${map.name} compos` } : {};
}

export default function Page({ params }: Props) {
  const map = getMapBySlug(params.map);
  if (!map) notFound();
  return <TeamGate><CompoList key={map.slug} map={map} /></TeamGate>;
}
