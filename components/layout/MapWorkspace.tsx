'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, ClipboardList, Route, Users, X } from 'lucide-react';
import { mapSplash } from '@/lib/data/map-art';
import { MAPS, type ValorantMap } from '@/lib/data/maps';

const SECTIONS = [
  { base: '/strategies', label: 'Strategies', short: 'Strats', icon: Route },
  { base: '/comp', label: 'Compos', short: 'Compos', icon: Users },
  { base: '/match-notes', label: 'Match notes', short: 'Notes', icon: ClipboardList },
];

interface Props {
  map: ValorantMap;
  base: '/strategies' | '/comp' | '/match-notes';
  title: string;
  summary?: string;
  action?: React.ReactNode;
  /** Filters and figures, shown under the map in the left panel. */
  panel?: React.ReactNode;
  children: React.ReactNode;
}

/** Everything the team keeps on one map: change map or section without going back. */
export function MapWorkspace({ map, base, title, summary, action, panel, children }: Props) {
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (!picking) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicking(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [picking]);

  const splash = mapSplash(map.name);

  return (
    <div className="mx-auto grid w-full max-w-[1520px] gap-x-8 gap-y-6 px-4 py-5 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8 lg:py-7">
      <aside aria-label={`${map.name} workspace`} className="flex min-w-0 flex-col gap-3 lg:sticky lg:gap-5 lg:top-[88px] lg:max-h-[calc(100dvh-108px)] lg:self-start lg:overflow-y-auto">
        {picking ? (
          <div className="rounded-panel border border-line bg-panel p-3">
            <div className="mb-2 flex items-center justify-between pl-1">
              <span className="font-semibold">Choose a map</span>
              <button type="button" onClick={() => setPicking(false)} aria-label="Close map list" className="btn btn-icon btn-ghost"><X size={18} aria-hidden /></button>
            </div>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {MAPS.map(m => (
                <li key={m.slug}>
                  <Link
                    href={`${base}/${m.slug}`}
                    onClick={() => setPicking(false)}
                    aria-current={m.slug === map.slug ? 'page' : undefined}
                    className={`group relative flex h-[72px] items-end overflow-hidden rounded-ctl border ${m.slug === map.slug ? 'border-ink' : 'border-transparent hover:border-edge'}`}
                  >
                    <Image src={mapSplash(m.name)!} alt="" fill sizes="140px" className="object-cover brightness-[.6] transition-[filter] duration-150 group-hover:brightness-75" />
                    <span className="title relative px-2 pb-1.5 text-[15px]">{m.name}</span>
                    {m.slug === map.slug && <Check size={16} className="absolute right-1.5 top-1.5" aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="relative flex h-[88px] shrink-0 items-end justify-between overflow-hidden rounded-panel p-3 lg:h-[116px]">
            {splash && <Image src={splash} alt="" fill priority sizes="(min-width: 1024px) 280px, 100vw" className="object-cover brightness-[.55]" />}
            <span className="title relative pl-1 text-[28px] leading-none">{map.name}</span>
            <button type="button" onClick={() => setPicking(true)} className="btn btn-sm btn-secondary relative">
              <ArrowLeftRight size={15} aria-hidden /> Change
            </button>
          </div>
        )}

        <nav aria-label={`${map.name} sections`} className="flex gap-1 rounded-panel border border-line bg-panel p-1.5 lg:flex-col">
          {SECTIONS.map(s => {
            const active = s.base === base;
            return (
              <Link
                key={s.base}
                href={`${s.base}/${map.slug}`}
                aria-current={active ? 'page' : undefined}
                className={`flex h-11 flex-1 items-center justify-center gap-2.5 rounded-ctl px-3 text-[15px] font-semibold transition-colors duration-150 lg:flex-none lg:justify-start ${active ? 'bg-lifted text-ink' : 'text-muted hover:bg-raised hover:text-ink'}`}
              >
                <s.icon size={18} className={`hidden sm:block ${active ? 'text-brand' : ''}`} aria-hidden />
                <span className="lg:hidden">{s.short}</span>
                <span className="hidden lg:inline">{s.label}</span>
              </Link>
            );
          })}
        </nav>

        {panel}
      </aside>

      <main id="content" className="min-w-0">
        <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="title text-[28px] leading-tight sm:text-3xl">{title}</h1>
            {summary && <p className="mt-0.5 text-muted">{summary}</p>}
          </div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}

export function PanelGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft max-lg:sr-only">{title}</h2>
      {children}
    </section>
  );
}
