# UEP-5378 — the Analytics Export and Share placement

**For Yasin. Decided in design on 7 Dec and drawn that way; this is the notice,
not a blocker.** What is left for him is §5.1's wording, which describes a
layout the product no longer has.

> **Decided, 7 Dec (Yana).** The deck now draws both as rows in the `⋮` menu,
> badged on the rows, exactly as the recommendation below proposed. The rest of
> this document is the reasoning, kept as the record.

---

## The question

§5.1 puts the Analytics **Export** and **Share** entries in the *page header*.
The built portal puts both somewhere else: they are rows inside the `⋮` menu
that sits below the dashboard tab strip, in `DashboardActions`.

This is not drift anyone forgot to fix. It follows a rule the portal applies
everywhere:

> Anything that acts on one dashboard sits below the tab strip, never in the
> page header: above the tabs is page scope, below is the open tab's. The page
> header carries the title and description alone.

**Which placement should the paid design mark — the header, as §5.1 says, or the
`⋮` menu, as the product is built?**

---

## Why it has to be settled before the designs go out

Analytics is now **tabs of dashboards**, not one page. Export and Share act on
whichever dashboard is open. A control in the page header would sit above the
tab strip, where nothing is specific to the open tab — so "Export this page"
there has no clear answer to *which* dashboard it exports. That is the reason
the rule exists, and §5.1 reads as though it was written before dashboards
became tabs.

It also decides how the marks work, which is the part that cannot be guessed:

- A PRO badge inside a **closed** menu is invisible. §4.1's "each action carries
  its own badge" cannot be met by the badge alone.
- Two of the five controls in the state board change shape, and the work done on
  keeping a pair of header icons aligned across tenant states stops applying.

---

## What we would do, unless you say otherwise

**Keep Export and Share in the `⋮` menu, and badge the rows, not the `⋮`
button.**

Badging the `⋮` itself would be inaccurate: that same menu holds **Edit
dashboard** and **Delete dashboard**, which are free. One PRO mark on the button
would claim the whole menu costs money, which is worse than marking nothing.

So:

| | Free tenant | Trial | Expired |
|---|---|---|---|
| `⋮` button | no mark | no mark | no mark |
| Share row (menu open) | `PRO` | no mark | `🔒 PRO` |
| Export row (menu open) | `PRO` | no mark | `🔒 PRO` |

A free tenant still sees the page is gated without opening anything, because the
widgets on it each carry their own badge. The menu is where they learn
that these two specific actions are included as well.

---

## Two smaller things in the same area

1. ~~**The `⋮` menu's Export row uses the download arrow.**~~ **Fixed, 7 Dec.**
   Every Export control in the portal now takes `ExportIcon` from
   `src/app/components/shared/actionIcons.ts` — the `⋮` menu row, the Orders
   Export button and both Exports on the benefit detail page — and the real
   downloads (Download Template, and the per-batch Download on Benefit
   Activation) take `DownloadIcon`. Both glyphs are imported from that one
   module rather than from lucide directly, so the pairing stays a rule: Export
   creates a task in Export Management, Download puts a file in the browser.

2. §5.1's wording will need updating either way, since "Analytics page header"
   describes a layout the product no longer has.
