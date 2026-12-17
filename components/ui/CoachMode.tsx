'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { validateAdminCode } from '@/app/actions/validateAdminCode';
import { CodeForm } from '@/components/ui/CodeForm';
import { Dialog } from '@/components/ui/Dialog';

const KEY = 'coach_mode';

interface Coach {
  on: boolean;
  /** Runs the action now in coach mode, or after the admin code. */
  request: (action?: () => void) => void;
  leave: () => void;
}

const CoachContext = createContext<Coach>({ on: false, request: () => {}, leave: () => {} });
export const useCoach = () => useContext(CoachContext);

export function CoachProvider({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  const [asking, setAsking] = useState(false);
  const pending = useRef<(() => void) | undefined>(undefined);

  useEffect(() => { setOn(sessionStorage.getItem(KEY) === '1'); }, []);

  const request = useCallback((action?: () => void) => {
    if (on) { action?.(); return; }
    pending.current = action;
    setAsking(true);
  }, [on]);

  const leave = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setOn(false);
  }, []);

  const value = useMemo(() => ({ on, request, leave }), [on, request, leave]);

  return (
    <CoachContext.Provider value={value}>
      {children}
      <Dialog open={asking} onClose={() => { pending.current = undefined; setAsking(false); }} title="Coach mode">
        <p className="mb-5 text-soft">
          Enter the admin code to add, edit or delete. You will not be asked again in this tab.
        </p>
        <CodeForm
          label="Admin code"
          submitLabel="Unlock"
          autoFocus
          onSubmit={async code => {
            const ok = await validateAdminCode(code);
            if (ok) {
              sessionStorage.setItem(KEY, '1');
              setOn(true);
              setAsking(false);
              const action = pending.current;
              pending.current = undefined;
              action?.();
            }
            return ok;
          }}
        />
      </Dialog>
    </CoachContext.Provider>
  );
}
