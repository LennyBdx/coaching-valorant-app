'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { CodeForm } from '@/components/ui/CodeForm';
import { mapSplash } from '@/lib/data/map-art';
import { plural } from '@/lib/format';
import { teamSlug, unlockTeam, useTeamAccess } from '@/lib/team-access';

export interface VodEntry { slug: string; map: string; date?: string; rounds: number; good: number; fix: number }
export interface VodTeam { name: string; reviews: VodEntry[] }

export function VodLibrary({ teams }: { teams: VodTeam[] }) {
  const access = useTeamAccess();
  const [asking, setAsking] = useState<string | null>(null);

  return (
    <div className="mt-8 flex flex-col">
      {teams.map(team => {
        const open = !!access?.unlocked[teamSlug(team.name)];
        return (
          <section key={team.name} className="grid gap-x-8 gap-y-4 border-t border-line py-7 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div>
              <h2 className="title text-2xl">{team.name}</h2>
              <p className="mt-1 text-muted">{plural(team.reviews.length, 'debrief')}</p>
            </div>

            {!access ? <div className="h-11" /> : !open ? (
              asking === team.name ? (
                <div className="max-w-md">
                  <CodeForm label={`${team.name} code`} submitLabel="Unlock" autoFocus onSubmit={code => unlockTeam(team.name, code)} />
                </div>
              ) : (
                <button type="button" onClick={() => setAsking(team.name)} className="btn btn-md btn-secondary justify-self-start">Enter the team code</button>
              )
            ) : !team.reviews.length ? (
              <p className="text-soft">No debrief yet.</p>
            ) : (
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {team.reviews.map(v => {
                  const splash = mapSplash(v.map);
                  return (
                    <li key={v.slug}>
                      <Link href={`/vod-reviews/${v.slug}`} className="group flex items-center gap-4 rounded-ctl p-2 transition-colors duration-150 hover:bg-panel">
                        <span className="relative block h-[68px] w-28 shrink-0 overflow-hidden rounded-ctl bg-raised">
                          {splash && <Image src={splash} alt="" fill sizes="112px" className="object-cover brightness-75 group-hover:brightness-100" />}
                        </span>
                        <span className="min-w-0">
                          <span className="title block text-lg leading-tight">{v.map}</span>
                          <span className="mt-0.5 block text-[15px] text-muted">{v.date ? `${v.date}, ` : ''}{plural(v.rounds, 'round')}</span>
                          <span className="block text-[15px] text-muted"><span className="text-win">{v.good} good</span>, <span className="text-warn">{v.fix} to fix</span></span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
