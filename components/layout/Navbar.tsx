'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { LockKeyhole, LockKeyholeOpen, Menu, Search, X } from 'lucide-react';
import { useCoach } from '@/components/ui/CoachMode';
import { NAV } from '@/lib/nav';

const CommandPalette = dynamic(() => import('@/components/layout/CommandPalette'), { ssr: false });

function Logo() {
  return (
    <Link href="/" className="flex h-11 shrink-0 items-center gap-2.5 rounded-chip" aria-label="Eden1 Coaching, home">
      <svg viewBox="14 18 72 66" className="h-5 w-auto" aria-hidden><path d="M14 18h26l10 42 10-42h26L50 84Z" fill="#FF4655" /></svg>
      <span className="title text-lg leading-none">Eden1 <span className="font-semibold text-muted">Coaching</span></span>
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const coach = useCoach();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const closeSearch = useCallback(() => setSearch(false), []);

  useEffect(() => { setMenu(false); setSearch(false); }, [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      const typing = el.closest('input, textarea, select, [contenteditable]');
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === 'Escape') setMenu(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const coachLabel = coach.on ? 'Leave coach mode' : 'Coach mode';
  const CoachIcon = coach.on ? LockKeyholeOpen : LockKeyhole;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ground">
      <a href="#content" className="btn btn-md btn-primary absolute left-4 top-2 z-10 -translate-y-20 focus:translate-y-0">Skip to content</a>

      <div className="flex h-nav items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Main" className="ml-4 hidden h-full items-stretch xl:flex">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={`relative flex items-center px-3 text-[15px] font-medium transition-colors duration-150 ${
                isActive(href)
                  ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm after:bg-brand'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setSearch(true)} className="btn btn-sm btn-secondary hidden font-medium text-soft sm:inline-flex">
            <Search size={16} aria-hidden /> Search
            <kbd className="ml-3 rounded border border-edge/60 px-1.5 font-sans text-xs text-muted">/</kbd>
          </button>
          <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="btn btn-icon btn-ghost sm:hidden">
            <Search size={20} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => (coach.on ? coach.leave() : coach.request())}
            aria-pressed={coach.on}
            title={coachLabel}
            className={`btn btn-sm hidden sm:inline-flex ${coach.on ? 'border border-win/40 bg-win/10 text-win hover:bg-win/20' : 'btn-ghost'}`}
          >
            <CoachIcon size={16} aria-hidden /> {coach.on ? 'Coach mode on' : 'Coach mode'}
          </button>
          <button
            type="button"
            onClick={() => setMenu(m => !m)}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            className="btn btn-icon btn-ghost xl:hidden"
          >
            {menu ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      {menu && (
        <nav id="mobile-menu" aria-label="Main" className="fixed inset-x-0 bottom-0 top-nav z-50 overflow-y-auto bg-ground px-4 pb-8 pt-3 sm:px-6 xl:hidden">
          <ul className="mx-auto grid max-w-3xl gap-1 sm:grid-cols-2">
            {NAV.map(({ href, label, hint, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMenu(false)}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className={`flex items-center gap-4 rounded-ctl px-3 py-3 ${isActive(href) ? 'bg-raised' : 'hover:bg-panel'}`}
                >
                  <Icon size={22} className={isActive(href) ? 'text-brand' : 'text-muted'} aria-hidden />
                  <span>
                    <span className="block text-[17px] font-semibold">{label}</span>
                    <span className="block text-sm text-muted">{hint}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => { setMenu(false); if (coach.on) coach.leave(); else coach.request(); }}
            className="btn btn-md btn-secondary mt-5 w-full sm:hidden"
          >
            <CoachIcon size={18} aria-hidden /> {coachLabel}
          </button>
        </nav>
      )}

      {search && <CommandPalette onClose={closeSearch} />}
    </header>
  );
}
