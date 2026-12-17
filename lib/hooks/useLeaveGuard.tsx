import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Confirm } from '@/components/ui/Confirm';

/**
 * While `dirty`, following a link of the page opens a dialog first.
 * Render `dialog`, and wrap the other ways out in `run`. Closing the tab can only use the browser's own message.
 */
export function useLeaveGuard(dirty: boolean, onLeave?: () => void) {
  const router = useRouter();
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target === '_blank' || link.pathname === window.location.pathname || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      const href = link.pathname + link.search + link.hash;
      setLeaving({ go: () => router.push(href) });
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, [dirty, router]);

  const run = (go: () => void) => { if (dirty) setLeaving({ go }); else go(); };

  const dialog = (
    <Confirm
      open={!!leaving}
      onClose={() => setLeaving(null)}
      title="Leave without saving?"
      message="What you changed on this page will be lost."
      confirmLabel="Leave"
      cancelLabel="Keep editing"
      onConfirm={() => { onLeave?.(); leaving?.go(); }}
    />
  );

  return { dialog, run };
}
