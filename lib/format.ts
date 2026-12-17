export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const shortDate = (iso: string) => {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Today as YYYY-MM-DD in the visitor's own timezone. */
export const todayLocal = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const hour = (h: number) => `${h % 24}:00`;

/** Drops the old "// " prefix some content still carries. */
export const clean = (s: string) => s.replace(/^\/\/\s*/, '');

export const SIDE_LABEL = { attack: 'Attack', defense: 'Defense' } as const;
