'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { AGENTS, ROLES, type AgentInfo } from '@/lib/data/agents';
import { plural } from '@/lib/format';
import { useLeaveGuard } from '@/lib/hooks/useLeaveGuard';
import type { CompoAgent } from '@/lib/types';

interface Props {
  title: string;
  backHref: string;
  backLabel: string;
  initialName?: string;
  initialAgents?: CompoAgent[];
  saving: boolean;
  onSave: (name: string, agents: CompoAgent[]) => void;
}

const FULL = 5;

export default function CompoEditor({ title, backHref, backLabel, initialName = '', initialAgents = [], saving, onSave }: Props) {
  const [name, setName] = useState(initialName);
  const [agents, setAgents] = useState(initialAgents);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<{ field: 'name' | 'agents'; text: string } | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  const has = (n: string) => agents.some(a => a.agentName === n);
  const full = agents.length >= FULL;
  const missing = ROLES.filter(r => !agents.some(a => a.agentRole === r));

  const guard = useLeaveGuard(!saving && JSON.stringify([name, agents]) !== JSON.stringify([initialName, initialAgents]));

  function toggle(a: AgentInfo) {
    setError(null);
    setAgents(prev => (has(a.name)
      ? prev.filter(x => x.agentName !== a.name)
      : prev.length >= FULL ? prev : [...prev, { agentName: a.name, agentRole: a.role, agentIcon: a.icon }]));
  }

  function move(i: number, by: -1 | 1) {
    setAgents(prev => {
      const next = [...prev];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
  }

  function save() {
    if (!name.trim()) {
      setError({ field: 'name', text: 'Give the compo a name to save it.' });
      nameInput.current?.focus();
      return;
    }
    if (!agents.length) {
      setError({ field: 'agents', text: 'Choose at least one agent.' });
      return;
    }
    onSave(name.trim(), agents);
  }

  return (
    <main id="content" className="page py-5 sm:py-7">
      <Link href={backHref} className="btn btn-sm btn-ghost -ml-3"><ArrowLeft size={17} aria-hidden /> {backLabel}</Link>
      <h1 className="title mb-5 mt-2 text-3xl">{title}</h1>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
        {/* ── The five ── */}
        <section className="lg:sticky lg:top-[88px] lg:self-start">
          <label className="block">
            <span className="mb-1.5 block text-[15px] font-semibold text-soft">Name</span>
            <input
              ref={nameInput}
              value={name}
              onChange={e => { setName(e.target.value); setError(null); }}
              placeholder="Double controller"
              aria-invalid={error?.field === 'name'}
              className={`field ${error?.field === 'name' ? '!border-loss' : ''}`}
            />
          </label>

          <h2 className="mb-1.5 mt-5 font-sans text-[15px] font-semibold text-soft">Agents, {agents.length} of {FULL}</h2>
          <ol className="flex flex-col gap-2">
            {Array.from({ length: FULL }, (_, i) => {
              const a = agents[i];
              return a ? (
                <li key={a.agentName} className="flex h-[60px] items-center gap-3 rounded-ctl border border-line bg-panel pl-2 pr-1.5">
                  <AgentAvatar icon={a.agentIcon} role={a.agentRole} size={44} />
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-semibold">{a.agentName}</span>
                    <span className="block text-sm text-muted">{a.agentRole}</span>
                  </span>
                  <span className="flex">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${a.agentName} up`} className="btn size-8 btn-ghost coarse:size-10"><ChevronUp size={17} aria-hidden /></button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === agents.length - 1} aria-label={`Move ${a.agentName} down`} className="btn size-8 btn-ghost coarse:size-10"><ChevronDown size={17} aria-hidden /></button>
                    <button type="button" onClick={() => setAgents(prev => prev.filter(x => x !== a))} aria-label={`Remove ${a.agentName}`} className="btn size-8 btn-ghost hover:!text-loss coarse:size-10"><X size={17} aria-hidden /></button>
                  </span>
                </li>
              ) : (
                <li key={i} className="hidden h-[60px] place-items-center rounded-ctl border border-dashed border-line text-sm text-muted lg:grid">Empty slot</li>
              );
            })}
          </ol>

          <p className="mt-3 min-h-6 text-sm text-muted max-lg:mt-2">
            {!agents.length ? <span className="lg:hidden">Choose them below.</span> : (missing.length ? `Not in this compo: ${missing.map(r => r.toLowerCase()).join(', ')}.` : 'All four roles are covered.')}
          </p>
          <p role="alert" className="mt-1 text-sm text-loss empty:hidden">{error?.text}</p>
          <button type="button" onClick={save} disabled={saving} className="btn btn-md btn-primary mt-3 hidden w-full lg:inline-flex">{saving ? 'Saving…' : 'Save compo'}</button>
        </section>

        {/* ── Roster ── */}
        <section aria-label="Choose agents">
          <div className="relative mb-5 max-w-sm">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find an agent" aria-label="Find an agent" className="field !pl-10" />
          </div>
          <p className="sr-only" role="status">{full ? 'The compo is full. Remove an agent to add another.' : plural(agents.length, 'agent')}</p>
          {full && <p className="mb-4 text-[15px] text-soft">The compo is full. Remove an agent to add another.</p>}
          <div className="flex flex-col gap-6">
            {ROLES.map(role => {
              const list = AGENTS.filter(a => a.role === role && a.name.toLowerCase().includes(query.trim().toLowerCase()));
              if (!list.length) return null;
              return (
                <div key={role}>
                  <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">{role}s</h2>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
                    {list.map(a => {
                      const active = has(a.name);
                      return (
                        <button
                          key={a.name}
                          type="button"
                          aria-pressed={active}
                          disabled={full && !active}
                          onClick={() => toggle(a)}
                          className={`flex min-w-0 flex-col items-center gap-1.5 rounded-ctl border p-1.5 pb-2 transition-colors duration-150 disabled:opacity-35 ${
                            active ? 'border-ink bg-lifted' : 'border-transparent bg-panel hover:border-edge'
                          }`}
                        >
                          <AgentAvatar icon={a.icon} role={a.role} size={60} />
                          <span className="w-full truncate text-center text-sm font-medium">{a.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Phone: the picks and the save button stay in reach while choosing. */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-3 border-t border-line bg-ground px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden">
        <div className="flex min-w-0 flex-1 gap-1" aria-hidden>
          {Array.from({ length: FULL }, (_, i) => agents[i]
            ? <AgentAvatar key={i} icon={agents[i].agentIcon} role={agents[i].agentRole} size={36} />
            : <span key={i} className="size-9 rounded-chip border border-dashed border-line" />)}
        </div>
        <button type="button" onClick={save} disabled={saving} className="btn btn-md btn-primary">{saving ? 'Saving…' : 'Save compo'}</button>
      </div>
      {guard.dialog}
    </main>
  );
}
