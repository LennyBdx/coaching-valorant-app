'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Circle, Eraser, MousePointer2, MoveUpRight, Pencil, Redo2, Slash, Trash2, Type, Undo2, type LucideIcon,
} from 'lucide-react';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { Confirm } from '@/components/ui/Confirm';
import { Chip, Segmented } from '@/components/ui/Segmented';
import { AGENTS, ROLES, SLOT_LABELS, type AbilityInfo, type AgentInfo, type AgentRole } from '@/lib/data/agents';
import type { ValorantMap } from '@/lib/data/maps';
import type { StratShape } from '@/lib/types';
import { useLeaveGuard } from '@/lib/hooks/useLeaveGuard';
import { MapCanvas } from './MapCanvas';
import { DRAW_COLORS, SPACE, STRAT_TAGS, translate } from './shapes';
import { useCallouts } from './useCallouts';

type Tool = 'select' | 'arrow' | 'path' | 'circle' | 'wall' | 'text' | 'erase' | 'agent';

const TOOLS: { id: Tool; key: string; icon: LucideIcon; label: string; hint: string }[] = [
  { id: 'select', key: 'v', icon: MousePointer2, label: 'Move',  hint: 'Drag a drawing to move it. Click it, then press Delete to remove it.' },
  { id: 'arrow',  key: 'a', icon: MoveUpRight,   label: 'Arrow', hint: 'Press on the start point and drag to the end point.' },
  { id: 'path',   key: 'p', icon: Pencil,        label: 'Pen',   hint: 'Press and draw freely.' },
  { id: 'circle', key: 'c', icon: Circle,        label: 'Area',  hint: 'Press on the centre and drag to set the size.' },
  { id: 'wall',   key: 'w', icon: Slash,         label: 'Wall',  hint: 'Press at one end and drag to the other.' },
  { id: 'text',   key: 't', icon: Type,          label: 'Text',  hint: 'Click where the note goes. Double-click a note with Move to edit it.' },
  { id: 'erase',  key: 'e', icon: Eraser,        label: 'Erase', hint: 'Click a drawing to remove it. Right-click does the same with any tool.' },
];

export interface StratDraft {
  name: string;
  side: 'attack' | 'defense';
  shapes: StratShape[];
  tags: string[];
}

interface Props {
  map: ValorantMap;
  backHref: string;
  backLabel: string;
  initial?: StratDraft;
  saving: boolean;
  onSave: (draft: StratDraft) => void;
}

interface History { past: StratShape[][]; now: StratShape[]; next: StratShape[][] }

const uid = () => crypto.randomUUID();
const BLANK: StratDraft = { name: '', side: 'attack', shapes: [], tags: [] };

export default function MapEditor({ map, backHref, backLabel, initial = BLANK, saving, onSave }: Props) {
  const [name, setName] = useState(initial.name);
  const [side, setSide] = useState(initial.side);
  const [tags, setTags] = useState(initial.tags);
  const [history, setHistory] = useState<History>({ past: [], now: initial.shapes, next: [] });
  const [tool, setTool] = useState<Tool>('arrow');
  const [color, setColor] = useState(DRAW_COLORS[0].value);
  const [agent, setAgent] = useState<AgentInfo | null>(null);
  const [ability, setAbility] = useState<AbilityInfo | null>(null);
  const [role, setRole] = useState<AgentRole | 'all'>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<StratShape | null>(null);
  const [note, setNote] = useState<{ id: string | null; x: number; y: number; value: string } | null>(null);
  const [nameError, setNameError] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [callouts, toggleCallouts] = useCallouts();
  const nameInput = useRef<HTMLInputElement>(null);
  const agentPanel = useRef<HTMLElement>(null);
  const noteInput = useRef<HTMLInputElement>(null);
  const drawing = useRef<StratShape | null>(null);

  const shapes = history.now;

  const commit = (change: (prev: StratShape[]) => StratShape[]) =>
    setHistory(h => ({ past: [...h.past.slice(-99), h.now], now: change(h.now), next: [] }));

  function undo() {
    setSelected(null);
    setHistory(h => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], next: [h.now, ...h.next] } : h));
  }

  function redo() {
    setSelected(null);
    setHistory(h => (h.next.length ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) } : h));
  }

  function erase(id: string) {
    commit(prev => prev.filter(s => s.id !== id));
    setSelected(null);
  }

  function pick(t: Tool) {
    setTool(t);
    setSelected(null);
    if (t !== 'agent') { setAgent(null); setAbility(null); }
  }

  function placeAgent(a: AgentInfo) {
    setTool('agent');
    setSelected(null);
    setAgent(a);
    setAbility(null);
    // On a phone the abilities are above the list: bring them back under the map.
    if (window.innerWidth < 1024) agentPanel.current?.scrollIntoView({ block: 'start' });
  }

  /* ── Warn before losing work ── */
  const dirty = useMemo(
    () => JSON.stringify([name, side, tags, shapes]) !== JSON.stringify([initial.name, initial.side, initial.tags, initial.shapes]),
    [name, side, tags, shapes, initial],
  );
  useLeaveGuard(dirty && !saving);

  /* ── Window listeners read the latest state through refs ── */
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = e => {
    if ((e.target as HTMLElement).closest('input:not([type="checkbox"]), textarea, dialog')) return;
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (k === 'y') { e.preventDefault(); redo(); }
      return;
    }
    if (e.altKey) return;
    if ((k === 'delete' || k === 'backspace') && selected) { e.preventDefault(); erase(selected); return; }
    if (k === 'escape') { pick('select'); return; }
    const t = TOOLS.find(x => x.key === k);
    if (t) pick(t.id);
  };

  const onRelease = useRef<() => void>(() => {});
  onRelease.current = () => {
    const s = drawing.current;
    drawing.current = null;
    if (!s) return;
    setPreview(null);
    // A simple click is not a drawing.
    const span = s.type === 'circle' ? s.radius
      : 'points' in s ? Math.max(...s.points.map((v, i) => Math.abs(v - s.points[i % 2]))) : 0;
    if (span >= 5) commit(prev => [...prev, s]);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey.current(e);
    const release = () => onRelease.current(); // also when released outside the map
    window.addEventListener('keydown', key);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  /* ── Drawing ── */
  function down({ x, y }: { x: number; y: number }) {
    if (note) { closeNote(true); return; } // this press only closes the note being typed
    switch (tool) {
      case 'select':
        setSelected(null);
        break;
      case 'text':
        setNote({ id: null, x, y, value: '' });
        break;
      case 'agent':
        if (!agent) break;
        commit(prev => [...prev, ability
          ? { id: uid(), type: 'ability', x, y, agentName: agent.name, agentRole: agent.role, abilityName: ability.name, abilitySlot: ability.slot, abilityIcon: ability.icon }
          : { id: uid(), type: 'agent', x, y, agentName: agent.name, agentRole: agent.role, agentIcon: agent.icon }]);
        break;
      case 'circle':
        drawing.current = { id: uid(), type: 'circle', x, y, radius: 0, color };
        break;
      case 'arrow':
      case 'wall':
      case 'path':
        drawing.current = { id: uid(), type: tool, points: [x, y], color };
        break;
    }
  }

  function draw({ x, y }: { x: number; y: number }) {
    const s = drawing.current;
    if (!s) return;
    let next: StratShape = s;
    if (s.type === 'path') next = { ...s, points: [...s.points, x, y] };
    else if (s.type === 'arrow' || s.type === 'wall') next = { ...s, points: [s.points[0], s.points[1], x, y] };
    else if (s.type === 'circle') next = { ...s, radius: Math.hypot(x - s.x, y - s.y) };
    drawing.current = next;
    setPreview(next);
  }

  function closeNote(keep: boolean) {
    if (!note) return;
    const { id, x, y, value } = note;
    const text = value.trim();
    setNote(null);
    if (!keep) return;
    if (id) commit(prev => (text ? prev.map(s => (s.id === id && s.type === 'text' ? { ...s, text } : s)) : prev.filter(s => s.id !== id)));
    else if (text) commit(prev => [...prev, { id: uid(), type: 'text', x, y, text, color }]);
  }

  function save() {
    if (!name.trim()) {
      setNameError(true);
      nameInput.current?.focus();
      return;
    }
    onSave({ name: name.trim(), side, shapes, tags });
  }

  const movable = tool === 'select' || tool === 'agent';
  const hint = tool !== 'agent' ? TOOLS.find(t => t.id === tool)?.hint
    : ability ? `Click the map to place ${ability.name}.`
    : agent ? `Click the map to place ${agent.name}, or choose an ability.`
    : 'Choose an agent.';

  return (
    <main id="content" className="flex flex-col lg:h-[calc(100dvh-61px)]">
      <h1 className="sr-only">{initial.name ? `Edit ${initial.name}` : `New strat on ${map.name}`}</h1>

      {/* ── Name and save ── */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 sm:px-6">
        <Link href={backHref} className="btn btn-sm btn-ghost -ml-2">
          <ArrowLeft size={17} aria-hidden /> <span className="max-sm:sr-only">{backLabel}</span>
        </Link>
        <div className="order-last w-full sm:order-none sm:w-auto sm:min-w-[220px] sm:max-w-md sm:flex-1">
          <input
            ref={nameInput}
            value={name}
            onChange={e => { setName(e.target.value); setNameError(false); }}
            placeholder="Name this strat"
            aria-label="Strat name"
            aria-invalid={nameError}
            aria-describedby={nameError ? 'name-error' : undefined}
            className={`field font-semibold ${nameError ? '!border-loss' : ''}`}
          />
          {nameError && <p id="name-error" role="alert" className="mt-1 text-sm text-loss">Give the strat a name to save it.</p>}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={undo} disabled={!history.past.length} aria-label="Undo" title="Undo (Ctrl Z)" className="btn btn-icon btn-ghost"><Undo2 size={18} aria-hidden /></button>
          <button type="button" onClick={redo} disabled={!history.next.length} aria-label="Redo" title="Redo (Ctrl Shift Z)" className="btn btn-icon btn-ghost"><Redo2 size={18} aria-hidden /></button>
          <button type="button" onClick={() => setClearing(true)} disabled={!shapes.length} aria-label="Clear the map" title="Clear the map" className="btn btn-icon btn-ghost"><Trash2 size={18} aria-hidden /></button>
          <button type="button" onClick={save} disabled={saving} className="btn btn-md btn-primary ml-2">{saving ? 'Saving…' : 'Save strat'}</button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[240px_minmax(0,1fr)_304px]">
        {/* ── Map: stays in view on a phone while tools and agents scroll under it ── */}
        <div className="z-20 aspect-square max-h-[52dvh] min-h-0 w-full bg-ground p-2 max-lg:border-b max-lg:border-line max-lg:[@media(min-height:640px)]:sticky max-lg:top-nav lg:order-2 lg:aspect-auto lg:h-full lg:max-h-none lg:p-4"
          // The browser would move the focus to the canvas and close the note that this press just opened.
          onMouseDown={e => {
            if (!(e.target instanceof HTMLCanvasElement)) return;
            e.preventDefault();
            const focused = document.activeElement as HTMLElement | null;
            if (focused !== noteInput.current) focused?.blur();
          }}
        >
          <MapCanvas
            map={map}
            shapes={preview ? [...shapes, preview] : shapes}
            callouts={callouts}
            selectedId={selected}
            cursor={tool === 'select' ? 'default' : tool === 'text' ? 'text' : tool === 'erase' ? 'pointer' : 'crosshair'}
            movable={movable}
            onDown={down}
            onDraw={draw}
            onErase={erase}
            onPress={id => {
              if (tool === 'erase') { erase(id); return true; }
              if (movable) { setSelected(id); return true; }
              return false;
            }}
            onMove={(id, dx, dy) => { if (dx || dy) commit(prev => prev.map(s => (s.id === id ? translate(s, dx, dy) : s))); }}
            onEditText={id => {
              const s = shapes.find(x => x.id === id);
              if (s?.type === 'text' && movable) setNote({ id, x: s.x, y: s.y, value: s.text });
            }}
            overlay={size => note && (
              <input
                ref={noteInput}
                autoFocus
                aria-label="Note on the map"
                placeholder="Type, then Enter"
                value={note.value}
                onChange={e => setNote({ ...note, value: e.target.value })}
                onKeyDown={e => {
                  if (e.key === 'Enter') closeNote(true);
                  if (e.key === 'Escape') closeNote(false);
                }}
                onBlur={() => closeNote(true)}
                className="absolute z-10 h-10 w-44 rounded-ctl border border-ink bg-ground px-3 text-base text-ink"
                style={{
                  left: Math.max(0, Math.min((note.x / SPACE) * size, size - 176)),
                  top: Math.max(0, Math.min((note.y / SPACE) * size - 12, size - 40)),
                }}
              />
            )}
          />
        </div>

        {/* ── Tools ── */}
        <div className="flex flex-col gap-5 border-line p-4 lg:order-1 lg:overflow-y-auto lg:border-r">
          <section aria-label="Tools">
            <div className="grid grid-cols-7 gap-1.5 lg:grid-cols-4">
              {TOOLS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pick(t.id)}
                  aria-pressed={tool === t.id}
                  title={`${t.label} (${t.key.toUpperCase()})`}
                  className={`flex h-14 flex-col items-center justify-center gap-1 rounded-ctl border text-xs font-semibold transition-colors duration-150 ${
                    tool === t.id ? 'border-ink bg-ink text-ground' : 'border-line bg-panel text-soft hover:border-edge hover:text-ink'
                  }`}
                >
                  <t.icon size={18} aria-hidden /> {t.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 min-h-[58px] text-sm leading-snug text-muted max-lg:min-h-0" aria-live="polite">{hint}</p>
          </section>

          <section aria-label="Colour" className="flex gap-2.5 lg:-mt-2 lg:justify-between lg:gap-0">
            {DRAW_COLORS.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                aria-label={c.name}
                title={c.name}
                aria-pressed={color === c.value}
                className={`size-7 rounded-full border-2 border-ground coarse:size-10 ${color === c.value ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-edge'}`}
                style={{ background: c.value }}
              />
            ))}
          </section>

          <section>
            <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">Side</h2>
            <Segmented
              label="Side"
              value={side}
              onChange={setSide}
              options={[{ value: 'attack', label: 'Attack', tone: 'text-atk' }, { value: 'defense', label: 'Defense', tone: 'text-def' }]}
            />
          </section>

          <section>
            <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">Tags</h2>
            <div className="flex flex-wrap gap-1.5">
              {STRAT_TAGS.map(t => (
                <Chip key={t} active={tags.includes(t)} onClick={() => setTags(prev => (prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]))}>{t}</Chip>
              ))}
            </div>
          </section>

          <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-[15px] text-soft">
            <input type="checkbox" checked={callouts} onChange={toggleCallouts} className="size-[18px] accent-ink" /> Show callouts
          </label>
        </div>

        {/* ── Agents ── */}
        <section ref={agentPanel} aria-label="Agents" className="flex scroll-mt-[calc(min(100vw,52dvh)-24px)] min-h-0 flex-col border-line max-lg:border-t lg:order-3 lg:border-l">
          <div className="border-b border-line p-4">
            {agent ? (
              <>
                <div className="mb-3 flex items-center gap-3">
                  <AgentAvatar icon={agent.icon} role={agent.role} size={36} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="font-semibold">{agent.name}</p>
                    <p className="truncate text-sm text-muted">{ability ? ability.name : 'Portrait'}</p>
                  </div>
                  <button type="button" onClick={() => pick('select')} className="btn btn-sm btn-ghost">Done</button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {agent.abilities.map(a => (
                    <button
                      key={a.slot}
                      type="button"
                      onClick={() => setAbility(ability?.slot === a.slot ? null : a)}
                      aria-pressed={ability?.slot === a.slot}
                      title={a.name}
                      className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-ctl border text-xs font-semibold ${
                        ability?.slot === a.slot ? 'border-ink bg-lifted text-ink' : 'border-line bg-panel text-muted hover:border-edge hover:text-ink'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.icon} alt={a.name} width={24} height={24} className="size-6 object-contain" />
                      {SLOT_LABELS[a.slot]}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {(['all', ...ROLES] as const).map(r => (
                  <Chip key={r} active={role === r} onClick={() => setRole(r)}>{r === 'all' ? 'All' : r}</Chip>
                ))}
              </div>
            )}
          </div>
          <div className="grid min-h-0 grid-cols-[repeat(auto-fill,minmax(60px,1fr))] content-start gap-1.5 p-4 lg:overflow-y-auto">
            {AGENTS.filter(a => role === 'all' || a.role === role).map(a => (
              <button
                key={a.name}
                type="button"
                aria-pressed={agent?.name === a.name}
                onClick={() => placeAgent(a)}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-ctl border p-1 ${agent?.name === a.name ? 'border-ink bg-raised' : 'border-transparent hover:bg-raised'}`}
              >
                <AgentAvatar icon={a.icon} role={a.role} size={48} />
                <span className="w-full truncate text-center text-xs font-medium text-soft">{a.name}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <Confirm
        open={clearing}
        onClose={() => setClearing(false)}
        title="Clear the map?"
        message="Everything drawn is removed. Undo can still bring it back."
        confirmLabel="Clear"
        onConfirm={() => { commit(() => []); setSelected(null); }}
      />
    </main>
  );
}
