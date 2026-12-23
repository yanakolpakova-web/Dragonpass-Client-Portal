/**
 * Named text styles, as Tailwind classes.
 *
 * A style that the type scale names gets a constant here, so a usage writes
 * the name rather than the size, weight and colour. `fieldStyles.ts` does the
 * same for a control's surface and border.
 */

/**
 * A table's column header - `type.tableHeader`, 12px/600, `text.tertiary`,
 * uppercase with tracking (D114).
 *
 * It is its own step rather than `caption` with three utilities added: caption
 * is 12px/400 and is the second line under a value - the email under a name, a
 * sub-reference. The header is a different job at a different weight, and it
 * was written out by hand in 24 places before it had a name.
 */
export const TABLE_HEADER =
  'font-semibold text-[12px] text-[color:var(--text-tertiary)] uppercase tracking-wider';

/**
 * The name of a record or a thing - `type.strong`, 14px/600, `text.primary`
 * (D116).
 *
 * A table's first column, the title inside a card, the account in the rail, a
 * small figure. It is the **one** emphasis step: 14/700 was a second one and
 * folded into this. Not a heading - `section` is 16/700 and sits above a
 * block - and not a control, which is 14/500 and sits on a button.
 *
 * A row's other values stay `body` (D113): the first column is the record's
 * name, the rest are facts of equal standing.
 */
export const BODY_STRONG = 'font-semibold text-[14px] text-[color:var(--text-primary)]';

/**
 * The base text of the product - `type.body`, 14px/400, `text.primary`.
 *
 * Every value in every table, the sentence in an alert, the line in a card.
 * The scale has **no bold body** (D113): 14px at 500 or 600 is off it the same
 * way 13 or 15px is, so a `font-medium` value is a bug, not a treatment. For
 * the name of a record, `BODY_STRONG` is the one emphasis step.
 */
export const BODY = 'text-[14px] text-[var(--text-primary)]';

/**
 * Supporting text - `type.caption`, 12px/400, `text.tertiary`.
 *
 * A note under a control, the second line under a value, what a file accepts.
 * Subordinate on purpose: it is read after the thing it belongs to.
 *
 * It shares its size and weight with `label`, the 12px a field's label takes,
 * and stays a separate step all the same (D133): one carries a note, the other
 * names a control, and the day one moves the other should not follow.
 */
export const CAPTION = 'text-[12px] text-[var(--text-tertiary)]';
