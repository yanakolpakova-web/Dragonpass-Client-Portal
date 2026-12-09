// One set of states for every control in the product that sits on a white
// surface inside a border: text fields, selects, search boxes, outline buttons,
// dropdown triggers, pagers. Size, radius and width stay with the usage;
// everything stateful lives here, so the states can't drift apart screen by
// screen, and a button never hovers differently from the field beside it.
//
// Default   white, #e5e7eb border
// Hover     #cad5e2 border
// Pressed   #0a2333 border + faint navy ring, for as long as the press lasts
// Focused   the same, but only from the keyboard — see below
// Disabled  #f9fafb fill, muted text, no hover
//
// focus-visible rather than focus: a mouse click moves focus too, and plain
// :focus would leave the ring sitting on the control long after the click.
// The browser decides when focus deserves to be seen — tabbing, yes; clicking a
// button, no; clicking into a text field, yes, since typing goes there next.
// :active covers the press itself, so a click still gives visible feedback.
// A dropdown trigger keeps the ring while its menu is open: see CONTROL_OPEN.
//
// Carries no text colour, so a usage can set its own (#45556c on outline
// buttons, #0a2333 on fields) without fighting a utility of equal weight.
export const CONTROL_BASE = [
  "bg-white border border-[#e5e7eb] font-['Cabin',sans-serif]",
  'transition-colors',
  'hover:border-[#cad5e2]',
  'active:border-[#0a2333] active:ring-2 active:ring-[#0a2333]/10',
  // focus-visible:hover keeps the navy border while the pointer is still over a focused control
  'focus:outline-none focus-visible:border-[#0a2333] focus-visible:ring-2 focus-visible:ring-[#0a2333]/10 focus-visible:hover:border-[#0a2333]',
  'disabled:bg-[#f9fafb] disabled:text-[#9ca3af] disabled:cursor-not-allowed disabled:hover:border-[#e5e7eb]',
].join(' ');

// Held on a dropdown trigger for as long as its menu is open, so the control
// stays lit while you choose. Compose it with cn(), never by concatenation:
// it has to beat the default border, and equal-weight utilities would
// otherwise resolve by stylesheet order.
export const CONTROL_OPEN = 'border-[#0a2333] ring-2 ring-[#0a2333]/10 hover:border-[#0a2333]';

// A filled button has no border to darken and can't show a navy ring against
// its own navy fill, so it rings outside itself with a white gap between. Same
// two states as every other control: the press, and keyboard focus.
export const FILLED_STATES = [
  'focus:outline-none',
  'active:ring-2 active:ring-offset-2 active:ring-[#0a2333]/40',
  'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0a2333]',
].join(' ');

export const FIELD_BASE = `${CONTROL_BASE} text-[#0a2333] placeholder:text-[#9ca3af]`;

// A real value the user may not change. Rendered as plain text rather than a
// field, so there is nothing to click or tab into. Never use the `read-only:`
// Tailwind variant for this: `:read-only` also matches <select>, which would
// grey out every dropdown sharing FIELD_BASE.
export const FIELD_READONLY = [
  "bg-[#f9fafb] border border-[#e5e7eb] font-['Cabin',sans-serif] text-[#0a2333]",
  'flex items-center cursor-default',
].join(' ');
