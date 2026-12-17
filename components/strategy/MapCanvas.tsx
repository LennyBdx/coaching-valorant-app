'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { Arrow, Circle as KCircle, Group, Image as KImage, Layer, Line, Stage, Text as KText } from 'react-konva';
import type Konva from 'konva';
import { CALLOUTS, type Callout } from '@/lib/data/callouts';
import { proxied } from '@/lib/data/map-art';
import { ROLE_COLORS, SLOT_LABELS, type AgentRole } from '@/lib/data/agents';
import type { ValorantMap } from '@/lib/data/maps';
import type { StratShape } from '@/lib/types';
import { SPACE, iconOf } from './shapes';

type PointerEvt = Konva.KonvaEventObject<PointerEvent>;
type Point = { x: number; y: number };

interface ShapeProps {
  s: StratShape;
  image?: HTMLImageElement;
  selected?: boolean;
  /** Grab and move the shape instead of drawing over it. */
  movable?: boolean;
  /** Return true when the press was used, so the map does not also react to it. */
  onPress?: (id: string) => boolean;
  onErase?: (id: string) => void;
  onMove?: (id: string, dx: number, dy: number) => void;
  onEditText?: (id: string) => void;
}

function ShapeNode({ s, image, selected, movable, onPress, onErase, onMove, onEditText }: ShapeProps) {
  const halo = selected ? { shadowColor: '#ffffff', shadowBlur: 14, shadowOpacity: 1 } : {};
  const x = 'x' in s ? s.x : 0;
  const y = 'y' in s ? s.y : 0;
  const edit = () => { if (s.type === 'text') onEditText?.(s.id); };
  const setCursor = (e: PointerEvt, value: string) => {
    const stage = e.target.getStage();
    if (stage) stage.container().style.cursor = value;
  };

  return (
    <Group
      x={x}
      y={y}
      draggable={movable}
      onPointerDown={(e: PointerEvt) => { if (e.evt.button === 0 && onPress?.(s.id)) e.cancelBubble = true; }}
      onContextMenu={e => { if (onErase) { e.evt.preventDefault(); onErase(s.id); } }}
      onDblClick={edit}
      onDblTap={edit}
      onPointerEnter={(e: PointerEvt) => { if (movable) setCursor(e, 'grab'); }}
      onPointerLeave={(e: PointerEvt) => { if (movable) setCursor(e, ''); }}
      onDragEnd={e => {
        const dx = e.target.x() - x;
        const dy = e.target.y() - y;
        e.target.position({ x, y });
        onMove?.(s.id, dx, dy);
      }}
    >
      {s.type === 'arrow' && (
        <Arrow points={s.points} stroke={s.color} fill={s.color} strokeWidth={3.5} pointerLength={13} pointerWidth={11} lineCap="round" hitStrokeWidth={20} {...halo} />
      )}
      {s.type === 'wall' && (
        <>
          <Line points={s.points} stroke={s.color} strokeWidth={14} opacity={0.22} hitStrokeWidth={22} />
          <Line points={s.points} stroke={s.color} strokeWidth={3} dash={[10, 5]} listening={false} {...halo} />
        </>
      )}
      {s.type === 'path' && (
        <Line points={s.points} stroke={s.color} strokeWidth={3.5} tension={0.4} lineCap="round" lineJoin="round" hitStrokeWidth={20} {...halo} />
      )}
      {s.type === 'circle' && (
        <KCircle radius={s.radius} fill={s.color + '30'} stroke={s.color} strokeWidth={2} {...halo} />
      )}
      {s.type === 'text' && (
        <KText
          text={s.text} fill={s.color} fontSize={16} fontStyle="bold" fontFamily="Arial, sans-serif"
          stroke="#101214" strokeWidth={4} fillAfterStrokeEnabled lineJoin="round" hitStrokeWidth={14} {...halo}
        />
      )}
      {s.type === 'agent' && (
        <Token color={ROLE_COLORS[s.agentRole as AgentRole]} image={image} fallback={s.agentName.slice(0, 2)} radius={17} halo={halo} />
      )}
      {s.type === 'ability' && (
        <Token color={ROLE_COLORS[s.agentRole as AgentRole]} image={image} fallback={SLOT_LABELS[s.abilitySlot] ?? '?'} radius={14} padded halo={halo} />
      )}
    </Group>
  );
}

function Token({ color = '#9BA3AE', image, fallback, radius, padded, halo }: {
  color?: string; image?: HTMLImageElement; fallback: string; radius: number; padded?: boolean; halo: object;
}) {
  const half = padded ? radius * 0.68 : radius;
  return (
    <>
      <KCircle radius={radius} fill="#23272D" stroke={color} strokeWidth={5} {...halo} />
      <KCircle radius={radius} fill="#23272D" listening={false} />
      {image ? (
        <Group clipFunc={ctx => { ctx.arc(0, 0, radius, 0, Math.PI * 2); }} listening={false}>
          <KImage image={image} x={-half} y={-half} width={half * 2} height={half * 2} />
        </Group>
      ) : (
        <KText text={fallback} x={-radius} y={-6} width={radius * 2} align="center" fontSize={12} fontStyle="bold" fill="#ffffff" listening={false} />
      )}
    </>
  );
}

/** Loads the portraits and ability icons used on the canvas. */
function useIcons(urls: string[]) {
  const cache = useRef(new Map<string, HTMLImageElement | 'loading'>());
  const [, refresh] = useState(0);
  const key = Array.from(new Set(urls)).join('|');

  useEffect(() => {
    for (const url of key ? key.split('|') : []) {
      if (cache.current.has(url)) continue;
      cache.current.set(url, 'loading');
      const img = new window.Image();
      img.onload = () => { cache.current.set(url, img); refresh(n => n + 1); };
      img.onerror = () => { cache.current.delete(url); };
      img.src = proxied(url, 96);
    }
  }, [key]);

  return (url: string | null) => {
    const hit = url ? cache.current.get(url) : undefined;
    return hit && hit !== 'loading' ? hit : undefined;
  };
}

interface Props extends Omit<ShapeProps, 's' | 'image' | 'selected'> {
  map: ValorantMap;
  shapes: StratShape[];
  callouts: boolean;
  selectedId?: string | null;
  cursor?: string;
  onDown?: (p: Point) => void;
  onDraw?: (p: Point) => void;
  /** Overlay placed on the map, given its size in pixels. */
  overlay?: (size: number) => React.ReactNode;
}

/** The minimap with everything drawn on it. Always fills the largest square its box allows. */
export const MapCanvas = forwardRef<Konva.Stage, Props>(function MapCanvas(
  { map, shapes, callouts, selectedId, cursor, onDown, onDraw, overlay, ...shape }, ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const icon = useIcons(shapes.map(iconOf).filter((u): u is string => !!u));

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize(Math.floor(Math.min(entry.contentRect.width, entry.contentRect.height)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = size / SPACE;
  const pointer = (e: PointerEvt) => e.target.getStage()?.getRelativePointerPosition() ?? null;

  return (
    <div ref={box} className="grid size-full min-h-0 place-items-center overflow-hidden">
      {size > 0 && (
        <div className="relative select-none" style={{ width: size, height: size, cursor, touchAction: onDown ? 'none' : undefined }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={proxied(map.displayIcon, 1080)} alt={`${map.name} minimap`} draggable={false} className="absolute inset-0 size-full object-contain" />
          {callouts && <Callouts map={map} size={size} />}
          <Stage
            ref={ref}
            width={size}
            height={size}
            scaleX={scale}
            scaleY={scale}
            className="absolute inset-0"
            onPointerDown={(e: PointerEvt) => { const p = pointer(e); if (p && e.evt.button === 0) onDown?.(p); }}
            onPointerMove={(e: PointerEvt) => { const p = pointer(e); if (p) onDraw?.(p); }}
            onContextMenu={e => { if (onDown) e.evt.preventDefault(); }}
          >
            <Layer>
              {shapes.map(s => (
                <ShapeNode key={s.id} s={s} image={icon(iconOf(s))} selected={s.id === selectedId} {...shape} />
              ))}
            </Layer>
          </Stage>
          {overlay?.(size)}
        </div>
      )}
    </div>
  );
});

const isSite = (c: Callout) => c.name.length === 1;
const shortName = (c: Callout) => (isSite(c) ? c.name : c.name.replace(/^[ABC] /, ''));

function Callouts({ map, size }: { map: ValorantMap; size: number }) {
  const small = size < 560;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {(CALLOUTS[map.slug] ?? []).map((c, i) => {
        // On a phone the full list would cover the map: keep the sites and the spawns.
        if (small && !isSite(c) && !c.name.endsWith('Spawn')) return null;
        return (
          <span
            key={i}
            className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap [text-shadow:0_0_3px_#101214,0_0_2px_#101214] ${isSite(c) ? 'title' : 'font-semibold'}`}
            style={{ left: `${c.x}%`, top: `${c.y}%`, fontSize: isSite(c) ? size * 0.045 : Math.max(10, size * 0.0155) }}
          >
            {shortName(c)}
          </span>
        );
      })}
    </div>
  );
}

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new window.Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('image'));
  img.src = src;
});

/** Saves the map and its drawings as a 1360 px PNG. Rejects when the browser refuses. */
export async function exportPng(stage: Konva.Stage, map: ValorantMap, callouts: boolean, fileName: string) {
  const S = SPACE * 2;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#15171A';
  ctx.fillRect(0, 0, S, S);
  ctx.drawImage(await load(proxied(map.displayIcon, 1080)), 0, 0, S, S);
  if (callouts) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#101214';
    ctx.fillStyle = '#ffffff';
    for (const c of CALLOUTS[map.slug] ?? []) {
      ctx.font = isSite(c) ? 'bold 60px Arial' : 'bold 21px Arial';
      ctx.lineWidth = isSite(c) ? 8 : 5;
      ctx.strokeText(shortName(c), (c.x / 100) * S, (c.y / 100) * S);
      ctx.fillText(shortName(c), (c.x / 100) * S, (c.y / 100) * S);
    }
  }
  ctx.drawImage(await load(stage.toDataURL({ pixelRatio: S / stage.width() })), 0, 0, S, S);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('blocked'))), 'image/png');
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'strat'}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
