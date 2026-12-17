'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Pencil, Plus, SearchX, Trash2, Users } from 'lucide-react';
import { MapWorkspace } from '@/components/layout/MapWorkspace';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { useCoach } from '@/components/ui/CoachMode';
import { Confirm } from '@/components/ui/Confirm';
import { Empty, LoadError, Skeletons } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { ROLES, ROLE_COLORS, type AgentRole } from '@/lib/data/agents';
import type { ValorantMap } from '@/lib/data/maps';
import { plural, shortDate } from '@/lib/format';
import { useCompos } from '@/lib/hooks/useCompos';
import type { CompoAgent, MapCompo } from '@/lib/types';
import CompoEditor from './CompoEditor';

/** "2 duelists, 1 controller" */
function roleSummary(agents: CompoAgent[]) {
  return ROLES
    .map(r => [r, agents.filter(a => a.agentRole === r).length] as const)
    .filter(([, n]) => n > 0)
    .map(([r, n]) => plural(n, r.toLowerCase()))
    .join(', ');
}

export function CompoList({ map }: { map: ValorantMap }) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const { compos, status, reload, remove } = useCompos(map.slug);
  const [toDelete, setToDelete] = useState<MapCompo | null>(null);
  const create = () => coach.request(() => router.push(`/comp/${map.slug}/create`));

  return (
    <MapWorkspace
      map={map}
      base="/comp"
      title="Compos"
      summary={status === 'ready' && compos.length ? plural(compos.length, 'compo') : undefined}
      action={<button type="button" onClick={create} className="btn btn-md btn-primary"><Plus size={18} aria-hidden /> New compo</button>}
    >
      {status === 'error' ? <LoadError onRetry={reload} /> : status === 'loading' ? (
        <div className="flex flex-col gap-3"><Skeletons count={3} className="h-28" /></div>
      ) : !compos.length ? (
        <Empty icon={Users} title={`No compo on ${map.name} yet`} text="Choose the five agents the team plays here.">
          <button type="button" onClick={create} className="btn btn-md btn-secondary"><Plus size={18} aria-hidden /> Build a compo</button>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {compos.map(c => (
            <li key={c.id} className="relative flex flex-wrap items-center gap-x-6 gap-y-4 rounded-panel border border-line bg-panel p-4 transition-colors duration-150 hover:border-edge sm:p-5">
              <div className="min-w-[200px] flex-1">
                <h2 className="title text-xl leading-snug">
                  <Link href={`/comp/${map.slug}/${c.id}`} className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink">{c.name}</Link>
                </h2>
                <p className="mt-1 text-[15px] text-muted">{roleSummary(c.agents)}</p>
              </div>
              <ul className="flex gap-2">
                {c.agents.map(a => (
                  <li key={a.agentName} className="w-14 text-center">
                    <AgentAvatar icon={a.agentIcon} role={a.agentRole} size={56} />
                    <span className="mt-1 block truncate text-xs font-medium text-soft">{a.agentName}</span>
                  </li>
                ))}
              </ul>
              <div className="relative z-10 flex max-sm:ml-auto">
                <button type="button" onClick={() => coach.request(() => router.push(`/comp/${map.slug}/${c.id}/edit`))} aria-label={`Edit ${c.name}`} title="Edit" className="btn btn-icon btn-ghost text-muted"><Pencil size={16} aria-hidden /></button>
                <button type="button" onClick={() => coach.request(() => setToDelete(c))} aria-label={`Delete ${c.name}`} title="Delete" className="btn btn-icon btn-ghost text-muted hover:!text-loss"><Trash2 size={16} aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Confirm
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this compo?"
        message={`“${toDelete?.name}” will be deleted for the whole team. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (toDelete) { await remove(toDelete.id); toast('Compo deleted'); } }}
      />
    </MapWorkspace>
  );
}

function Missing({ map }: { map: ValorantMap }) {
  return (
    <main id="content" className="page py-10">
      <Empty icon={SearchX} title="This compo no longer exists" text="It may have been deleted.">
        <Link href={`/comp/${map.slug}`} className="btn btn-md btn-secondary">See {map.name} compos</Link>
      </Empty>
    </main>
  );
}

const portrait = (icon: string) => icon.replace('displayicon.png', 'fullportrait.png');

export function CompoView({ map, id }: { map: ValorantMap; id: string }) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const { compos, status, reload, remove } = useCompos(map.slug);
  const [deleting, setDeleting] = useState(false);
  const [gone, setGone] = useState(false);
  const compo = compos.find(c => c.id === id);

  if (status === 'loading' || gone) return <main id="content" className="page py-8"><Skeletons count={1} className="h-[460px]" /></main>;
  if (status === 'error') return <main id="content" className="page py-10"><LoadError onRetry={reload} /></main>;
  if (!compo) return <Missing map={map} />;

  return (
    <main id="content" className="page py-5 sm:py-7">
      <Link href={`/comp/${map.slug}`} className="btn btn-sm btn-ghost -ml-3"><ArrowLeft size={17} aria-hidden /> {map.name} compos</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="title text-3xl leading-tight sm:text-4xl">{compo.name}</h1>
          <p className="mt-1.5 text-muted">{roleSummary(compo.agents)}. Added {shortDate(compo.createdAt)}.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => coach.request(() => router.push(`/comp/${map.slug}/${id}/edit`))} className="btn btn-sm btn-secondary"><Pencil size={15} aria-hidden /> Edit</button>
          <button type="button" onClick={() => coach.request(() => setDeleting(true))} className="btn btn-sm btn-ghost text-muted hover:!text-loss"><Trash2 size={15} aria-hidden /> Delete</button>
        </div>
      </div>

      <ul className="flex flex-col gap-2 sm:grid sm:grid-cols-5 sm:gap-3">
        {compo.agents.map(a => (
          <li
            key={a.agentName}
            className="relative flex h-24 items-center overflow-hidden rounded-panel px-5 sm:h-[min(56vw,520px)] sm:items-end sm:p-5"
            style={{ background: `color-mix(in oklab, ${ROLE_COLORS[a.agentRole as AgentRole] ?? '#69727E'} 26%, #1C1F23)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait(a.agentIcon)}
              alt=""
              onError={e => { if (e.currentTarget.src !== a.agentIcon) e.currentTarget.src = a.agentIcon; }}
              className="absolute right-0 top-0 h-[260px] w-1/2 object-cover object-top sm:inset-x-0 sm:h-full sm:w-full sm:scale-[1.15] sm:object-contain sm:object-center"
            />
            <span className="absolute inset-x-0 bottom-0 hidden h-24 bg-ground/70 sm:block" aria-hidden />
            <span className="relative">
              <span className="title block text-2xl leading-tight">{a.agentName}</span>
              <span className="block text-[15px] font-medium text-soft">{a.agentRole}</span>
            </span>
          </li>
        ))}
      </ul>

      <Confirm
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete this compo?"
        message={`“${compo.name}” will be deleted for the whole team. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          await remove(id);
          setGone(true);
          toast('Compo deleted');
          router.replace(`/comp/${map.slug}`);
        }}
      />
    </main>
  );
}

function useSave(action: (name: string, agents: CompoAgent[]) => Promise<string>) {
  const router = useRouter();
  const coach = useCoach();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const save = (name: string, agents: CompoAgent[]) => coach.request(async () => {
    setSaving(true);
    try {
      router.push(await action(name, agents));
      toast('Compo saved');
    } catch {
      setSaving(false);
      toast('The compo was not saved. Try again.', 'error');
    }
  });
  return { saving, save };
}

export function CompoCreate({ map }: { map: ValorantMap }) {
  const { add } = useCompos(map.slug);
  const { saving, save } = useSave(async (name, agents) => {
    await add({ mapSlug: map.slug, mapName: map.name, name, agents });
    return `/comp/${map.slug}`;
  });
  return <CompoEditor title={`New compo on ${map.name}`} backHref={`/comp/${map.slug}`} backLabel={`${map.name} compos`} saving={saving} onSave={save} />;
}

export function CompoEdit({ map, id }: { map: ValorantMap; id: string }) {
  const { compos, status, reload, update } = useCompos(map.slug);
  const compo = compos.find(c => c.id === id);
  const { saving, save } = useSave(async (name, agents) => {
    await update(id, { name, agents });
    return `/comp/${map.slug}/${id}`;
  });

  if (status === 'loading') return <main id="content" className="page py-8"><Skeletons count={1} className="h-[460px]" /></main>;
  if (status === 'error') return <main id="content" className="page py-10"><LoadError onRetry={reload} /></main>;
  if (!compo) return <Missing map={map} />;
  return <CompoEditor title={`Edit ${compo.name}`} backHref={`/comp/${map.slug}/${id}`} backLabel="Back" initialName={compo.name} initialAgents={compo.agents} saving={saving} onSave={save} />;
}
