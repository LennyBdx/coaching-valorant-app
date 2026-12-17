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
