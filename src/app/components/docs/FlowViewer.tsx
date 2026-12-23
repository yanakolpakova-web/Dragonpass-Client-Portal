import { useState, useEffect, useCallback } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import type { Frame } from './types';
import { FrameViewport } from './FrameViewport';
import { IconButton } from '../shared/IconButton';
import { BODY_STRONG, CAPTION } from '../shared/typeStyles';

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
      // The frames hold live controls, and an arrow belongs to the one in focus.
      if (e.target instanceof Element && e.target.closest('input, textarea, [role="radiogroup"], [role="dialog"], .ant-segmented')) return;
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
      <div className="w-[280px] shrink-0 border-r border-[color:var(--border-default)] bg-[color:var(--surface-default)] flex flex-col overflow-hidden">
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
                  <span className="text-[10px] text-[color:var(--text-tertiary)] uppercase tracking-wider font-bold">
                    {cat.label}
                  </span>
                </div>
              )}
              {cat.frames.map(({ frame, globalIndex }) => (
                <button
                  key={frame.id}
                  onClick={() => setActiveIndex(globalIndex)}
                  aria-current={globalIndex === activeIndex ? 'true' : undefined}
                  className={`cursor-pointer w-full text-left px-4 py-2 flex items-start gap-2.5 text-[color:var(--text-primary)] transition-colors ${
                    globalIndex === activeIndex
                      ? 'bg-[color:var(--surface-selected)]'
                      : 'hover:bg-[color:var(--surface-hover)]'
                  }`}
                >
                  <span className="w-5 shrink-0 text-right text-[12px] leading-tight tabular-nums text-[color:var(--text-tertiary)]">
                    {globalIndex + 1}
                  </span>
                  <span className={`text-[12px] leading-tight ${globalIndex === activeIndex ? 'font-semibold' : ''}`}>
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
        <div className="shrink-0 border-t border-[color:var(--border-default)] bg-[color:var(--surface-default)] px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className={`${BODY_STRONG} truncate`}>
              {active.title}
            </h3>
            <p className={`${CAPTION} mt-0.5 line-clamp-2`}>
              {active.description}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <IconButton icon={CaretLeft} onClick={goPrev} disabled={activeIndex === 0} aria-label="Previous frame" />
            <span className="text-[12px] text-[color:var(--text-tertiary)] tabular-nums w-12 text-center">
              {activeIndex + 1} / {frames.length}
            </span>
            <IconButton icon={CaretRight} onClick={goNext} disabled={activeIndex === frames.length - 1} aria-label="Next frame" />
          </div>
        </div>
      </div>
    </div>
  );
}
