---
name: MyFinance
description: Household finances at a glance, from period totals to individual transactions.
colors:
  accent: "#4a4fd0"
  accent-dark: "#393eb4"
  action: "#4146c5"
  income: "#4a4fd0"
  spending: "#c2570c"
  savings: "#0b7a6a"
  shortfall: "#b43638"
  positive: "#087563"
  warning-text: "#a25319"
  rest: "#689897"
  bg-primary: "#f7f8fd"
  bg-secondary: "#f0f2fa"
  bg-tertiary: "#ecedfc"
  band: "#eef0f9"
  surface: "#fff"
  border: "#e3e6f2"
  text-primary: "#171e3b"
  text-secondary: "#454d70"
  text-muted: "#606987"
typography:
  amount: { fontSize: "1.875rem", fontWeight: 650, lineHeight: 1.35, letterSpacing: "-0.04em" }
  heading: { fontSize: "2rem", fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.035em" }
  title: { fontSize: "1.125rem", fontWeight: 600, lineHeight: "1.75rem", letterSpacing: "-0.025em" }
  body: { fontFamily: "Inter, Segoe UI, system-ui, sans-serif", fontSize: "14px", lineHeight: 1.5, letterSpacing: "-0.01em" }
  control: { fontSize: "0.875rem", fontWeight: 600, lineHeight: "1.25rem" }
  label: { fontSize: "13px", fontWeight: 600 }
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  panel: "16px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
components:
  primary: { backgroundColor: "{colors.accent}", textColor: "#fff", typography: "{typography.control}", rounded: "{rounded.lg}", padding: "10px 16px" }
  primary-hover: { backgroundColor: "{colors.accent-dark}" }
  text-action: { textColor: "{colors.action}", typography: "{typography.label}", rounded: "{rounded.md}", padding: "6px 4px" }
  field: { backgroundColor: "{colors.surface}", rounded: "{rounded.lg}", padding: "10px 12px" }
  app-nav-current: { backgroundColor: "{colors.surface}", textColor: "{colors.action}", typography: "{typography.control}", rounded: "{rounded.lg}", padding: "8px 16px" }
  switcher-pressed: { backgroundColor: "{colors.bg-tertiary}", textColor: "{colors.action}", typography: "{typography.label}", rounded: "{rounded.md}", padding: "6px 12px" }
  switcher-hover: { backgroundColor: "{colors.bg-secondary}", textColor: "{colors.text-primary}" }
  panel: { backgroundColor: "{colors.surface}", rounded: "{rounded.panel}", padding: "20px" }
  stat: { typography: "{typography.amount}", textColor: "{colors.text-primary}" }
  track: { height: "12px", rounded: "{rounded.md}", backgroundColor: "{colors.band}" }
---

# Design System: MyFinance

## Overview

**Creative North Star: "At a glance"**

Give income, spending and savings equal space. Keep the period and currency in view so a household can compare all three figures before reading a chart.

Use the Trends palette to connect a total to its history. A selected month reveals its figures beside a link to the underlying records. Keep monthly limits and forecasts in their own sections.

**Key Characteristics**

- Three aligned totals with a short comparison beneath each.
- Indigo controls, navy figures and color-coded series.
- Charts paired with amounts and keyboard-accessible links.

## Colors

Use the theme variables in `frontend/src/index.css`. The tokens above describe light mode. In dark mode the canvas and panels become deep navy, text becomes pale and series brighten.

- **Indigo** marks actions and selection. Use `--action` for text and focus rings. Solid primary buttons keep the darker `accent` fill and white text across themes.
- **Blue, orange and teal** identify income, spending and savings. Red marks shortfalls. For budget balances use `--positive`, `--warning-text` and `--shortfall`.
- **Cool neutrals** separate the page, header band and panel surfaces. Use primary text for amounts and muted text for context.

**The Category Color Rule.** Use the ranked groups from `overview.ts` for the ring, category list and Money flow. A category keeps its color across views of the same period. Its rank can change with the period.

## Typography

The workspace inherits one sans-serif stack. Use tabular figures throughout `.frame` and `.app-menu`. The largest type belongs to totals, followed by page headings, panel titles, body text and compact labels. Right-align amounts in comparison rows.

## Layout

Follow `frontend/src/workspace.css` and the supplied `ref/MyFinanceDashboardRedesign.html`. Center the header and main content in the same 1280px frame. Main gutters grow from 12px to 28px at 640px and 32px at 1024px. Use 20px between chart panels and 20px of panel padding, increasing padding to 24px at 640px.

Below 1024px, navigation moves under the brand and tools. Below 768px, stack the charts and move Money flow sources above the ribbons. Below 640px, stack the three totals with full-size amounts and sparklines, compact the switcher and reduce the spending ring from 155px to 104px. Keep search usable at full row width on phones.

## Elevation & Depth

Panels have a 1px border, 16px corners and a restrained `0 2px 3px #18214504` shadow. The header is the surface color; a tinted fill marks the current route without a shadow. The floating menu uses Tailwind’s `shadow-lg`.

## Shapes

Use the broadest corners on panels, then menus, controls and inset selections. Round the tops of allocation bars and clip stacked fills together. Pair circular 10px legend markers with text.

## Components

- **Navigation** keeps Dashboard, Analytics, Transactions, Budgets and Projections visible. Mark the current route with `aria-current`. Underline the active section tab by 2px. Money flow opens first in Analytics.
- **Period controls** show the selected segment in indigo on a tinted fill. Hovering another enabled segment gives it a neutral fill and a 1px inset border. Use the same order on Dashboard, Analytics and More reports (3M, 6M, YTD, 1Y, 2Y, All). Start on 1Y and preserve the selection across all three views. Expose the active button with `aria-pressed`. Let the control wrap below the heading on narrow screens. Budgets steps one month at a time. Projections measures the forecast horizon in years.
- **Long ranges** keep every month selectable. Reduce the number of axis labels as the series grows to avoid overlap.
- **Actions and fields** use solid buttons for changes and text links with SVG arrows for report details. Darken primary buttons on hover and tint links. Keep fields at least 44px tall. Show a 2px focus outline with 2px offset and halve disabled button opacity.
- **Reports** use `Stat`, `ReportLink` and `ReportState` from `ReportUI.tsx`. Show a loading placeholder, import guidance for an empty account or an alert with retry on failure. Trend badges compare the first and last displayed months, not a fitted trend.
- **Context summaries** precede dashboard totals and budget figures. DashboardInsight describes the latest imported month without claiming the month is complete; period totals remain independent. Use green or warning theme tokens with a full border and icon. Keep currency out of narrative summaries so privacy preferences remain effective.
- **Workspaces** retain visible search, category and date labels in Transactions. Group projection scenario and value-basis controls in a separate toolbar, retaining forecast provenance and assumptions.
- **Money flow** uses one monetary scale on both sides. Highlight the matching ribbon on hover or label focus. Keep small flows selectable through their labels.
- **Budget gauges** turn orange at 80% used and red above the limit. Cap the fill at 100% and retain the actual percentage and balance.

## Do's and Don'ts

### Do:

- **Do** use `useMoney` for overview amounts, including accessible labels, so privacy mode masks both.
- **Do** keep forecast assumptions and calculation status with projected results.

### Don't:

- **Don't** rely on color or hover alone to communicate a chart value.
- **Don't** let the selected month replace the full-period totals.
