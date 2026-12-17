'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { Check, TriangleAlert } from 'lucide-react';

type Kind = 'ok' | 'error';
interface ToastItem { id: number; kind: Kind; text: string }

const ToastContext = createContext<(text: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((text: string, kind: Kind = 'ok') => {
    const id = nextId++;
    setItems(prev => [...prev.slice(-2), { id, kind, text }]);
    setTimeout(() => setItems(prev => prev.filter(t => t.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-[70] flex flex-col items-center gap-2">
        {items.map(t => (
          <div key={t.id} className="flex items-center gap-2.5 rounded-ctl border border-edge/60 bg-raised px-4 py-3 text-[15px] font-medium shadow-xl motion-safe:animate-pop">
            {t.kind === 'ok'
              ? <Check size={18} className="text-win" aria-hidden />
              : <TriangleAlert size={18} className="text-loss" aria-hidden />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
