import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Briefing } from '@/components/anti-strat/Briefing';
import { DocHeader } from '@/components/reader/DocHeader';
import { Reader } from '@/components/reader/Reader';
import { antiStrats, getAntiStrat } from '@/lib/data/anti-strats';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return antiStrats.map(a => ({ slug: a.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const strat = getAntiStrat(params.slug);
  return strat ? { title: `${strat.opponent ?? 'Anti-strat'} on ${strat.map}` } : {};
}

export default function AntiStratPage({ params }: Props) {
  const strat = getAntiStrat(params.slug);
  if (!strat) notFound();
  const sections = strat.sections.map((s, i) => ({ id: `topic-${i + 1}`, label: s.title.replace(/^Their /, '') }));

  return (
    <main id="content">
      <DocHeader
        map={strat.map}
        title={strat.opponent ? `${strat.opponent} on ${strat.map}` : `${strat.map} anti-strat`}
        text="How they play, and what to do about it"
        backHref="/anti-strats"
        backLabel="Anti-strats"
      />
      <Reader sections={sections}>
        {strat.sections.map((s, i) => <Briefing key={i} id={`topic-${i + 1}`} section={s} />)}
      </Reader>
    </main>
  );
}
