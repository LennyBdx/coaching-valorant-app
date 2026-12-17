import type { StratShape } from '@/lib/types';

export interface StratDraft {
  name: string;
  side: 'attack' | 'defense';
  shapes: StratShape[];
  tags: string[];
}

/* A drawing in progress is kept on this device, so a wrong click or a closed tab does not lose it. */
const PREFIX = 'strat_draft:';

export function readDraft(key: string): StratDraft | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    const d = raw ? (JSON.parse(raw) as StratDraft) : null;
    return d && Array.isArray(d.shapes) && Array.isArray(d.tags) && typeof d.name === 'string' ? d : null;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, draft: StratDraft) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(draft)); } catch { /* storage full or blocked: nothing to keep */ }
}

export function clearDraft(key: string) {
  try { localStorage.removeItem(PREFIX + key); } catch { /* same */ }
}
