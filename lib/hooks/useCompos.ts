import { useTeamList, type Row } from '@/lib/hooks/useTeamList';
import type { CompoAgent, MapCompo } from '@/lib/types';

export type CompoInput = Pick<MapCompo, 'mapSlug' | 'mapName' | 'name' | 'agents'>;

function toCompo(row: Row): MapCompo {
  return {
    id: row.id as string,
    mapSlug: row.map_slug as string,
    mapName: row.map_name as string,
    name: row.name as string,
    agents: (row.agents as CompoAgent[]) ?? [],
    createdAt: row.created_at as string,
  };
}

export function useCompos(mapSlug?: string) {
  const { items: compos, status, reload, create, patch, remove } = useTeamList('compos', toCompo, mapSlug);
  const add = (c: CompoInput) => create({ map_slug: c.mapSlug, map_name: c.mapName, name: c.name, agents: c.agents });
  const update = (id: string, c: Pick<MapCompo, 'name' | 'agents'>) => patch(id, { ...c }, c);
  return { compos, status, reload, add, update, remove };
}
