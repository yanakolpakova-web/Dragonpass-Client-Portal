import { flatten } from './tokens';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

/**
 * A colour named in a sentence or a table, by its token (D184).
 *
 * The page writes the name and nothing else. The swatch, the primitive and the
 * hex are looked up in `tokens.json`, so a page cannot say one value while the
 * product draws another - Badge's did, for a month.
 */
export function Token({ name }: { name: string }) {
  const token = flatten(name.split('.')[0]).find(t => t.path === name);
  if (!token) throw new Error(`No token called ${name}`);
  return (
    <span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap align-middle">
        <span
          className="w-4 h-4 rounded shrink-0 border border-[color:var(--border-default)]"
          style={{ background: token.hex }}
        />
        <span className="text-[14px] text-[color:var(--text-primary)]" style={{ fontFamily: MONO }}>{name}</span>
      </span>{' '}
      <span className="whitespace-nowrap align-middle text-[12px] text-[color:var(--text-tertiary)]">
        {token.primitive} · {token.hex}
      </span>
    </span>
  );
}
