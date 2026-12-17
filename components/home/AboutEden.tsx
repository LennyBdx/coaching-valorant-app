import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { antiStrats } from '@/lib/data/anti-strats';
import { FUNDAMENTALS } from '@/lib/data/fundamentals-nav';
import { mapSplash } from '@/lib/data/map-art';
import { vodReviews } from '@/lib/data/vod-reviews';

/** In order. Only real results: nothing is rounded up. */
const CAREER = [
  { result: '2 years', where: 'IGL player', detail: 'In-game leader before moving into coaching', when: '2024 to 2025' },
  { result: 'Top 8', where: 'Everlasting', detail: 'Game Changers EMEA, Cash Cup March', when: '2026, EMEA' },
  { result: 'Promo prep', where: 'Twisted Saints X', detail: 'Preparation for promotion and relegation', when: '2026, EMEA' },
  { result: 'Top 5–6', where: 'ROZ', detail: 'Game Changers SEA, Split 2 Main Event', when: '2026, APAC' },
];

const METHOD = [
  { title: 'Before the match', text: 'I study the opponent on each map: their setups, their habits, and the plan to beat them.', proof: `${antiStrats.length} anti-strats in this hub` },
  { title: 'During the round', text: 'Everyone calls, everyone trades. The team has one clear plan for each moment of the round.', proof: `${FUNDAMENTALS.length} fundamentals written down` },
  { title: 'After the match', text: 'We go through the game round by round and leave with the points to fix.', proof: `${vodReviews.length} full debriefs` },
];

export function AboutEden() {
  return (
    <section id="eden1" aria-labelledby="eden1-title" className="relative isolate overflow-hidden bg-panel">
      <div className="relative">
        <Image src={mapSplash('lotus')!} alt="" fill sizes="100vw" className="-z-10 object-cover brightness-[.34]" />
        <div className="page grid gap-x-16 gap-y-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <h2 id="eden1-title" className="title text-[84px] leading-[.86] tracking-[-0.03em] sm:text-[132px] lg:text-[168px]">Eden1</h2>
            <p className="title mt-7 max-w-[24ch] text-[28px] leading-[1.15] sm:text-4xl">I called the rounds as an IGL. Now I coach teams in Valorant Game Changers.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="https://x.com/Edenn_FPS" target="_blank" rel="noopener noreferrer" className="btn btn-md btn-primary">Contact me on X <ArrowUpRight size={17} aria-hidden /></a>
              <a href="https://www.vlr.gg/player/4604/eden1" target="_blank" rel="noopener noreferrer" className="btn btn-md btn-secondary">VLR.gg profile <ArrowUpRight size={17} aria-hidden /></a>
            </div>
          </div>
          <dl className="flex flex-col gap-7">
            {METHOD.map(m => (
              <div key={m.title}>
                <dt className="title text-[22px] leading-tight">{m.title}</dt>
                <dd className="mt-1.5 max-w-[46ch] text-[17px] leading-relaxed text-ink">{m.text} <span className="font-semibold">{m.proof}.</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ol className="page grid sm:grid-cols-2 lg:grid-cols-4">
        {CAREER.map(c => (
          <li key={c.where} className="border-line py-6 max-sm:border-t max-sm:first:border-t-0 sm:py-9 lg:border-l lg:px-7 lg:first:border-l-0 lg:first:pl-0">
            <p className="title whitespace-nowrap text-[42px] leading-none sm:text-5xl">{c.result}</p>
            <p className="mt-3.5 text-lg font-semibold leading-tight">{c.where}</p>
            <p className="mt-1 text-soft">{c.detail}</p>
            <p className="mt-1 text-[15px] text-muted">{c.when}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
