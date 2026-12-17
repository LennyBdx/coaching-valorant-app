import { api } from '@/lib/api';
import { useTeamList, type Row } from '@/lib/hooks/useTeamList';
import type { MapStrategy, StratShape } from '@/lib/types';

export type StratInput = Pick<MapStrategy, 'mapSlug' | 'mapName' | 'name' | 'side' | 'shapes' | 'tags'>;

function toStrategy(row: Row): MapStrategy {
  return {
    id: row.id as string,
    mapSlug: row.map_slug as string,
    mapName: row.map_name as string,
    name: row.name as string,
    side: row.side as 'attack' | 'defense',
    shapes: (row.shapes as StratShape[]) ?? [],
    tags: (row.tags as string[]) ?? [],
    createdAt: row.created_at as string,
  };
}

export function useStrategies(mapSlug?: string) {
  const { items: strategies, setItems, status, reload, create, patch, remove } = useTeamList('strategies', toStrategy, mapSlug);

  const add = (s: StratInput) => create({
    map_slug: s.mapSlug, map_name: s.mapName, name: s.name, side: s.side,
    shapes: s.shapes, tags: s.tags, sort_order: strategies.length,
  });

  const update = (id: string, s: Pick<MapStrategy, 'name' | 'side' | 'shapes' | 'tags'>) => patch(id, { ...s }, s);

  async function reorder(fromId: string, toId: string) {
    const from = strategies.findIndex(s => s.id === fromId);
    const to = strategies.findIndex(s => s.id === toId);
    if (from === -1 || to === -1 || from === to) return;
    const next = [...strategies];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    try {
      await Promise.all(next.map((s, i) => api(`/api/strategies/${s.id}`, 'PATCH', { sort_order: i })));
    } catch (error) {
      setItems(strategies);
      throw error;
    }
  }

  return { strategies, status, reload, add, update, remove, reorder };
}
