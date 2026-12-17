'use client';

import { LockKeyhole } from 'lucide-react';
import { CodeForm } from '@/components/ui/CodeForm';
import { unlockTeam, useActiveTeam } from '@/lib/team-access';
import { TEAMS } from '@/lib/data/teams';

const TEAM = TEAMS[0]; // ROZ only for now

/** Asks for the team code in place, so a shared link opens the right page once unlocked. */
export function TeamGate({ children }: { children: React.ReactNode }) {
  const team = useActiveTeam();

  if (team === null) {
    return <main className="page min-h-[70dvh] py-10" aria-busy="true"><span className="sr-only">Loading</span></main>;
  }
  if (team) return <>{children}</>;

  return (
    <main className="page grid min-h-[calc(100dvh-60px)] place-items-center py-10">
      <div className="w-full max-w-md">
        <LockKeyhole size={28} className="mb-5 text-brand" aria-hidden />
        <h1 className="title text-3xl">{TEAM.name} team space</h1>
        <p className="mb-7 mt-3 text-soft">
          One code opens the strategies, compos, match notes and planning. This device stays unlocked for 7 days.
        </p>
        <CodeForm label="Team code" submitLabel="Unlock" autoFocus onSubmit={code => unlockTeam(TEAM.name, code)} />
      </div>
    </main>
  );
}
