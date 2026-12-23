# Every red in the prototype

Asked for before choosing the error colour. Docs pages, the dashboard-builder
canvas and the Figma `imports/` folder are excluded — the builder is out of scope
per D10.

**Four reds are doing three jobs.**

---

## Job 1 — destructive action

The fill of a button that deletes something, its hover, and the text and icons
that warn about it.

| Colour | Uses | Where |
|---|---|---|
| `#dc2626` | 40 | **Button fills:** `RemoveMemberDialog.tsx:52`, `DeleteRoleDialog.tsx:78`. **Destructive text and icons:** `SettingsTeamTab.tsx:113–114`, `SettingsRolesTab.tsx:116`, `DeleteRoleDialog.tsx:35`, `RemoveMemberDialog.tsx:25`, `InviteMemberModal.tsx:76`, `BenefitActivationPage.tsx:234`, `UploadUserListModal.tsx:50,236`, `BatchDetailDrawer.tsx:139`, `Toasts.tsx:17`, `PaywallModal.tsx:241` |
| `#b91c1c` | 3 | The **hover** on those two buttons, plus `UnsavedChangesDialog.tsx:87` |
| `#d4183d` | 15 | **A second destructive red.** `UnsavedChangesDialog.tsx:67,87` (icon and button), `Toast.tsx:21` (error icon), `EntitlementDetailPage.tsx:548` |

So the same job is done by `#dc2626` in Settings and Activation, and by `#d4183d`
in the unsaved-changes dialog and the other toast component. There are also **two
toast components** — `Toasts.tsx` and `Toast.tsx` — using different reds.

## Job 2 — error and negative status

| Colour | Uses | Where |
|---|---|---|
| `#fee2e2` background + `#991b1b` text | 13 + 10 | CANCELLED and EXHAUSTED badges (`Badge.tsx:17,18`), the failed pill (`StatusPill.tsx:8`), revoked keys (`ApiKeysTable.tsx:114`), `BatchDetailDrawer.tsx:67,68,89,110,123` |
| `#d4183d` | — | **negative trend** on charts: `KpiTrendModal.tsx:57`, `ChartVisualizations.tsx:414` |

## Job 3 — error surface

| Colour | Uses | Where |
|---|---|---|
| `#fef2f2` background + `#fecaca` border | 1 + 1 | the error toast, `Toast.tsx:27` |

---

## What each becomes, and what is actually open

| Role | Now | Primitive | Change |
|---|---|---|---|
| Error surface bg | `#fef2f2` | **red-50 `#fef2f2`** | **exact** |
| Error surface border | `#fecaca` | **red-200 `#ffc9c9`** | ΔE 0.8 — invisible |
| Status badge bg | `#fee2e2` | **red-100 `#ffe2e2`** | ΔE 0.4 — invisible |
| Status badge text | `#991b1b` | **red-800 `#9f0712`** | 6.85 on the badge, against 6.80 today |
| **Destructive fill** | `#dc2626` / `#d4183d` | **open** | — |

**Almost all of it maps for free.** Backgrounds, borders and badge text land
within invisible distance or at identical contrast. **Only the destructive fill is
a real decision**, and it is one decision, not two: pick a red, and both `#dc2626`
and `#d4183d` fold into it.

### The candidates, with white text on them

Destructive buttons carry white labels, so the fill must give 4.5 against white.

| Candidate | Value | White text | Distance from `#dc2626` |
|---|---|---|---|
| red-500 | `#fb2c36` | 3.81 ✗ | 10.0 |
| red-600 | `#e7000b` | 4.77 ✓ | 14.5 |
| **red-700** | **`#c10007`** | **6.42 ✓** | **9.5 — closest** |
| red-800 | `#9f0712` | 8.36 ✓ | 20.2 |
| *today's `#dc2626`* | | *4.83 — barely passes* | |
| *today's `#d4183d`* | | *5.25* | |

**Recommendation: `red-700 #c10007`.** It is both the closest primitive to the red
in use and the one with real headroom on contrast — 6.42 against the 4.83 that
`#dc2626` scrapes by with today. It is a deeper, less orange red; destructive
buttons will read slightly heavier.

And it makes the whole family one scale: red-50 surface, red-100 badge,
red-200 border, red-700 action, red-800 badge text.
