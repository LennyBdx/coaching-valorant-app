'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Confirm } from '@/components/ui/Confirm';
import { LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { hour, plural } from '@/lib/format';
import { DAYS, HOURS, useAvailability, type WeekSlots } from '@/lib/hooks/useAvailability';
import { useLeaveGuard } from '@/lib/hooks/useLeaveGuard';

const NAME_KEY = 'coaching_my_name';

/** Same days, same order, no empty day: two equal weeks give the same string. */
const fingerprint = (w: WeekSlots) => DAYS.map(d => [...(w[d] ?? [])].sort((a, b) => a - b).join()).join('|');

export function MyAvailability() {
  const { all, status, reload, players, setPlayerSlots } = useAvailability();
  const [name, setName] = useState('');
  const [input, setInput] = useState('');
  const [picking, setPicking] = useState(false);

  // The saved week must be known before the grid opens, otherwise saving would erase it.
  useEffect(() => {
    if (status !== 'ready' || name || picking) return;
    const stored = localStorage.getItem(NAME_KEY) ?? '';
    if (players.includes(stored)) setName(stored);
    else setInput(prev => prev || stored);
  }, [status, name, picking, players]);

  function enter(raw: string) {
    const typed = raw.trim();
    if (!typed) return;
    const known = players.find(p => p.toLowerCase() === typed.toLowerCase());
    localStorage.setItem(NAME_KEY, known ?? typed);
    setName(known ?? typed);
  }

  if (name) {
    return (
      <WeekEditor
        key={name}
        name={name}
        saved={all[name] ?? {}}
        onSave={slots => setPlayerSlots(name, slots)}
        onSwitch={() => { setPicking(true); setInput(''); setName(''); }}
      />
    );
  }

  return (
    <main id="content" className="page py-5 sm:py-7">
      <Link href="/planning" className="btn btn-sm btn-ghost -ml-3"><ArrowLeft size={17} aria-hidden /> Planning</Link>
      <div className="mt-6 max-w-lg">
        <h1 className="title text-4xl">My availability</h1>
        {status === 'error' ? <div className="mt-6"><LoadError onRetry={reload} /></div> : status === 'loading' ? (
          <div className="mt-6"><Skeletons count={1} className="h-40" /></div>
        ) : (
          <>
            {players.length > 0 && (
              <section className="mt-6">
                <h2 className="mb-3 font-sans text-base font-semibold text-soft">Who are you?</h2>
                <div className="flex flex-wrap gap-2">
                  {players.map(p => <button key={p} type="button" onClick={() => enter(p)} className="btn btn-md btn-secondary">{p}</button>)}
                </div>
              </section>
            )}
            <form className="mt-7" onSubmit={e => { e.preventDefault(); enter(input); }}>
              <label htmlFor="player" className="mb-2 block font-semibold text-soft">{players.length ? 'Not in the list? Add your name' : 'Your name'}</label>
              <div className="flex gap-2">
                <input id="player" className="field" value={input} maxLength={40} autoComplete="nickname" onChange={e => setInput(e.target.value)} />
                <button type="submit" disabled={!input.trim()} className="btn btn-md btn-primary">Continue</button>
              </div>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

interface EditorProps {
  name: string;
  saved: WeekSlots;
  onSave: (slots: WeekSlots) => Promise<void>;
  onSwitch: () => void;
}

function WeekEditor({ name, saved, onSave, onSwitch }: EditorProps) {
  const router = useRouter();
  const toast = useToast();
  const [slots, setSlots] = useState<WeekSlots>(saved);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const paint = useRef<{ on: boolean; active: boolean; from: string } | null>(null);
  const handled = useRef(false);

  const dirty = fingerprint(slots) !== fingerprint(saved);
  const total = Object.values(slots).reduce((n, list) => n + list.length, 0);
  const has = (day: string, h: number) => !!slots[day]?.includes(h);

  const put = (cells: [string, number][], on: boolean) => setSlots(prev => {
    const next = { ...prev };
    for (const [day, h] of cells) {
      const rest = (next[day] ?? []).filter(x => x !== h);
      next[day] = on ? [...rest, h].sort((a, b) => a - b) : rest;
    }
    return next;
  });
  const toggleAll = (cells: [string, number][]) => put(cells, !cells.every(([d, h]) => has(d, h)));

  useEffect(() => {
    const stop = () => { paint.current = null; };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => { window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
  }, []);

  useLeaveGuard(dirty);

  const parse = (key: string): [string, number] => { const [d, h] = key.split('-'); return [d, Number(h)]; };
  const cellAt = (e: React.PointerEvent) =>
    document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-cell]')?.dataset.cell;

  function onPointerDown(e: React.PointerEvent) {
    handled.current = false;
    const key = cellAt(e);
    if (!key || e.button !== 0) return;
    const [day, h] = parse(key);
    const on = !has(day, h);
    // A finger may be starting a scroll: wait until it crosses into another cell. A mouse paints at once.
    const active = e.pointerType === 'mouse';
    paint.current = { on, active, from: key };
    if (active) { handled.current = true; put([[day, h]], on); }
  }

  function onPointerMove(e: React.PointerEvent) {
    const p = paint.current;
    if (!p) return;
    const key = cellAt(e);
    if (!key || (!p.active && key === p.from)) return;
    if (!p.active) { p.active = true; handled.current = true; put([parse(p.from)], p.on); }
    const [day, h] = parse(key);
    if (has(day, h) !== p.on) put([[day, h]], p.on);
  }

  async function save() {
    setBusy(true);
    try {
      await onSave(Object.fromEntries(Object.entries(slots).filter(([, list]) => list.length)));
      toast('Availability saved');
    } catch {
      toast('Not saved. Check your connection and try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  const guard = (go: () => void) => { if (dirty) setLeaving(() => go); else go(); };

  return (
    <main id="content" className="page py-5 sm:py-7">
      <button type="button" onClick={() => guard(() => router.push('/planning'))} className="btn btn-sm btn-ghost -ml-3"><ArrowLeft size={17} aria-hidden /> Planning</button>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="title text-3xl sm:text-4xl">{name}&apos;s week</h1>
          <p className="mt-2 max-w-read text-soft">Tap the hours you can play, or drag across several. A day or an hour label fills its whole line.</p>
        </div>
        <button type="button" onClick={() => guard(onSwitch)} className="btn btn-sm btn-secondary">Not {name}?</button>
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onDragStart={e => e.preventDefault()}
        className="mt-6 grid touch-pan-y select-none grid-cols-[44px_repeat(7,minmax(0,1fr))] gap-[3px] sm:grid-cols-[60px_repeat(7,minmax(0,1fr))] sm:gap-1"
      >
        <span />
        {DAYS.map(day => (
          <button key={day} type="button" aria-label={`Whole ${day}`} onClick={() => toggleAll(HOURS.map(h => [day, h]))} className="h-10 rounded-chip text-sm font-semibold text-soft hover:bg-raised hover:text-ink sm:text-[15px]">
            {day.slice(0, 3)}
          </button>
        ))}
        {HOURS.map(h => (
          <div key={h} className="contents">
            <button type="button" aria-label={`${hour(h)} every day`} onClick={() => toggleAll(DAYS.map(d => [d, h]))} className="rounded-chip text-sm tabular-nums text-muted hover:bg-raised hover:text-ink">
              {hour(h)}
            </button>
            {DAYS.map(day => {
              const on = has(day, h);
              return (
                <button
                  key={day}
                  type="button"
                  data-cell={`${day}-${h}`}
                  aria-pressed={on}
                  aria-label={`${day} ${hour(h)}`}
                  onClick={e => { if (handled.current && e.detail) handled.current = false; else put([[day, h]], !on); }}
                  className={`grid h-11 place-items-center rounded-chip ${on ? 'bg-win text-ground' : 'bg-panel hover:bg-raised'}`}
                >
                  {on && <Check size={18} strokeWidth={2.5} aria-hidden />}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-3 border-t border-line bg-ground px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <p className="mr-auto min-w-0 text-[15px] leading-tight text-soft">{plural(total, 'hour')}{dirty && <span className="block text-warn sm:ml-3 sm:inline">Not saved yet</span>}</p>
        <button type="button" onClick={() => setSlots({})} disabled={!total} className="btn btn-md btn-ghost">Clear</button>
        <button type="button" onClick={save} disabled={busy || !dirty} className="btn btn-md btn-primary min-w-[96px]">{busy ? 'Saving' : dirty ? 'Save' : 'Saved'}</button>
      </div>

      <Confirm
        open={!!leaving}
        onClose={() => setLeaving(null)}
        title="Leave without saving?"
        message="The hours you just changed will be lost."
        confirmLabel="Leave"
        onConfirm={() => leaving?.()}
      />
    </main>
  );
}
