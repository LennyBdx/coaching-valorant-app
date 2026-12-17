'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getResult, useMatchNotes } from '@/lib/hooks/useMatchNotes';
import { useCompos } from '@/lib/hooks/useCompos';
import { useStrategies } from '@/lib/hooks/useStrategies';
import type { LoadStatus } from '@/lib/hooks/useTeamList';
import { mapSplash } from '@/lib/data/map-art';
import { MAPS } from '@/lib/data/maps';
import { plural } from '@/lib/format';

interface ViewProps {
  base: string;
  title: string;
  intro: string;
  status: LoadStatus;
  describe: (slug: string) => string;
}

function MapIndexView({ base, title, intro, status, describe }: ViewProps) {
  return (
    <main id="content" className="page py-8 sm:py-10">
      <h1 className="title text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-[17px] text-soft">{intro}</p>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {MAPS.map((map, i) => (
          <li key={map.slug} className={i === 0 ? 'col-span-2' : ''}>
            <Link href={`${base}/${map.slug}`} className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-panel p-4 sm:h-52 sm:p-5">
              <Image
                src={mapSplash(map.name)!}
                alt=""
                fill
                priority={i < 4}
                sizes={i === 0 ? '(min-width: 1280px) 660px, 100vw' : '(min-width: 1280px) 330px, (min-width: 768px) 33vw, 50vw'}
                className="object-cover brightness-[.58] transition-[filter,transform] duration-300 group-hover:brightness-[.78] motion-safe:group-hover:scale-[1.03]"
              />
              <span className="title relative text-2xl leading-none sm:text-3xl">{map.name}</span>
              <span className="relative mt-1.5 min-h-6 text-[15px] font-medium text-ink">
                {status === 'ready' ? describe(map.slug) : status === 'error' ? 'Open' : ''}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function StrategiesIndex() {
  const { strategies, status } = useStrategies();
  return (
    <MapIndexView
      base="/strategies" title="Strategies" intro="Choose a map to open its strat book." status={status}
      describe={slug => {
        const n = strategies.filter(s => s.mapSlug === slug).length;
        return n ? plural(n, 'strat') : 'No strat yet';
      }}
    />
  );
}

export function ComposIndex() {
  const { compos, status } = useCompos();
  return (
    <MapIndexView
      base="/comp" title="Compos" intro="Choose a map to see the compos we play on it." status={status}
      describe={slug => {
        const n = compos.filter(c => c.mapSlug === slug).length;
        return n ? plural(n, 'compo') : 'No compo yet';
      }}
    />
  );
}

export function MatchNotesIndex() {
  const { notes, status } = useMatchNotes();
  return (
    <MapIndexView
      base="/match-notes" title="Match notes" intro="Choose a map to see its results and what we wrote about them." status={status}
      describe={slug => {
        const results = notes.filter(n => n.mapSlug === slug).map(getResult);
        if (!results.length) return 'No match yet';
        const wins = results.filter(r => r === 'win').length;
        const losses = results.filter(r => r === 'loss').length;
        return `${plural(wins, 'win')}, ${losses} loss${losses === 1 ? '' : 'es'}`;
      }}
    />
  );
}
