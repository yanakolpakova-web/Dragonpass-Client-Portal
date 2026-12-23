import { useLayoutEffect, useRef, useState } from 'react';
import { CaretDown, CaretRight, ChartBar, Check, Clock, ChartPie, ChartLine, Table, Hash } from '@phosphor-icons/react';
import { useApp } from '../store';
import { SearchInput } from './shared/SearchInput';
import { WidgetRenderer, WIDGET_DRAG_TYPE } from './DashboardCanvas';
import { ALL_WIDGETS } from '../data';
import type { Widget } from '../types';
import { BODY_STRONG } from './shared/typeStyles';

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
    KPI: 'bg-[color:var(--status-info-panel)] border-[color:var(--status-info-border-default)] text-[color:var(--status-info-text)]',
    CHART: 'bg-[color:var(--status-success-panel)] border-[color:var(--status-success-border-default)] text-[color:var(--status-success-text)]',
    TABLE: 'bg-[color:var(--status-warning-bg-default)] border-[color:var(--status-warning-border-default)] text-[color:var(--status-warning-text)]',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${styles[type]}`}>
      {type}
    </span>
  );
}

function WidgetTypeIcon({ type, name }: { type: 'KPI' | 'CHART' | 'TABLE'; name: string }) {
  const cls = "text-[color:var(--text-tertiary)]";
  if (type === 'KPI') return <Hash size={16} className={cls} />;
  if (type === 'TABLE') return <Table size={16} className={cls} />;
  const lower = name.toLowerCase();
  if (lower.includes('channel') || lower.includes('distribution') || lower.includes('tier') || lower.includes('funnel') || lower.includes('value'))
    return <ChartPie size={16} className={cls} />;
  if (lower.includes('trend') || lower.includes('reach') || lower.includes('adoption') || lower.includes('economy'))
    return <ChartLine size={16} className={cls} />;
  return <ChartBar size={16} className={cls} />;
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
    <div className="bg-[color:var(--surface-default)] w-[400px] flex flex-col border-r border-[color:var(--border-default)] shrink-0 p-4 gap-4 overflow-hidden">
      {/* Sticky header + preview + search */}
      <div className="shrink-0 flex flex-col gap-3">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="font-bold text-[16px] text-[color:var(--text-primary)]">
            Widget Library
          </h1>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            Select a widget to preview before adding
          </p>
        </div>

        {/* Preview — label and type tag sit above the card */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-[color:var(--text-tertiary)] font-semibold uppercase tracking-wider">
              Preview
            </p>
            {previewWidget && <WidgetTypeBadge type={previewWidget.type} />}
          </div>
          <div className="h-[184px] rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] p-4 flex flex-col">
            {previewWidget ? (
              <WidgetPreview widget={previewWidget} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 border border-dashed border-[color:var(--border-interactive)] rounded-xl bg-[color:var(--surface-default)]">
                <Clock size={16} className="text-[color:var(--text-tertiary)]" />
                <p className="font-medium text-[14px] text-[color:var(--text-tertiary)]">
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
            <p className="text-[14px] text-[color:var(--text-tertiary)]">
              No widgets found for "{state.widgetSearchQuery}"
            </p>
            <button
              onClick={() => dispatch({ type: 'SET_WIDGET_SEARCH', payload: '' })}
              className="cursor-pointer mt-2 text-[14px] text-[color:var(--status-info-text)] hover:underline"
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
                className="cursor-pointer flex items-center justify-between w-full h-10 rounded-lg hover:bg-[color:var(--surface-hover)] transition-colors px-1"
              >
                <div className="flex items-center gap-2">
                  {cat.isExpanded ? (
                    <CaretDown size={14} className="text-[color:var(--text-tertiary)]" />
                  ) : (
                    <CaretRight size={14} className="text-[color:var(--text-tertiary)]" />
                  )}
                  <span className={BODY_STRONG}>
                    {cat.name}
                  </span>
                </div>
                <span className="bg-[color:var(--badge-neutral-bg)] rounded-full w-6 h-5 flex items-center justify-center font-semibold text-[12px] text-[color:var(--text-tertiary)]">
                  {totalInCategory}
                </span>
              </button>

              {/* Widget Items */}
              {cat.isExpanded && (
                <div className="flex flex-col border-l border-[color:var(--border-default)] ml-2 pl-2">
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
                        className={`flex items-start gap-2.5 px-3 py-2 rounded-lg transition-colors text-left group ${
                          isAdded
                            ? 'cursor-default [--item-name:var(--text-disabled)] [--item-desc:var(--text-disabled)]'
                            : 'cursor-grab active:cursor-grabbing hover:bg-[color:var(--surface-hover)] [--item-name:var(--text-primary)] [--item-desc:var(--text-tertiary)]'
                        } ${
                          state.previewWidgetId === widget.id && !isAdded ? 'bg-[color:var(--surface-selected)]' : ''
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isAdded ? (
                            <Check size={16} className="text-[color:var(--status-success-text)]" />
                          ) : (
                            <WidgetTypeIcon type={widget.type} name={widget.name} />
                          )}
                        </div>
                        {/* Widget Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-[14px] text-[color:var(--item-name)]">
                              {widget.name}
                            </span>
                            <WidgetTypeBadge type={widget.type} />
                          </div>
                          <p className="text-[12px] text-[color:var(--item-desc)] leading-4 mt-0.5">
                            {widget.description}
                          </p>
                        </div>
                        {isAdded && (
                          <span className="shrink-0 mt-0.5 font-semibold text-[10px] uppercase tracking-wider text-[color:var(--text-tertiary)]">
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