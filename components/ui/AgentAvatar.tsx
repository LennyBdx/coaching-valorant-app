import { ROLE_COLORS, type AgentRole } from '@/lib/data/agents';

/** Square portrait on a wash of the role colour. The name is always written next to it by the caller. */
export function AgentAvatar({ icon, role, size = 40 }: { icon: string; role: string; size?: number }) {
  const color = ROLE_COLORS[role as AgentRole] ?? '#69727E';
  return (
    <span className="block shrink-0 overflow-hidden rounded-chip" style={{ width: size, height: size, background: `color-mix(in oklab, ${color} 34%, #262A30)` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" width={size} height={size} loading="lazy" className="block size-full object-cover" />
    </span>
  );
}
