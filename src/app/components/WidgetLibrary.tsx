import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, BarChart3, Check, Clock, PieChart, LineChart, Table, Hash } from 'lucide-react';
import { useApp } from '../store';
import { SearchInput } from './shared/SearchInput';
import { WidgetRenderer, WIDGET_DRAG_TYPE } from './DashboardCanvas';
import { ALL_WIDGETS } from '../data';
import type { Widget } from '../types';

// The width each type gets on a real dashboard — a KPI takes a third of the
// canvas, a chart a half, a table the lot. The preview lays the widget out at
// that width, then scales the whole thing down to fit the panel.
const CANVAS_WIDTH: Record<Widget['type'], number> = { KPI: 380, CHART: 620, TABLE: 1040 };

function WidgetPreview({ widget }: { widget: Widget }) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 1, width: 0, height: 0 });
  const natural = CANVAS_WIDTH[widget.type] ?? CANVAS_WIDTH.KPI;

  useLayoutEffect(() => {
    const measure = () => {
      const area = frame.current;
      const el = content.current;
      if (!area || !el) return;
      // offsetHeight is the untransformed layout height, so scaling it here
      // cannot feed back into the measurement.
      const h = el.offsetHeight;
      if (!h) return;
      const scale = Math.min(1, area.clientWidth / natural, area.clientHeight / h);
      setBox({ scale, width: natural * scale, height: h * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (frame.current) ro.observe(frame.current);
    if (content.current) ro.observe(content.current);
    return () => ro.disconnect();
  }, [widget.id, natural]);

  return (
    <div ref={frame} className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
      <div style={{ width: box.width || undefined, height: box.height || undefined }}>
        <div
          ref={content}
          style={{ width: natural, transform: `scale(${box.scale})`, transformOrigin: 'top left' }}
        >
          <WidgetRenderer widget={widget} />
        </div>
      </div>
    </div>
  );
}

function WidgetTypeBadge({ type }: { type: 'KPI' | 'CHART' | 'TABLE' }) {
  const styles = {
    KPI: 'bg-[#eff6ff] border-[#bedbff] text-[#1447e6]',
    CHART: 'bg-[#f0fdf4] border-[#bbf7d0] text-[#008236]',
    TABLE: 'bg-[#fef9c3] border-[#fde68a] text-[#92400e]',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${styles[type]}`}>
      {type}
    </span>
  );
}

function WidgetTypeIcon({ type, name }: { type: 'KPI' | 'CHART' | 'TABLE'; name: string }) {
  const cls = "text-[#90a1b9]";
  if (type === 'KPI') return <Hash size={16} className={cls} />;
  if (type === 'TABLE') return <Table size={16} className={cls} />;
  const lower = name.toLowerCase();
  if (lower.includes('channel') || lower.includes('distribution') || lower.includes('tier') || lower.includes('funnel') || lower.includes('value'))
    return <PieChart size={16} className={cls} />;
  if (lower.includes('trend') || lower.includes('reach') || lower.includes('adoption') || lower.includes('economy'))
    return <LineChart size={16} className={cls} />;
  return <BarChart3 size={16} className={cls} />;
}

export function WidgetLibrary() {
  const { state, dispatch } = useApp();

  const filteredCategories = state.widgetCategories.map(cat => ({
    ...cat,
    widgets: cat.widgets.filter(
      w =>
        w.name.toLowerCase().includes(state.widgetSearchQuery.toLowerCase()) ||
        w.description.toLowerCase().includes(state.widgetSearchQuery.toLowerCase())
    ),
  }));

  const hasResults = filteredCategories.some(c => c.widgets.length > 0);

  // Nothing is previewed until a widget is clicked in the list.
  const previewWidget = state.previewWidgetId
    ? ALL_WIDGETS.find(w => w.id === state.previewWidgetId)
    : undefined;

  return (
    <div className="bg-white w-[400px] flex flex-col border-r border-[rgba(0,0,0,0.04)] shrink-0 p-4 gap-4 overflow-hidden">
      {/* Sticky header + preview + search */}
      <div className="shrink-0 flex flex-col gap-3">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">
            Widget Library
          </h1>
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            Select a widget to preview before adding
          </p>
        </div>

        {/* Preview — label and type tag sit above the card */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-[#62748e] font-['Cabin',sans-serif] font-medium uppercase tracking-wider">
              Preview
            </p>
            {previewWidget && <WidgetTypeBadge type={previewWidget.type} />}
          </div>
          <div className="h-[184px] rounded-[14px] border border-[#e2e8f0] bg-[#f8fafc] p-4 flex flex-col">
            {previewWidget ? (
              <WidgetPreview widget={previewWidget} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 border border-dashed border-[#cad5e2] rounded-[14px] bg-[#fefeff]">
                <Clock size={16} className="text-[#62748e]" />
                <p className="font-['Cabin',sans-serif] font-medium text-[13px] text-[#62748e]">
                  Select a widget to preview
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <SearchInput
          value={state.widgetSearchQuery}
          onChange={value => dispatch({ type: 'SET_WIDGET_SEARCH', payload: value })}
          placeholder="Search widget"
        />
      </div>

      {/* Scrollable category list */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {!hasResults && state.widgetSearchQuery && (
          <div className="py-8 text-center">
            <p className="font-['Cabin',sans-serif] text-[14px] text-[#62748e]">
              No widgets found for "{state.widgetSearchQuery}"
            </p>
            <button
              onClick={() => dispatch({ type: 'SET_WIDGET_SEARCH', payload: '' })}
              className="cursor-pointer mt-2 text-[13px] text-[#1447e6] hover:underline font-['Cabin',sans-serif]"
            >
              Clear search
            </button>
          </div>
        )}

        {filteredCategories.map(cat => {
          if (state.widgetSearchQuery && cat.widgets.length === 0) return null;
          const totalInCategory = state.widgetCategories.find(c => c.id === cat.id)?.widgets.length ?? 0;

          return (
            <div key={cat.id}>
              {/* Category Header */}
              <button
                onClick={() => dispatch({ type: 'TOGGLE_CATEGORY', payload: cat.id })}
                className="cursor-pointer flex items-center justify-between w-full h-10 rounded-lg hover:bg-[#f9fafb] transition-colors px-1"
              >
                <div className="flex items-center gap-2">
                  {cat.isExpanded ? (
                    <ChevronDown size={16} className="text-[#62748e]" />
                  ) : (
                    <ChevronRight size={16} className="text-[#62748e]" />
                  )}
                  <span className="font-['Cabin',sans-serif] font-semibold text-[13px] text-[#0a2333]">
                    {cat.name}
                  </span>
                </div>
                <span className="bg-[#f1f5f9] rounded-full w-6 h-5 flex items-center justify-center font-['Cabin',sans-serif] font-semibold text-[11px] text-[#62748e]">
                  {totalInCategory}
                </span>
              </button>

              {/* Widget Items */}
              {cat.isExpanded && (
                <div className="flex flex-col border-l border-[#e2e8f0] ml-2 pl-2">
                  {cat.widgets.map(widget => {
                    const isAdded = state.selectedWidgetIds.includes(widget.id);
                    return (
                      <button
                        key={widget.id}
                        // Clicking only previews — widgets reach the dashboard by
                        // being dragged onto it, and only once.
                        onClick={() => dispatch({ type: 'SET_PREVIEW_WIDGET', payload: widget.id })}
                        draggable={!isAdded}
                        onDragStart={e => {
                          e.dataTransfer.setData(WIDGET_DRAG_TYPE, widget.id);
                          e.dataTransfer.effectAllowed = 'copy';
                          dispatch({ type: 'SET_PREVIEW_WIDGET', payload: widget.id });
                          // dataTransfer is unreadable during dragover, so the
                          // canvas learns which widget this is from the store.
                          dispatch({ type: 'SET_DRAGGING_WIDGET', payload: widget.id });
                        }}
                        onDragEnd={() => dispatch({ type: 'SET_DRAGGING_WIDGET', payload: null })}
                        className={`flex items-start gap-2.5 px-3 py-2 rounded-[10px] transition-colors text-left group ${
                          isAdded
                            ? 'cursor-default opacity-50'
                            : 'cursor-grab active:cursor-grabbing hover:bg-[#f9fafb]'
                        } ${
                          state.previewWidgetId === widget.id && !isAdded ? 'bg-[#f1f5f9]' : ''
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isAdded ? (
                            <Check size={16} className="text-[#22c55e]" />
                          ) : (
                            <WidgetTypeIcon type={widget.type} name={widget.name} />
                          )}
                        </div>
                        {/* Widget Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-['Cabin',sans-serif] font-medium text-[13px] text-[#0a2333]">
                              {widget.name}
                            </span>
                            <WidgetTypeBadge type={widget.type} />
                          </div>
                          <p className="font-['Cabin',sans-serif] text-[11px] text-[#62748e] leading-4 mt-0.5">
                            {widget.description}
                          </p>
                        </div>
                        {isAdded && (
                          <span className="shrink-0 mt-0.5 font-['Cabin',sans-serif] font-semibold text-[10px] uppercase tracking-wider text-[#62748e]">
                            Added
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}