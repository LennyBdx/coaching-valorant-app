'use client';

import { useRef, useState } from 'react';

interface Props {
  label: string;
  submitLabel: string;
  /** Resolves to true when the code is right. */
  onSubmit: (code: string) => Promise<boolean>;
  autoFocus?: boolean;
}

export function CodeForm({ label, submitLabel, onSubmit, autoFocus }: Props) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    let message = '';
    try {
      if (!(await onSubmit(code.trim()))) message = 'This code is not right. Check it and try again.';
    } catch {
      message = 'The code could not be checked. Check your connection and try again.';
    }
    setBusy(false);
    setError(message);
    if (message) {
      setCode('');
      input.current?.focus();
    }
  }

  return (
    <form onSubmit={submit} className={error ? 'motion-safe:animate-nudge' : ''}>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-soft">{label}</span>
        <div className="flex gap-2">
          <input
            ref={input}
            type="password"
            value={code}
            onChange={e => { setCode(e.target.value); setError(''); }}
            autoComplete="off"
            autoFocus={autoFocus}
            aria-invalid={!!error}
            className={`field min-w-0 ${error ? '!border-loss' : ''}`}
          />
          <button type="submit" disabled={busy || !code.trim()} className="btn btn-md btn-primary">
            {busy ? 'Checking…' : submitLabel}
          </button>
        </div>
      </label>
      <p role="alert" className="mt-2 text-sm text-loss empty:hidden">{error}</p>
    </form>
  );
}
