import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useActiveTeam } from '@/lib/team-access';
import type { LoadStatus } from '@/lib/hooks/useTeamList';

export const DAYS  = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const HOURS = Array.from({ length: 11 }, (_, i) => i + 13);

export type WeekSlots       = Record<string, number[]>;
export type AllAvailability = Record<string, WeekSlots>;

export function useAvailability() {
  const team = useActiveTeam();
  const [all, setAll] = useState<AllAvailability>({});
  const [status, setStatus] = useState<LoadStatus>('loading');

  const reload = useCallback(async () => {
    if (!team) return;
    setStatus('loading');
    try {
      const rows = await api<{ player_name: string; slots: WeekSlots | null }[]>('/api/availability');
      setAll(Object.fromEntries(rows.map(r => [r.player_name, r.slots ?? {}])));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [team]);

  useEffect(() => { void reload(); }, [reload]);

  async function setPlayerSlots(playerName: string, slots: WeekSlots) {
    await api('/api/availability', 'POST', { playerName, slots });
    setAll(prev => ({ ...prev, [playerName]: slots }));
  }

  async function removePlayer(playerName: string) {
    await api('/api/availability', 'DELETE', { playerName });
    setAll(prev => { const next = { ...prev }; delete next[playerName]; return next; });
  }

  return { all, status, reload, players: Object.keys(all), setPlayerSlots, removePlayer };
}
