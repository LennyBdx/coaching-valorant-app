import Image from 'next/image';
import Link from 'next/link';
import { AboutEden } from '@/components/home/AboutEden';
import { antiStrats } from '@/lib/data/anti-strats';
import { FUNDAMENTALS } from '@/lib/data/fundamentals-nav';
import { mapSplash } from '@/lib/data/map-art';
import { MAPS } from '@/lib/data/maps';
import { vodReviews } from '@/lib/data/vod-reviews';
import { plural } from '@/lib/format';
import { NAV } from '@/lib/nav';

const COUNTS: Record<string, string> = {
  '/anti-strats': plural(antiStrats.length, 'file'),
  '/vod-reviews': plural(vodReviews.length, 'debrief'),
  '/fundamentals': plural(FUNDAMENTALS.length, 'topic'),
};

export default function HomePage() {
  return (
    <>
      <main id="content">
        <section className="relative isolate flex min-h-[440px] items-end overflow-hidden sm:min-h-[520px]">
          <Image src={mapSplash('ascent')!} alt="" fill priority sizes="100vw" className="-z-10 object-cover brightness-[.45]" />
          <div className="page pb-10 pt-24 sm:pb-14">
            <h1 className="title max-w-[14ch] text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Eden1 Coaching Hub</h1>
            <p className="mt-4 max-w-[46ch] text-lg font-medium text-ink">Strats, compos, anti-strats and debriefs. All the team&apos;s work in one place.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/strategies" className="btn btn-md btn-primary">Open the strat book</Link>
              <Link href="/anti-strats" className="btn btn-md btn-secondary">Prepare an opponent</Link>
              <a href="#eden1" className="btn btn-md btn-ghost !text-ink">Who is Eden1?</a>
            </div>
          </div>
        </section>

        <section className="page py-12 sm:py-16">
          <h2 className="title text-3xl">Pick a map</h2>
          <p className="mt-2 text-soft">Its strats, compos and match notes open side by side.</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {MAPS.map((m, i) => (
              <li key={m.slug} className={i === 0 ? 'max-sm:col-span-2' : ''}>
                <Link href={`/strategies/${m.slug}`} className="group relative flex h-28 items-end overflow-hidden rounded-panel p-3.5 sm:h-36 lg:h-52">
                  <Image src={mapSplash(m.name)!} alt="" fill sizes="(min-width: 1024px) 400px, 50vw" className="object-cover brightness-[.6] transition-[filter,transform] duration-300 group-hover:brightness-[.85] motion-safe:group-hover:scale-[1.04]" />
                  <span className="title relative text-xl leading-none">{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="page pb-14 sm:pb-20">
          <h2 className="title text-3xl">Everything in the hub</h2>
          <ul className="mt-5 grid border-t border-line md:grid-cols-2 md:gap-x-12">
            {NAV.map(({ href, label, hint, icon: Icon }) => (
              <li key={href} className="border-b border-line">
                <Link href={href} className="group flex min-h-[76px] items-center gap-4 py-3">
                  <Icon size={22} className="shrink-0 text-muted transition-colors duration-150 group-hover:text-brand" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="title block text-lg leading-tight">{label}</span>
                    <span className="block text-[15px] text-muted">{hint}</span>
                  </span>
                  {COUNTS[href] && <span className="shrink-0 text-[15px] text-soft">{COUNTS[href]}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <AboutEden />
      </main>
      <footer className="page py-7 text-[15px] text-muted">Eden1 Coaching Hub, by Eden1</footer>
    </>
  );
}
