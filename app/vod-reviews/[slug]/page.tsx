import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocHeader } from '@/components/reader/DocHeader';
import { Debrief } from '@/components/vod/Debrief';
import { getVodReview, vodReviews } from '@/lib/data/vod-reviews';
import { plural } from '@/lib/format';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return vodReviews.map(v => ({ slug: v.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const vod = getVodReview(params.slug);
  return vod ? { title: `${vod.map} debrief${vod.date ? `, ${vod.date}` : ''}` } : {};
}

export default function VodReviewPage({ params }: Props) {
  const vod = getVodReview(params.slug);
  if (!vod) notFound();
  const rounds = vod.phases.reduce((n, p) => n + p.rounds.length, 0);

  return (
    <main id="content">
      <DocHeader
        map={vod.map}
        title={`${vod.map} debrief`}
        text={[vod.date, vod.tournament ?? vod.team, `${plural(rounds, 'round')} reviewed`].filter(Boolean).join(', ')}
        backHref="/vod-reviews"
        backLabel="VOD reviews"
      />
      <Debrief phases={vod.phases} />
    </main>
  );
}
