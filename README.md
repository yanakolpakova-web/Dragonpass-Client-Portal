# Dragonpass Client Portal: prototype

A clickable prototype of the Client Portal, built with React, Ant Design 6 and
Tailwind. The data in it is invented. It is a design reference, not production
code.

- Prototype: https://yanakolpakova-web.github.io/Dragonpass-Client-Portal/
- Storybook: https://yanakolpakova-web.github.io/Dragonpass-Client-Portal/storybook/

## Running it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | starts the prototype |
| `npm run storybook` | starts Storybook |
| `npm run check` | finds colours, sizes and controls written past the design tokens |
| `npm run typecheck` | checks the types |
| `npm run build` | runs the token check, then builds the prototype |

## Where things are

| Path | What it holds |
|---|---|
| `src/app/components/shared/` | the shared components: buttons, fields, tables, dialogs |
| `src/app/theme/` | the Ant Design theme |
| `migration/tokens.json` | the design tokens and their values |
| `migration/gen-theme.py` | builds the theme from the tokens |
| `CLAUDE.md` | the design rules |
| `decisions.md` | why each decision was made (in Ukrainian) |
