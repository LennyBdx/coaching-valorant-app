import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { useActiveTeam } from '@/lib/team-access';

export type LoadStatus = 'loading' | 'ready' | 'error';
export type Row = Record<string, unknown>;

/** Shared list logic for the team's strategies, compos and match notes. Mutations throw on failure. */
export function useTeamList<T extends { id: string }>(
  resource: 'strategies' | 'compos' | 'match-notes',
  toItem: (row: Row) => T,
  mapSlug?: string,
) {
  const team = useActiveTeam();
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (!team) return;
    const call = ++latest.current;
    setStatus('loading');
    try {
      const query = mapSlug ? `?map=${encodeURIComponent(mapSlug)}` : '';
      const rows = await api<Row[]>(`/api/${resource}${query}`);
      if (call !== latest.current) return;
      setItems(rows.map(toItem));
      setStatus('ready');
    } catch {
      if (call === latest.current) setStatus('error');
    }
  }, [team, resource, mapSlug, toItem]);

  useEffect(() => { void reload(); }, [reload]);

  async function create(row: Row): Promise<T> {
    const saved = await api<Row | null>(`/api/${resource}`, 'POST', row);
    // The API answers 200 with `null` when the database refuses the row.
    if (!saved) throw new ApiError(500);
    const item = toItem(saved);
    setItems(prev => [...prev, item]);
    return item;
  }

  async function patch(id: string, row: Row, changes: Partial<T>) {
    await api(`/api/${resource}/${id}`, 'PATCH', row);
    setItems(prev => prev.map(i => (i.id === id ? { ...i, ...changes } : i)));
  }

  async function remove(id: string) {
    await api(`/api/${resource}/${id}`, 'DELETE');
    setItems(prev => prev.filter(i => i.id !== id));
  }

  return { items, setItems, status, reload, create, patch, remove };
}
