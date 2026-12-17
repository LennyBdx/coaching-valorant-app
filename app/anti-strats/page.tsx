import type { Metadata } from 'next';
import { AntiStratLibrary } from '@/components/anti-strat/AntiStratLibrary';
import { antiStrats } from '@/lib/data/anti-strats';

export const metadata: Metadata = { title: 'Anti-strats', description: 'Setups and habits of each opponent, map by map.' };

export default function AntiStratsPage() {
  const entries = antiStrats.map(a => ({ slug: a.slug, map: a.map, opponent: a.opponent ?? 'Other', sections: a.sections.length }));
  return (
    <main id="content" className="page py-8 pb-20 sm:py-10 sm:pb-24">
      <h1 className="title text-4xl sm:text-5xl">Anti-strats</h1>
      <p className="mt-3 text-[17px] text-soft">Find the opponent, open the map, come in with a plan.</p>
      <AntiStratLibrary entries={entries} />
    </main>
  );
}
