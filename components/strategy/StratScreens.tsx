'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Link2, Pencil, SearchX, Trash2 } from 'lucide-react';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { useCoach } from '@/components/ui/CoachMode';
import { Confirm } from '@/components/ui/Confirm';
import { SideTag } from '@/components/ui/Segmented';
import { Empty, LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { getAgent } from '@/lib/data/agents';
import type { ValorantMap } from '@/lib/data/maps';
import { shortDate } from '@/lib/format';
import { useStrategies } from '@/lib/hooks/useStrategies';
import { clearDraft, type StratDraft } from './draft';
import { castOf } from './shapes';

const Loading = () => <div className="page py-6"><Skeletons count={1} className="h-[70dvh]" /></div>;
const MapViewer = dynamic(() => import('./MapViewer'), { ssr: false, loading: () => <Skeletons count={1} className="aspect-square max-h-[calc(100dvh-120px)] w-full" /> });
const MapEditor = dynamic(() => import('./MapEditor'), { ssr: false, loading: Loading });

const NotFound = ({ map }: { map: ValorantMap }) => (
  <main id="content" className="page py-10">
    <Empty icon={SearchX} title="This strat no longer exists" text="It may have been deleted.">
      <Link href={`/strategies/${map.slug}`} className="btn btn-md btn-secondary">See {map.name} strats</Link>
    </Empty>
  </main>
);

export function StratView({ map, id }: { map: ValorantMap; id: string }) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const { strategies, status, reload, remove } = useStrategies(map.slug);
  const [deleting, setDeleting] = useState(false);
  const [gone, setGone] = useState(false);

  const index = strategies.findIndex(s => s.id === id);
  const strat = strategies[index];
  const previous = strategies[index - 1];
  const next = strategies[index + 1];
  const cast = useMemo(() => castOf(strat?.shapes ?? []), [strat]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('input, textarea, dialog')) return;
      if (e.key === 'ArrowLeft' && previous) router.push(`/strategies/${map.slug}/${previous.id}`);
      if (e.key === 'ArrowRight' && next) router.push(`/strategies/${map.slug}/${next.id}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previous, next, map.slug, router]);

  if (status === 'loading' || gone) return <Loading />;
  if (status === 'error') return <main id="content" className="page py-10"><LoadError onRetry={reload} /></main>;
  if (!strat) return <NotFound map={map} />;

  return (
    <main id="content" className="mx-auto grid w-full max-w-[1320px] gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 lg:px-8">
      <div className="min-w-0">
        <MapViewer key={id} map={map} name={strat.name} shapes={strat.shapes} />
      </div>

      <aside className="flex flex-col gap-6 max-lg:order-first">
        <div>
          <Link href={`/strategies/${map.slug}`} className="btn btn-sm btn-ghost -ml-3 mb-2"><ArrowLeft size={17} aria-hidden /> {map.name} strats</Link>
          <h1 className="title text-3xl leading-tight">{strat.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-muted">
            <SideTag side={strat.side} />
            {strat.tags.length > 0 && <span className="text-soft">{strat.tags.join(', ')}</span>}
            <span>{shortDate(strat.createdAt)}</span>
          </div>
        </div>

        {cast.length > 0 && (
          <section className="max-lg:hidden">
            <h2 className="mb-3 font-sans text-[15px] font-semibold text-soft">Agents used</h2>
            <ul className="flex flex-col gap-3">
              {cast.map(a => {
                const info = getAgent(a.name);
                return (
                  <li key={a.name} className="flex items-center gap-3">
                    {info && <AgentAvatar icon={info.icon} role={a.role} size={40} />}
                    <span className="min-w-0 leading-snug">
                      <span className="block font-semibold">{a.name}</span>
                      <span className="block text-sm text-muted">{a.abilities.length ? a.abilities.join(', ') : 'Position'}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => coach.request(() => router.push(`/strategies/${map.slug}/${id}/edit`))} className="btn btn-sm btn-secondary"><Pencil size={15} aria-hidden /> Edit</button>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(window.location.href).then(() => toast('Link copied'), () => toast('The link could not be copied.', 'error'))}
            className="btn btn-sm btn-secondary"
          >
            <Link2 size={15} aria-hidden /> Copy link
          </button>
          <button type="button" onClick={() => coach.request(() => setDeleting(true))} className="btn btn-sm btn-ghost text-muted hover:!text-loss"><Trash2 size={15} aria-hidden /> Delete</button>
        </div>

        {strategies.length > 1 && (
          <nav aria-label="Other strats" className="border-t border-line pt-4 lg:mt-auto">
            <p className="mb-2 text-sm text-muted">Strat {index + 1} of {strategies.length}</p>
            <div className="grid grid-cols-2 gap-2">
              {previous
                ? <Link href={`/strategies/${map.slug}/${previous.id}`} className="btn btn-md btn-secondary min-w-0 shrink !justify-start" title={previous.name}><ChevronLeft size={18} className="shrink-0" aria-hidden /><span className="truncate">{previous.name}</span></Link>
                : <span />}
              {next && <Link href={`/strategies/${map.slug}/${next.id}`} className="btn btn-md btn-secondary min-w-0 shrink !justify-end" title={next.name}><span className="truncate">{next.name}</span><ChevronRight size={18} className="shrink-0" aria-hidden /></Link>}
            </div>
          </nav>
        )}
      </aside>

      <Confirm
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete this strat?"
        message={`“${strat.name}” will be deleted for the whole team. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          await remove(id);
          setGone(true);
          toast('Strat deleted');
          router.replace(`/strategies/${map.slug}`);
        }}
      />
    </main>
  );
}

/** Waits for the save before leaving, so the next page always shows it. */
function useSave(draftKey: string, action: (draft: StratDraft) => Promise<string>) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const save = (draft: StratDraft) => coach.request(async () => {
    setSaving(true);
    try {
      const href = await action(draft);
      clearDraft(draftKey);
      router.push(href);
      toast('Strat saved');
    } catch {
      setSaving(false);
      toast('The strat was not saved. Your drawing is still here: try again.', 'error');
    }
  });

  return { saving, save };
}

export function StratCreate({ map }: { map: ValorantMap }) {
  const { status, add } = useStrategies(map.slug);
  const draftKey = `${map.slug}/new`;
  const { saving, save } = useSave(draftKey, async draft => {
    const created = await add({ ...draft, mapSlug: map.slug, mapName: map.name });
    return `/strategies/${map.slug}/${created.id}`;
  });
  return <MapEditor map={map} backHref={`/strategies/${map.slug}`} backLabel={`${map.name} strats`} draftKey={draftKey} saving={saving || status === 'loading'} onSave={save} />;
}

export function StratEdit({ map, id }: { map: ValorantMap; id: string }) {
  const { strategies, status, reload, update } = useStrategies(map.slug);
  const strat = strategies.find(s => s.id === id);
  // The editor keeps its own copy: hold the version it opened with.
  const [initial, setInitial] = useState<StratDraft | null>(null);
  useEffect(() => {
    if (strat) setInitial(prev => prev ?? { name: strat.name, side: strat.side, shapes: strat.shapes, tags: strat.tags });
  }, [strat]);
  const draftKey = `${map.slug}/${id}`;
  const { saving, save } = useSave(draftKey, async draft => {
    await update(id, draft);
    return `/strategies/${map.slug}/${id}`;
  });

  if (status === 'error') return <main id="content" className="page py-10"><LoadError onRetry={reload} /></main>;
  if (status === 'ready' && !strat) return <NotFound map={map} />;
  if (!initial) return <Loading />;
  return <MapEditor map={map} backHref={`/strategies/${map.slug}/${id}`} backLabel="Back" draftKey={draftKey} initial={initial} saving={saving} onSave={save} />;
}
