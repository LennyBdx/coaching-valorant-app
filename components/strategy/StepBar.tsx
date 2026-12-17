import { Plus, Trash2 } from 'lucide-react';
import { MAX_STEPS } from './shapes';

interface Props {
  count: number;
  current: number;
  onSelect: (step: number) => void;
  /** Editor only. */
  onAdd?: () => void;
  onRemove?: () => void;
}

/** The moments of a round: default, execute, post-plant. Each one has its own drawing. */
export function StepBar({ count, current, onSelect, onAdd, onRemove }: Props) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <div role="group" aria-label="Steps of the strat" className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === current}
            aria-label={`Step ${i + 1}`}
            onClick={() => onSelect(i)}
            className={`h-9 shrink-0 rounded-chip px-3 text-sm font-semibold tabular-nums transition-colors duration-150 coarse:h-11 ${
              i === current ? 'bg-lifted text-ink' : 'text-muted hover:bg-raised hover:text-ink'
            }`}
          >
            {i === current ? `Step ${i + 1}` : i + 1}
          </button>
        ))}
      </div>
      {onAdd && count < MAX_STEPS && (
        <button type="button" onClick={onAdd} title="The new step starts as a copy of this one" className="btn btn-sm btn-ghost !px-2.5">
          <Plus size={16} aria-hidden /> Add step
        </button>
      )}
      {onRemove && count > 1 && (
        <button type="button" onClick={onRemove} aria-label={`Delete step ${current + 1}`} title="Delete this step" className="btn btn-icon btn-ghost text-muted hover:!text-loss">
          <Trash2 size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}
