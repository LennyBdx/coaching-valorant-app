import Image from 'next/image';
import { ROLE_COLORS, type AgentRole } from '@/lib/data/agents';
import type { StratShape } from '@/lib/types';
import { SPACE, iconOf, onStep } from './shapes';

/** Small still of a strat: the minimap and its drawings, without loading the canvas library. */
export function StratThumb({ mapImage, shapes }: { mapImage: string; shapes: StratShape[] }) {
  return (
    <span className="relative block aspect-square w-full">
      <Image src={mapImage} alt="" fill sizes="320px" className="object-contain opacity-70" />
      <svg viewBox={`0 0 ${SPACE} ${SPACE}`} className="absolute inset-0 size-full" aria-hidden>
        {onStep(shapes, 0).map(s => <ThumbShape key={s.id} s={s} />)}
      </svg>
    </span>
  );
}

function ThumbShape({ s }: { s: StratShape }) {
  switch (s.type) {
    case 'arrow': {
      const [x1, y1, x2, y2] = s.points;
      const a = Math.atan2(y2 - y1, x2 - x1);
      const head = [a + 2.6, a - 2.6].map(t => `${x2 + 24 * Math.cos(t)},${y2 + 24 * Math.sin(t)}`).join(' ');
      return (
        <g stroke={s.color} strokeLinecap="round" strokeLinejoin="round">
          <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={7} />
          <polygon points={`${x2},${y2} ${head}`} fill={s.color} strokeWidth={4} />
        </g>
      );
    }
    case 'wall':
      return <line x1={s.points[0]} y1={s.points[1]} x2={s.points[2]} y2={s.points[3]} stroke={s.color} strokeWidth={10} strokeDasharray="18 8" />;
    case 'path':
      return <polyline points={s.points.join(' ')} fill="none" stroke={s.color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
    case 'circle':
      return <circle cx={s.x} cy={s.y} r={s.radius} fill={s.color} fillOpacity={0.22} stroke={s.color} strokeWidth={5} />;
    case 'agent':
    case 'ability': {
      const half = s.type === 'agent' ? 24 : 16;
      return (
        <g transform={`translate(${s.x} ${s.y})`}>
          <circle r="28" fill={ROLE_COLORS[s.agentRole as AgentRole] ?? '#9BA3AE'} />
          <circle r="24" fill="#23272D" />
          <image href={iconOf(s)!} x={-half} y={-half} width={half * 2} height={half * 2} style={{ clipPath: 'circle(50%)' }} />
        </g>
      );
    }
    default:
      return null;
  }
}
