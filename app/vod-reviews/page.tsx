import type { Metadata } from 'next';
import { VodLibrary, type VodEntry, type VodTeam } from '@/components/vod/VodLibrary';
import { vodReviews } from '@/lib/data/vod-reviews';
import type { VodReview } from '@/lib/types';

export const metadata: Metadata = { title: 'VOD reviews', description: 'Round-by-round debriefs of our matches.' };

function toEntry(v: VodReview): VodEntry {
  const rounds = v.phases.flatMap(p => p.rounds);
  return {
    slug: v.slug,
    map: v.map,
    date: v.date,
    rounds: rounds.length,
    good: rounds.filter(r => r.tag.type === 'nice').length,
    fix: rounds.filter(r => r.tag.type === 'warn').length,
  };
}

const teams: VodTeam[] = [
  { name: 'ROZ', reviews: vodReviews.filter(v => v.team === 'ROZ').map(toEntry) },
  { name: 'EVERLASTING', reviews: vodReviews.filter(v => !v.tournament && !v.team).map(toEntry) },
  { name: 'RCS', reviews: vodReviews.filter(v => v.tournament === 'RCS').map(toEntry) },
];

export default function VodReviewsPage() {
  return (
    <main id="content" className="page py-8 pb-20 sm:py-10 sm:pb-24">
      <h1 className="title text-4xl sm:text-5xl">VOD reviews</h1>
      <p className="mt-3 text-[17px] text-soft">Round-by-round debriefs. Each team opens its own with its code.</p>
      <VodLibrary teams={teams} />
    </main>
  );
}
