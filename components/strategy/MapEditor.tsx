'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Circle, Eraser, Keyboard, MapPinned, MousePointer2, MoveUpRight, Pencil, Redo2, Slash, Trash2, Type, Undo2, type LucideIcon,
} from 'lucide-react';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { Confirm } from '@/components/ui/Confirm';
import { Dialog } from '@/components/ui/Dialog';
import { Chip, Segmented } from '@/components/ui/Segmented';
import { AGENTS, ROLES, SLOT_LABELS, getAgent, type AbilityInfo, type AgentInfo, type AgentRole } from '@/lib/data/agents';
import type { ValorantMap } from '@/lib/data/maps';
import { useCompos } from '@/lib/hooks/useCompos';
import { useLeaveGuard } from '@/lib/hooks/useLeaveGuard';
import type { StratShape } from '@/lib/types';
import { ColorPicker } from './ColorPicker';
import { MapCanvas } from './MapCanvas';
import { SelectionBar } from './SelectionBar';
import { StepBar } from './StepBar';
import { clearDraft, readDraft, writeDraft, type StratDraft } from './draft';
import { DRAW_COLORS, SPACE, STRAT_TAGS, castOf, countSteps, onStep, stepOf, tidy, translate, withStep } from './shapes';
import { useCallouts } from './useCallouts';

type Tool = 'select' | 'arrow' | 'path' | 'circle' | 'wall' | 'text' | 'erase' | 'agent';

const TOOLS: { id: Tool; key: string; icon: LucideIcon; label: string; hint: string }[] = [
  { id: 'select', key: 'v', icon: MousePointer2, label: 'Move',  hint: 'Click anything to change it, drag it to move it.' },
  { id: 'arrow',  key: 'a', icon: MoveUpRight,   label: 'Arrow', hint: 'Press on the start point and drag to the end point.' },
  { id: 'path',   key: 'p', icon: Pencil,        label: 'Pen',   hint: 'Press and draw freely.' },
  { id: 'circle', key: 'c', icon: Circle,        label: 'Area',  hint: 'Press on the centre and drag to set the size.' },
  { id: 'wall',   key: 'w', icon: Slash,         label: 'Wall',  hint: 'Press at one end and drag to the other.' },
  { id: 'text',   key: 't', icon: Type,          label: 'Note',  hint: 'Click where the note goes, or click a note to rewrite it.' },
  { id: 'erase',  key: 'e', icon: Eraser,        label: 'Erase', hint: 'Click a drawing to remove it.' },
];

const SHORTCUTS: [string, string][] = [
  ...TOOLS.map(t => [t.key.toUpperCase(), t.label] as [string, string]),
  ['Delete', 'Remove the selected drawing'],
  ['Arrows', 'Nudge the selected drawing'],
  ['Ctrl D', 'Duplicate it'],
  ['Ctrl Z', 'Undo'],
  ['Ctrl Shift Z', 'Redo'],
  ['Ctrl S', 'Save the strat'],
  ['Esc', 'Unselect, back to Move'],
  ['Right-click', 'Remove a drawing'],
];

interface Props {
  map: ValorantMap;
  backHref: string;
  backLabel: string;
  /** Where the drawing in progress is kept on this device. */
  draftKey: string;
  initial?: StratDraft;
  saving: boolean;
  onSave: (draft: StratDraft) => void;
}

interface Doc { shapes: StratShape[]; steps: number }
interface History { past: Doc[]; now: Doc; next: Doc[]; merge?: string }

const uid = () => crypto.randomUUID();
const BLANK: StratDraft = { name: '', side: 'attack', shapes: [], tags: [] };
const open = (d: StratDraft): History => ({ past: [], now: { shapes: d.shapes, steps: countSteps(d.shapes) }, next: [] });
const isToken = (s: StratShape) => s.type === 'agent' || s.type === 'ability' || s.type === 'text';

export default function MapEditor({ map, backHref, backLabel, draftKey, initial = BLANK, saving, onSave }: Props) {
  const [draft] = useState(() => readDraft(draftKey));
  const start = draft ?? initial;
  const [restored, setRestored] = useState(!!draft);
  const [name, setName] = useState(start.name);
  const [side, setSide] = useState(start.side);
  const [tags, setTags] = useState(start.tags);
  const [history, setHistory] = useState<History>(() => open(start));
  const [stepChoice, setStep] = useState(0);
  const [tool, setTool] = useState<Tool>(start.shapes.length ? 'select' : 'arrow');
  const [color, setColor] = useState(DRAW_COLORS[0].value);
  const [agent, setAgent] = useState<AgentInfo | null>(null);
  const [ability, setAbility] = useState<AbilityInfo | null>(null);
  const [role, setRole] = useState<AgentRole | 'all'>('all');
  const [compoId, setCompoId] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<StratShape | null>(null);
  const [carried, setCarried] = useState<{ x: number; y: number; icon: string; role: string } | null>(null);
  const [dialog, setDialog] = useState<'name' | 'clear' | 'step' | 'keys' | 'over' | null>(null);
  const [callouts, toggleCallouts] = useCallouts();
  const { compos } = useCompos(map.slug);

  const mapColumn = useRef<HTMLDivElement>(null);
  const agentPanel = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const drawing = useRef<StratShape | null>(null);
  const pressed = useRef<string | null>(null);
  const writing = useRef(false);
  const carrying = useRef<{ agent: AgentInfo; ability: AbilityInfo | null; x: number; y: number; moved: boolean } | null>(null);

  const { shapes, steps } = history.now;
  const step = Math.min(stepChoice, steps - 1);
  const visible = onStep(shapes, step);
  const target = visible.find(s => s.id === selected);

  /* ── History. Changes sharing the same `merge` are undone together. ── */
  const commitDoc = (change: (d: Doc) => Doc, merge?: string) =>
    setHistory(h => (merge && h.merge === merge
      ? { ...h, now: change(h.now), next: [] }
      : { past: [...h.past.slice(-99), h.now], now: change(h.now), next: [], merge }));
  const commit = (change: (prev: StratShape[]) => StratShape[], merge?: string) => commitDoc(d => ({ ...d, shapes: change(d.shapes) }), merge);
  const edit = (id: string, change: (s: StratShape) => StratShape, merge?: string) => commit(prev => prev.map(s => (s.id === id ? change(s) : s)), merge);

  function undo() {
    setSelected(null);
    setHistory(h => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], next: [h.now, ...h.next] } : h));
  }
  function redo() {
    setSelected(null);
    setHistory(h => (h.next.length ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) } : h));
  }

  /* ── Selection ── */
  function select(id: string | null, write = false) {
    // A note left empty is not worth keeping.
    if (target?.type === 'text' && target.id !== id && !target.text.trim()) commit(prev => prev.filter(s => s.id !== target.id), `text-${target.id}`);
    // Coming back to the same drawing later is a new change to undo.
    if (!id) setHistory(h => (h.merge ? { ...h, merge: undefined } : h));
    writing.current = write;
    setSelected(id);
    if (write && id === selected) focusNote();
  }
  function focusNote() {
    const input = bar.current?.querySelector('input');
    input?.focus({ preventScroll: true });
    input?.select();
  }
  useEffect(() => {
    if (selected && writing.current) focusNote();
    writing.current = false;
  }, [selected]);

  function erase(id: string) {
    commit(prev => prev.filter(s => s.id !== id));
    setSelected(null);
  }
  function duplicate(s: StratShape) {
    const copy = { ...translate(s, 24, 24), id: uid() };
    commit(prev => [...prev, copy]);
    setTool('select');
    setSelected(copy.id);
  }
  function pick(t: Tool) {
    select(null);
    setTool(t);
    if (t !== 'agent') { setAgent(null); setAbility(null); }
  }
  function pickAgent(a: AgentInfo, ab: AbilityInfo | null = null) {
    select(null);
    setTool('agent');
    setAgent(a);
    setAbility(ab);
    // On a phone the abilities are above the list: bring them back under the map.
    if (window.innerWidth < 1024 && agentPanel.current && mapColumn.current) {
      const top = agentPanel.current.getBoundingClientRect().top - mapColumn.current.offsetHeight - 60;
      window.scrollBy({ top });
    }
  }

  /* ── Steps ── */
  function addStep() {
    select(null);
    commitDoc(d => ({
      steps: d.steps + 1,
      shapes: [
        ...d.shapes.map(s => (stepOf(s) > step ? withStep(s, stepOf(s) + 1) : s)),
        ...onStep(d.shapes, step).map(s => ({ ...withStep(s, step + 1), id: uid() })),
      ],
    }));
    setTool('select');
    setStep(step + 1);
  }
  function removeStep() {
    setSelected(null);
    commitDoc(d => ({
      steps: d.steps - 1,
      shapes: d.shapes.filter(s => stepOf(s) !== step).map(s => (stepOf(s) > step ? withStep(s, stepOf(s) - 1) : s)),
    }));
    setStep(Math.max(0, step - 1));
  }

  /* ── Unsaved work: kept on this device, and a dialog before leaving ── */
  const dirty = useMemo(
    () => JSON.stringify([name, side, tags, shapes]) !== JSON.stringify([initial.name, initial.side, initial.tags, initial.shapes]),
    [name, side, tags, shapes, initial],
  );
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => writeDraft(draftKey, { name, side, tags, shapes }), 400);
    return () => clearTimeout(timer);
  }, [dirty, draftKey, name, side, tags, shapes]);
  const guard = useLeaveGuard(dirty && !saving, () => clearDraft(draftKey));

  function startOver() {
    clearDraft(draftKey);
    setName(initial.name);
    setSide(initial.side);
    setTags(initial.tags);
    setHistory(open(initial));
    setSelected(null);
    setStep(0);
    setRestored(false);
  }

  function save() {
    if (saving) return;
    select(null);
    if (!name.trim()) { setDialog('name'); return; }
    setDialog(null);
    onSave({ name: name.trim(), side, shapes: tidy(shapes), tags });
  }

  /* ── Placing and drawing ── */
  const tokenAt = (x: number, y: number, a: AgentInfo, ab: AbilityInfo | null): StratShape => withStep(ab
    ? { id: uid(), type: 'ability', x, y, agentName: a.name, agentRole: a.role, abilityName: ab.name, abilitySlot: ab.slot, abilityIcon: ab.icon }
    : { id: uid(), type: 'agent', x, y, agentName: a.name, agentRole: a.role, agentIcon: a.icon }, step);

  function press(id: string): boolean {
    const s = shapes.find(x => x.id === id);
    if (!s) return false;
    if (tool === 'erase') { erase(id); return true; }
    if (tool === 'select' || (tool === 'agent' && isToken(s))) { select(id); return true; }
    if (tool === 'text' && s.type === 'text') { select(id, true); return true; }
    // With a drawing tool, a drag draws over it and a simple click selects it.
    pressed.current = id;
    return false;
  }

  function down({ x, y }: { x: number; y: number }) {
    const closing = target?.type === 'text' && tool === 'text';
    select(null);
    switch (tool) {
      case 'text': {
        if (closing) { pick('select'); break; } // this press only ends the note being written
        const note = withStep({ id: uid(), type: 'text', x: Math.min(x, SPACE - 60), y: y - 14, text: '', color }, step);
        commit(prev => [...prev, note], `text-${note.id}`);
        select(note.id, true);
        break;
      }
      case 'agent':
        if (agent) commit(prev => [...prev, tokenAt(x, y, agent, ability)]);
        break;
      case 'circle':
        drawing.current = withStep({ id: uid(), type: 'circle', x, y, radius: 0, color }, step);
        break;
      case 'arrow':
      case 'wall':
      case 'path':
        drawing.current = withStep({ id: uid(), type: tool, points: [x, y], color }, step);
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

  /* ── Window listeners read the latest state through refs ── */
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = e => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); if (!dialog) save(); return; }
    if ((e.target as HTMLElement).closest('input:not([type="checkbox"], [type="range"]), textarea, select, dialog')) return;
    if (e.ctrlKey || e.metaKey) {
      if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (k === 'y') { e.preventDefault(); redo(); }
      if (k === 'd' && target) { e.preventDefault(); duplicate(target); }
      return;
    }
    if (e.altKey) return;
    if (target) {
      if (k === 'delete' || k === 'backspace') { e.preventDefault(); erase(target.id); return; }
      if (k === 'enter' && target.type === 'text') { e.preventDefault(); focusNote(); return; }
      const move = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
      if (move && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        const by = e.shiftKey ? 12 : 3;
        edit(target.id, s => translate(s, move[0] * by, move[1] * by), `nudge-${target.id}`);
        return;
      }
    }
    if (k === 'escape') { pick('select'); return; }
    const t = TOOLS.find(x => x.key === k);
    if (t) pick(t.id);
  };

  const onMove = useRef<(e: PointerEvent) => void>(() => {});
  onMove.current = e => {
    const c = carrying.current;
    if (!c) return;
    if (!c.moved && Math.hypot(e.clientX - c.x, e.clientY - c.y) < 6) return;
    c.moved = true;
    setCarried({ x: e.clientX, y: e.clientY, icon: c.ability?.icon ?? c.agent.icon, role: c.agent.role });
  };

  const onRelease = useRef<(e: PointerEvent) => void>(() => {});
  onRelease.current = e => {
    // An agent dragged from the list is dropped on the map.
    const c = carrying.current;
    carrying.current = null;
    if (c?.moved) {
      setCarried(null);
      const r = mapColumn.current?.querySelector('canvas')?.getBoundingClientRect();
      if (r && e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
        const token = tokenAt(((e.clientX - r.left) / r.width) * SPACE, ((e.clientY - r.top) / r.height) * SPACE, c.agent, c.ability);
        commit(prev => [...prev, token]);
        pick('select');
        setSelected(token.id);
      }
      return;
    }

    const s = drawing.current;
    const clicked = pressed.current;
    drawing.current = null;
    pressed.current = null;
    if (!s) return;
    setPreview(null);
    const span = s.type === 'circle' ? s.radius
      : 'points' in s ? Math.max(...s.points.map((v, i) => Math.abs(v - s.points[i % 2]))) : 0;
    if (span >= 5) { commit(prev => [...prev, s]); setSelected(s.id); }
    else if (clicked) { pick('select'); setSelected(clicked); }
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey.current(e);
    const move = (e: PointerEvent) => onMove.current(e);
    const release = (e: PointerEvent) => onRelease.current(e); // also when released outside the map
    window.addEventListener('keydown', key);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  /** Lets a mouse drag this agent or ability onto the map. A finger scrolls the list instead, and taps. */
  const carry = (a: AgentInfo, ab: AbilityInfo | null) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button === 0) carrying.current = { agent: a, ability: ab, x: e.clientX, y: e.clientY, moved: false };
    },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  });

  /* ── View ── */
  const onMap = castOf(shapes).map(c => getAgent(c.name)).filter((a): a is AgentInfo => !!a);
  const compo = compos.find(c => c.id === compoId);
  const roster = compo
    ? compo.agents.map(a => getAgent(a.agentName)).filter((a): a is AgentInfo => !!a)
    : AGENTS.filter(a => role === 'all' || a.role === role);

  const hint = tool !== 'agent' ? TOOLS.find(t => t.id === tool)?.hint
    : ability ? `Click the map to place ${ability.name}.`
    : agent ? `Click the map to place ${agent.name}, or choose an ability.`
    : 'Choose an agent.';

  const sideChoice = (
    <Segmented
      label="Side"
      value={side}
      onChange={setSide}
      options={[{ value: 'attack', label: 'Attack', tone: 'text-atk' }, { value: 'defense', label: 'Defense', tone: 'text-def' }]}
    />
  );
  const tagChoice = (
    <div className="flex flex-wrap gap-1.5">
      {STRAT_TAGS.map(t => (
        <Chip key={t} active={tags.includes(t)} onClick={() => setTags(prev => (prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]))}>{t}</Chip>
      ))}
    </div>
  );
  const agentButton = (a: AgentInfo) => (
    <button
      key={a.name}
      type="button"
      aria-pressed={agent?.name === a.name}
      onClick={() => pickAgent(a)}
      {...carry(a, null)}
      className={`flex min-w-0 flex-col items-center gap-1 rounded-ctl border p-1 ${agent?.name === a.name ? 'border-ink bg-raised' : 'border-transparent hover:bg-raised'}`}
    >
      <AgentAvatar icon={a.icon} role={a.role} size={48} />
      <span className="w-full truncate text-center text-xs font-medium text-soft">{a.name}</span>
    </button>
  );

  return (
    <main id="content" className="flex flex-col lg:h-[calc(100dvh-61px)]">
      <h1 className="sr-only">{initial.name ? `Edit ${initial.name}` : `New strat on ${map.name}`}</h1>

      {/* ── Name and save ── */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 sm:px-6">
        <Link href={backHref} className="btn btn-sm btn-ghost -ml-2">
          <ArrowLeft size={17} aria-hidden /> <span className="max-sm:sr-only">{backLabel}</span>
        </Link>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name this strat"
          aria-label="Strat name"
          className="field order-last w-full font-semibold sm:order-none sm:w-auto sm:min-w-[220px] sm:max-w-md sm:flex-1"
        />
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={undo} disabled={!history.past.length} aria-label="Undo" title="Undo (Ctrl Z)" className="btn btn-icon btn-ghost"><Undo2 size={18} aria-hidden /></button>
          <button type="button" onClick={redo} disabled={!history.next.length} aria-label="Redo" title="Redo (Ctrl Shift Z)" className="btn btn-icon btn-ghost"><Redo2 size={18} aria-hidden /></button>
          <button type="button" onClick={() => setDialog('clear')} disabled={!visible.length} aria-label="Clear the map" title="Clear the map" className="btn btn-icon btn-ghost"><Trash2 size={18} aria-hidden /></button>
          <button type="button" onClick={save} disabled={saving} className="btn btn-md btn-primary ml-2">{saving ? 'Saving…' : 'Save strat'}</button>
        </div>
      </div>

      {restored && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-panel px-4 py-2 text-[15px] sm:px-6">
          <p className="mr-auto">Your unsaved drawing is back.</p>
          <button type="button" onClick={() => setDialog('over')} className="btn btn-sm btn-ghost">Start over</button>
          <button type="button" onClick={() => setRestored(false)} className="btn btn-sm btn-secondary">Keep it</button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[240px_minmax(0,1fr)_304px]">
        {/* ── Map: stays in view on a phone while tools and agents scroll under it ── */}
        <div
          ref={mapColumn}
          className="z-20 flex min-h-0 min-w-0 flex-col bg-ground max-lg:top-nav max-lg:border-b max-lg:border-line max-lg:[@media(min-height:640px)]:sticky lg:relative lg:order-2"
          // Without this the browser moves the focus to the canvas, away from the note that this press just opened.
          onMouseDown={e => {
            if (!(e.target instanceof HTMLCanvasElement)) return;
            e.preventDefault();
            const focused = document.activeElement as HTMLElement | null;
            if (!bar.current?.contains(focused)) focused?.blur();
          }}
        >
          <div className="flex items-center justify-between gap-2 px-2 pt-2 lg:px-4 lg:pt-3">
            <StepBar count={steps} current={step} onSelect={i => { select(null); setStep(i); }} onAdd={addStep} onRemove={() => setDialog('step')} />
            <span className="flex shrink-0">
              <button type="button" onClick={toggleCallouts} aria-pressed={callouts} aria-label="Callouts" title={callouts ? 'Hide callouts' : 'Show callouts'} className={`btn btn-icon btn-ghost ${callouts ? '' : 'opacity-50'}`}><MapPinned size={18} aria-hidden /></button>
              <button type="button" onClick={() => setDialog('keys')} aria-label="Keyboard shortcuts" title="Keyboard shortcuts" className="btn btn-icon btn-ghost max-lg:hidden"><Keyboard size={18} aria-hidden /></button>
            </span>
          </div>

          <div className="aspect-square max-h-[46dvh] min-h-0 w-full p-2 lg:aspect-auto lg:max-h-none lg:flex-1 lg:p-4 lg:pt-2">
            <MapCanvas
              map={map}
              shapes={preview ? [...visible, preview] : visible}
              callouts={callouts}
              selectedId={selected}
              cursor={tool === 'select' ? 'default' : tool === 'text' ? 'text' : tool === 'erase' ? 'pointer' : 'crosshair'}
              movable={s => tool === 'select' || (tool === 'agent' && isToken(s))}
              onDown={down}
              onDraw={draw}
              onErase={erase}
              onPress={press}
              onMove={(id, dx, dy) => { if (dx || dy) edit(id, s => translate(s, dx, dy)); }}
              onReshape={tool === 'select' ? (id, change, pull) => edit(id, change, `pull-${pull}`) : undefined}
              onEditText={id => { setTool('select'); select(id, true); }}
            />
          </div>

          <div ref={bar} className="flex justify-center px-2 pb-2 empty:hidden lg:pointer-events-none lg:absolute lg:inset-x-4 lg:bottom-4 lg:p-0 lg:[&>*]:pointer-events-auto">
            {target && (
              <SelectionBar
                key={target.id}
                shape={target}
                onChange={(change, merge) => edit(target.id, change, merge)}
                onDuplicate={() => duplicate(target)}
                onDelete={() => erase(target.id)}
                onClose={() => pick('select')}
              />
            )}
          </div>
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
            <p className="mt-2.5 min-h-[40px] text-sm leading-snug text-muted max-lg:min-h-0" aria-live="polite">{hint}</p>
          </section>

          <section className="lg:-mt-2">
            <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">Colour of the next drawing</h2>
            <ColorPicker value={color} onChange={setColor} />
          </section>

          <section>
            <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">Side</h2>
            {sideChoice}
          </section>

          <section>
            <h2 className="mb-2 font-sans text-[15px] font-semibold text-soft">Tags</h2>
            {tagChoice}
          </section>
        </div>

        {/* ── Agents ── */}
        <section ref={agentPanel} aria-label="Agents" className="flex min-h-0 flex-col border-line max-lg:border-t lg:order-3 lg:border-l">
          <div className="border-b border-line p-4">
            {agent ? (
              <>
                <div className="mb-3 flex items-center gap-3">
                  <AgentAvatar icon={agent.icon} role={agent.role} size={36} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="font-semibold">{agent.name}</p>
                    <p className="truncate text-sm text-muted">{ability ? ability.name : 'Portrait'}</p>
                  </div>
                  <button type="button" onClick={() => pick('select')} className="btn btn-sm btn-secondary">Done</button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {agent.abilities.map(a => (
                    <button
                      key={a.slot}
                      type="button"
                      onClick={() => setAbility(ability?.slot === a.slot ? null : a)}
                      {...carry(agent, a)}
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
              <div className="flex flex-col gap-3">
                {compos.length > 0 && (
                  <label className="flex items-center gap-3 text-[15px] font-semibold text-soft">
                    Show
                    <select aria-label="Agents to show" value={compoId} onChange={e => setCompoId(e.target.value)} className="field h-10 min-w-0 flex-1 font-medium">
                      <option value="">All agents</option>
                      {compos.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                )}
                {!compo && (
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', ...ROLES] as const).map(r => (
                      <Chip key={r} active={role === r} onClick={() => setRole(r)}>{r === 'all' ? 'All' : r}</Chip>
                    ))}
                  </div>
                )}
                <p className="text-sm text-muted max-lg:hidden">Drag an agent onto the map, or click one for its abilities.</p>
              </div>
            )}
          </div>
          <div className="min-h-0 p-4 lg:overflow-y-auto">
            {onMap.length > 0 && !compo && role === 'all' && (
              <>
                <h2 className="mb-1.5 font-sans text-[15px] font-semibold text-soft">In this strat</h2>
                <div className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-1.5 border-b border-line pb-4">{onMap.map(agentButton)}</div>
              </>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-1.5">
              {roster.filter(a => compo || role !== 'all' || !onMap.includes(a)).map(agentButton)}
            </div>
          </div>
        </section>
      </div>

      {carried && (
        <span aria-hidden className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-90" style={{ left: carried.x, top: carried.y }}>
          <AgentAvatar icon={carried.icon} role={carried.role} size={44} />
        </span>
      )}

      {/* ── Dialogs ── */}
      <Dialog open={dialog === 'name'} onClose={() => setDialog(null)} title="Save this strat">
        <form onSubmit={e => { e.preventDefault(); if (name.trim()) save(); }} className="flex flex-col gap-5">
          <label className="block">
            <span className="mb-1.5 block text-[15px] font-semibold text-soft">Name</span>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="A split through mid" className="field" />
          </label>
          <div><span className="mb-1.5 block text-[15px] font-semibold text-soft">Side</span>{sideChoice}</div>
          <div><span className="mb-1.5 block text-[15px] font-semibold text-soft">Tags</span>{tagChoice}</div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDialog(null)} className="btn btn-md btn-secondary">Cancel</button>
            <button type="submit" disabled={!name.trim() || saving} className="btn btn-md btn-primary">Save strat</button>
          </div>
        </form>
      </Dialog>
      <Dialog open={dialog === 'keys'} onClose={() => setDialog(null)} title="Keyboard shortcuts">
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {SHORTCUTS.map(([keys, what]) => (
            <div key={keys} className="flex items-center justify-between gap-4 border-b border-line py-2 text-[15px]">
              <dd className="text-soft">{what}</dd>
              <dt className="shrink-0 rounded-chip bg-raised px-2 py-0.5 text-sm font-semibold">{keys}</dt>
            </div>
          ))}
        </dl>
      </Dialog>
      <Confirm
        open={dialog === 'clear'}
        onClose={() => setDialog(null)}
        title={steps > 1 ? `Clear step ${step + 1}?` : 'Clear the map?'}
        message="Everything drawn here is removed. Undo can still bring it back."
        confirmLabel="Clear"
        onConfirm={() => { commit(prev => prev.filter(s => stepOf(s) !== step)); setSelected(null); }}
      />
      <Confirm
        open={dialog === 'step'}
        onClose={() => setDialog(null)}
        title={`Delete step ${step + 1}?`}
        message="The step and its drawings are removed. Undo can still bring them back."
        confirmLabel="Delete step"
        onConfirm={removeStep}
      />
      <Confirm
        open={dialog === 'over'}
        onClose={() => setDialog(null)}
        title="Start over?"
        message={initial.name ? 'The strat goes back to its last saved version.' : 'The unsaved drawing is deleted.'}
        confirmLabel="Start over"
        onConfirm={startOver}
      />
      {guard.dialog}
    </main>
  );
}
