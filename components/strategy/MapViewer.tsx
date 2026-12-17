'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Expand, MapPinned, Pause, Play } from 'lucide-react';
import type Konva from 'konva';
import { useToast } from '@/components/ui/Toast';
import type { ValorantMap } from '@/lib/data/maps';
import type { StratShape } from '@/lib/types';
import { MapCanvas, exportPng } from './MapCanvas';
import { StepBar } from './StepBar';
import { countSteps, onStep } from './shapes';
import { useCallouts } from './useCallouts';

export default function MapViewer({ map, name, shapes }: { map: ValorantMap; name: string; shapes: StratShape[] }) {
  const stage = useRef<Konva.Stage>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [callouts, toggleCallouts] = useCallouts();
  const [canExpand, setCanExpand] = useState(false);
  const toast = useToast();
  const steps = countSteps(shapes);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step + 1 < steps) setStep(step + 1);
      else setPlaying(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [playing, step, steps]);

  useEffect(() => { setCanExpand(document.fullscreenEnabled === true); }, []);

  async function download() {
    if (!stage.current) return;
    try {
      await exportPng(stage.current, map, callouts, `${map.name} ${name}${steps > 1 ? ` step ${step + 1}` : ''}`);
      toast('Image downloaded');
    } catch {
      toast('The image could not be created. Take a screenshot instead.', 'error');
    }
  }

  function expand() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else frame.current?.requestFullscreen().catch(() => toast('Full screen is blocked by the browser.', 'error'));
  }

  return (
    <div className="overflow-hidden rounded-panel border border-line bg-panel">
      <div ref={frame} className="aspect-square max-h-[calc(100dvh-170px)] w-full bg-panel p-2 sm:p-3">
        <MapCanvas ref={stage} map={map} shapes={onStep(shapes, step)} callouts={callouts} />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line p-2.5">
        {steps > 1 && (
          <>
            <button type="button" onClick={() => { if (!playing && step === steps - 1) setStep(0); setPlaying(!playing); }} className="btn btn-sm btn-primary">
              {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />} {playing ? 'Pause' : 'Play'}
            </button>
            <StepBar count={steps} current={step} onSelect={i => { setPlaying(false); setStep(i); }} />
          </>
        )}
        <button type="button" onClick={toggleCallouts} aria-pressed={callouts} className={`btn btn-sm ${callouts ? 'btn-secondary' : 'btn-ghost'}`}>
          <MapPinned size={16} aria-hidden /> Callouts
        </button>
        <span className="flex-1" />
        {canExpand && (
          <button type="button" onClick={expand} className="btn btn-sm btn-ghost"><Expand size={16} aria-hidden /> Full screen</button>
        )}
        <button type="button" onClick={download} className="btn btn-sm btn-ghost"><Download size={16} aria-hidden /> Save as image</button>
      </div>
    </div>
  );
}
