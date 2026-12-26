---
name: Pagsubay
description: Earthquake intensity reports and epicenter estimates on a working map, in PHIVOLCS sky and epicenter red.
colors:
  survey-sky: "#0369a1"
  survey-sky-deep: "#075985"
  survey-sky-pressed: "#0c4a6e"
  focus-sky: "#0284c7"
  selection-sky: "#bae6fd"
  sky-tint: "#e0f2fe"
  sky-wash: "#f0f9ff"
  epicenter-red: "#dc2626"
  epicenter-red-deep: "#b91c1c"
  estimate-violet: "#6b21a8"
  ink: "#0f172a"
  ink-strong: "#1e293b"
  body-slate: "#334155"
  secondary-slate: "#475569"
  quiet-slate: "#64748b"
  outline-slate: "#cbd5e1"
  hairline-slate: "#e2e8f0"
  ground-slate: "#f1f5f9"
  wash-slate: "#f8fafc"
  paper: "#ffffff"
typography:
  headline:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
  subtitle:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  row:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.375
  section-label:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  caption:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
    fontFeature: "\"tnum\" 1"
  chip:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1
rounded:
  swatch: "2px"
  chip: "3px"
  map-control: "4px"
  md: "6px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.survey-sky}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.survey-sky-deep}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.wash-slate}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.survey-sky}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "32px"
  button-ghost-hover:
    backgroundColor: "{colors.sky-wash}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  bar-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body-slate}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "40px"
  button-confirm-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-confirm-bar-hover:
    backgroundColor: "{colors.wash-slate}"
  button-confirm-bar-pending:
    backgroundColor: "{colors.survey-sky}"
    textColor: "{colors.paper}"
  button-confirm-bar-pending-hover:
    backgroundColor: "{colors.survey-sky-deep}"
  button-confirm-bar-pending-pressed:
    backgroundColor: "{colors.survey-sky-pressed}"
  section-bar:
    backgroundColor: "transparent"
    textColor: "{colors.ink-strong}"
    typography: "{typography.section-label}"
    padding: "0 12px"
    height: "36px"
  section-bar-title:
    backgroundColor: "transparent"
    textColor: "{colors.ink-strong}"
    typography: "{typography.section-label}"
    height: "56px"
  section-bar-button:
    backgroundColor: "transparent"
    textColor: "{colors.body-slate}"
    padding: "0 12px 0 10px"
  section-bar-button-hover:
    backgroundColor: "{colors.ground-slate}"
    textColor: "{colors.ink}"
  section-bar-button-pressed:
    backgroundColor: "{colors.hairline-slate}"
  top-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body-slate}"
    height: "56px"
  top-bar-item-hover:
    backgroundColor: "{colors.ground-slate}"
    textColor: "{colors.ink}"
  top-bar-item-pressed:
    backgroundColor: "{colors.hairline-slate}"
  top-bar-brand-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.survey-sky}"
    width: "288px"
    height: "56px"
  tool-sidebar:
    backgroundColor: "{colors.paper}"
    width: "288px"
  sidebar-page-link:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body-slate}"
    typography: "{typography.body}"
    padding: "0 12px"
    height: "40px"
  sidebar-page-link-hover:
    backgroundColor: "{colors.ground-slate}"
    textColor: "{colors.ink}"
  sidebar-page-link-current:
    backgroundColor: "{colors.sky-wash}"
    textColor: "{colors.survey-sky-deep}"
  sidebar-page-link-current-hover:
    backgroundColor: "{colors.sky-tint}"
    textColor: "{colors.survey-sky-pressed}"
  sidebar-profile-avatar:
    backgroundColor: "{colors.survey-sky}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    size: "36px"
  layer-radio-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-strong}"
    typography: "{typography.row}"
    padding: "6px 12px 6px 54px"
    height: "40px"
  layer-radio-row-hover:
    backgroundColor: "{colors.wash-slate}"
  layer-radio-row-pressed:
    backgroundColor: "{colors.ground-slate}"
  panel-reopen-button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  panel-reopen-button-hover:
    backgroundColor: "{colors.wash-slate}"
  detail-panel:
    backgroundColor: "{colors.paper}"
    width: "360px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
  quake-token:
    backgroundColor: "{colors.epicenter-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    size: "28px"
  quake-list-row-selected:
    backgroundColor: "{colors.sky-wash}"
  map-hint-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
---


# Design System: Pagsubay

## Overview

**Creative North Star: "The Working Map"**

Pagsubay is a field office's map, not a dashboard. The map is the whole middle of the page: you ask in the white top bar (region, radius, month, Confirm), navigate and choose the map layer in a white sidebar on the left, and read the month's quakes, and a quake's report in their place, in a white panel that runs the full height of the window on the right, each group under a plain section bar ruled by hairlines. Nothing floats over the map except the zoom controls, the attribution, one dark hint chip that names the next step, and, while the panel is closed, the button that brings it back. The layout follows HazardHunterPH, the government hazard map the user pinned as the reference, carried in Pagsubay's own sky, slate and red.

The register is plain, institutional and legible: Roboto on a light ground, solid fills instead of gradients, hairlines instead of heavy shadows, tabular figures wherever a number is read against another. Sky is kept for action and the current place: the primary button, the waiting Confirm, the wordmark, the current page. Red is reserved for the earth itself (epicenters and faults) and for things that go wrong or cannot be undone. The admin screens speak the same language: a title on the slate ground, then plain white cards holding tables.

The world rejects the floating-card dashboard where controls hover over the map, and the page that opens on a giant title card. It is light only: the shadcn `dark:` variant is kept inert and nothing sets `.dark`.

**Key Characteristics:**
- A white top bar with a Hairline Slate rule under it, led by a brand block (PHIVOLCS logo and the Pagsubay wordmark) exactly as wide as the sidebar under it (256px at 1024px, 288px from 1280px); on the map the bar carries the search, on other pages it is only the brand block heading the sidebar.
- Transparent section bars with centred Ink Strong uppercase labels, ruled by hairlines, head every group in the right panel.
- A slate-100 ground, white cards, slate-200 hairlines, 6px corners.
- The quake token: one red dot carrying its magnitude, drawn identically in the list, the report header and on a hovered or picked pin.
- Quick, small motion: 150 to 250ms, transform and opacity only, a strong ease-out.

## Colors

A disciplined two-hue palette: survey sky for action and the current place, epicenter red for the earth and for danger, and a full slate ramp doing everything else.

### Primary
- **Survey Sky** (#0369a1): the brand solid. Primary buttons, the waiting Confirm, the wordmark, ghost-button text, the current page's icon and chevron, the profile's initials circle, the radio accent, the text caret. White on it is 5.9:1.
- **Survey Sky Deep** (#075985): hover on Survey Sky fills (the primary button, also its press; the waiting Confirm), and the current page link's text in the sidebar.
- **Survey Sky Pressed** (#0c4a6e): the pressed ground of the waiting Confirm, and the text of the current Historical Catalog row under the pointer. White on it is 9.5:1.
- **Focus Sky** (#0284c7): focus outlines (2px, offset 2px outside, inset 2px on full-bleed rows and bar buttons), the focused input border and its 20% ring, the chosen layer thumbnail's ring. Never a fill under white text.
- **Sky Wash** (#f0f9ff) and **Sky Tint** (#e0f2fe): the selected list row, the current sidebar page link (Sky Tint under the pointer and on press), ghost-button hover; the pressed quake row.
- **Selection Sky** (#bae6fd): text selection.

### Secondary
- **Epicenter Red** (#dc2626): quake tokens and pins, active-fault lines, destructive actions and the destructive menu item, an invalid radius border.
- **Epicenter Red Deep** (#b91c1c): the picked pin and its outline, field-error and form-alert text, error icons.

### Tertiary
- **Estimate Violet** (#6b21a8, with purple-700 #7e22ce for rings): the epicenter estimate ring and the outlier marks in the intensity explorer. It means "computed, not observed" and appears nowhere else.

### Neutral
- **Ink** (#0f172a): headings, values, input text, the profile name; the hint chip at 90% opacity.
- **Ink Strong** (#1e293b): section-bar labels, secondary-button and resting Confirm text, list-row titles, layer names, legend titles.
- **Body Slate** (#334155): table cells, form labels, body copy in notices, sidebar rows, the Menu button, section-bar buttons.
- **Secondary Slate** (#475569): descriptions, hints, dates, table headers, the profile role.
- **Quiet Slate** (#64748b): placeholders, field and row icons, previous values. The lightest colour text may use.
- **Outline Slate** (#cbd5e1): input, secondary-button, Confirm and reopen-button borders, unchosen layer thumbnails, dashed empty-state borders, scrollbar thumb.
- **Hairline Slate** (#e2e8f0): card borders, row dividers, panel edges, the top bar's rule, section-bar rules, the sidebar foot's dividers, the pinned table edge.
- **Ground Slate** (#f1f5f9): the content ground behind every non-map page; hover on sidebar rows, the Menu button and section-bar buttons.
- **Wash Slate** (#f8fafc): table header rows, dialog footers, row hover, read-only inputs.
- **Paper** (#ffffff): the top bar, sidebar, panels, cards, inputs, the brand block.

### Data colours
Map data keeps its own scales and never borrows the UI palette for meaning:
- **PEIS intensity I to X:** #ffffff, #d9d9d9, #c2c9df, #a4d9e2, #98d29d, #ffec35, #ffc526, #ea8a29, #f2633c, #ee3b3b (`src/lib/maps/intensity-observations.ts`). They appear only in intensity chips and intensity pins.
- **Population density** (people per km², seven steps): #cce3fd, #9dc8f7, #6aabf1, #338ced, #2370cd, #1757ac, #0e3d7e; towns without outlines #c2c2c2.
- **Soil types:** violet #6a4ce2, amber #f2a600, green #008a17, other #c2c2c2, chosen to stay distinct for colour-blind readers.
- **Active faults:** #dc2626 over a white casing.

### Named Rules
**The Sky-700 Rule.** Any sky surface carrying white text is Survey Sky (#0369a1) or deeper. Sky-600 is for focus only, because white on it is 4.1:1.

**The Red Means Earth Rule.** Red marks epicenters, faults, errors and destructive actions. It is never decoration, a brand accent or a selected state.

**The Slate-500 Floor.** No readable text is lighter than Quiet Slate (#64748b).

## Typography

**Font:** Roboto (pinned through `next/font`, exposed as `--font-pagsubay`), with a system sans fallback. One family for everything; hierarchy comes from size and weight, not from a second face.

The ramp follows a 1.2 ratio (12, 14, 16, 20, 24px), with 13px for dense row and section-bar text and 11px for chips and legend ticks. Figures that are compared (magnitudes, dates, times, coordinates, counts, legend breaks) use tabular numerals. Headings balance (`text-wrap: balance` on h1 to h3); paragraphs, list items and definitions use `text-wrap: pretty`.

### Hierarchy
- **Headline** (600, 24px, 1.25, -0.025em): the page title on the slate ground and the sign-in heading.
- **Title** (600, 20px, 1.25): the quake's place in the report panel, the registration heading. The wordmark is this size at 700.
- **Subtitle** (600, 16px): settings section headings, the place-info heading. Dialog titles step up to 18px.
- **Body** (400, 14px): copy, inputs and buttons (buttons at 600). Inputs on management screens are 16px under 640px so iOS does not zoom.
- **Row** (500, 13px, 1.375): quake-list titles, layer names (600 for the chosen layer), the Display options row (600), compact row buttons.
- **Section label** (700, 13px, uppercase, 0.06em): section bars only. Table headers use 12px 600 uppercase at 0.04em.
- **Caption** (400, 12px, tabular): dates, hints, layer descriptions, field errors (500), legend titles (700).
- **Chip** (700, 11px): PEIS chips, legend ticks, the brand-block tagline.

## Layout

- **Shell:** the whole window high (`100dvh`); only the page body and the panel scroll. Every signed-in page shares it. From 1024px it is a grid of three columns (sidebar, page, panel) and two rows (top bar, the rest); below 1024px it is a column: the top bar, then the page.
- **Top bar:** white with a Hairline Slate rule under it. The brand block comes first, as wide as the sidebar (256px from 1024px, 288px from 1280px) with a Hairline Slate rule on its right that carries on the sidebar's edge. On the map page the bar spans the sidebar and map columns only and carries the search (region, radius, month, Confirm); it is 56px while the fields fit on one line, and with the panel open from 1024px to about 1195px the fields pair up on two lines (105px), so the bar's line and the panel's title line step there, which the user accepted. On other pages from 1024px the bar is only the brand block, heading the sidebar, and the slate page runs to the top of the window beside it. Below 1024px a Menu button follows the brand block, and the map's search drops to a row of its own under the brand row (12px sides, 8px top, 12px bottom).
- **Search fields:** laid out by the room the bar gives them (container queries), not by the window: one line from a 620px container, region and radius then month and Confirm in a two-column grid below that; the radius stepper shows from 720px; field icons and the wider radius and month from 960px. The region field grows up to 448px.
- **Sidebar:** white, a hairline on its right. The page links; on the map page Historical Catalog is a dropdown holding Display options. At the foot, over a hairline, Settings and Log out, then over another hairline the profile. Docked from 1024px (256px, 288px from 1280px); below that a 288px drawer (max 85vw) over a slate-900/30 scrim, opened from the top bar's Menu button. The drawer and scrim cover the page and the panel but not the top bar; while it is open what it covers is inert, and widening past 1024px closes it.
- **Map page:** the map fills the middle. From 1024px the right panel is the grid's third column, the full height of the window, 320px (360px from 1280px) with a hairline on its left; its title bar is 56px, so its line continues the top bar's wherever the bar is one line. Below 1024px the panel docks under the map with a hairline above, the two sharing the height 55 to 45. The panel shows the EARTHQUAKES list under a month pager; a report, location details or the intensity map replaces the list in place (the list stays mounted, hidden, so it keeps its scroll for Back). Content in the panel runs edge to edge.
- **Panel close:** the panel's title bar ends in a close button; closed, the map takes the room and an Earthquakes button at the map's top right reopens it. A pin click or a place click also reopens it; a new search or Confirm does not. When the panel or the top bar changes size, the map is resized and panned by the same amount without animation so its content stays still on screen; a resized window, or a map already moving, keeps the usual centre.
- **Other pages:** a centred column up to 1280px wide with 16, 24 or 32px side padding (by breakpoint) and 24px top and bottom, on Ground Slate.
- **Rhythm:** a 4px base. Rows pad 12px by 8px; card toolbars 12 to 16px; dialogs 20px; sidebar rows 12px sides, Display options indented 42px and its radio rows 54px.
- **Controls:** 40px fields and buttons, 40px sidebar rows and radio rows, 32px compact row buttons and map controls, 36px group bars, 56px panel title bars (44px below 1024px).
- **Breakpoints:** 640px (brand tagline and Menu label show; Users pins Status; management inputs drop to 14px), 1024px (grid shell, docked sidebar, full-height panel, 56px title bars), 1280px (288px sidebar and brand block, 360px panel, tagline back in the brand block).

## Elevation & Depth

Mostly flat, layered by tone: Paper panels on Ground Slate, Wash Slate for header rows and footers, Hairline Slate borders between. The top bar and the panel meet the map with a hairline, not a shadow. Shadows are small and structural, there to separate a surface from the map or the page, never ambient glow.

**Shadow Vocabulary**
- **Card** (Tailwind `shadow-sm`): management cards.
- **Hint** (Tailwind `shadow-md`): the map hint chip, the panel's reopen button and menus.
- **Dialog** (Tailwind `shadow-lg`): dialogs.
- **Drawer** (Tailwind `shadow-xl`): the sidebar only while it is a drawer below 1024px.
- **Pinned edge** (theme token `--shadow-pinned-edge`: `inset 1px 0 0` Hairline Slate plus `-8px 0 8px -8px rgb(15 23 42 / 0.3)`, used as `shadow-pinned-edge`): the left edge of a table's pinned columns, only while the table scrolls sideways.
- **Token** (`0 1px 2px rgb(15 23 42 / 0.35)` plus a 2px white ring): quake tokens, so a red dot reads on any basemap.
- **Map control** (`0 1px 3px rgb(15 23 42 / 0.2), 0 0 0 1px rgb(15 23 42 / 0.08)`) and **popup** (`0 4px 12px rgb(15 23 42 / 0.16), 0 0 0 1px rgb(15 23 42 / 0.06)`).

### Named Rules
**The Map Stays Clear Rule.** Only zoom controls, attribution, the hint chip and, while the panel is closed, the button that reopens it sit over the map; the search belongs in the top bar, pages and layers in the sidebar, quakes and details in the right panel.

## Shapes

Gently squared: 6px corners on cards, inputs, buttons, dialogs, notices, the hint chip and the reopen button; 4px on MapLibre control groups and layer thumbnails (28px squares); 3px on PEIS chips; 2px on legend swatches. Full circles only for quake tokens, pins and the profile's initials. Section bars and the top bar are square-edged and unfilled, marked out by hairlines. Borders are 1px Hairline Slate for structure and 1px Outline Slate for anything you can type in or press; empty states use a dashed Outline Slate border.

## Components

### Buttons
Solid, compact, decisive. 40px high, 16px side padding, 6px corners, 14px semibold.
- **Primary:** Survey Sky with white text; hover and press Survey Sky Deep. One per group (Explore Intensity Map, Invite user). In the top bar the primary role belongs to Confirm while a radius waits (below).
- **Secondary:** Paper with a 1px Outline Slate border and Ink Strong text; hover Wash Slate, press Ground Slate.
- **Ghost:** 32px, Survey Sky text, Sky Wash on hover, for row actions such as View documents. **Compact secondary** is the 32px, 13px form of Secondary for table rows.
- **Icon:** a 40px outlined square for pagers; disabled at 40% opacity.
- **States:** press scales to 0.97 over 150ms with the strong ease-out; focus shows a 2px Focus Sky outline offset 2px; disabled is slate-300 with slate-600 text and no press scale.

### Inputs
Quiet until touched. 40px, Paper, 1px Outline Slate border, 12px padding, 6px corners. Hover darkens the border to slate-400; focus turns it Focus Sky with a 2px 20% ring; invalid turns it Epicenter Red with the error under the field in Epicenter Red Deep, 12px, announced. Read-only uses Wash Slate. Labels sit above in 14px semibold Body Slate (12px on management dialogs).

### Top-bar search
The search sits on the white bar in the standard input look: region, radius, month, then Confirm. Each field is a 40px Paper box with a 1px Outline Slate border and 6px corners; hover darkens the border to slate-400, and while anything inside has focus the border turns Focus Sky with a 2px Focus Sky 20% ring. The region field's name is medium Body Slate and ends in an ellipsis when it doesn't fit and the field isn't focused; hovering it shows the full name. An invalid radius turns the radius border Epicenter Red, with its message in a white tip under the field in Epicenter Red Deep. Field icons (Quiet Slate, 16px) show from a 960px bar. A region or a month applies when picked; Confirm applies a typed radius. In the region field the first Escape closes its list and the next clears the field (the combobox's own behaviour).

### Confirm on the bar
The bar's one action, 40px, 16px sides, 6px corners, 14px semibold, label always "Confirm" so the fields beside it never shift.
- **At rest** (nothing waiting): outlined as a secondary button, Paper with a 1px Outline Slate border and Ink Strong text; hover Wash Slate, press Ground Slate.
- **Disabled** (no region loaded yet): Wash Slate with a Hairline Slate border and Quiet Slate text, no press scale.
- **Pending** (a typed radius not applied yet): the Survey Sky primary with white text; hover Survey Sky Deep, press Survey Sky Pressed. Its accessible name becomes "Confirm <radius>" (as "Confirm 40 km"), and the map hint chip names the same radius.
- **States:** press scales to 0.97 over 150ms (none while disabled or under reduced motion); focus is a 2px Focus Sky outline offset 2px.

### Section bar (signature)
The HazardHunterPH heading, drawn without a fill: a centred 13px bold uppercase label at 0.06em in Ink Strong, on the panel's own white, running the panel's full width. It is a real `h2`.
- **Group bar:** 36px between a Hairline Slate rule above and below. It heads groups inside a view: Reported Intensities, Reported Locations, Estimation Result, the place's lists.
- **Title bar:** 44px below 1024px and 56px from 1024px, with a Hairline Slate rule under it, heading a panel view: Earthquakes, Intensity Report, Location Details, Intensity Map or Epicenter Estimate. Its label pads 80px each side when it carries Back, 48px otherwise, so it stays centred clear of the buttons.
- **Back:** at the title bar's left end, leading one step up (report to list, location details to list, intensity map to report). It fills the bar's height: an arrow and "Back" in 13px semibold Body Slate, 10px left and 12px right padding. Its accessible name says where it goes ("Back to the list").
- **Close:** at the title bar's right end, a 48px-wide icon button in Secondary Slate (a panel-right icon from 1024px, panel-bottom below) that closes the panel; it carries `aria-controls` and `aria-expanded`.
- **Button states:** hover Ground Slate with Ink text, press Hairline Slate, focus a 2px Focus Sky outline inset 2px.

### Quake token (signature)
A red epicenter dot carrying its magnitude in white bold tabular figures, with a 2px white ring and a small shadow. Size is `epicenterSize(m) + 12` (epicenter dots run 16px at M5 to 34px, so tokens run 28 to 46px; the frontmatter records the M5 size), the magnitude a third of the token and never under 11px. The list row, the report header and a hovered or picked pin draw the same token; a resting pin is the bare dot, which scales up into the token on hover. Hover links list and map both ways; the picked pin deepens to Epicenter Red Deep with an outline.

### Quake list row
Token centred in a column as wide as the largest token, then the place (13px medium, two lines max) over the date and PHT time (12px tabular), then the strongest PEIS chip. Hover Wash Slate, press Sky Tint, selected Sky Wash.

### Earthquake list panel
The right panel's first view: the EARTHQUAKES title bar with its close button, then a month pager (two 40px icon buttons around the month in 14px semibold tabular Ink and a 12px Secondary Slate summary, announced politely) over a hairline, then the list. Its states:
- **No region:** a dashed Outline Slate note pointing at the search above.
- **Loading:** three skeleton rows (a 32px slate-200 circle and two slate bars), pulsing only when motion is allowed.
- **Error:** an alert in Ink Strong with an Epicenter Red Deep icon, and a secondary Try again button whose icon spins while it retries.
- **Empty:** a dashed note naming the month and radius and suggesting a wider radius or another month.
- **Ready:** the quake list rows.

### Panel reopen button
While the panel is closed, an "Earthquakes" button sits at the map's top right (10px in): Paper with a 1px Outline Slate border, the Hint shadow, 6px corners, 40px tall with 12px sides, a 18px panel icon and 14px semibold Ink Strong text; hover Wash Slate, press Ground Slate and scale 0.97; focus a 2px Focus Sky outline offset 2px. On phones it is a 44px square with its label visually hidden (its accessible name stays "Show Earthquakes"). The hint chip moves clear of it.

### Display options (layer radio group)
Inside the Historical Catalog dropdown, a 40px "Display options" row (13px semibold Ink Strong, 42px indent, a Quiet Slate chevron; hover Wash Slate, press Ground Slate) opens a radio group: None, Active faults, Population, Soil types. Only one layer shows at a time; the choice defaults to Active faults and is kept across pages. Each choice is a 40px-minimum label row indented 54px: a native radio (16px, Survey Sky accent), a 28px thumbnail drawn in the layer's own colours (None is the bare base map) with a 1px Outline Slate ring, 2px Focus Sky while chosen, and the name in Row type, Ink Strong, semibold while chosen. Hover Wash Slate, press Ground Slate; focus outlines the whole row in Focus Sky inset 2px. Under the radios, the chosen layer's description (12px Secondary Slate) and its legend, at the same indent; None shows neither.

### Disclosure (dropdown)
The sidebar's dropdowns share one body: a one-row grid that grows from 0fr to 1fr, with its content fading; closed, the content is `inert`. The trigger carries `aria-expanded` and `aria-controls`; its chevron points right while closed and turns 90° to point down while open.

### Navigation
- **Top bar:** the white brand block, then below 1024px the Menu button at full bar height (Body Slate 14px medium, a 20px icon, the label from 640px). Hover Ground Slate with Ink text, press Hairline Slate, focus a 2px Focus Sky outline inset 2px.
- **Sidebar page links:** 40px rows, 12px sides, a 18px Quiet Slate icon and 14px medium Body Slate text. Hover Ground Slate with Ink text, press Hairline Slate. The current page is Sky Wash with semibold Survey Sky Deep text and a Survey Sky icon, marked `aria-current="page"`. On the map page the current Historical Catalog row is a dropdown trigger (open by default) with a Survey Sky chevron; under the pointer it turns Sky Tint with Survey Sky Pressed text.
- **Sidebar foot:** Settings and Log out as page-link rows, then the profile: a 36px Survey Sky circle with white 13px bold initials, the name in 14px semibold Ink and the role in 12px Secondary Slate, both truncating. It is the last thing in the sidebar.

### Tables (management)
While a table is wider than its card, the shell marks it (`data-overflows`) and the action columns pin to its right edge. Below 640px only the action column pins (Manage on Users, Review / Approval on KYC); from 640px Users pins Status beside Manage. Pinned cells keep their row's ground (Paper, Wash Slate on row hover; Wash Slate in the header) and the first pinned column carries the Pinned edge shadow. While it overflows, text cells stop wrapping, so rows stay one line high; otherwise they wrap.

### PEIS chip
A 20px-high chip at least 24px wide, filled with the intensity's PEIS colour behind a faint inset ring, the Roman numeral in 11px bold Ink.

### Cards and tables
White, 1px Hairline Slate, 6px corners, `shadow-sm`. A search toolbar on top, Wash Slate header row with 12px uppercase Secondary Slate headings, rows divided by Hairline Slate with Wash Slate hover, a pager at the foot.

### Dialogs
6px corners, 20px padding, an 18px title, a Wash Slate footer with secondary then primary actions, a 32px close button always present.

### Map hint chip
Ink at 90% opacity, white 14px medium text, 6px corners, top-centre over the map; it names the next step ("Press Confirm to search within 40 km." while a radius waits). It is text only and lets clicks through to the map.

### Motion
Curves: the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for feedback and the drawer curve `cubic-bezier(0.32, 0.72, 0, 1)` for the sidebar. Transform and opacity only, with one exception: the dropdowns' grid rows. Under reduced motion, transitions that move are dropped and fades stay.
- **Feedback:** 150ms for colour and borders. Press scales to 0.97 on buttons, Confirm and the reopen button; bar buttons, page links and rows give press feedback by changing their background instead.
- **Drawer:** slides in over 240ms with the drawer curve and out over 200ms; the scrim fades over 200ms. It shows at once on open, so focus can move in, and stays visible until it has slid away, so a closed drawer can't be tabbed into.
- **Dropdowns:** grid rows 0fr to 1fr in 200ms to open, 150ms to close; the content fades in over 200ms and out over 100ms; the chevron rotates 90° over 200ms with the ease-out.
- **List and detail swap:** the entering view slides 8px (detail from the right, the list back from the left) and fades in over 150ms ease-out, entering through `@starting-style`.
- **Panel close and reopen:** closing is instant. On reopen the list enters with the same 8px slide and fade; the reopen button fades in over 150ms from opacity 0.
- **Map stillness:** when the panel or top bar resizes the map, the compensating pan is not animated.
- **Session check:** reveals after 400ms with a 200ms opacity fade.

### Focus
The drawer takes focus on open, and Escape closes it and returns focus to the Menu button; while it is open, what it covers is inert. Opening a report from the list by keyboard focuses the report; Back by keyboard returns focus to the same list row, and closing location details by keyboard returns it to the list panel. Closing the panel by keyboard focuses the reopen button, and reopening it by keyboard focuses the panel. A pin click, or any pointer click, doesn't move focus.

## Do's and Don'ts

### Do:
- **Do** use Survey Sky (#0369a1) for every sky fill under white text; keep Focus Sky (#0284c7) for focus.
- **Do** head every group in the right panel with a transparent section bar (13px bold uppercase Ink Strong, ruled by Hairline Slate): 36px for a group, 56px from 1024px for a view's title bar, which carries Back at its left end and the close button at its right.
- **Do** keep the search in the top bar, pages and the layer choice in the left sidebar, and the quake list with its report in its place in the right panel.
- **Do** use Survey Sky Deep (#075985) for hover and Survey Sky Pressed (#0c4a6e) for press on a sky fill, and Ground Slate hover with Hairline Slate press on slate bar buttons and sidebar rows.
- **Do** draw a quake with the quake token, the same in list, report and pin, sized `epicenterSize(m) + 12`.
- **Do** use tabular figures for magnitudes, dates, times, coordinates and counts.
- **Do** keep 40px fields and buttons with 6px corners, and press feedback of scale 0.97 over 150ms.
- **Do** put non-map pages on Ground Slate (#f1f5f9) with white cards bordered in Hairline Slate (#e2e8f0).
- **Do** keep the map's content still when the panel or top bar changes its size.
- **Do** keep the GEM, PSA and basemap credits visible on the map.

### Don't:
- **Don't** put white text on sky-600 or lighter.
- **Don't** use red for anything but epicenters, faults, errors and destructive actions.
- **Don't** set readable text lighter than Quiet Slate (#64748b).
- **Don't** float tool cards over the map or open a page with a giant title card.
- **Don't** use PEIS colours outside intensity chips and pins, or Estimate Violet outside the estimate and its outliers.
- **Don't** animate layout properties (the dropdowns' grid rows are the one exception) or exceed 250ms for UI motion; under reduced motion, don't move anything.
- **Don't** move focus on a pointer click; move it only for keyboard opens, Back, closing or reopening the panel, and the drawer.
- **Don't** add a dark theme or a second typeface.
