'use client';

import { useState } from 'react';
import { ClipboardList, Minus, Pencil, Plus, SearchX, Trash2 } from 'lucide-react';
import { MapWorkspace, PanelGroup } from '@/components/layout/MapWorkspace';
import { useCoach } from '@/components/ui/CoachMode';
import { Confirm } from '@/components/ui/Confirm';
import { Dialog } from '@/components/ui/Dialog';
import { Segmented } from '@/components/ui/Segmented';
import { Empty, LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import type { ValorantMap } from '@/lib/data/maps';
import { plural, shortDate, todayLocal } from '@/lib/format';
import { getResult, useMatchNotes, type MatchInput, type Result } from '@/lib/hooks/useMatchNotes';
import type { MatchNote } from '@/lib/types';

const RESULT: Record<Result, { label: string; text: string; badge: string }> = {
  win:  { label: 'Win',  text: 'text-win',  badge: 'bg-win/15 text-win' },
  loss: { label: 'Loss', text: 'text-loss', badge: 'bg-loss/15 text-loss' },
  draw: { label: 'Draw', text: 'text-warn', badge: 'bg-warn/15 text-warn' },
};

const average = (list: number[]) => (list.length ? (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1) : '0');

export function MatchNotes({ map }: { map: ValorantMap }) {
  const coach = useCoach();
  const toast = useToast();
  const { notes, status, reload, add, update, remove } = useMatchNotes(map.slug);
  const [filter, setFilter] = useState<'all' | Result>('all');
  const [editing, setEditing] = useState<MatchNote | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<MatchNote | null>(null);

  const sorted = [...notes].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const shown = sorted.filter(n => filter === 'all' || getResult(n) === filter);
  const count = (r: Result) => notes.filter(n => getResult(n) === r).length;
  const wins = count('win');
  const losses = count('loss');
  const draws = count('draw');
  const openForm = () => coach.request(() => setEditing('new'));

  return (
    <MapWorkspace
      map={map}
      base="/match-notes"
      title="Match notes"
      summary={status === 'ready' && notes.length ? plural(notes.length, 'match').replace('matchs', 'matches') : undefined}
      action={<button type="button" onClick={openForm} className="btn btn-md btn-primary"><Plus size={18} aria-hidden /> Add a result</button>}
      panel={notes.length > 0 && (
        <PanelGroup title="Show">
          <Segmented
            label="Result"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'win', label: 'Wins', tone: 'text-win' },
              { value: 'loss', label: 'Losses', tone: 'text-loss' },
              ...(draws ? [{ value: 'draw' as const, label: 'Draws', tone: 'text-warn' }] : []),
            ]}
          />
        </PanelGroup>
      )}
    >
      {status === 'error' ? <LoadError onRetry={reload} /> : status === 'loading' ? (
        <div className="flex flex-col gap-3"><Skeletons count={4} className="h-24" /></div>
      ) : !notes.length ? (
        <Empty icon={ClipboardList} title={`No result on ${map.name} yet`} text="Add the score and what to remember after each match.">
          <button type="button" onClick={openForm} className="btn btn-md btn-secondary"><Plus size={18} aria-hidden /> Add a result</button>
        </Empty>
      ) : (
        <>
          <dl className="mb-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-panel bg-panel px-5 py-4 sm:flex sm:flex-wrap sm:gap-x-10">
            <Figure label="Win rate" value={`${Math.round((wins / notes.length) * 100)}%`} />
            <Figure label="Record" value={`${wins}–${losses}${draws ? `–${draws}` : ''}`} />
            <Figure label="Attack rounds per match" value={average(notes.map(n => n.atkScore))} tone="text-atk" />
            <Figure label="Defense rounds per match" value={average(notes.map(n => n.defScore))} tone="text-def" />
          </dl>

          {!shown.length ? (
            <Empty icon={SearchX} title={`No ${filter} on ${map.name}`}>
              <button type="button" onClick={() => setFilter('all')} className="btn btn-md btn-secondary">Show all results</button>
            </Empty>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {shown.map(n => {
                const r = RESULT[getResult(n)];
                return (
                  <li key={n.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-4 sm:gap-x-6">
                    <div className="w-[92px] sm:w-[104px]">
                      <p className={`score text-[32px] leading-none ${r.text}`}>{n.atkScore + n.defScore}<span className="text-muted">–{n.oppScore}</span></p>
                      <span className={`mt-2 inline-flex h-6 items-center rounded-chip px-2 text-sm font-semibold ${r.badge}`}>{r.label}</span>
                    </div>
                    <div className="min-w-0">
                      <h2 className="title text-lg leading-snug">vs {n.opponent}</h2>
                      <p className="mt-0.5 text-[15px] text-muted">
                        {shortDate(n.date)}. <span className="whitespace-nowrap"><span className="text-atk">{n.atkScore} on attack</span>, <span className="text-def">{n.defScore} on defense</span></span>
                      </p>
                      {n.notes && <p className="mt-2.5 max-w-read whitespace-pre-wrap text-soft">{n.notes}</p>}
                    </div>
                    <div className="flex max-sm:flex-col">
                      <button type="button" onClick={() => coach.request(() => setEditing(n))} aria-label={`Edit the match vs ${n.opponent}`} title="Edit" className="btn btn-icon btn-ghost text-muted"><Pencil size={16} aria-hidden /></button>
                      <button type="button" onClick={() => coach.request(() => setToDelete(n))} aria-label={`Delete the match vs ${n.opponent}`} title="Delete" className="btn btn-icon btn-ghost text-muted hover:!text-loss"><Trash2 size={16} aria-hidden /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? `New result on ${map.name}` : 'Edit result'} className="max-w-lg">
        <MatchForm
          initial={editing && editing !== 'new' ? editing : null}
          onCancel={() => setEditing(null)}
          onSubmit={async input => {
            if (editing === 'new') await add(map, input);
            else if (editing) await update(editing.id, input);
            setEditing(null);
            toast('Result saved');
          }}
        />
      </Dialog>

      <Confirm
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this result?"
        message={`The match against ${toDelete?.opponent} and its notes will be deleted. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (toDelete) { await remove(toDelete.id); toast('Result deleted'); } }}
      />
    </MapWorkspace>
  );
}

function Figure({ label, value, tone = '' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-sm text-muted">{label}</dt>
      <dd className={`score text-[28px] leading-none ${tone}`}>{value}</dd>
    </div>
  );
}

function MatchForm({ initial, onSubmit, onCancel }: { initial: MatchNote | null; onSubmit: (n: MatchInput) => Promise<void>; onCancel: () => void }) {
  const [form, setForm] = useState<MatchInput>(() => initial
    ? { date: initial.date, opponent: initial.opponent, atkScore: initial.atkScore, defScore: initial.defScore, oppScore: initial.oppScore, notes: initial.notes }
    : { date: todayLocal(), opponent: '', atkScore: 0, defScore: 0, oppScore: 0, notes: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (changes: Partial<MatchInput>) => { setForm(f => ({ ...f, ...changes })); setError(''); };
  const result = RESULT[getResult(form)];
  const played = form.atkScore + form.defScore + form.oppScore > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.opponent.trim()) { setError('Write the opponent’s name.'); return; }
    setBusy(true);
    try {
      await onSubmit({ ...form, opponent: form.opponent.trim() });
    } catch {
      setError('The result was not saved. Try again.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_170px]">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-soft">Opponent</span>
          <input value={form.opponent} onChange={e => set({ opponent: e.target.value })} placeholder="Team name" required className="field" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-soft">Date</span>
          <input type="date" value={form.date} onChange={e => set({ date: e.target.value })} required className="field" />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
        <Stepper label="Our attack" tone="text-atk" value={form.atkScore} onChange={v => set({ atkScore: v })} />
        <Stepper label="Our defense" tone="text-def" value={form.defScore} onChange={v => set({ defScore: v })} />
        <Stepper label="Opponent" value={form.oppScore} onChange={v => set({ oppScore: v })} />
      </div>
      <p className="flex items-baseline gap-3 rounded-ctl bg-ground px-4 py-3" aria-live="polite">
        <span className="text-muted">Final score</span>
        <span className="score text-2xl leading-none">{form.atkScore + form.defScore}–{form.oppScore}</span>
        {played && <span className={`font-semibold ${result.text}`}>{result.label}</span>}
      </p>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-soft">What to remember</span>
        <textarea value={form.notes} onChange={e => set({ notes: e.target.value })} rows={4} placeholder="Positioning, economy, their habits" className="field resize-y" />
      </label>

      <p role="alert" className="text-sm text-loss empty:hidden">{error}</p>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn btn-md btn-secondary">Cancel</button>
        <button type="submit" disabled={busy} className="btn btn-md btn-primary">{busy ? 'Saving…' : 'Save result'}</button>
      </div>
    </form>
  );
}

const MAX = 40; // overtime can go past 13

function Stepper({ label, value, onChange, tone = '' }: { label: string; value: number; onChange: (v: number) => void; tone?: string }) {
  const clamp = (v: number) => Math.max(0, Math.min(MAX, Math.trunc(v) || 0));
  return (
    <div role="group" aria-label={label}>
      <span className={`mb-1.5 block text-sm font-medium ${tone || 'text-soft'}`}>{label}</span>
      <div className="flex h-12 items-center rounded-ctl border border-edge/70 bg-ground">
        <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= 0} aria-label={`${label}: one less`} className="btn h-full w-10 rounded-r-none text-muted hover:text-ink"><Minus size={16} aria-hidden /></button>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX}
          aria-label={label}
          value={String(value)}
          onFocus={e => e.target.select()}
          onChange={e => onChange(clamp(Number(e.target.value)))}
          className="score w-full min-w-0 bg-transparent text-center text-xl focus-visible:outline-none"
        />
        <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= MAX} aria-label={`${label}: one more`} className="btn h-full w-10 rounded-l-none text-muted hover:text-ink"><Plus size={16} aria-hidden /></button>
      </div>
    </div>
  );
}
