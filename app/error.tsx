'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="content" className="page grid min-h-[70dvh] content-center py-16">
      <h1 className="title text-4xl sm:text-5xl">This page stopped working</h1>
      <p className="mt-3 max-w-read text-[17px] text-soft">What was already saved is safe. Try again, or go back home.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-md btn-primary">Try again</button>
        <Link href="/" className="btn btn-md btn-secondary">Go home</Link>
      </div>
    </main>
  );
}
