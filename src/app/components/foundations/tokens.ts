import tokensJson from '../../../../migration/tokens.json';
import primitivesJson from '../../../../migration/primitives.json';

/**
 * The Foundations pages read the token file itself, not a copy of it. That is
 * the whole point: a value shown here cannot drift from the value the theme is
 * built with, because `gen-theme.py` reads the same file (D87).
 *
 * A colour token is `[primitive, hex]` with an optional note; a group is either
 * flat (text, border) or nested as deep as it needs (`status.error.bg.hover`),
 * and `flatten` turns either into the same list.
 */
export type Token = {
  /** `text.tertiary`, `status.success.bg.default` — the name a component asks for. */
  path: string;
  /** `slate-500` — the step on the scale the value comes from. */
  primitive: string;
  hex: string;
  use?: string;
};

type Entry = unknown;

// The files carry `_source` and `_note` strings beside the groups, so the
// shape is narrower than the index signature below; `unknown` first.
const tokens = tokensJson as unknown as Record<string, Record<string, Entry>>;
const primitives = primitivesJson as unknown as Record<string, Record<string, string>>;

const isTriple = (v: Entry): v is [string, string, string?] =>
  Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string' && v[1].startsWith('#');

export function flatten(group: string): Token[] {
  const out: Token[] = [];
  const walk = (node: Record<string, Entry>, path: string) => {
    for (const [name, value] of Object.entries(node)) {
      if (name.startsWith('_')) continue;
      if (isTriple(value)) out.push({ path: `${path}.${name}`, primitive: value[0], hex: value[1], use: value[2] });
      else if (value && typeof value === 'object' && !Array.isArray(value)) walk(value as Record<string, Entry>, `${path}.${name}`);
    }
  };
  walk(tokens[group] ?? {}, group);
  return out;
}

/** The note the token file carries for a group — the reasoning, in Yana's words. */
export function note(group: string): string | undefined {
  const n = (tokens[group] as Record<string, unknown> | undefined)?._note;
  return typeof n === 'string' ? n : undefined;
}

/** A raw group, for the scales that are not colours. */
export function raw(group: string): Record<string, Entry> {
  return tokens[group] ?? {};
}

/** The eight families, each 11 steps, exactly as approved. */
export function families(): { name: string; steps: [string, string][] }[] {
  return Object.entries(primitives)
    .filter(([name]) => !name.startsWith('_'))
    .map(([name, steps]) => ({
      name,
      steps: Object.entries(steps).filter(([s]) => !s.startsWith('_')) as [string, string][],
    }));
}
