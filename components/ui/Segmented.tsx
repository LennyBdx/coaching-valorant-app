'use client';

interface Option<T extends string> { value: T; label: string; count?: number; tone?: string }

interface Props<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}

/** One choice among a few, always visible. */
export function Segmented<T extends string>({ label, options, value, onChange, className = '' }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`flex rounded-ctl border border-line bg-ground p-1 ${className}`}>
      {options.map(o => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-chip px-2.5 text-sm font-semibold transition-colors duration-150 coarse:h-10 ${
              active ? `bg-lifted ${o.tone ?? 'text-ink'}` : 'text-muted hover:text-ink'
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="font-medium tabular-nums text-muted">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-8 rounded-chip border px-3 text-sm font-medium transition-colors duration-150 coarse:h-11 ${
        active ? 'border-ink bg-ink text-ground' : 'border-line bg-panel text-soft hover:border-edge hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

export function SideTag({ side }: { side: 'attack' | 'defense' }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-chip px-2 text-sm font-semibold ${side === 'attack' ? 'bg-atk/15 text-atk' : 'bg-def/15 text-def'}`}>
      {side === 'attack' ? 'Attack' : 'Defense'}
    </span>
  );
}
