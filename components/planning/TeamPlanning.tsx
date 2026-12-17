'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { useCoach } from '@/components/ui/CoachMode';
import { Confirm } from '@/components/ui/Confirm';
import { Empty, LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { hour, plural } from '@/lib/format';
import { DAYS, HOURS, useAvailability, type AllAvailability } from '@/lib/hooks/useAvailability';

interface Window { day: string; from: number; to: number; names: string[] }

/** Longest stretches with the most players online. */
function bestTimes(all: AllAvailability): { count: number; windows: Window[] } {
  const players = Object.keys(all);
  const at = (day: string, h: number) => players.filter(p => all[p][day]?.includes(h));
  const count = Math.max(0, ...DAYS.flatMap(d => HOURS.map(h => at(d, h).length)));
  if (!count) return { count, windows: [] };

  const windows: Window[] = [];
  for (const day of DAYS) {
    let open: Window | null = null;
    for (const h of HOURS) {
      const names = at(day, h);
      if (names.length === count && open && open.names.join() === names.join()) open.to = h + 1;
      else if (names.length === count) { open = { day, from: h, to: h + 1, names }; windows.push(open); }
      else open = null;
    }
  }
  return { count, windows: windows.sort((a, b) => (b.to - b.from) - (a.to - a.from)).slice(0, 5) };
}

// One green ramp. It skips the middle tones, where neither light nor dark digits would read well.
function cellStyle(ratio: number): React.CSSProperties | undefined {
  if (!ratio) return undefined;
  const dark = ratio > 0.5;
  return {
    backgroundColor: `rgb(107 208 138 / ${dark ? 0.5 + ratio * 0.5 : 0.12 + ratio * 0.6})`,
    color: dark ? '#15171A' : '#F2F3F5',
  };
}

export function TeamPlanning() {
  const { all, status, reload, players, removePlayer } = useAvailability();
  const coach = useCoach();
  const toast = useToast();
  const [only, setOnly] = useState<string | null>(null);
  const [slot, setSlot] = useState<{ day: string; h: number } | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const best = useMemo(() => bestTimes(all), [all]);
  const shown = only && all[only] ? [only] : players;
  const at = (day: string, h: number) => shown.filter(p => all[p][day]?.includes(h));
  const today = DAYS[(new Date().getDay() + 6) % 7];

  const here = slot ? at(slot.day, slot.h) : [];
  const away = slot ? shown.filter(p => !here.includes(p)) : [];

  return (
    <main id="content" className="page py-8 pb-20 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <div>
          <h1 className="title text-4xl sm:text-5xl">Planning</h1>
          <p className="mt-3 text-[17px] text-soft">A normal week, hour by hour. The greener the slot, the more players online.</p>
        </div>
        <Link href="/planning/edit" className="btn btn-md btn-primary"><CalendarPlus size={18} aria-hidden /> Set my availability</Link>
      </div>

      {status === 'error' ? (
        <div className="mt-8"><LoadError onRetry={reload} /></div>
      ) : status === 'loading' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]"><Skeletons count={2} className="h-[480px]" /></div>
      ) : !players.length ? (
        <div className="mt-8">
          <Empty icon={CalendarPlus} title="Nobody has filled in their week" text="Once players add their hours, the best times to play show up here.">
            <Link href="/planning/edit" className="btn btn-md btn-primary">Set my availability</Link>
          </Empty>
        </div>
      ) : (
        <div className="mt-8 grid gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-label="Week" className="min-w-0">
            <div aria-live="polite" className="mb-4 flex min-h-[68px] flex-col justify-center rounded-ctl bg-panel px-4 py-2.5">
              {slot ? (
                <>
                  <p className="font-semibold">{slot.day}, {hour(slot.h)} to {hour(slot.h + 1)}</p>
                  <p className="text-[15px] text-soft">
                    {here.length ? <><span className="text-win">Available:</span> {here.join(', ')}. </> : 'Nobody is available. '}
                    {here.length > 0 && away.length > 0 && <>Missing: {away.join(', ')}.</>}
                  </p>
                </>
              ) : (
                <p className="text-soft">{only ? `Only ${only}'s hours are shown.` : 'Choose a slot to see who is available.'}</p>
              )}
            </div>

            <div className="grid grid-cols-[40px_repeat(7,minmax(0,1fr))] gap-[3px] sm:grid-cols-[52px_repeat(7,minmax(0,1fr))] sm:gap-1">
              <span />
              {DAYS.map(day => (
                <span key={day} className={`pb-1.5 text-center text-sm font-semibold sm:text-[15px] ${day === today ? 'text-ink underline decoration-brand decoration-2 underline-offset-[6px]' : 'text-muted'}`}>
                  {day.slice(0, 3)}{day === today && <span className="sr-only"> (today)</span>}
                </span>
              ))}
              {HOURS.map(h => (
                <div key={h} className="contents">
                  <span className="flex items-center justify-end pr-1.5 text-sm tabular-nums text-muted sm:pr-2.5">{hour(h)}</span>
                  {DAYS.map(day => {
                    const n = at(day, h).length;
                    const current = slot?.day === day && slot.h === h;
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={current}
                        aria-label={`${day} ${hour(h)}, ${plural(n, 'player')} available`}
                        onClick={() => setSlot({ day, h })}
                        onMouseEnter={() => setSlot({ day, h })}
                        onFocus={() => setSlot({ day, h })}
                        style={cellStyle(n / shown.length)}
                        className={`score h-11 rounded-chip text-lg sm:h-10 ${n ? '' : 'bg-panel'} ${current ? 'outline outline-2 outline-offset-1 outline-ink' : ''}`}
                      >
                        {n > 0 && !only ? n : ''}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          <aside className="flex flex-col gap-9">
            <section>
              <h2 className="title text-xl">Best times</h2>
              {best.count < 2 ? (
                <p className="mt-2 text-soft">No two players share an hour yet.</p>
              ) : (
                <>
                  <p className="mt-1 text-muted">{best.count === players.length ? 'Everyone is available' : `${best.count} of ${players.length} players available`}</p>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {best.windows.map(w => (
                      <li key={w.day + w.from}>
                        <button type="button" onClick={() => { setOnly(null); setSlot({ day: w.day, h: w.from }); }} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left hover:text-white">
                          <span className="font-semibold">{w.day}</span>
                          <span className="tabular-nums text-soft">{hour(w.from)} to {hour(w.to)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <section>
              <div className="flex items-center justify-between">
                <h2 className="title text-xl">{plural(players.length, 'player')}</h2>
                {only && <button type="button" onClick={() => setOnly(null)} className="btn btn-sm btn-ghost -mr-3">Show everyone</button>}
              </div>
              <ul className="mt-2 flex flex-col gap-0.5">
                {players.map(p => {
                  const hours = Object.values(all[p]).reduce((n, list) => n + list.length, 0);
                  return (
                    <li key={p} className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-pressed={only === p}
                        onClick={() => setOnly(only === p ? null : p)}
                        className={`flex min-h-11 min-w-0 flex-1 items-center justify-between gap-3 rounded-ctl px-3 text-left transition-colors duration-150 ${only === p ? 'bg-lifted' : 'hover:bg-panel'}`}
                      >
                        <span className="truncate font-medium">{p}</span>
                        <span className="shrink-0 text-[15px] tabular-nums text-muted">{hours} h</span>
                      </button>
                      <button type="button" onClick={() => coach.request(() => setRemoving(p))} aria-label={`Remove ${p}`} className="btn btn-icon btn-ghost text-muted hover:text-loss">
                        <Trash2 size={17} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </aside>
        </div>
      )}

      <Confirm
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={`Remove ${removing ?? ''}?`}
        message="Their hours are deleted from the planning. They can add them again later."
        confirmLabel="Remove player"
        onConfirm={async () => {
          if (!removing) return;
          await removePlayer(removing);
          if (only === removing) setOnly(null);
          toast(`${removing} removed`);
        }}
      />
    </main>
  );
}
