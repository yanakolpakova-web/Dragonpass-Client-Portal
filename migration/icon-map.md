# Lucide → Phosphor

The map the icons moved by, from `lucide-react` to `@phosphor-icons/react`
(D93). The two libraries' names do not line up one for one, so every pair here
was chosen **by the drawing**, not by the name: Phosphor tends to name the
object where Lucide names the act — `Search` → `MagnifyingGlass`, `Save` →
`FloppyDisk` — and twice the two libraries simply swapped a pair of names over.

`icon-map.json` is the same map in machine form; that is the file the codemod
read.

**101 pairs across 74 files.** Sizes (14/16/20px) and colour (`currentColor`)
did not change, and no icon gained a colour class. The stroke weight is `bold`,
named once in `src/app/components/shared/IconDefaults.tsx`.


## The same drawing under the same name — 44

| Lucide | Phosphor | why this one |
|---|---|---|
| `ArrowDownRight` | `ArrowDownRight` | Same name, same glyph. |
| `ArrowLeft` | `ArrowLeft` | Same name, same glyph. |
| `ArrowRight` | `ArrowRight` | Same name, same glyph. |
| `ArrowUpRight` | `ArrowUpRight` | Same name, same glyph. |
| `Bell` | `Bell` | Same name, same glyph. |
| `BookOpen` | `BookOpen` | Same name, same glyph. |
| `Calendar` | `Calendar` | Same name, same glyph. |
| `Car` | `Car` | Same name, same glyph. |
| `Check` | `Check` | Same name, same glyph. |
| `CheckCircle` | `CheckCircle` | Same name, same glyph. |
| `Circle` | `Circle` | Same name, same glyph. |
| `Clock` | `Clock` | Same name, same glyph. |
| `Copy` | `Copy` | Same name, same glyph. |
| `CreditCard` | `CreditCard` | Same name, same glyph. |
| `Eye` | `Eye` | Same name, same glyph. |
| `FileText` | `FileText` | Same name, same glyph. |
| `Gift` | `Gift` | Same name, same glyph. |
| `Globe` | `Globe` / `Translate` | Two jobs wore one glyph. The **channel** — H5, Web portal — keeps `Globe`. The **language** picker in the top bar takes `Translate` (Yana, 17 Dec): a globe there read as a second channel control rather than as a choice of language. |
| `Hash` | `Hash` | Same name, same glyph. |
| `Heart` | `Heart` | Same name, same glyph. |
| `Info` | `Info` | Same name, same glyph — the circled i. |
| `Key` | `Key` | Same name, same glyph. |
| `Lock` | `Lock` | Same name, same glyph. |
| `MapPin` | `MapPin` | Same name, same glyph. |
| `Package` | `Package` | Same name, same glyph. |
| `Pause` | `Pause` | Same name, same glyph. |
| `Percent` | `Percent` | Same name, same glyph. |
| `Play` | `Play` | Same name, same glyph. |
| `Plus` | `Plus` | Same name, same glyph. |
| `Receipt` | `Receipt` | Same name, same glyph. |
| `Rocket` | `Rocket` | Same name, same glyph. RocketLaunch adds exhaust, which Lucide's does not have. |
| `Shield` | `Shield` | Same name, same glyph. |
| `ShieldCheck` | `ShieldCheck` | Same name, same glyph. |
| `ShoppingCart` | `ShoppingCart` | Same name, same glyph. |
| `Shuffle` | `Shuffle` | Same name, same glyph. |
| `Star` | `Star` | Same name, same glyph. |
| `Table` | `Table` | Same name, same glyph. |
| `Tag` | `Tag` | Same name, same glyph. |
| `Ticket` | `Ticket` | Same name, same glyph. |
| `User` | `User` | Same name, same glyph. |
| `UserPlus` | `UserPlus` | Same name, same glyph. |
| `Users` | `Users` | Same name, same glyph. |
| `X` | `X` | Same name, same glyph. |
| `XCircle` | `XCircle` | Same name, same glyph. |

## The same thing under a different name — 28

| Lucide | Phosphor | why this one |
|---|---|---|
| `AlertCircle` | `WarningCircle` | The circled exclamation. Phosphor splits the warning family the same way Lucide does: a circle for a message, a triangle for a hazard. |
| `AlertTriangle` | `Warning` | Phosphor's bare `Warning` is the triangle; there is no `WarningTriangle`. |
| `ArrowDownUp` | `ArrowsDownUp` | Phosphor pluralises anything with two arrows in it. |
| `Building2` | `Buildings` | Lucide numbers its second building; Phosphor pluralises it. Both are the two-tower block. |
| `CalendarDays` | `CalendarDots` | A calendar with its days marked. Lucide draws them as dashes, Phosphor as dots; it is the same icon doing the same job. |
| `ChevronDown` | `CaretDown` | Phosphor calls a chevron a caret. The glyph is the same bare angle. |
| `ChevronLeft` | `CaretLeft` | As above. |
| `ChevronRight` | `CaretRight` | As above. |
| `DollarSign` | `CurrencyDollar` | Phosphor names every currency mark Currency<Name>. |
| `ExternalLink` | `ArrowSquareOut` | An arrow leaving a square — the same idea, named after what it draws. |
| `FileDown` | `FileArrowDown` | A document with a downward arrow. This is the Export glyph, and the pairing in actionIcons.ts survives the move. |
| `LineChart` | `ChartLine` | Noun first, as with the rest of the chart family. |
| `LogOut` | `SignOut` | An arrow leaving a door. Phosphor says sign out, which is what the item says in the rail. |
| `Mail` | `Envelope` | Phosphor names the object, not the medium. |
| `MessageCircle` | `ChatCircle` | A speech bubble in a circle; Phosphor calls a message a chat. |
| `MoreHorizontal` | `DotsThree` | Three dots lying down. |
| `MoreVertical` | `DotsThreeVertical` | The same three dots stood up. |
| `PieChart` | `ChartPie` | Noun first, as with the rest of the chart family. |
| `RefreshCw` | `ArrowsClockwise` | Two arrows chasing each other. Phosphor names the direction instead of abbreviating it. |
| `RotateCcw` | `ArrowCounterClockwise` | One arrow going back round. |
| `RotateCw` | `ArrowClockwise` | One arrow going forward round. |
| `Save` | `FloppyDisk` | Phosphor names the object, not the verb. |
| `Search` | `MagnifyingGlass` | Likewise: the object, not the verb. |
| `Settings` | `Gear` | The cog. Phosphor's plain Gear has the same tooth count as Lucide's Settings; GearSix and GearFine are the other two. |
| `Smartphone` | `DeviceMobile` | A phone. Phosphor names it as a device. Only where the thing really is a phone — the Dragonpass App channel, a digital pass carried on one. |
| `Smartphone` (eSIMs) | `SimCard` | **Not a phone.** An eSIM is a SIM, and the phone glyph already names the app channel two steps away in Settings (Yana, 18 Dec, D104). |
| `TrendingUp` | `TrendUp` | The rising line with an arrowhead. |
| `UploadCloud` | `CloudArrowUp` | A cloud with an arrow going into it. |
| `Zap` | `Lightning` | The bolt. Phosphor names the thing, Lucide names the sound. |

## Chosen by looking, not by reading — 29

| Lucide | Phosphor | why this one |
|---|---|---|
| `BarChart` | `ChartBar` | Phosphor puts the noun first across the whole chart family: ChartBar, ChartLine, ChartPie. |
| `BarChart3` | `ChartBar` | Lucide's two bar charts differ only by an axis; Phosphor draws one, with the axis. The two collapse into one glyph. |
| `Cable` | `Plugs` | Two plug ends, which is what Lucide's Cable draws. PlugsConnected adds a spark burst between them that turns to mush at the 14px this is used at. |
| `CheckCircle2` | `CheckCircle` | Lucide's second tick-in-a-circle differs only in its stroke joins. Phosphor draws one. |
| `CircleAlert` | `WarningCircle` | Lucide's own newer name for AlertCircle. Same circled exclamation. |
| `CircleCheck` | `CheckCircle` | Lucide's own newer name for CheckCircle. Same tick in a circle. |
| `Crown` | `Crown` | Phosphor's Crown carries the base band Lucide's does; CrownSimple drops it, so Crown is the match. |
| `Download` | `DownloadSimple` | The bare arrow over a line, not the one dropping into a tray (Yana, 17 Dec). It keeps Download visibly apart from the Export glyph `FileArrowDown`. |
| `Edit2` | `PencilSimple` | Lucide's Edit2 is the plain pencil. Phosphor's Pencil carries a nib detail; PencilSimple is the plain one. |
| `FileSpreadsheet` | `File` | The plain sheet. The modal takes .xlsx AND .csv, so FileXls or FileCsv would be wrong half the time and both are illegible letters at 15px. File claims nothing about the contents and the filename beside it names the format (Yana, 17 Dec). Imported as `File as FileGlyph` — see the traps below. |
| `GripVertical` | `DotsSixVertical` | The drag handle. Lucide names it after the grip, Phosphor after the six dots it is made of. |
| `HelpCircle` | `Question` | Phosphor's Question is already the circled question mark; QuestionMark is the bare one. |
| `Inbox` | `Tray` | An open tray. Phosphor names the object; the empty-state glyph is the same shape. |
| `Layers` | `Stack` | Stacked sheets. Phosphor names the pile rather than what is in it. |
| `LayoutDashboard` | `SquaresFour` | The four-panel grid, named after what it draws. |
| `Link2Off` | `LinkBreak` | A chain link coming apart. |
| `Loader2` | `CircleNotch` | The spinner arc. Phosphor names the shape — a circle with a notch out of it — and it is the one its own docs spin. |
| `Pencil` | `PencilSimple` | The plain pencil, as with Edit2. Phosphor's Pencil carries a nib detail Lucide's does not. |
| `Plane` | `AirplaneTilt` | Lucide's Plane is tilted up and to the right. Phosphor's plain Airplane points straight up; AirplaneTilt is the one at the same angle. |
| `Radio` | `Broadcast` | Concentric arcs around a dot — the fallback channel glyph. Phosphor names the signal rather than the set. |
| `Settings2` | `SlidersHorizontal` | Lucide's Settings2 is two horizontal lines with round knobs. Phosphor draws exactly that and calls it SlidersHorizontal — so the name moves, the glyph does not. |
| `Share2` | `ShareNetwork` | Three nodes joined by two lines — Lucide's Share2, not its Share. |
| `SlidersHorizontal` | `FadersHorizontal` | Lucide's SlidersHorizontal has tick knobs, not round ones. Phosphor's FadersHorizontal is that glyph; its own SlidersHorizontal is the round-knob one, which Settings2 takes. |
| `Sofa` | `Couch` | The lounge glyph. Same furniture, the other word for it. |
| `ToggleLeft` | `ToggleLeft` | Same name, same glyph. |
| `Trash2` | `Trash` | Lucide's Trash2 is the bin with the lines down it — Phosphor's only bin, and its Trash. |
| `Upload` | `UploadSimple` | The bare arrow, matching the `DownloadSimple` it sits beside. |
| `UtensilsCrossed` | `ForkKnife` | A fork and a knife. Lucide crosses them, Phosphor stands them side by side; it is the dining glyph either way. |
| `Webhook` | `WebhooksLogo` | The identical glyph. Lucide's Webhook is the webhooks.io mark; Phosphor files the same drawing under Logos. Keeping it is like-for-like — the prototype already draws that mark today. |

## The one that had to be looked at, not read

**`FileSpreadsheet` → `File`.** Lucide draws a document with a grid of cells in
it; Phosphor tells its files apart **by the format lettered on them** —
`FileXls`, `FileCsv` — and at the 15px this glyph is used at, letters are mush,
`bold` worse than `regular`. The Upload user list modal takes **both .xlsx and
.csv**, so either lettered file would be wrong half the time anyway.

The candidates were rendered in the row they actually live in — 15px, bold,
beside the filename — in `migration/phosphor/filespreadsheet.html`. `FileDashed`
was out on meaning (in Phosphor the dashes say *no file*, and here there is
one), `Table` and `GridFour` on being grids rather than files. That left the
lined `FileText` and the plain `File`, and the plain sheet reads more cleanly at
that size: **`File`** (Yana, 17 December). It claims nothing about the contents,
which is right for a modal that accepts two formats, and the filename beside it
names the format.

The glyph is only drawn once, in `UploadUserListModal.tsx`, in the step the
modal shows **after a file with bad rows** — a clean file goes straight to
confirmation and the icon never appears.

## Two traps in the names

- **`Settings2` ↔ `SlidersHorizontal`.** What Lucide calls `Settings2` — two
  horizontal lines with round knobs — Phosphor calls `SlidersHorizontal`. What
  Lucide calls `SlidersHorizontal` — lines with square catches — Phosphor calls
  `FadersHorizontal`. The names changed places; the drawings did not.
- **`Webhook` → `WebhooksLogo`.** It reads like a brand mark and is not: Lucide
  draws the webhooks.io sign and calls it `Webhook`, Phosphor draws the same
  sign and files it under Logos. The prototype already draws that mark today, so
  this is like for like. Confirmed by Yana, 17 December.
- **`File` collides with the DOM.** Phosphor's plain sheet is exported as
  `File`, and so is the browser's own file type — which is what
  `UploadUserListModal` types its upload with (`useState<File | null>`,
  `accept(incoming: File)`). An unaliased import shadows it, and the compiler
  then checks the component where the code means the uploaded file. It is
  imported as `File as FileGlyph`, and any other usage must do the same.

## Two Lucide icons became one

`BarChart` and `BarChart3` differed only by an axis; Phosphor draws one
`ChartBar`, with the axis. Same for `CheckCircle` and `CheckCircle2`.

