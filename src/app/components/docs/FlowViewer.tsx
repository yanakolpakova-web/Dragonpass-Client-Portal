import { useState, useEffect, useCallback } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import type { Frame } from './types';
import { FrameViewport } from './FrameViewport';
import { CONTROL_BASE } from '../shared/fieldStyles';

interface FlowViewerProps {
  frames: Frame[];
}

export function FlowViewer({ frames }: FlowViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset to first frame when flow changes
  useEffect(() => setActiveIndex(0), [frames]);

  const goPrev = useCallback(() => setActiveIndex(i => Math.max(0, i - 1)), []);
  const goNext = useCallback(() => setActiveIndex(i => Math.min(frames.length - 1, i + 1)), [frames.length]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goPrev, goNext]);

  const active = frames[activeIndex];
  if (!active) return null;

  // Build category groups for sidebar
  const categories: { label: string | null; frames: { frame: Frame; globalIndex: number }[] }[] = [];
  let currentCat: string | null = null;
  frames.forEach((f, i) => {
    if (f.category !== currentCat) {
      currentCat = f.category ?? null;
      categories.push({ label: currentCat, frames: [] });
    }
    categories[categories.length - 1].frames.push({ frame: f, globalIndex: i });
  });

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <div className="w-[280px] shrink-0 border-r border-[color:var(--border-default)] bg-white flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-[color:var(--border-default)] shrink-0">
          <span className="text-[12px] text-[color:var(--text-tertiary)] uppercase tracking-wider font-semibold">
            {frames.length} frames
          </span>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {categories.map((cat, ci) => (
            <div key={ci}>
              {cat.label && (
                <div className="px-4 pt-3 pb-1">
                  <span className="text-[10px] text-[color:var(--text-disabled)] uppercase tracking-wider font-semibold">
                    {cat.label}
                  </span>
                </div>
              )}
              {cat.frames.map(({ frame, globalIndex }) => (
                <button
                  key={frame.id}
                  onClick={() => setActiveIndex(globalIndex)}
                  className={`cursor-pointer w-full text-left px-4 py-2 flex items-start gap-2.5 transition-colors ${
                    globalIndex === activeIndex
                      ? 'bg-[#0a2333] text-white'
                      : 'text-[color:var(--text-primary)] hover:bg-[color:var(--surface-hover)]'
                  }`}
                >
                  <span
                    className={`text-[12px] font-semibold mt-0.5 w-5 shrink-0 text-right ${
                      globalIndex === activeIndex ? 'text-white/60' : 'text-[color:var(--text-disabled)]'
                    }`}
                  >
                    {globalIndex + 1}
                  </span>
                  <span className="text-[12px] font-medium leading-tight">
                    {frame.title}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Viewport */}
        <FrameViewport key={active.id}>
          {active.render()}
        </FrameViewport>

        {/* Footer: info + nav */}
        <div className="shrink-0 border-t border-[color:var(--border-default)] bg-white px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[14px] text-[color:var(--text-primary)] truncate">
              {active.title}
            </h3>
            <p className="text-[12px] text-[color:var(--text-tertiary)] mt-0.5 line-clamp-2">
              {active.description}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={goPrev}
              disabled={activeIndex === 0}
              className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-lg disabled:opacity-50`}
            >
              <CaretLeft size={14} />
            </button>
            <span className="text-[12px] text-[color:var(--text-tertiary)] tabular-nums w-12 text-center">
              {activeIndex + 1} / {frames.length}
            </span>
            <button
              onClick={goNext}
              disabled={activeIndex === frames.length - 1}
              className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-lg disabled:opacity-50`}
            >
              <CaretRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
