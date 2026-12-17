import { Copy, Trash2, X } from 'lucide-react';
import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { Segmented } from '@/components/ui/Segmented';
import type { StratShape } from '@/lib/types';
import { ColorPicker } from './ColorPicker';
import { iconOf, nameOf } from './shapes';

interface Props {
  shape: StratShape;
  /** `merge` groups a run of small changes (typing, sliding) into a single undo. */
  onChange: (change: (s: StratShape) => StratShape, merge?: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Everything that can be changed on the selected drawing, in one place. */
export function SelectionBar({ shape: s, onChange, onDuplicate, onDelete, onClose }: Props) {
  const icon = iconOf(s);
  return (
    <div role="group" aria-label={`Selected: ${nameOf(s)}`} className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-panel border border-edge/60 bg-raised p-2 pl-3 motion-safe:animate-pop lg:w-auto lg:shadow-xl">
      {s.type === 'text' ? (
        <>
          <input
            value={s.text}
            onChange={e => onChange(c => ({ ...c, text: e.target.value }) as StratShape, `text-${s.id}`)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); onClose(); } }}
            aria-label="Text of the note"
            placeholder="Write the note"
            className="field -ml-1 h-10 min-w-[170px] flex-1 lg:w-64 lg:flex-none"
          />
          <Segmented
            label="Size of the note"
            value={s.size ?? 'M'}
            onChange={size => onChange(c => ({ ...c, size }) as StratShape)}
            options={[{ value: 'S', label: 'S' }, { value: 'M', label: 'M' }, { value: 'L', label: 'L' }]}
          />
        </>
      ) : (
        <span className="flex items-center gap-2.5 font-semibold">
          {icon && 'agentRole' in s && <AgentAvatar icon={icon} role={s.agentRole} size={32} />}
          {nameOf(s)}
        </span>
      )}

      {s.type === 'circle' && (
        <label className="flex items-center gap-2 text-sm text-soft">
          Size
          <input
            type="range" min={8} max={220} value={Math.round(s.radius)}
            onChange={e => onChange(c => ({ ...c, radius: Number(e.target.value) }) as StratShape, `radius-${s.id}`)}
            className="w-28 accent-ink"
          />
        </label>
      )}
      {'color' in s && <ColorPicker value={s.color} onChange={color => onChange(c => ({ ...c, color }) as StratShape)} small />}

      <span className="ml-auto flex">
        <button type="button" onClick={onDuplicate} aria-label="Duplicate" title="Duplicate (Ctrl D)" className="btn btn-icon btn-ghost"><Copy size={17} aria-hidden /></button>
        <button type="button" onClick={onDelete} aria-label="Delete" title="Delete (Del)" className="btn btn-icon btn-ghost hover:!text-loss"><Trash2 size={17} aria-hidden /></button>
        <button type="button" onClick={onClose} aria-label="Unselect" title="Unselect (Esc)" className="btn btn-icon btn-ghost"><X size={18} aria-hidden /></button>
      </span>
    </div>
  );
}
