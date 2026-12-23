import { Bell, MagnifyingGlass, Gear, Trash } from '@phosphor-icons/react';
import { families, flatten, raw, type Token } from './tokens';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-4 py-2.5 border-b border-[color:var(--border-default)] last:border-b-0">{children}</div>;
}

function Chip({ hex }: { hex: string }) {
  return (
    <span
      className="w-9 h-9 rounded-lg shrink-0 border border-[color:var(--border-default)]"
      style={{ background: hex }}
    />
  );
}

/** One colour group, as the components ask for it. */
export function Swatches({ group }: { group: string }) {
  const rows: Token[] = flatten(group);
  return (
    <div className="my-5">
      {rows.map(t => (
        <Row key={t.path}>
          <Chip hex={t.hex} />
          <span className="w-[288px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>
            {t.path}
          </span>
          <span className="w-[110px] shrink-0 text-[14px] text-[color:var(--text-tertiary)]">{t.primitive}</span>
          <span className="w-[80px] shrink-0 text-[14px] text-[color:var(--text-tertiary)]" style={{ fontFamily: MONO }}>
            {t.hex}
          </span>
          <span className="text-[14px] text-[color:var(--text-tertiary)]">{t.use}</span>
        </Row>
      ))}
    </div>
  );
}

/** The approved scales every token resolves to. */
export function Palette() {
  return (
    <div className="my-5 flex flex-col gap-3">
      {families().map(f => (
        <div key={f.name}>
          <div className="text-[12px] text-[color:var(--text-tertiary)] mb-1">{f.name}</div>
          <div className="flex gap-1 flex-wrap">
            {f.steps.map(([step, hex]) => (
              <div key={step} className="w-[72px]">
                <div className="h-10 rounded-lg border border-[color:var(--border-default)]" style={{ background: hex }} />
                <div className="text-[12px] text-[color:var(--text-tertiary)] mt-1">{step}</div>
                <div className="text-[12px] text-[color:var(--text-tertiary)]" style={{ fontFamily: MONO }}>{hex}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Seven steps, each shown at its own size and weight. */
export function TypeScale() {
  // Largest first: a scale is read from the top of the page down, and the page
  // title is the top of it (Yana, 17 Dec).
  const steps = (Object.entries(raw('type')).filter(([k]) => !k.startsWith('_')) as [string, string[]][])
    .sort((a, b) => parseInt(b[1][0], 10) - parseInt(a[1][0], 10));
  return (
    <div className="my-5">
      {steps.map(([name, [size, weight, use]]) => (
        <Row key={name}>
          <span className="w-[90px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{name}</span>
          <span className="w-[110px] shrink-0 text-[14px] text-[color:var(--text-tertiary)]">{size} / {weight}</span>
          <span className="w-[260px] shrink-0 text-[color:var(--text-primary)]" style={{ fontSize: size, fontWeight: Number(weight) }}>
            Dragonpass
          </span>
          <span className="text-[14px] text-[color:var(--text-tertiary)]">{use}</span>
        </Row>
      ))}
    </div>
  );
}

/** The 4px scale, drawn to length. */
export function SpacingScale() {
  const scale = (raw('spacing').scale ?? []) as string[];
  return (
    <div className="my-5">
      {scale.map(v => (
        <Row key={v}>
          <span className="w-[70px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{v}</span>
          <span className="h-4 bg-[color:var(--primary-default)] rounded-sm" style={{ width: v === '0' ? 1 : v }} />
        </Row>
      ))}
    </div>
  );
}

export function RadiusScale() {
  const steps = Object.entries(raw('radius')).filter(([k]) => !k.startsWith('_')) as [string, string[]][];
  return (
    <div className="my-5 flex flex-wrap gap-5">
      {steps.map(([name, [value, use]]) => (
        <div key={name} className="w-[200px]">
          <div
            className="h-20 bg-[color:var(--surface-default)] border border-[color:var(--border-interactive)]"
            style={{ borderRadius: value === '9999px' ? 9999 : value }}
          />
          <div className="text-[14px] text-[color:var(--text-primary)] mt-2" style={{ fontFamily: MONO }}>{name} · {value}</div>
          <div className="text-[12px] text-[color:var(--text-tertiary)]">{use}</div>
        </div>
      ))}
    </div>
  );
}

type Effect = { value: string; primitive?: string; alpha?: string; use?: string; uses?: number };

export function Shadows() {
  // `effect` holds one nested ladder (shadow) beside entries that are not
  // shadows (focus.ring, scrim), so the list is flattened back out here, in the
  // order the file puts them (D92).
  const steps: [string, Effect][] = [];
  for (const [name, value] of Object.entries(raw('effect'))) {
    if (name.startsWith('_')) continue;
    const e = value as Effect | Record<string, Effect>;
    if (typeof (e as Effect).value === 'string') {
      steps.push([name, e as Effect]);
    } else {
      for (const [step, inner] of Object.entries(e as Record<string, Effect>)) {
        steps.push([`${name}.${step}`, inner]);
      }
    }
  }
  return (
    <div className="my-5 flex flex-wrap gap-6">
      {steps.map(([name, e]) => (
        <div key={name} className="w-[260px]">
          {/* The sample sits on the page's own background: a white card with a
              1px rim is invisible against the white of this page, which is the
              one thing the sample has to show. */}
          <div className="bg-[color:var(--surface-page)] rounded-xl p-5">
            <div
              className="h-16 bg-[color:var(--surface-default)] rounded-xl"
              style={name === 'scrim' ? { background: e.value } : { boxShadow: e.value }}
            />
          </div>
          <div className="text-[14px] text-[color:var(--text-primary)] mt-3" style={{ fontFamily: MONO }}>{name}</div>
          <div className="text-[12px] text-[color:var(--text-tertiary)]" style={{ fontFamily: MONO }}>{e.value}</div>
          {e.use && <div className="text-[12px] text-[color:var(--text-tertiary)] mt-0.5">{e.use}</div>}
        </div>
      ))}
    </div>
  );
}

/** The three sizes, in the three icon colours. */
export function IconSizes() {
  const sizes: [number, string][] = [
    [14, 'inline with 13px text — in a button, beside a label'],
    [16, 'on its own in a control — the close button, a row action'],
    [20, 'the nav rail and the top bar'],
  ];
  const colours = flatten('icon');
  return (
    <div className="my-5">
      {sizes.map(([size, use]) => (
        <Row key={size}>
          <span className="w-[60px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{size}px</span>
          <span className="w-[160px] shrink-0 flex items-center gap-3">
            {[MagnifyingGlass, Bell, Gear, Trash].map((Icon, i) => (
              <Icon key={i} size={size} className="text-[color:var(--icon-primary)]" />
            ))}
          </span>
          <span className="text-[14px] text-[color:var(--text-tertiary)]">{use}</span>
        </Row>
      ))}
      <div className="mt-6">
        {colours.map(t => (
          <Row key={t.path}>
            <Chip hex={t.hex} />
            <span className="w-[200px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{t.path}</span>
            <span className="w-[110px] shrink-0 text-[14px] text-[color:var(--text-tertiary)]">{t.primitive}</span>
            <span className="text-[14px] text-[color:var(--text-tertiary)]">{t.use}</span>
          </Row>
        ))}
      </div>
    </div>
  );
}

/** The two heights and the control radius, measured rather than described. */
export function ControlSizes() {
  const steps = Object.entries(raw('control')).filter(([k]) => !k.startsWith('_')) as [string, string[]][];
  return (
    <div className="my-5">
      {steps.map(([name, [value, use]]) => (
        <Row key={name}>
          <span className="w-[90px] shrink-0 text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{name}</span>
          <span className="w-[80px] shrink-0 text-[14px] text-[color:var(--text-tertiary)]" style={{ fontFamily: MONO }}>{value}</span>
          <span className="text-[14px] text-[color:var(--text-tertiary)]">{use}</span>
        </Row>
      ))}
    </div>
  );
}
