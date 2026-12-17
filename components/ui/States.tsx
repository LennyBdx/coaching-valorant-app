import type { LucideIcon } from 'lucide-react';

export function Empty({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-panel border border-dashed border-line px-6 py-16 text-center">
      <Icon size={28} className="mb-4 text-muted" aria-hidden />
      <p className="title text-xl">{title}</p>
      {text && <p className="mt-2 max-w-sm text-soft">{text}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-panel border border-loss/30 px-6 py-16 text-center">
      <p className="title text-xl">This could not be loaded</p>
      <p className="mt-2 text-soft">Check your connection, then try again.</p>
      <button type="button" onClick={onRetry} className="btn btn-md btn-secondary mt-6">Try again</button>
    </div>
  );
}

export function Skeletons({ count, className }: { count: number; className: string }) {
  return (
    <>
      <span className="sr-only" role="status">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden className={`rounded-panel bg-panel motion-safe:animate-pulse ${className}`} />
      ))}
    </>
  );
}
