import { Check, Minus, Plus, X } from 'lucide-react';

/* Small drawings of the Fundamentals page. Every one repeats what its caption says, so the svg itself is hidden from screen readers. */

type Dot = [x: number, y: number];
interface DiagramProps {
  walls: [x: number, y: number, w: number, h: number][];
  us: Dot[];
  them?: Dot[];
  /** Movements, as svg paths ending with an arrow. */
  moves?: string[];
  /** Lines of sight. */
  sight?: [Dot, Dot][];
}

/** Top view of a fight: white is us, red is them. */
export function Diagram({ walls, us, them = [], moves = [], sight = [] }: DiagramProps) {
  return (
    <svg viewBox="0 0 160 96" className="block w-full rounded-panel bg-panel" aria-hidden>
      <defs>
        <marker id="fig-tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" className="fill-ink" /></marker>
      </defs>
      {walls.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="2" className="fill-lifted" />)}
      {sight.map(([a, b]) => <line key={`${a}-${b}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth="1.2" strokeDasharray="3 3" className="stroke-loss" />)}
      {moves.map(d => <path key={d} d={d} fill="none" strokeWidth="2" strokeLinecap="round" markerEnd="url(#fig-tip)" className="stroke-ink" />)}
      {us.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" className="fill-ink" />)}
      {them.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" className="fill-loss" />)}
    </svg>
  );
}

export function Figure({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <figure>
      {children}
      <figcaption className="mt-3">
        <strong className="title block text-xl leading-snug">{title}</strong>
        <span className="mt-1 block leading-relaxed text-soft">{text}</span>
      </figcaption>
    </figure>
  );
}

/** A call and its answers, as a conversation. */
export function Dialogue({ lines }: { lines: { who: 'Player 1' | 'Player 2' | 'Everyone'; text: string }[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {lines.map((l, i) => (
        <li key={i} className={`flex max-w-[85%] flex-col ${l.who === 'Player 2' ? 'items-end self-end' : 'items-start'}`}>
          <span className="mb-1 text-sm text-muted">{l.who}</span>
          <span className={`rounded-panel px-4 py-2.5 text-[17px] font-medium leading-snug ${l.who === 'Player 2' ? 'rounded-tr-[4px] bg-ink text-ground' : 'rounded-tl-[4px] bg-raised text-ink'}`}>{l.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** The same call, badly then well said. */
export function SayIt({ no, yes }: { no: string; yes: string }) {
  return (
    <dl className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
      <div>
        <dt className="flex items-center gap-2 font-semibold text-loss"><X size={18} aria-hidden /> Not this</dt>
        <dd className="title mt-1.5 text-2xl leading-snug text-muted">{no}</dd>
      </div>
      <div>
        <dt className="flex items-center gap-2 font-semibold text-win"><Check size={18} aria-hidden /> Say this</dt>
        <dd className="title mt-1.5 text-2xl leading-snug">{yes}</dd>
      </div>
    </dl>
  );
}

/** The 30 seconds before the round. */
export function PreRound({ parts }: { parts: { label: string; time: string; share: number }[] }) {
  return (
    <ol className="flex gap-1">
      {parts.map((p, i) => (
        <li key={p.label} style={{ flexGrow: p.share, flexBasis: 0 }} className={`min-w-0 px-3 py-3.5 sm:px-4 ${i === 0 ? 'rounded-l-panel' : ''} ${i === parts.length - 1 ? 'rounded-r-panel' : ''} ${i === 1 ? 'bg-ink text-ground' : 'bg-raised'}`}>
          <strong className="title block text-lg leading-tight sm:text-xl">{p.label}</strong>
          <span className={i === 1 ? '' : 'text-soft'}>{p.time}</span>
        </li>
      ))}
    </ol>
  );
}

/** Pressure, freeze, pressure, then everything at once. */
export function Waves() {
  const steps = [['Wave', 46], ['Freeze', 12], ['Wave', 66], ['Freeze', 12], ['Tsunami', 112]] as const;
  return (
    <ol className="grid grid-cols-5 items-end gap-1.5" aria-label="A round: wave, freeze, wave, freeze, tsunami">
      {steps.map(([name, height], i) => (
        <li key={i}>
          <span aria-hidden style={{ height }} className={`block rounded-chip ${name === 'Tsunami' ? 'bg-ink' : name === 'Wave' ? 'bg-edge' : 'bg-raised'}`} />
          <span className={`mt-2 block text-sm sm:text-base ${name === 'Freeze' ? 'text-muted' : 'font-semibold'}`}>{name}</span>
        </li>
      ))}
    </ol>
  );
}

/** Five players a side, the missing ones hollow. */
export function Alive({ us, them }: { us: number; them: number }) {
  const row = (n: number, tone: string, hollow: string) => Array.from({ length: 5 }, (_, i) => <span key={i} className={`size-5 rounded-full ${i < n ? tone : `border-2 ${hollow}`}`} />);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="sr-only">{us} against {them}</span>
      <span aria-hidden className="flex gap-1.5">{row(us, 'bg-ink', 'border-lifted')}</span>
      <span aria-hidden className="title text-xl text-muted">vs</span>
      <span aria-hidden className="flex gap-1.5">{row(them, 'bg-loss', 'border-lifted')}</span>
    </p>
  );
}

/** A run of rounds and how each one is played. */
export function Rounds({ rounds }: { rounds: ('' | 'Fast' | 'Control')[] }) {
  return (
    <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${rounds.length}, minmax(0, 1fr))` }}>
      {rounds.map((r, i) => (
        <li key={i} className={`rounded-chip py-2 text-center ${r === 'Fast' ? 'bg-ink text-ground' : r ? 'bg-raised' : 'bg-panel text-muted'}`}>
          <span className="sr-only">Round </span>
          <span className="score block text-xl leading-tight">{i + 1}</span>
          <span className="block min-h-5 text-xs font-semibold sm:text-sm">{r}</span>
        </li>
      ))}
    </ol>
  );
}

export function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {pros.map(t => <li key={t} className="flex gap-2.5"><Plus size={18} className="mt-[3px] shrink-0 text-win" aria-label="Pro:" />{t}</li>)}
      {cons.map(t => <li key={t} className="flex gap-2.5"><Minus size={18} className="mt-[3px] shrink-0 text-loss" aria-label="Con:" />{t}</li>)}
    </ul>
  );
}

/** Credits earned, drawn to scale. */
export function Money({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(...rows.map(r => r.value));
  return (
    <dl className="flex flex-col gap-3">
      {rows.map(r => (
        <div key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
          <dt className="font-medium text-ink">{r.label}</dt>
          <dd className="score text-2xl leading-none">${r.value}</dd>
          <span aria-hidden className="col-span-2 mt-1.5 h-2 rounded-full bg-raised"><span className="block h-full rounded-full bg-ink" style={{ width: `${(r.value / max) * 100}%` }} /></span>
        </div>
      ))}
    </dl>
  );
}

/** Things done one after the other. */
export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((t, i) => (
        <li key={t} className="flex gap-4 sm:flex-col sm:gap-2">
          <span aria-hidden className="score w-8 shrink-0 text-5xl leading-[.9]">{i + 1}</span>
          <span className="text-[17px] leading-snug">{t}</span>
        </li>
      ))}
    </ol>
  );
}
