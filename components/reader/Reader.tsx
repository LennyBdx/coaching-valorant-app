'use client';

import { useEffect, useRef, useState } from 'react';

export interface ReaderSection { id: string; label: string }

/** Long document with its table of contents: sticky column on desktop, scrolling bar on a phone. */
export function Reader({ sections, children }: { sections: readonly ReaderSection[]; children: React.ReactNode }) {
  const [active, setActive] = useState(sections[0]?.id);
  const bar = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = sections[0]?.id;
      for (const s of sections) {
        const top = document.getElementById(s.id)?.getBoundingClientRect().top;
        if (top !== undefined && (top <= 170 || (atEnd && top < window.innerHeight * 0.6))) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [sections]);

  // Keep the current section visible in the phone bar, without touching the page scroll.
  useEffect(() => {
    const list = bar.current;
    const el = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && el && list.scrollWidth > list.clientWidth) list.scrollTo({ left: el.offsetLeft - 16 });
  }, [active]);

  return (
    <div className="page grid grid-cols-[minmax(0,1fr)] gap-x-12 pb-20 lg:grid-cols-[232px_minmax(0,1fr)]">
      <nav aria-label="On this page" className="sticky top-nav z-30 -mx-4 border-b border-line bg-ground sm:-mx-6 lg:top-[84px] lg:mx-0 lg:max-h-[calc(100dvh-100px)] lg:self-start lg:overflow-y-auto lg:border-0 lg:pt-2">
        <ul ref={bar} className="relative flex gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6 lg:flex-col lg:gap-0.5 lg:px-0 lg:py-0">
          {sections.map(s => {
            const current = s.id === active;
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={current ? 'location' : undefined}
                  className={`flex min-h-9 items-center rounded-ctl px-3 py-1.5 text-[15px] font-medium leading-snug transition-colors duration-150 coarse:min-h-11 ${
                    current ? 'bg-raised text-ink' : 'text-muted hover:bg-panel hover:text-ink'
                  }`}
                >
                  {s.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
