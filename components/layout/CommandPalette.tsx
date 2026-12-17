'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Crosshair, MapIcon, Route, Search, type LucideIcon } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { antiStrats } from '@/lib/data/anti-strats';
import { FUNDAMENTALS } from '@/lib/data/fundamentals-nav';
import { MAPS } from '@/lib/data/maps';
import { useStrategies } from '@/lib/hooks/useStrategies';
import { SIDE_LABEL } from '@/lib/format';
import { NAV } from '@/lib/nav';

interface Entry { href: string; label: string; kind: string; icon: LucideIcon }

const STATIC: Entry[] = [
  ...NAV.map(n => ({ href: n.href, label: n.label, kind: 'Page', icon: n.icon })),
  ...MAPS.flatMap(m => [
    { href: `/strategies/${m.slug}`, label: `${m.name} strategies`, kind: 'Map', icon: MapIcon },
    { href: `/comp/${m.slug}`, label: `${m.name} compos`, kind: 'Map', icon: MapIcon },
    { href: `/match-notes/${m.slug}`, label: `${m.name} match notes`, kind: 'Map', icon: MapIcon },
  ]),
  ...antiStrats.map(a => ({ href: `/anti-strats/${a.slug}`, label: `${a.opponent ? `${a.opponent} on ${a.map}` : a.map}`, kind: 'Anti-strat', icon: Crosshair })),
  ...FUNDAMENTALS.map(f => ({ href: `/fundamentals#${f.id}`, label: f.label, kind: 'Fundamentals', icon: BookOpen })),
];

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { strategies } = useStrategies(); // stays empty while the team space is locked
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (!words.length) return STATIC.slice(0, NAV.length);
    const strats = strategies.map(s => ({
      href: `/strategies/${s.mapSlug}/${s.id}`, label: s.name, kind: `${s.mapName}, ${SIDE_LABEL[s.side]?.toLowerCase() ?? ''}`, icon: Route,
    }));
    return [...strats, ...STATIC]
      .filter(e => { const hay = fold(`${e.label} ${e.kind}`); return words.every(w => hay.includes(w)); })
      .slice(0, 12);
  }, [query, strategies]);

  useEffect(() => { setIndex(0); }, [query]);
  useEffect(() => { list.current?.children[index]?.scrollIntoView({ block: 'nearest' }); }, [index]);

  function open(entry?: Entry) {
    if (!entry) return;
    onClose();
    const [path, hash] = entry.href.split('#');
    // Same page: a real hash change, so that the page can follow it.
    if (hash && path === window.location.pathname) window.location.hash = hash;
    else router.push(entry.href);
  }

  return (
    <Dialog open onClose={onClose} title="Search" bare className="!mt-[12dvh] max-w-xl !overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={20} className="shrink-0 text-muted" aria-hidden />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setIndex(i => Math.min(i + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setIndex(i => Math.max(i - 1, 0)); }
            if (e.key === 'Enter') { e.preventDefault(); open(results[index]); }
          }}
          role="combobox"
          aria-expanded
          aria-controls="palette-results"
          aria-activedescendant={results[index] ? `palette-${index}` : undefined}
          aria-label="Search a map, a strat, an opponent"
          placeholder="Search a map, a strat, an opponent"
          className="h-14 w-full bg-transparent text-[17px] text-ink placeholder:text-muted focus-visible:outline-none"
        />
      </div>
      <ul ref={list} id="palette-results" role="listbox" aria-label="Results" className="max-h-[min(55dvh,480px)] overflow-y-auto p-2">
        {results.map((r, i) => (
          <li
            key={r.href}
            id={`palette-${i}`}
            role="option"
            aria-selected={i === index}
            onMouseMove={() => setIndex(i)}
            onClick={() => open(r)}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-ctl px-3 ${i === index ? 'bg-raised' : ''}`}
          >
            <r.icon size={18} className="shrink-0 text-muted" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">{r.label}</span>
            <span className="shrink-0 text-sm text-muted">{r.kind}</span>
          </li>
        ))}
        {!results.length && (
          <li className="px-3 py-8 text-soft">
            Nothing matches. Try a map or an opponent.
          </li>
        )}
      </ul>
    </Dialog>
  );
}
