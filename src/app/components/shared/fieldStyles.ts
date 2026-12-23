// One set of states for the outlined controls that are not a Button: the rail's
// round toggle and the consent checkbox. Everything else is Ant's, through
// Button, IconButton or a field, and takes these states from the theme (D178).
// Size, radius and width stay with the usage;
// everything stateful lives here, so the states can't drift apart screen by
// screen, and a button never hovers differently from the field beside it.
//
// Default   surface.default, #cad5e2 border — slate-300, the interactive border (D11)
// Hover     #0e5475 border — navy-700, the same move the outlined button makes
// Pressed   #0a2333 border + faint navy ring, for as long as the press lasts
// Focused   the same, but only from the keyboard — see below
// Disabled  surface.disabled, static border, muted text, no hover
//
// Filled in every state, the same as `Button variant="outlined"` (D176).
//
// focus-visible rather than focus: a mouse click moves focus too, and plain
// :focus would leave the ring sitting on the control long after the click.
// The browser decides when focus deserves to be seen — tabbing, yes; clicking a
// button, no; clicking into a text field, yes, since typing goes there next.
// :active covers the press itself, so a click still gives visible feedback.
// A dropdown trigger keeps the ring while its menu is open: see CONTROL_OPEN.
//
// Carries no text colour, so a usage can set its own (#314158 on outline
// buttons, #0a2333 on fields) without fighting a utility of equal weight.
export const CONTROL_BASE = [
  'bg-[color:var(--surface-default)] border border-[color:var(--border-interactive)]',
  'transition-colors',
  'hover:border-[color:var(--border-hover)]',
  'active:border-[color:var(--border-pressed)] active:ring-2 active:ring-[color:var(--effect-focus-ring)]',
  // focus-visible:hover keeps the navy border while the pointer is still over a focused control
  'focus:outline-none focus-visible:border-[color:var(--border-pressed)] focus-visible:ring-2 focus-visible:ring-[color:var(--effect-focus-ring)] focus-visible:hover:border-[color:var(--border-pressed)]',
  'disabled:bg-[color:var(--surface-disabled)] disabled:text-[color:var(--text-disabled)] disabled:cursor-not-allowed disabled:border-[color:var(--border-default)] disabled:hover:border-[color:var(--border-default)]',
].join(' ');

// Held on a dropdown trigger for as long as its menu is open, so the control
// stays lit while you choose. Compose it with cn(), never by concatenation:
// it has to beat the default border, and equal-weight utilities would
// otherwise resolve by stylesheet order.
export const CONTROL_OPEN = 'border-[color:var(--border-pressed)] ring-2 ring-[color:var(--effect-focus-ring)] hover:border-[color:var(--border-pressed)]';

// A real value the user may not change. Rendered as plain text rather than a
// field, so there is nothing to click or tab into. Never use the `read-only:`
// Tailwind variant for this: `:read-only` also matches <select>, which would
// grey out every dropdown built on CONTROL_BASE.
export const FIELD_READONLY = [
  "bg-[color:var(--surface-subtle)] border border-[color:var(--border-default)] text-[color:var(--text-primary)]",
  'flex items-center cursor-default',
].join(' ');

/**
 * How tall a dropdown menu may get before it scrolls (D106).
 *
 * 320px is eight rows of 36 - the control height, which is what a menu row is
 * - plus two thirds of a ninth and the menu's own 4px of padding. The cut row
 * is deliberate: a cap landing on a row boundary reads as the end of the list.
 *
 * The number lives in `--dp-menu-max-h` in `antd-overrides.css`, which is what
 * actually caps every menu. This is here for `Select`, whose virtual list Ant
 * sizes from a `listHeight` prop rather than from CSS. Keep the two in step.
 */
export const MENU_MAX_HEIGHT = 320;
export const MENU_LIST_HEIGHT = MENU_MAX_HEIGHT - 8;

/**
 * The surface of a dropdown that holds more than a list of rows — a pair of
 * dates, a preset with dates under it. The same fill, corner and shadow Ant
 * gives a plain menu, for the panel `popupRender` puts in its place.
 */
export const MENU_SURFACE = 'rounded-xl bg-[color:var(--surface-default)] shadow-[var(--effect-shadow-overlay)]';
