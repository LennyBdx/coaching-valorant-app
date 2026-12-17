'use client';

import { useMemo, useState } from 'react';
import { Reader } from '@/components/reader/Reader';
import { Segmented } from '@/components/ui/Segmented';
import { SIDE_LABEL } from '@/lib/format';
import type { Phase, TagType } from '@/lib/types';

const TONE: Record<TagType, { text: string; chip: string }> = {
  nice: { text: 'text-win',  chip: 'bg-win/15 text-win' },
  warn: { text: 'text-warn', chip: 'bg-warn/15 text-warn' },
  info: { text: 'text-def',  chip: 'bg-def/15 text-def' },
};

type Filter = 'all' | TagType;

/** A debrief: general notes of each side, then the rounds, filterable by what they teach. */
export function Debrief({ phases }: { phases: Phase[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const rounds = phases.flatMap(p => p.rounds);
  const count = (t: TagType) => rounds.filter(r => r.tag.type === t).length;
  const sections = useMemo(() => phases.flatMap((p, i) => [
    ...(p.generalNotes.length ? [{ id: `notes-${i}`, label: `${SIDE_LABEL[p.side]}, key points` }] : []),
    { id: `rounds-${i}`, label: `${SIDE_LABEL[p.side]}, rounds` },
  ]), [phases]);

  return (
    <Reader sections={sections}>
      {phases.map((p, i) => {
        const shown = p.rounds.filter(r => filter === 'all' || r.tag.type === filter);
        const tone = p.side === 'attack' ? 'text-atk' : 'text-def';
        return (
          <div key={i} className={i ? 'mt-14' : 'pt-6 lg:pt-1'}>
            {p.generalNotes.length > 0 && (
              <section id={`notes-${i}`} className="scroll-mt-8 lg:scroll-mt-0">
                <h2 className="title mb-4 text-[26px] leading-tight sm:text-3xl"><span className={tone}>{SIDE_LABEL[p.side]}</span>, key points</h2>
                <ul className="max-w-[820px] list-disc space-y-3 rounded-panel bg-panel p-5 pl-10 leading-relaxed text-soft marker:text-muted sm:p-6 sm:pl-11">
                  {p.generalNotes.map((n, j) => <li key={j} className="max-w-read">{n}</li>)}
                </ul>
              </section>
            )}

            <section id={`rounds-${i}`} className="mt-10 scroll-mt-8 lg:scroll-mt-0">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <h2 className="title text-[26px] leading-tight sm:text-3xl"><span className={tone}>{SIDE_LABEL[p.side]}</span>, rounds {p.roundRange.replace('→', 'to')}</h2>
                <Segmented
                  label="Show rounds"
                  value={filter}
                  onChange={setFilter}
                  className="max-sm:w-full"
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'warn', label: 'To fix', count: count('warn'), tone: 'text-warn' },
                    { value: 'nice', label: 'Good', count: count('nice'), tone: 'text-win' },
                    { value: 'info', label: 'Notes', count: count('info'), tone: 'text-def' },
                  ]}
                />
              </div>
              <ol className="divide-y divide-line">
                {shown.map(r => (
                  <li key={r.number} className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-4 py-5 sm:grid-cols-[72px_minmax(0,1fr)]">
                    <span className={`score text-4xl leading-none sm:text-5xl ${TONE[r.tag.type].text}`}><span className="sr-only">Round </span>{r.number}</span>
                    <div>
                      <span className={`inline-flex min-h-6 items-center rounded-chip px-2 py-0.5 text-sm font-semibold ${TONE[r.tag.type].chip}`}>{r.tag.label}</span>
                      <p className="mt-2 max-w-read leading-relaxed text-soft">{r.text}</p>
                    </div>
                  </li>
                ))}
                {!shown.length && <li className="py-8 text-muted">No round of this kind on {SIDE_LABEL[p.side].toLowerCase()}.</li>}
              </ol>
            </section>
          </div>
        );
      })}
    </Reader>
  );
}
