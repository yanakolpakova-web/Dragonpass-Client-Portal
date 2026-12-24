#!/usr/bin/env node
/**
 * The guard on the design system (D192):   npm run check
 *
 * Fails when a value is written past its token. It looks at what the browser
 * gets - strings, class names, numbers handed to `fontSize` - and never at a
 * comment, so a decision may still quote the hex it is about.
 *
 * Every rule below is one CLAUDE.md already states; this only makes it hold.
 * What is let through is in token-exemptions.json, each with who decided it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const json = f => JSON.parse(read(f));

const tokens = json('migration/tokens.json');
const primitives = json('migration/primitives.json');
// An entry with `values` lets through those values alone; the rest of the file
// is still checked. One without is skipped whole.
const exempt = json('migration/token-exemptions.json').exempt;
const covers = (e, f) => e.path.endsWith('/') ? f.startsWith(e.path) : f === e.path;
const allowed = (f, what) => exempt.some(e => e.values && covers(e, f) && e.values.some(x => x.toLowerCase() === what.toLowerCase()));

const SIZES = [...new Set(Object.entries(tokens.type).filter(([k]) => !k.startsWith('_')).map(([, v]) => parseFloat(v[0])))].sort((a, b) => a - b);
const STATIC_VARS = new Set([...read('src/styles/theme-vars.css').matchAll(/^\s*(--[\w-]+):/gm)].map(m => m[1]));

const LIVE_HEX = new Set(JSON.stringify(tokens).toLowerCase().match(/(?<=")#[0-9a-f]{6}(?=")/g));

const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|navy';
const SHADCN = 'background|foreground|primary|secondary|muted|accent|destructive|card|popover|input';
const PAINT = 'text|bg|border|border-[trblxy]|ring|ring-offset|fill|stroke|from|via|to|divide|outline|decoration|placeholder|caret|accent|shadow';

/** Each rule reads one string and yields what is wrong in it. */
const RULES = [
  { id: 'raw-colour', re: /#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{3,4}\b(?=['"\])\s;,]|$)|\b(?:rgba?|hsla?|oklch)\(\s*[\d.][^)]*\)/gi,
    say: 'колір записаний значенням. Потрібен токен: var(--…)' },
  { id: 'tailwind-colour', re: new RegExp(`(?<![\\w-])(?:${PAINT})-(?:(?:${PALETTE})-\\d{2,3}|white|black|(?:${SHADCN})(?:-foreground)?)(?:/\\d+)?(?![\\w-])`, 'g'),
    say: 'колір із палітри Tailwind. Потрібен токен: [color:var(--…)]' },
  { id: 'type-size', re: /(?<![\w-])text-(?:xs|sm|base|lg|[2-9]?xl)(?![\w-])/g,
    say: `розмір із Tailwind. Шкала: ${SIZES.join(', ')}` },
  { id: 'type-size', re: /(?<![\w-])text-\[([\d.]+)(px|rem|em)\]/g, when: m => m[2] !== 'px' || !SIZES.includes(+m[1]),
    say: `розмір поза шкалою. Шкала: ${SIZES.join(', ')}` },
  { id: 'shadow', re: /(?<![\w-])(?:drop-)?shadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner)(?![\w-])|(?<![\w-])shadow-\[(?!var\(--)[^\]]*\]/g,
    say: 'тінь повз токен. Потрібно: shadow-[var(--effect-shadow-…)]' },
  { id: 'radius', re: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[(?!var\(--|inherit)[^\]]*\]/g,
    say: 'кут записаний числом. Є rounded-sm, md, lg, xl, full' },
  { id: 'control-height', re: /(?<![\w-])h-\[([\d.]+)px\]/g, when: m => +m[1] >= 28 && +m[1] <= 44,
    say: 'висота елемента керування числом. Є h-9 (36px), h-[var(--control-height)], у меню збоку h-10' },
  { id: 'typeface', re: /(?<![\w-])font-\['[^\]]*\]/g, say: 'шрифт записаний на компоненті. Він уже заданий на сторінці' },
  { id: 'disabled-opacity', re: /(?<![\w-])disabled:opacity-[\w[\].%]+/g, say: 'вимкнений стан прозорістю. Потрібен токен .disabled' },
  { id: 'hand-made-overlay', re: /(?<![\w-])inset-0(?![\w-])/g, when: m => /(?<![\w-])fixed(?![\w-])/.test(m.input), say: 'вікно, намальоване руками. Є Modal і Drawer' },
  { id: 'hand-made-menu', re: /(?<![\w-])(?:top|bottom)-full(?![\w-])/g, when: m => /(?<![\w-])absolute(?![\w-])/.test(m.input), say: 'меню, намальоване руками. Є ActionMenu, DropdownButton, Tooltip' },
];

// Every colour CSS knows by name.
const CSS_COLOURS = new Set((
  'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
  'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod ' +
  'darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon ' +
  'darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray ' +
  'dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green ' +
  'greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon ' +
  'lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon ' +
  'lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen ' +
  'magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue ' +
  'mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy ' +
  'oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip ' +
  'peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown ' +
  'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal ' +
  'thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen '
).trim().split(/\s+/));

// Ant's own, where there is no wrapper of ours around them.
const ANT_DIRECT = new Set(['Dropdown', 'Upload', 'ConfigProvider']);

const found = [];
const report = (file, line, id, what, say) => {
  if (!allowed(file, what.split(' ').pop())) found.push({ file, line, id, what, say });
};

function checkText(text, at) {
  for (const r of RULES) for (const m of text.matchAll(r.re)) if (!r.when || r.when(m)) at(m.index, r.id, m[0], r.say);
}

/** `var(--name)` has to exist: a typo in one draws nothing and says nothing. */
function checkVars(text, open, local, at) {
  for (const m of text.matchAll(/var\(\s*(--[\w-]*)/g)) {
    const name = m[1];
    if (name.startsWith('--ant-') || STATIC_VARS.has(name) || local.has(name)) continue;
    const cut = open && m.index + m[0].length === text.length;
    if (cut && [...STATIC_VARS, ...local].some(v => v.startsWith(name))) continue;
    at(m.index, 'unknown-token', cut ? `${name}…` : name, 'такого токена немає');
  }
}

function checkCode(file, src) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lineAt = pos => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const local = new Set([...src.matchAll(/(--[\w-]+)['"]?\s*\]?\s*:/g)].map(m => m[1]));
  const shared = file.includes('/shared/') || file.includes('/theme/');
  const nodeAt = (node, id, what, say) => report(file, lineAt(node.getStart(sf)), id, what, say);

  const visit = node => {
    const isText = ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);
    if (isText) {
      const raw = node.getText(sf), start = node.getStart(sf);
      const at = (i, ...rest) => report(file, lineAt(start + i), ...rest);
      const link = ts.isJsxAttribute(node.parent) && /^(href|xlinkHref|id)$/.test(node.parent.name.getText(sf));
      if (!link) checkText(raw, at);
      const open = ts.isTemplateHead(node) || ts.isTemplateMiddle(node);
      checkVars(open ? raw.slice(0, -2) : raw, open, local, at);
    }
    if (ts.isPropertyAssignment(node) || ts.isJsxAttribute(node)) {
      const name = node.name.getText(sf);
      let val = node.initializer;
      if (val && ts.isJsxExpression(val)) val = val.expression;
      const literal = val && (ts.isNumericLiteral(val) || ts.isStringLiteralLike(val)) ? val.text : null;
      if (name === 'fontSize' && literal !== null && /^[\d.]+(px)?$/.test(literal) && !SIZES.includes(parseFloat(literal)))
        nodeAt(node, 'type-size', `${name} ${literal}`, `розмір поза шкалою. Шкала: ${SIZES.join(', ')}`);
      if (name === 'fontFamily' && literal !== null && !/^(inherit|var\()/.test(literal))
        nodeAt(node, 'typeface', literal, 'шрифт записаний на компоненті. Він уже заданий на сторінці');
      if (/^(color|background|backgroundColor|border(Top|Right|Bottom|Left)?Color|fill|stroke|stopColor)$/.test(name) && literal && CSS_COLOURS.has(literal.toLowerCase()))
        nodeAt(node, 'raw-colour', `${name} ${literal}`, 'колір записаний назвою. Потрібен токен: var(--…)');
      if (name === 'type' && literal === 'date' && ts.isJsxAttribute(node))
        nodeAt(node, 'native-control', 'type="date"', 'календар браузера. Є DatePicker');
      if (name === 'weight' && ts.isJsxAttribute(node) && node.parent.parent.tagName?.getText(sf) !== 'XCircle')
        nodeAt(node, 'icon-weight', `weight ${literal ?? ''}`.trim(), 'товщина іконки задана один раз, у IconDefaults');
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText(sf) === 'select')
      nodeAt(node, 'native-control', '<select>', 'список браузера. Є Select');
    if (ts.isJsxOpeningElement(node) && node.tagName.getText(sf) === 'table')
      nodeAt(node, 'native-control', '<table>', 'таблиця руками. Є Table');
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      if (/^(lucide-react|@radix-ui\/|@ant-design\/icons|@mui\/)/.test(from))
        nodeAt(node, 'library', from, 'іконки тільки з Phosphor, компоненти тільки від Ant');
      if (from === 'antd' && !shared && !node.importClause?.isTypeOnly)
        for (const el of node.importClause?.namedBindings?.elements ?? []) {
          const name = (el.propertyName ?? el.name).text;
          if (!el.isTypeOnly && !ANT_DIRECT.has(name)) nodeAt(el, 'ant-direct', name, 'прямо від Ant. Бери обгортку з shared/');
        }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

const blank = (src, re) => src.replace(re, m => m.replace(/[^\n]/g, ' '));

function checkPlain(file, src) {
  const text = blank(src, file.endsWith('.css') ? /\/\*[^]*?\*\//g : /\{\/\*[^]*?\*\/\}/g);
  const at = (i, ...rest) => report(file, text.slice(0, i).split('\n').length, ...rest);
  const local = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]).concat([...handed]));
  // A page may name `text-white` to forbid it, and quote a retired hex to say it
  // is gone. A hex the product does draw is <Token>'s to state, not the page's.
  const [colour] = RULES;
  for (const m of text.matchAll(colour.re)) {
    const quoted = text[m.index - 1] === '`' && text[m.index + m[0].length] === '`';
    if (!quoted || LIVE_HEX.has(m[0].toLowerCase())) at(m.index, colour.id, m[0], colour.say);
  }
  checkVars(text, false, local, at);
  if (file.endsWith('.css'))
    for (const m of text.matchAll(/font-size:\s*([\d.]+)(px|rem|em)/g))
      if (m[2] !== 'px' || !SIZES.includes(+m[1])) at(m.index, 'type-size', m[0], `розмір поза шкалою. Шкала: ${SIZES.join(', ')}`);
  for (const m of text.matchAll(/<Token\s+name="([^"]*)"/g))
    if (!m[1].split('.').reduce((o, k) => o?.[k], tokens)) at(m.index, 'unknown-token', m[1], 'такого токена немає');
}

/** tokens.json names a primitive beside every hex; the two have to agree. */
function checkTokenFile() {
  const scale = new Map();
  (function walk(o, p) {
    for (const [k, v] of Object.entries(o)) {
      if (k.startsWith('_')) continue;
      if (typeof v === 'string' && v.startsWith('#')) scale.set([...p, k].join('-'), v.toLowerCase());
      else if (v && typeof v === 'object') walk(v, [...p, k]);
    }
  })(primitives, []);
  const file = 'migration/tokens.json', src = read(file).split('\n');
  (function walk(o, p) {
    if (Array.isArray(o)) {
      if (typeof o[1] !== 'string' || !o[1].startsWith('#')) return;
      if (scale.get(o[0]) !== o[1].toLowerCase()) {
        const line = src.findIndex(l => l.includes(`"${p.at(-1)}"`)) + 1;
        report(file, line, 'primitive', `${p.join('.')} → ${o[0]} ${o[1]}`, scale.has(o[0]) ? `у шкалі ${o[0]} це ${scale.get(o[0])}` : 'такого кольору немає в примітивах');
      }
      return;
    }
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!k.startsWith('_')) walk(v, [...p, k]);
  })(tokens, []);

  const run = spawnSync('python3', [path.join(ROOT, 'migration/gen-theme.py'), '--check'], { encoding: 'utf8' });
  if (run.error) report('migration/gen-theme.py', 1, 'theme', 'python3', 'не запустився, тему не звірено');
  else if (run.status) for (const f of (run.stdout.trim() || run.stderr.trim()).split('\n'))
    report(f, 1, 'theme', 'застарілий файл', 'не збігається з tokens.json. Запусти: python3 migration/gen-theme.py');
}

const files = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true })
  .map(f => `src/${f.split(path.sep).join('/')}`)
  .filter(f => /\.(tsx?|mdx|css)$/.test(f) && !exempt.some(e => !e.values && covers(e, f)))
  .sort();

// A variable of ours set on an element in code and read in the stylesheet.
const handed = new Set(files.filter(f => /\.tsx?$/.test(f)).flatMap(f => [...read(f).matchAll(/['"](--dp-[\w-]+)['"]\s*:/g)].map(m => m[1])));

for (const f of files) (/\.tsx?$/.test(f) ? checkCode : checkPlain)(f, read(f));
checkTokenFile();

if (!found.length) {
  console.log(`Усе на токенах. Перевірено файлів: ${files.length}`);
} else {
  let last = '';
  for (const { file, line, id, what, say } of found) {
    if (file !== last) console.log(`\n${file}`);
    last = file;
    console.log(`  ${file}:${line}  ${what}  — ${say}  [${id}]`);
  }
  console.log(`\nЗнайдено: ${found.length}`);
  process.exitCode = 1;
}
