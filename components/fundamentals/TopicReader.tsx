'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FUNDAMENTALS, type TopicId } from '@/lib/data/fundamentals-nav';

const KEY = 'fundamentals_read';
const GROUPS = Array.from(new Set(FUNDAMENTALS.map(f => f.group)));
const indexOfHash = () => FUNDAMENTALS.findIndex(f => `#${f.id}` === window.location.hash);

/** One topic at a time, with the ones already read remembered on this device. */
export function TopicReader({ topics }: { topics: Record<TopicId, React.ReactNode> }) {
  const [index, setIndex] = useState(0);
  const [read, setRead] = useState<TopicId[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(saved)) setRead(FUNDAMENTALS.map(f => f.id).filter(id => saved.includes(id)));
    } catch { /* nothing saved */ }

    const follow = (scroll: boolean) => {
      const i = Math.max(0, indexOfHash());
      setIndex(i);
      // Once the topic is on screen: the browser cannot scroll to a hidden one by itself.
      if (scroll) requestAnimationFrame(() => {
        const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 61;
        window.scrollTo({ top: y, behavior: 'instant' });
      });
    };
    follow(indexOfHash() > 0);
    const onHash = () => follow(true);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Keep the current topic visible in the phone bar, without touching the page scroll.
  useEffect(() => {
    const list = bar.current;
    const el = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && el && list.scrollWidth > list.clientWidth) list.scrollTo({ left: el.offsetLeft - 16 });
  }, [index]);

  function finish() {
    const next = Array.from(new Set([...read, FUNDAMENTALS[index].id]));
    setRead(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered */ }
  }

  const prev = FUNDAMENTALS[index - 1];
  const next = FUNDAMENTALS[index + 1];

  return (
    <div ref={top} className="page grid grid-cols-[minmax(0,1fr)] gap-x-14 pb-20 lg:grid-cols-[232px_minmax(0,1fr)]">
      <noscript><style>{'[data-topic][hidden]{display:block!important}'}</style></noscript>

      <nav aria-label="Topics" className="sticky top-nav z-30 -mx-4 border-b border-line bg-ground sm:-mx-6 lg:top-[84px] lg:mx-0 lg:max-h-[calc(100dvh-100px)] lg:self-start lg:overflow-y-auto lg:border-0 lg:pb-4">
        <p className="mb-4 hidden text-[15px] text-muted lg:block" aria-live="polite">{read.length === FUNDAMENTALS.length ? 'All topics read' : `${read.length} of ${FUNDAMENTALS.length} topics read`}</p>
        <div ref={bar} className="relative flex gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6 lg:flex-col lg:gap-5 lg:px-0 lg:py-0">
          {GROUPS.map(group => (
            <div key={group} className="contents lg:block">
              <h2 className="mb-1 hidden px-3 text-lg title lg:block">{group}</h2>
              <ul className="flex shrink-0 gap-1 lg:flex-col lg:gap-0.5">
                {FUNDAMENTALS.map((f, i) => f.group === group && (
                  <li key={f.id} className="shrink-0">
                    <a
                      href={`#${f.id}`}
                      aria-current={i === index ? 'page' : undefined}
                      className={`flex min-h-9 items-center gap-2 rounded-ctl px-3 py-1.5 text-[15px] font-medium leading-snug transition-colors duration-150 coarse:min-h-11 ${
                        i === index ? 'bg-raised text-ink' : 'text-muted hover:bg-panel hover:text-ink'
                      }`}
                    >
                      <span className="flex-1">{f.label}</span>
                      {read.includes(f.id) && <Check size={16} className="shrink-0 text-win" aria-label="read" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="min-w-0 pt-7 lg:pt-0">
        {FUNDAMENTALS.map((f, i) => (
          <section key={f.id} id={f.id} data-topic hidden={i !== index} aria-labelledby={`${f.id}-title`}>
            <h2 id={`${f.id}-title`} className="title text-[34px] leading-none sm:text-5xl">{f.label}</h2>
            <p className="mb-9 mt-4 max-w-[34ch] text-[21px] font-medium leading-snug text-ink sm:mb-11 sm:text-2xl">{f.lead}</p>
            {topics[f.id]}
          </section>
        ))}

        <nav aria-label="Previous and next topic" className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {prev ? <a href={`#${prev.id}`} className="btn btn-md btn-ghost -ml-3"><ArrowLeft size={17} aria-hidden /> {prev.label}</a> : <span />}
          {next
            ? <a href={`#${next.id}`} onClick={finish} className="btn btn-md btn-primary">Next: {next.label} <ArrowRight size={17} aria-hidden /></a>
            : <button type="button" onClick={finish} disabled={read.includes(FUNDAMENTALS[index].id)} className="btn btn-md btn-primary"><Check size={17} aria-hidden /> {read.includes(FUNDAMENTALS[index].id) ? 'Read' : 'Mark as read'}</button>}
        </nav>
      </div>
    </div>
  );
}
