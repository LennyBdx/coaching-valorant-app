import { DRAW_COLORS } from './shapes';

export function ColorPicker({ value, onChange, small }: { value: string; onChange: (color: string) => void; small?: boolean }) {
  return (
    <div role="group" aria-label="Colour" className={`flex ${small ? 'gap-1.5' : 'gap-2.5 lg:justify-between lg:gap-0'}`}>
      {DRAW_COLORS.map(c => (
        <button
          key={c.value}
          type="button"
          onClick={() => onChange(c.value)}
          aria-label={c.name}
          title={c.name}
          aria-pressed={value === c.value}
          className={`rounded-full border-2 ${small ? 'size-6 border-raised coarse:size-9' : 'size-7 border-ground coarse:size-10'} ${value === c.value ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-edge'}`}
          style={{ background: c.value }}
        />
      ))}
    </div>
  );
}
