import { docTabs } from '../app/components/docs/DocsLayout';
import type { Frame } from '../app/components/docs/types';

const SLIDE_W = 1440;
const FRAME_H = 900;

function Footer({ frame, index, total }: { frame: Frame; index: number; total: number }) {
  return (
    <div className="flex items-center gap-6 border-t border-[#e5e7eb] bg-white px-10" style={{ height: 64 }}>
      {frame.category && (
        <span className="font-['Cabin',sans-serif] shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af]">
          {frame.category}
        </span>
      )}
      <p className="font-['Cabin',sans-serif] min-w-0 flex-1 truncate text-[12px] text-[#6a7282]">
        {frame.description}
      </p>
      <span className="font-['Cabin',sans-serif] shrink-0 text-[11px] tabular-nums text-[#9ca3af]">
        {index} / {total}
      </span>
    </div>
  );
}

function Cover({ label, total, categories }: { label: string; total: number; categories: string[] }) {
  return (
    <div className="slide flex flex-col justify-between bg-white px-20 py-20">
      <div>
        <span className="font-['Cabin',sans-serif] text-[13px] font-semibold uppercase tracking-[0.2em] text-[#586e7d]">
          Dragonpass Client Portal
        </span>
        <h1 className="font-['Cabin',sans-serif] mt-6 text-[64px] font-bold leading-[1.05] text-[#0a2333]">{label}</h1>
        <p className="font-['Cabin',sans-serif] mt-5 max-w-[760px] text-[18px] leading-relaxed text-[#586e7d]">
          Every commercial surface in the portal, in all five tenant states — what the mark looks like, where it sits,
          what a blocked click opens, and what a trial changes.
        </p>
      </div>
      <div className="flex items-end justify-between border-t border-[#e5e7eb] pt-8">
        <div className="flex max-w-[940px] flex-wrap gap-x-9 gap-y-2">
          {categories.map(c => (
            <span key={c} className="font-['Cabin',sans-serif] text-[13px] font-semibold text-[#0a2333]">
              {c}
            </span>
          ))}
        </div>
        <span className="font-['Cabin',sans-serif] text-[13px] tabular-nums text-[#9ca3af]">{total} frames</span>
      </div>
    </div>
  );
}

function Contents({ groups, firstPage }: { groups: { label: string; frames: Frame[] }[]; firstPage: number }) {
  let n = 0;
  const numbered = groups.map(g => ({
    label: g.label,
    frames: g.frames.map(f => ({ frame: f, index: ++n })),
  }));
  const half = Math.ceil(numbered.length / 2);

  const column = (part: typeof numbered) => (
    <div className="flex-1 space-y-7">
      {part.map(g => (
        <div key={g.label}>
          <span className="font-['Cabin',sans-serif] text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af]">
            {g.label}
          </span>
          <div className="mt-2 space-y-1.5">
            {g.frames.map(({ frame, index }) => (
              <div key={frame.id} className="flex items-baseline gap-3">
                <span className="font-['Cabin',sans-serif] w-6 shrink-0 text-right text-[11px] tabular-nums text-[#9ca3af]">
                  {index}
                </span>
                <span className="font-['Cabin',sans-serif] flex-1 truncate text-[14px] text-[#0a2333]">
                  {frame.title}
                </span>
                <span className="font-['Cabin',sans-serif] shrink-0 text-[11px] tabular-nums text-[#9ca3af]">
                  p.{firstPage + index - 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="slide bg-white px-20 py-16">
      <h2 className="font-['Cabin',sans-serif] text-[28px] font-bold text-[#0a2333]">Contents</h2>
      <div className="mt-10 flex gap-16">
        {column(numbered.slice(0, half))}
        {column(numbered.slice(half))}
      </div>
    </div>
  );
}

export default function DeckExport() {
  const query = new URLSearchParams(window.location.search);
  const tabId = query.get('tab') ?? 'paid-marks';
  const only = query.get('only');
  const tab = docTabs.find(t => t.id === tabId) ?? docTabs[docTabs.length - 1];
  const frames = only ? tab.frames.filter(f => f.id === only) : tab.frames;

  if (only) {
    return (
      <div className="deck bg-[#f3f4f6]" style={{ width: SLIDE_W }}>
        {frames.map((frame, i) => (
          <div key={frame.id} className="slide bg-white">
            <div style={{ width: SLIDE_W, height: FRAME_H, overflow: 'hidden' }}>{frame.render()}</div>
            <Footer frame={frame} index={i + 1} total={frames.length} />
          </div>
        ))}
      </div>
    );
  }

  const groups: { label: string; frames: Frame[] }[] = [];
  frames.forEach(f => {
    const label = f.category ?? '—';
    if (groups[groups.length - 1]?.label !== label) groups.push({ label, frames: [] });
    groups[groups.length - 1].frames.push(f);
  });

  return (
    <div className="deck bg-[#f3f4f6]" style={{ width: SLIDE_W }}>
      <Cover label={tab.label} total={frames.length} categories={groups.map(g => g.label)} />
      <Contents groups={groups} firstPage={3} />
      {frames.map((frame, i) => (
        <div key={frame.id} className="slide bg-white">
          <div style={{ width: SLIDE_W, height: FRAME_H, overflow: 'hidden' }}>{frame.render()}</div>
          <Footer frame={frame} index={i + 1} total={frames.length} />
        </div>
      ))}
    </div>
  );
}
