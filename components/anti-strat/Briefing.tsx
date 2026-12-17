import { AgentAvatar } from '@/components/ui/AgentAvatar';
import { getAgent } from '@/lib/data/agents';
import { clean } from '@/lib/format';
import type { AntiStratSection } from '@/lib/types';

function Cast({ agents }: { agents?: string[] }) {
  if (!agents?.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
      {agents.map(name => {
        const a = getAgent(name);
        return (
          <li key={name} className="flex items-center gap-2 text-sm font-medium text-soft">
            {a && <AgentAvatar icon={a.icon} role={a.role} size={28} />}
            {a?.name ?? name}
          </li>
        );
      })}
    </ul>
  );
}

/** One topic of an anti-strat, read like a briefing: where, what, why. */
export function Briefing({ id, section }: { id: string; section: AntiStratSection }) {
  return (
    <section id={id} className="scroll-mt-8 pt-10 first:pt-6 lg:scroll-mt-0 lg:first:pt-1">
      <h2 className="title mb-4 text-[26px] leading-tight sm:text-3xl">{section.title}</h2>
      {section.kind === 'cards' ? (
        <dl className="divide-y divide-line border-y border-line">
          {section.cards.map((c, i) => (
            <div key={i} className="grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-[150px_minmax(0,1fr)]">
              <dt className="font-semibold text-muted md:pt-0.5">{clean(c.label)}</dt>
              <dd>
                <h3 className="title text-lg leading-snug sm:text-xl">{c.heading}</h3>
                <p className="mt-1.5 max-w-read leading-relaxed text-soft">{c.text}</p>
                <Cast agents={c.agents} />
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex flex-col gap-4">
          {section.blocks.map((b, i) => (
            <div key={i} className="max-w-[820px] rounded-panel bg-panel p-5 sm:p-6">
              {!section.title.endsWith(clean(b.blockTitle)) && <h3 className="title mb-3 text-lg sm:text-xl">{clean(b.blockTitle)}</h3>}
              <ul className="max-w-read list-disc space-y-2.5 pl-5 leading-relaxed text-soft marker:text-muted">
                {b.items.map((item, j) => <li key={j}>{item}</li>)}
              </ul>
              <Cast agents={b.agents} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
