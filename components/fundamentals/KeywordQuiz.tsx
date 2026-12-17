'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';

interface Item { term: string; text: string }
interface Question extends Item { choices: string[] }

const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const build = (items: Item[]): Question[] => shuffle(items).map(q => ({
  ...q, choices: shuffle([q.term, ...shuffle(items.filter(i => i.term !== q.term)).slice(0, 3).map(i => i.term)]),
}));

/** Reads a definition, asks for the word. */
export function KeywordQuiz({ items }: { items: Item[] }) {
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const begin = () => { setQuiz(build(items)); setAt(0); setPicked(null); setScore(0); };
  const q = quiz?.[at];

  return (
    <div className="rounded-panel bg-panel p-5 sm:p-7">
      {!quiz && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="title text-2xl leading-tight">Do you know them all?</h3>
            <p className="mt-1 text-soft">{items.length} definitions. Find the word for each one.</p>
          </div>
          <button type="button" onClick={begin} className="btn btn-md btn-primary">Start the quiz</button>
        </div>
      )}

      {q && (
        <div>
          <p className="text-[15px] text-muted">Question {at + 1} of {quiz.length}</p>
          <p className="title mt-2 max-w-[36ch] text-2xl leading-snug" aria-live="polite">{q.text}</p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {q.choices.map(c => {
              const right = picked && c === q.term;
              const wrong = picked === c && c !== q.term;
              return (
                <button
                  key={c}
                  type="button"
                  disabled={!!picked}
                  onClick={() => { setPicked(c); if (c === q.term) setScore(score + 1); }}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-ctl border px-4 text-left font-semibold transition-colors duration-150 ${
                    right ? 'border-win bg-win/15 text-win' : wrong ? 'border-loss bg-loss/10 text-loss' : picked ? 'border-line text-muted' : 'border-line bg-raised hover:border-edge hover:bg-lifted'
                  }`}
                >
                  {c}
                  {right && <Check size={18} aria-label="right answer" />}
                  {wrong && <X size={18} aria-label="wrong answer" />}
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex min-h-11 items-center justify-between gap-4">
            <p className="text-soft">{score} right so far</p>
            {picked && <button type="button" autoFocus onClick={() => { setAt(at + 1); setPicked(null); }} className="btn btn-md btn-primary">{at + 1 < quiz.length ? 'Next' : 'See my score'}</button>}
          </div>
        </div>
      )}

      {quiz && !q && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="title text-3xl leading-tight">{score} out of {quiz.length}</h3>
            <p className="mt-1 text-soft">{score === quiz.length ? 'All of them. You are ready for the server.' : 'Read the list again, then have another go.'}</p>
          </div>
          <button type="button" onClick={begin} className="btn btn-md btn-secondary">Play again</button>
        </div>
      )}
    </div>
  );
}
