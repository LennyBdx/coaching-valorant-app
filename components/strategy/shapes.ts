import type { StratShape } from '@/lib/types';

/** Coordinates are saved in this square space, whatever the size on screen. */
export const SPACE = 680;

export const DRAW_COLORS = [
  { value: '#ffffff', name: 'White' },
  { value: '#ff5c6c', name: 'Red' },
  { value: '#3fd6bf', name: 'Teal' },
  { value: '#ffae4a', name: 'Orange' },
  { value: '#b5a4ff', name: 'Violet' },
  { value: '#ffe35a', name: 'Yellow' },
];

export const STRAT_TAGS = ['rush', 'default', 'fake', 'save', 'retake', 'split', 'pistols'];

export const TEXT_SIZES = { S: 13, M: 17, L: 25 } as const;

/* ── Steps: the moments of a round, each with its own drawings ── */
export const MAX_STEPS = 8;
export const stepOf = (s: StratShape) => s.step ?? 0;
export const countSteps = (shapes: StratShape[]) => shapes.reduce((n, s) => Math.max(n, stepOf(s) + 1), 1);
export const onStep = (shapes: StratShape[], step: number) => shapes.filter(s => stepOf(s) === step);
/** Step 0 is left out of the data, so a strat without steps is saved exactly as before. */
export function withStep(s: StratShape, step: number): StratShape {
  const next = { ...s };
  if (step) next.step = step; else delete next.step;
  return next;
}
/** What is worth saving: no blank note, no empty step in between. */
export function tidy(shapes: StratShape[]): StratShape[] {
  const kept = shapes.filter(s => s.type !== 'text' || s.text.trim());
  const used = Array.from(new Set(kept.map(stepOf))).sort((a, b) => a - b);
  return kept.map(s => withStep(s, used.indexOf(stepOf(s))));
}

export const KIND: Record<StratShape['type'], string> = {
  arrow: 'Arrow', wall: 'Wall', path: 'Line', circle: 'Area', text: 'Note', agent: 'Agent', ability: 'Ability',
};
export const nameOf = (s: StratShape) => (s.type === 'agent' ? s.agentName : s.type === 'ability' ? s.abilityName : KIND[s.type]);

/** Moves a shape by an offset, for both point-based and x/y shapes. */
export function translate(s: StratShape, dx: number, dy: number): StratShape {
  if ('points' in s) return { ...s, points: s.points.map((v, i) => v + (i % 2 ? dy : dx)) };
  return { ...s, x: s.x + dx, y: s.y + dy };
}

export const iconOf = (s: StratShape): string | null =>
  s.type === 'agent' ? s.agentIcon : s.type === 'ability' ? s.abilityIcon : null;

/** Agents present in a strat, with the abilities placed for each of them. */
export function castOf(shapes: StratShape[]) {
  const cast = new Map<string, { name: string; role: string; abilities: string[] }>();
  for (const s of shapes) {
    if (s.type !== 'agent' && s.type !== 'ability') continue;
    const entry = cast.get(s.agentName) ?? { name: s.agentName, role: s.agentRole, abilities: [] };
    if (s.type === 'ability' && !entry.abilities.includes(s.abilityName)) entry.abilities.push(s.abilityName);
    cast.set(s.agentName, entry);
  }
  return Array.from(cast.values());
}
