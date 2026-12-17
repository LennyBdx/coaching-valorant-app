'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SearchX } from 'lucide-react';
import { Chip } from '@/components/ui/Segmented';
import { Empty } from '@/components/ui/States';
import { mapSplash } from '@/lib/data/map-art';
import { plural } from '@/lib/format';

export interface AntiStratEntry { slug: string; map: string; opponent: string; sections: number }

/** Grouped by opponent: the first thing known before a match. */
export function AntiStratLibrary({ entries }: { entries: AntiStratEntry[] }) {
  const [map, setMap] = useState<string | null>(null);
  const maps = Array.from(new Set(entries.map(e => e.map))).sort();
  const opponents = Array.from(new Set(entries.map(e => e.opponent)));
  const groups = opponents
    .map(o => ({ opponent: o, list: entries.filter(e => e.opponent === o && (!map || e.map === map)) }))
    .filter(g => g.list.length);

  return (
    <>
      <div role="group" aria-label="Filter by map" className="mt-7 flex flex-wrap gap-1.5">
        <Chip active={!map} onClick={() => setMap(null)}>All maps</Chip>
        {maps.map(m => <Chip key={m} active={map === m} onClick={() => setMap(map === m ? null : m)}>{m}</Chip>)}
      </div>

      <div className="mt-8 flex flex-col gap-10">
        {groups.map(g => (
          <section key={g.opponent} className="grid gap-x-8 gap-y-4 border-t border-line pt-6 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div>
              <h2 className="title text-2xl">{g.opponent}</h2>
              <p className="mt-1 text-muted">{plural(g.list.length, 'map')} studied</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {g.list.map(e => {
                const splash = mapSplash(e.map);
                return (
                  <li key={e.slug}>
                    <Link href={`/anti-strats/${e.slug}`} aria-label={`${e.opponent} on ${e.map}`} className="group relative flex h-36 flex-col justify-end overflow-hidden rounded-panel bg-panel p-4 sm:h-44">
                      {splash && <Image src={splash} alt="" fill sizes="(min-width: 768px) 330px, 50vw" className="object-cover brightness-[.55] transition-[filter,transform] duration-300 group-hover:brightness-[.75] motion-safe:group-hover:scale-[1.03]" />}
                      <span className="title relative text-2xl leading-none">{e.map}</span>
                      <span className="relative mt-1.5 text-[15px] font-medium">{plural(e.sections, 'topic')}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!groups.length && <Empty icon={SearchX} title="No anti-strat on this map" />}
      </div>
    </>
  );
}
