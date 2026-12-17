import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main id="content" className="page grid min-h-[70dvh] content-center py-16">
      <h1 className="title text-4xl sm:text-5xl">Page not found</h1>
      <p className="mt-3 max-w-read text-[17px] text-soft">The link may be wrong, or this page was removed.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-md btn-primary">Go home</Link>
        <Link href="/strategies" className="btn btn-md btn-secondary">Open the strat book</Link>
      </div>
    </main>
  );
}
