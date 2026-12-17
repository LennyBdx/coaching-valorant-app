'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Copy, GripVertical, Pencil, Plus, Route, SearchX, Trash2 } from 'lucide-react';
import { MapWorkspace, PanelGroup } from '@/components/layout/MapWorkspace';
import { useCoach } from '@/components/ui/CoachMode';
import { Confirm } from '@/components/ui/Confirm';
import { Chip, Segmented, SideTag } from '@/components/ui/Segmented';
import { Empty, LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import type { ValorantMap } from '@/lib/data/maps';
import { plural, shortDate } from '@/lib/format';
import { useStrategies } from '@/lib/hooks/useStrategies';
import type { MapStrategy } from '@/lib/types';
import { StratThumb } from './StratThumb';
import { STRAT_TAGS, countSteps } from './shapes';

type SideFilter = 'all' | 'attack' | 'defense';

export function StratBook({ map }: { map: ValorantMap }) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const { strategies, status, reload, add, remove, reorder } = useStrategies(map.slug);
  const [side, setSide] = useState<SideFilter>('all');
  const [tags, setTags] = useState<string[]>([]);
  const [toDelete, setToDelete] = useState<MapStrategy | null>(null);
  const [drag, setDrag] = useState<{ id: string; over: string | null } | null>(null);

  const bySide = strategies.filter(s => side === 'all' || s.side === side);
  const shown = bySide.filter(s => tags.every(t => s.tags.includes(t)));
  const filtered = side !== 'all' || tags.length > 0;
  const usedTags = STRAT_TAGS.filter(t => tags.includes(t) || strategies.some(s => s.tags.includes(t)));
  const createHref = `/strategies/${map.slug}/create`;
  const create = () => coach.request(() => router.push(createHref));

  function duplicate(s: MapStrategy) {
    coach.request(async () => {
      try {
        await add({ ...s, name: `${s.name} (copy)` });
        toast('Strat duplicated');
      } catch {
        toast('The strat could not be duplicated. Try again.', 'error');
      }
    });
  }

  async function drop(target: string) {
    const from = drag?.id;
    setDrag(null);
    if (!from || from === target) return;
    try {
      await reorder(from, target);
    } catch {
      toast('The new order could not be saved. Try again.', 'error');
    }
  }

  return (
    <MapWorkspace
      map={map}
      base="/strategies"
      title="Strategies"
      summary={status === 'ready' && strategies.length ? (filtered ? `${shown.length} of ${plural(strategies.length, 'strat')}` : plural(strategies.length, 'strat')) : undefined}
      action={<button type="button" onClick={create} className="btn btn-md btn-primary"><Plus size={18} aria-hidden /> New strat</button>}
      panel={strategies.length > 0 && (
        <>
          <PanelGroup title="Side">
            <Segmented
              label="Side"
              value={side}
              onChange={setSide}
              options={[
                { value: 'all', label: 'All' },
                { value: 'attack', label: 'Attack', tone: 'text-atk' },
                { value: 'defense', label: 'Defense', tone: 'text-def' },
              ]}
            />
          </PanelGroup>
          {usedTags.length > 0 && (
            <PanelGroup title="Tags">
              <div className="flex flex-wrap gap-1.5">
                {usedTags.map(t => (
                  <Chip key={t} active={tags.includes(t)} onClick={() => setTags(prev => (prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]))}>{t}</Chip>
                ))}
              </div>
            </PanelGroup>
          )}
        </>
      )}
    >
      {status === 'error' ? <LoadError onRetry={reload} /> : status === 'loading' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><Skeletons count={3} className="h-80" /></div>
      ) : !strategies.length ? (
        <Empty icon={Route} title={`No strat on ${map.name} yet`} text="Draw the first one: arrows, smokes, walls and agents on the map.">
          <button type="button" onClick={create} className="btn btn-md btn-secondary"><Plus size={18} aria-hidden /> Draw a strat</button>
        </Empty>
      ) : !shown.length ? (
        <Empty icon={SearchX} title="No strat matches these filters">
          <button type="button" onClick={() => { setSide('all'); setTags([]); }} className="btn btn-md btn-secondary">Clear filters</button>
        </Empty>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map(s => (
              <li
                key={s.id}
                draggable={coach.on}
                onDragStart={() => setDrag({ id: s.id, over: null })}
                onDragOver={e => { if (drag) { e.preventDefault(); if (drag.over !== s.id) setDrag({ ...drag, over: s.id }); } }}
                onDrop={() => drop(s.id)}
                onDragEnd={() => setDrag(null)}
                className={`group relative flex flex-col overflow-hidden rounded-panel border bg-panel transition-colors duration-150 hover:border-edge ${
                  drag?.over === s.id && drag.id !== s.id ? 'border-ink' : 'border-line'
                } ${drag?.id === s.id ? 'opacity-50' : ''}`}
              >
                <div className="pointer-events-none px-5 pt-4">
                  <StratThumb mapImage={map.displayIcon} shapes={s.shapes} />
                </div>
                <div className="flex flex-1 flex-col p-4 pt-3">
                  <h2 className="title text-lg leading-snug">
                    {/* The link covers the whole card; the buttons below sit above it. */}
                    <Link href={`/strategies/${map.slug}/${s.id}`} draggable={false} className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink">
                      {s.name}
                    </Link>
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-muted">
                    <SideTag side={s.side} />
                    {countSteps(s.shapes) > 1 && <span className="text-soft">{countSteps(s.shapes)} steps</span>}
                    {s.tags.length > 0 && <span className="text-soft">{s.tags.join(', ')}</span>}
                  </div>
                  <div className="mt-auto flex items-center pt-3 text-sm text-muted">
                    <span className="flex-1">{shortDate(s.createdAt)}</span>
                    <span className="relative z-10 -mr-1.5 flex">
                      {coach.on && <span title="Drag the card to reorder" className="grid size-9 cursor-grab place-items-center max-sm:hidden"><GripVertical size={16} aria-hidden /></span>}
                      <button type="button" onClick={() => duplicate(s)} aria-label={`Duplicate ${s.name}`} title="Duplicate" className="btn btn-icon btn-ghost text-muted"><Copy size={16} aria-hidden /></button>
                      <button type="button" onClick={() => coach.request(() => router.push(`/strategies/${map.slug}/${s.id}/edit`))} aria-label={`Edit ${s.name}`} title="Edit" className="btn btn-icon btn-ghost text-muted"><Pencil size={16} aria-hidden /></button>
                      <button type="button" onClick={() => coach.request(() => setToDelete(s))} aria-label={`Delete ${s.name}`} title="Delete" className="btn btn-icon btn-ghost text-muted hover:!text-loss"><Trash2 size={16} aria-hidden /></button>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Confirm
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this strat?"
        message={`“${toDelete?.name}” will be deleted for the whole team. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (toDelete) { await remove(toDelete.id); toast('Strat deleted'); } }}
      />
    </MapWorkspace>
  );
}
